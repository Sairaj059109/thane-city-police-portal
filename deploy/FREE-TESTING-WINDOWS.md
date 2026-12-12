# Free temporary AI demo on your own Windows PC

This is the practical zero-server-cost route for trying the AI Agent Centre. Your Windows PC runs Ollama and the Node gateway; a Cloudflare Quick Tunnel gives the gateway a temporary HTTPS URL. It is **not an always-on service**: the PC, Ollama, gateway and tunnel must remain running, and the tunnel URL changes when restarted.

**Do not use real police, case, citizen, personnel, evidence, or other confidential data.** This is a temporary public-internet demo, not a department-approved production environment. Only approved signed-in accounts should be allowed; do not make the gateway anonymous.

## 1. Install prerequisites on your Windows PC

Install:
- Node.js 20 or later: https://nodejs.org/
- Ollama for Windows: https://ollama.com/download
- Cloudflare Tunnel (cloudflared): https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/

Open Command Prompt and check:

    node --version
    npm --version
    ollama --version
    cloudflared --version

Download a model (this may require several GB of disk space):

    ollama pull qwen2.5:7b

Make sure Ollama is running. Depending on your installation, it may run as a background app; check that ollama list shows qwen2.5:7b.

## 2. Start the API gateway

Download the repository ZIP from GitHub and extract it, or clone the repository. Open Command Prompt in the project folder.

Set the values for this Command Prompt session. Use the actual Supabase project URL and **publishable/anon key** already used by the website; never use a service-role key:

    set SUPABASE_URL=https://YOUR-PROJECT.supabase.co
    set SUPABASE_ANON_KEY=YOUR_PUBLIC_SUPABASE_ANON_KEY
    set AI_HOST=127.0.0.1
    set AI_PORT=8787
    set OLLAMA_URL=http://127.0.0.1:11434
    set OLLAMA_MODEL=qwen2.5:7b
    set ALLOWED_ORIGINS=https://sairaj059109.github.io
    node api/server.mjs

Keep this window open. If the project uses a different Supabase project, verify it is the same project used by the frontend. Ensure Supabase RLS allows users to read only their own profiles row and prevents users from changing their own role or is_approved fields.

In a second Command Prompt, test the local health endpoint:

    curl http://127.0.0.1:8787/api/health

A health response does not prove model inference or account authorisation; those still need testing.

## 3. Start a temporary HTTPS tunnel

Open a third Command Prompt and run:

    cloudflared tunnel --url http://127.0.0.1:8787

Wait for a URL similar to https://random-words.trycloudflare.com in the output. Copy the exact HTTPS URL. Do not share terminal output containing secrets. This URL is temporary and will change when the tunnel restarts.

The tunnel exposes the gateway to the internet. Keep the authentication checks enabled, use only synthetic test data, and stop the tunnel with Ctrl+C when finished. Do not expose Ollama port 11434.

## 4. Connect the GitHub Pages frontend

In the GitHub repository:
1. Open **Settings → Secrets and variables → Actions → Variables**.
2. Create or update repository variable VITE_AI_API_URL.
3. Set its value to the exact temporary HTTPS URL from step 3 (no trailing slash).
4. Save it.
5. Open **Actions → Deploy demo to GitHub Pages → Run workflow**, select main, and run it. Alternatively, push a new commit to main to trigger a rebuild.

The website build reads VITE_AI_API_URL at build time. The variable is a URL, not a secret. Do not put API keys or tokens into VITE_* variables.

## 5. Test before sharing

1. Confirm the GitHub Pages workflow finishes successfully.
2. Open the public portal and sign in with a dedicated approved test account.
3. Open AI Agent Centre and ask a harmless question with synthetic content.
4. Confirm an actual model answer returns, not just an API health response.
5. Confirm a signed-out account and a non-approved account are rejected.

If the AI URL changes, update VITE_AI_API_URL and rebuild the Pages site. If the Windows PC sleeps, shuts down, disconnects, or any terminal closes, the AI will stop responding.

## What this free setup does not provide

- 24/7 availability or a stable hostname.
- A managed server, uptime guarantees, backups, or service monitoring.
- Security certification or departmental approval.
- A safe environment for confidential police records.
- Unlimited compute; speed depends on PC RAM/CPU/GPU and model size.

For an always-on service, a continuously running approved server is required. A public GitHub Pages site is static hosting only; the AI model is not hosted by GitHub Pages.
