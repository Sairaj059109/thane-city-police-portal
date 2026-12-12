# Public HTTPS gateway for the local Ollama model

This deployment keeps the model and API on a server you control while allowing the static website to reach the API over HTTPS. It is a deployment template, not a production certification.

## Architecture

- Caddy publishes ports 80/443 and obtains/renews TLS certificates for your domain.
- The Node API and Ollama are only on a private Docker network; neither API port 8787 nor Ollama port 11434 is published to the host.
- The API verifies each Supabase bearer session and checks the caller's approved profile before running a prompt.
- The browser origin is restricted by `ALLOWED_ORIGINS`. The gateway has a per-user starter rate limit.

## You need

1. A Linux server/VPS with Docker Engine and Docker Compose plugin, sufficient RAM for the chosen model, and a public IP.
2. A domain/subdomain you control with its DNS A/AAAA record pointing to that server.
3. Firewall rules allowing inbound TCP 80/443 only (plus SSH restricted to your own IP); do not expose ports 11434 or 8787.
4. A correctly configured Supabase project and RLS. The `profiles` table must let a signed-in user read their own profile and must prevent users from changing `role` or `is_approved` themselves.

## Deploy

Run these commands on the Linux server after installing Git, Docker, and the Compose plugin:

```sh
git clone https://github.com/Sairaj059109/thane-city-police-portal.git
cd thane-city-police-portal
cp deploy/.env.example deploy/.env
nano deploy/.env
```

Edit `deploy/.env`:
- Set `AI_DOMAIN` to your actual DNS name, not `ai.example.com`.
- Set `TLS_EMAIL` to an email you control.
- Keep `ALLOWED_ORIGINS=https://sairaj059109.github.io` for the existing GitHub Pages frontend, unless the frontend domain changes.
- Set the real Supabase project URL and publishable/anon key. Do not use a service-role key.
- Do not upload or commit `deploy/.env`.

Then start the services and download the model:

```sh
docker compose --env-file deploy/.env -f deploy/compose.yaml up -d --build
docker compose --env-file deploy/.env -f deploy/compose.yaml exec ollama ollama pull qwen2.5:7b
```

Check service logs and the HTTPS health endpoint:

```sh
docker compose --env-file deploy/.env -f deploy/compose.yaml ps
docker compose --env-file deploy/.env -f deploy/compose.yaml logs --tail=100 api caddy ollama
curl -fsS https://YOUR_AI_DOMAIN/api/health
```

Replace `YOUR_AI_DOMAIN` with the actual hostname. A healthy response only confirms the API process responds; it does not prove model inference or Supabase authorisation works. Test a real chat with an approved test account and synthetic, non-sensitive data before announcing availability.

## Connect the website

In GitHub repository Settings → Secrets and variables → Actions → Variables, create/update:
- `VITE_AI_API_URL` = `https://YOUR_AI_DOMAIN`

The existing Pages workflow reads this variable at build time. Push a commit or manually rerun the Pages workflow to rebuild the static frontend. If the variable is absent, the browser uses its local-development default and will not reach the server.

## Before real operational use

Public HTTPS availability is not permission to process police data. This starter project is a public demo and is not an official police system. It uses a simple in-memory rate limiter and has not had a security audit, penetration test, multi-user load test, or formal operational approval. Use only synthetic data until the department approves the server, access policy, retention, logging, incident response, backup and recovery, and model evaluation. Restrict AI access to approved officer accounts; do not enable anonymous AI use. The model can hallucinate legal authorities and does not search live case-law databases.

For production, add a shared rate limiter and concurrency limits, monitoring/alerts without prompt content, server patching, backup/restore tests, and a documented privacy/retention policy. Consider private VPN-only access instead of a public API if departmental policy requires it.
