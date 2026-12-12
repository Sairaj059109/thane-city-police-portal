# Security review before operational use

**Current status: not certified for real police data.** The public GitHub Pages site is a prototype and must not be treated as an official or secure operational police system.

## Required checks

- [ ] Review Supabase Auth settings and disable any public self-registration that is not explicitly required.
- [ ] Confirm every user has a matching `public.profiles` row and unapproved accounts cannot access protected data.
- [ ] Test `profiles` RLS: an officer cannot approve themselves, change their role, or modify another user's profile.
- [ ] Test `station_records` RLS for station-level separation, record ownership, import privileges, and status changes.
- [ ] Test the `station-files` Storage bucket: private bucket, path isolation, upload/download/delete rules, signed URL expiry.
- [ ] Apply and test the leave/task migration using two synthetic accounts, including attempts to access another user's leave request and unrelated tasks.
- [ ] Confirm the AI gateway validates the Supabase bearer token and approved profile server-side, applies origin and rate limits, and does not log prompts or responses.
- [ ] Remove secrets from repository history and rotate any credential that was ever committed. A Supabase publishable/anon key is intended for clients but is safe only with correct RLS.
- [ ] Configure backups, retention, audit trails, restore testing, monitoring, and incident response.
- [ ] Obtain the department's approval for hosting, data classification, legal basis, user access, and operating procedures.

## Safe test method

Use synthetic names and records only. For each test, sign in as an approved officer, an unapproved account, and an approved administrator. Verify denied actions through the database/API—not only by hiding buttons in the UI.

## Hosting and AI

GitHub Pages is static hosting and does not run a persistent Node server or Ollama model. The frontend can be hosted free; a separate backend is needed for AI, and free-tier availability, limits, and uptime are not guaranteed. Do not expose a local development gateway publicly without an approved secure deployment.

The checklist is not evidence that any item has passed. Record test results and approval separately before operational use.
