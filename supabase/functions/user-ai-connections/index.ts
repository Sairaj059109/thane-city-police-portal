import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const providers = new Set(["gemini","groq","openrouter","cloudflare","cohere","openai","anthropic","sarvam"]);
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers: cors });
const enc = new TextEncoder();
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function cryptoKey() {
  const secret = Deno.env.get("AI_CONNECTION_ENCRYPTION_KEY");
  if (!secret || secret.length < 32) throw new Error("AI_CONNECTION_ENCRYPTION_KEY is not configured (minimum 32 characters).");
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(secret));
  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt","decrypt"]);
}
async function encrypt(value: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const result = await crypto.subtle.encrypt({ name:"AES-GCM", iv }, await cryptoKey(), enc.encode(value));
  return { encrypted_key:b64(new Uint8Array(result)), key_iv:b64(iv) };
}
async function decrypt(value: string, iv: string) {
  const result = await crypto.subtle.decrypt({ name:"AES-GCM", iv:unb64(iv) }, await cryptoKey(), unb64(value));
  return new TextDecoder().decode(result);
}
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers:cors });
  if (req.method !== "POST") return json({ error:"POST required." },405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!service) return json({ error:"Server configuration incomplete." },500);
  const authHeader = req.headers.get("Authorization") || "";
  const userClient = createClient(url, anon, { global:{ headers:{ Authorization:authHeader } } });
  const { data:{ user }, error:authError } = await userClient.auth.getUser();
  if (authError || !user) return json({ error:"Sign in required." },401);
  const admin = createClient(url, service);
  try {
    const body = await req.json();
    const action = String(body.action || "");
    if (action === "list") {
      const { data,error } = await admin.from("user_ai_connections").select("provider,created_at,updated_at").eq("user_id",user.id);
      if (error) throw error;
      return json({ connections:data || [] });
    }
    const provider = String(body.provider || "");
    if (!providers.has(provider)) return json({ error:"Unsupported provider." },400);
    if (action === "save") {
      const apiKey = String(body.api_key || "").trim();
      if (apiKey.length < 8 || apiKey.length > 4096) return json({ error:"Enter a valid API key." },400);
      const encrypted = await encrypt(apiKey);
      const { error } = await admin.from("user_ai_connections").upsert({ user_id:user.id, provider, ...encrypted, key_version:1, updated_at:new Date().toISOString() },{ onConflict:"user_id,provider" });
      if (error) throw error;
      return json({ ok:true });
    }
    if (action === "disconnect") {
      const { error } = await admin.from("user_ai_connections").delete().eq("user_id",user.id).eq("provider",provider);
      if (error) throw error;
      return json({ ok:true });
    }
    if (action === "test") {
      const { data:row,error } = await admin.from("user_ai_connections").select("encrypted_key,key_iv").eq("user_id",user.id).eq("provider",provider).maybeSingle();
      if (error) throw error;
      if (!row) return json({ error:"Connect this provider first." },404);
      const { data:usage,error:usageError } = await admin.from("user_ai_usage").select("request_count").eq("user_id",user.id).eq("provider",provider).eq("usage_date",new Date().toISOString().slice(0,10)).maybeSingle();
      if (usageError) throw usageError;
      if ((usage?.request_count || 0) >= 20) return json({ error:"Daily safety limit reached (20 test/AI requests per provider). No paid upgrade was attempted." },429);
      const key = await decrypt(row.encrypted_key,row.key_iv);
      let endpoint = "", headers:Record<string,string> = {}, payload:Record<string,unknown> = {};
      if (provider === "gemini") { endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key="+encodeURIComponent(key); payload = { contents:[{parts:[{text:"Reply with exactly: Connection successful"}]}] }; }
      else if (provider === "groq") { endpoint = "https://api.groq.com/openai/v1/chat/completions"; headers = { Authorization:"Bearer "+key }; payload = { model:"llama-3.1-8b-instant", messages:[{role:"user",content:"Reply with exactly: Connection successful"}], max_tokens:20 }; }
      else if (provider === "openrouter") { endpoint = "https://openrouter.ai/api/v1/chat/completions"; headers = { Authorization:"Bearer "+key }; payload = { model:"openrouter/free", messages:[{role:"user",content:"Reply with exactly: Connection successful"}], max_tokens:20 }; }
      else if (provider === "openai") { endpoint = "https://api.openai.com/v1/chat/completions"; headers = { Authorization:"Bearer "+key }; payload = { model:"gpt-4o-mini", messages:[{role:"user",content:"Reply with exactly: Connection successful"}], max_tokens:20 }; }
      else if (provider === "anthropic") { endpoint = "https://api.anthropic.com/v1/messages"; headers = { "x-api-key":key, "anthropic-version":"2023-06-01" }; payload = { model:"claude-3-5-haiku-latest", max_tokens:20, messages:[{role:"user",content:"Reply with exactly: Connection successful"}] }; }
      else if (provider === "cohere") { endpoint = "https://api.cohere.com/v2/chat"; headers = { Authorization:"Bearer "+key }; payload = { model:"command-r7b-12-2024", messages:[{role:"user",content:"Reply with exactly: Connection successful"}] }; }
      else return json({ error:"Test requests are not enabled for this provider yet. Its API/plan must be verified before activation." },501);
      const response = await fetch(endpoint,{ method:"POST",headers:{ "Content-Type":"application/json",...headers },body:JSON.stringify(payload) });
      const { error:countError } = await admin.from("user_ai_usage").upsert({ user_id:user.id,provider,usage_date:new Date().toISOString().slice(0,10),request_count:(usage?.request_count || 0)+1 },{ onConflict:"user_id,provider,usage_date" });
      if (countError) throw countError;
      if (!response.ok) {
        if (response.status === 429 || response.status === 402) return json({ error:"Provider quota/billing limit reached or payment required. Request stopped; no upgrade or retry was attempted." },429);
        if (response.status === 401 || response.status === 403) return json({ error:"Provider rejected this key or access is not enabled. Check the provider dashboard." },400);
        return json({ error:"Provider test failed (HTTP "+response.status+"). Check provider availability and account limits." },502);
      }
      return json({ ok:true, message:"Provider accepted a test request. Provider free/paid status depends on its own account and model." });
    }
    return json({ error:"Unknown action." },400);
  } catch (e) {
    console.error("user-ai-connections error", e instanceof Error ? e.message : "unknown");
    return json({ error: e instanceof Error ? e.message : "Request failed." },500);
  }
});
