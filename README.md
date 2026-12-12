# Thane City Police Operations Portal — Public Demo

A responsive React + TypeScript starter website for exploring a proposed police-station operations platform. **This repository is a public UI prototype, not an official Maharashtra Police system.**

## Safety and scope

- This repository is a public demo/prototype, not an official Maharashtra Police system or an approved operational environment.
- Dashboard metrics remain unavailable until connected to verified data; module navigation and checklists are not proof of live operational data.
- The Leave and Tasks UI has been added, but saving requires the reviewed SQL migration in `supabase/migrations/202612130001_leave_tasks.sql` to be applied to the intended Supabase project.
- The security page is a manual review checklist, not an automated security audit. Existing `profiles`, `station_records`, and Storage RLS policies must be independently reviewed and tested.
- The Document Vault depends on Supabase Storage configuration. Do not upload confidential documents until bucket privacy and object policies are verified.
- The AI Agent Centre needs a separately configured gateway and approved profile. A successful static website build does not mean the AI service is running.
- Does not connect to CCTNS, ICJS, police databases, citizen services, or any government system.
- Legal library cards are a small catalogue with links to official sources, not a complete or authoritative law database.
- Do not enter real complaints, names, phone numbers, addresses, evidence, personnel data, or confidential information.
- Do not present the public demo as an official government service or use it for operational decisions.

## Requirements

- Node.js 20 LTS or later (Node.js 20+ recommended)
- npm (included with Node.js)
- Git (optional, for GitHub publishing)

Check installation:

```cmd
node --version
npm --version
git --version
```

## Run locally on Windows 10/11

1. Extract the ZIP to a folder, for example `C:\Projects\thane-city-police-portal`.
2. Open Command Prompt in that folder.
3. Install dependencies and start the local dev server:

```cmd
npm install
npm run dev
```

4. Open the local URL shown by Vite (normally `http://127.0.0.1:5173/`).
5. To verify a production build:

```cmd
npm run build
npm run preview
```

The production output is written to `dist/`.

## Publish the public demo on GitHub Pages

1. Create a new **public** GitHub repository, e.g. `thane-city-police-portal`.
2. Upload the project source files (do not upload `node_modules` or `.env`).
3. In the repository, open **Settings → Pages** and configure deployment using **GitHub Actions**.
4. Add the workflow below as `.github/workflows/deploy.yml`, commit, and push to the default branch.
5. Open **Actions** and wait for the Pages workflow to finish; then open **Settings → Pages** for the published URL.

```yaml
name: Deploy demo to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Because the Vite `base` is set to `./`, this build is intended to work from a project repository path as well as a root path. GitHub Pages is static hosting only.

## Local AI Agent Centre\n\nThe AI Agent Centre now includes a chat interface and six focused agents. It sends requests to the Node gateway in `api/server.mjs`, which validates the user's Supabase session and approved profile before calling Ollama. The browser does not call Ollama directly. The default browser gateway URL is `http://127.0.0.1:8787`; for a multi-user deployment, configure `VITE_AI_API_URL` to the approved private HTTPS gateway and restrict `ALLOWED_ORIGINS`.\n\nFollow `api/README.md` for setup and security limitations. Local models do not have unlimited compute: throughput depends on hardware and uptime, and the starter gateway limits requests. Do not enter real police or personal data until the department has approved the system. GitHub Pages is static hosting and is not itself a secure police-data environment.\n\n## Implemented in v0.1.0

- Responsive dashboard and sidebar navigation.
- English/Marathi UI toggle.
- Synthetic complaint list, filters, search, and record detail modal.
- Small legal-source catalogue and client-side keyword search.
- AI agent selection and clearly labelled sample response.
- Sample investigation checklist with session-only checkboxes.
- Mock screens for registers, patrol, personnel, court compliance, document vault, integrations, and admin/audit.
- Public demo disclaimers throughout relevant modules.

## Not implemented yet

- Real login, password reset, MFA, session security, and role enforcement.
- Database, server API, secure file storage, backups, or offline sync.
- Complete legal corpus, official judgment ingestion, citation validation, or legal RAG.
- Department-approved deployment and security review for the local AI gateway; see `api/README.md`.
- CCTNS/ICJS or any police/government system integration.
- Digital signatures, official register workflows, or production audit logs.
- Security review, departmental approval, penetration testing, and production readiness.

## Suggested next milestones

1. Confirm workflow requirements with authorised Maharashtra Police stakeholders.
2. Build a separate backend with server-side authentication, least-privilege roles, encrypted storage, audit logging, backup/restore, and retention controls.
3. Create a versioned legal corpus from official sources with source citations and update monitoring.
4. Add AI only behind a controlled server-side gateway; never put API keys in browser code or `VITE_*` variables.
5. Implement government connectors only after written approval and official interface documentation.
6. Conduct privacy, security, legal, accessibility, and operational acceptance testing before any real-world deployment.

## Technology

- Vite + React + TypeScript
- Lucide React icons
- CSS responsive layout
- No backend and no API secrets required
