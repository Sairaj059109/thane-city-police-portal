# Local AI Gateway (zero AI API spend)

This folder provides a self-hosted Ollama model and a small authenticated gateway. The model runs on your own computer/server; it does not call a paid AI inference API. It is not connected to the portal yet; integration is a separate step after this service is tested.

## Requirements

- Docker Engine and Docker Compose plugin.
- Enough RAM/disk for the chosen model. The suggested `qwen2.5:3b` model is small relative to larger models, but still needs suitable hardware.
- Internet access to download the container images and model once. Normal inference is local.
- A computer/server that stays on when remote use is required.

Docker, Ollama, and the model are free software/services, but hardware, electricity, and internet are not cost-free. No paid plan is required by this configuration.

## Run on Windows

1. Install Docker Desktop and ensure its Linux containers engine is running.
2. Open Command Prompt in this folder.
3. Copy the example environment file:

   ```cmd
   copy .env.example .env
   ```

4. Edit `.env` and replace `AI_GATEWAY_TOKEN` with a long random secret. Do not commit `.env`. Keep the default model allowlist unless you deliberately install another local model.
5. Start the services:

   ```cmd
   docker compose up -d --build
   docker compose exec ollama ollama pull qwen2.5:3b
   ```

6. Check local health:

   ```cmd
   curl http://127.0.0.1:8787/health
   ```

The Ollama port is not published to the host; only the gateway is bound to localhost. The gateway requires a bearer token for inference requests.

## Local smoke test

Replace the placeholder with your actual token from `.env`:

```cmd
curl http://127.0.0.1:8787/v1/chat/completions -H "Content-Type: application/json" -H "Authorization: Bearer REPLACE_WITH_YOUR_TOKEN" -d "{\"model\":\"qwen2.5:3b\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with exactly: local model works\"}]}"
```

Expected: HTTP 200 and an OpenAI-compatible `choices[0].message.content` response. The first response can take longer while the model loads.

## Optional remote access without a paid Zero Trust setup (Quick Tunnel)

Cloudflare Quick Tunnels provide a temporary HTTPS URL without creating a named tunnel or paying for a Zero Trust plan. The URL is temporary and may change after restart. This is suitable for controlled testing, not a permanent production endpoint.

1. Keep Docker Compose running and confirm `http://127.0.0.1:8787/health` returns `{"status":"ok"}`.
2. Install/run `cloudflared` on the same Windows PC. Open a separate PowerShell window and run:

   ```powershell
   cloudflared tunnel --url http://127.0.0.1:8787
   ```

3. Wait for the output containing a URL ending in `.trycloudflare.com`. Keep this window open. Do not share the URL publicly; stop the tunnel with Ctrl+C when finished.
4. In Supabase Edge Function secrets, set:
   - `LOCAL_AI_GATEWAY_URL`: the full HTTPS Quick Tunnel URL (no path).
   - `LOCAL_AI_GATEWAY_TOKEN`: the same strong secret as `AI_GATEWAY_TOKEN` in the local `.env`.
   - Optional `LOCAL_AI_MODEL`: defaults to `qwen2.5:3b`.
5. Redeploy the `user-ai-connections` Supabase Edge Function after changing its code/secrets, if it is not already deployed with the current branch changes.

The Edge Function sends the gateway bearer token server-side. The token must be long and random (at least 32 characters), and must never be placed in frontend JavaScript, a Vite `VITE_*` variable, public GitHub files, or a browser request. Quick Tunnel does not provide Cloudflare Access policy protection; the gateway's bearer token is therefore essential. Use only synthetic, non-sensitive test prompts and stop the tunnel when not using it. The local provider appears in the portal only when the server-side gateway URL and token are configured.

## Security controls

- Strong bearer-token check; token comparison uses constant-time comparison after length check.
- Restrictive CORS allowlist; request size and message count/content limits.
- Model allowlist and simple per-source-IP request limit.
- Ollama has no host-published port.
- Prompts and responses are not intentionally logged by the gateway.
- Rate limiting is in-memory and resets on restart; it is not a substitute for production abuse controls.
- For remote use, add Cloudflare Access and keep the gateway secret server-side.

## Safety and cost

- Use only synthetic, non-sensitive test prompts. Do not submit real police, personnel, citizen, evidence, or case data without written departmental approval and a security review.
- The model may hallucinate. Verify every legal or operational answer against authoritative sources.
- This is a self-hosted prototype, not an approved police system. It does not connect to CCTNS, ICJS, or other government systems.
- This setup avoids paid inference APIs but still uses your own hardware, electricity, internet, and initial downloads.
