# Private Ollama AI gateway

This gateway is a starter implementation, not a certified production police system. It validates each request against Supabase Auth and the user's approved `profiles` row, limits request size and per-user request rate, restricts CORS origins, and does not log prompt/answer content.

## Run locally (Node.js 20+)

1. Install Ollama from https://ollama.com/ and start it.
2. Pull a model suitable for your computer, for example:

```sh
ollama pull qwen2.5:7b
```

Choose a smaller model if your hardware has limited RAM/VRAM. Model quality and speed vary; local models are not guaranteed to be accurate.

3. Set environment variables from `.env.example` in your shell or private deployment environment. Do not commit real environment files. `SUPABASE_ANON_KEY` is a publishable key, not a service-role key. The gateway uses the user's bearer token and relies on appropriate Supabase RLS policies for reading their own profile.
4. Start the gateway from repository root:

```sh
node api/server.mjs
```

5. In the frontend build environment set `VITE_AI_API_URL=http://127.0.0.1:8787` for a single-user local test. Rebuild and serve the frontend from the same user's computer.

## For multiple authorised users

Run Ollama and this gateway on a department-approved private server reachable only through the approved LAN/VPN. Set `AI_HOST` to the private interface, configure `ALLOWED_ORIGINS` to the exact frontend origin, and set `VITE_AI_API_URL` to the gateway's private HTTPS URL at build time. Use a firewall and TLS reverse proxy; never expose Ollama's port 11434 directly to the internet. Do not use a public GitHub Pages site as a secure police-data environment.

## Important security requirements before real use

- This starter gateway is not a substitute for departmental approval, threat modelling, penetration testing, monitoring, incident response, backups, or a formal data-retention policy.
- Supabase Auth and RLS must be correctly configured; the `profiles` table must permit a signed-in user to select their own row and must prevent users from changing their own role/approval fields.
- The current in-memory rate limiter resets on restart and is per process. Add shared rate limiting, concurrency limits, request timeouts, network controls, and operational monitoring for a multi-user deployment.
- Do not submit real case records, personal information, evidence, or confidential police information until the department has explicitly approved the infrastructure and data handling.
- AI responses are suggestions, not verified legal advice or evidence. Verify statutes and judgments using official current sources.
- No unlimited compute is promised. Local inference avoids a per-token API provider quota but is limited by your hardware, uptime, electricity, model license, and configured rate limits.
