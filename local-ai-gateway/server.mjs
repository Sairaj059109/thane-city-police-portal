import http from "node:http";
import { timingSafeEqual } from "node:crypto";

const PORT = Number(process.env.PORT || 8787);
const OLLAMA_URL = (process.env.OLLAMA_URL || "http://ollama:11434").replace(/\/$/, "");
const GATEWAY_TOKEN = process.env.AI_GATEWAY_TOKEN || "";
const ALLOWED_ORIGINS = new Set((process.env.ALLOWED_ORIGINS || "http://127.0.0.1:5173,http://localhost:5173").split(",").map(x => x.trim()).filter(Boolean));
const ALLOWED_MODELS = new Set((process.env.ALLOWED_MODELS || "qwen2.5:3b").split(",").map(x => x.trim()).filter(Boolean));
const MAX_BODY_BYTES = 32 * 1024;
const MAX_REQUESTS_PER_MINUTE = 20;
const rateBuckets = new Map();

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-length": Buffer.byteLength(payload), "cache-control": "no-store", "x-content-type-options": "nosniff" });
  res.end(payload);
}
function sameSecret(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
function allowedRate(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start >= 60_000) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  if (bucket.count >= MAX_REQUESTS_PER_MINUTE) return false;
  bucket.count++;
  return true;
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Request too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch { reject(Object.assign(new Error("Invalid JSON body"), { status: 400 })); }
    });
    req.on("error", reject);
  });
}
const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("access-control-allow-origin", origin);
    res.setHeader("vary", "Origin");
    res.setHeader("access-control-allow-headers", "authorization, content-type");
    res.setHeader("access-control-allow-methods", "GET, POST, OPTIONS");
  } else if (origin) {
    return json(res, 403, { error: "Origin not allowed" });
  }
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  const url = new URL(req.url || "/", "http://localhost");
  if (req.method === "GET" && url.pathname === "/health") return json(res, 200, { status: "ok" });
  if (req.method !== "POST" || url.pathname !== "/v1/chat/completions") return json(res, 404, { error: "Not found" });
  if (GATEWAY_TOKEN.length < 32) return json(res, 503, { error: "Gateway is not configured with a strong token" });
  const auth = req.headers.authorization || "";
  const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!sameSecret(supplied, GATEWAY_TOKEN)) return json(res, 401, { error: "Unauthorized" });
  const ip = req.socket.remoteAddress || "unknown";
  if (!allowedRate(ip)) return json(res, 429, { error: "Local gateway request limit reached. Try again later." });
  try {
    const body = await readBody(req);
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) return json(res, 400, { error: "Provide between 1 and 16 messages" });
    const model = typeof body.model === "string" ? body.model : "";
    if (!ALLOWED_MODELS.has(model)) return json(res, 400, { error: "Model is not on the server allowlist" });
    const messages = body.messages.map(m => {
      if (!m || !["system", "user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 8000) throw new Error("Invalid message");
      return { role: m.role, content: m.content };
    });
    const upstream = await fetch(OLLAMA_URL + "/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model, messages, stream: false, options: { temperature: 0.2 } }),
      signal: AbortSignal.timeout(120_000)
    });
    if (!upstream.ok) return json(res, 502, { error: "Local model request failed. Check the Ollama service and installed model." });
    const result = await upstream.json();
    const content = result?.message?.content;
    if (typeof content !== "string") return json(res, 502, { error: "Local model returned an invalid response" });
    return json(res, 200, { id: "local-" + Date.now(), object: "chat.completion", choices: [{ index: 0, message: { role: "assistant", content }, finish_reason: "stop" }], model });
  } catch (error) {
    if (error?.status) return json(res, error.status, { error: error.message });
    if (error?.name === "TimeoutError" || error?.name === "AbortError") return json(res, 504, { error: "Local model timed out" });
    return json(res, 400, { error: "Request could not be processed" });
  }
});
server.listen(PORT, "0.0.0.0", () => process.stdout.write("Local AI gateway listening on port " + PORT + "\n"));
