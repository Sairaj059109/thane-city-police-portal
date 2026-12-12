# Security review before operational use

**Current status: not certified for real police data.** The public GitHub Pages site is a prototype and must not be treated as an official or secure operational police system.

## Required checks

- [ ] Review Supabase Auth settings and disable any public self-registration that is not explicitly required.
- [ ] Confirm every user has a matching `public.profiles` row and unapproved accounts cannot access protected data.
- [ ] Test `profiles` RLS: an officer cannot approve themselves, change their role, or modify another user's profile.
- [ ] Test `station_records` RLS for station-level separation, record ownership, import privileges, and status changes.
- [ ] Test the `station-files` Storage bucket: private bucket, path isolation, upload/download/delete rules, signed URL expiry.
- [ ] Apply and test the leave/task migration using two synthetic accounts, including attempts to access another user's leave request and unrelated tasks.
- [ ] Configure backups, retention, audit trails, restore testing, monitoring, and incident response.
- [ ] Obtain the department's approval for hosting, data classification, legal basis, user access, and operating procedures.

## Safe test method

Use synthetic names and records only. For each test, sign in as an approved officer, an unapproved account, and an approved administrator. Verify denied actions through the database/API—not only by hiding buttons in the UI.

## Hosting and document access
GitHub Pages hosts only the static frontend. Topic PDFs are stored in Supabase Storage; apply and test the topic PDF migration, confirm the bucket is private, and verify approved-user read and admin-only upload/update/delete permissions.

