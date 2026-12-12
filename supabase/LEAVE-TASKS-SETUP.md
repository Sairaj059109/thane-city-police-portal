# Enabling the new Leave and Tasks modules

The React UI has been committed, but these two modules require a database migration before they can save data. GitHub Pages cannot apply database migrations automatically.

## Before applying

1. Confirm this is the intended Supabase project and that the existing `public.profiles` table has `id`, `is_approved`, and `role` columns.
2. Review the SQL in `supabase/migrations/202612130001_leave_tasks.sql` with your database administrator.
3. Apply it in the Supabase SQL Editor or through your approved migration workflow.
4. Test using two approved synthetic accounts (officer and admin). Do not use real police/citizen records for testing.

## What the migration creates

- `leave_requests`: officers can submit and view their own requests; approved admins can view all requests and approve/reject them.
- `work_tasks`: approved users can create tasks; creators, assignees, and approved admins can view/update tasks allowed by row-level security. Database triggers prevent officers from changing task ownership/assignment or using another station; station scope must match the officer's profile.
- Helper functions check that the signed-in account is approved and, for admin operations, has the admin role.

The migration does **not** grant anyone admin status, approve accounts, change existing tables, create station records, or change the existing `station-files` Storage bucket policies.

## Important security limitations

- This is an initial workflow foundation, not a security certification.
- Review the existing `profiles` policies before use. The helper functions use a fixed `search_path` and are granted only to authenticated users.
- The task UI currently does not assign tasks to another user. Assignment UI and audit history are future work. Officers can update their task status and details, but ownership, assignment, and station scope are protected by database triggers.
- Leave decisions currently record the reviewer identity but do not store a reviewer note in the UI.
- File uploads remain dependent on existing Supabase Storage configuration. Verify bucket privacy and object policies before any real document is uploaded.
- Do not place sensitive operational details in task titles or descriptions.
- Keep this public GitHub Pages demo out of operational use until your department approves its hosting, identity controls, data retention, backups, incident response, and security review.

## Free hosting

GitHub Pages can host the static UI at no charge. Supabase usage and any AI gateway are separate services and may have free-tier limits. The AI module is not guaranteed to be online just because the UI builds.


## Topic PDF Library

The portal's former AI page has been replaced by a searchable, topic-based PDF library inspired by the Indus Knowledge reference.

1. Ensure the existing `station-files` bucket exists and is private.
2. Apply `supabase/migrations/202612130002_topic_pdf_storage.sql` after migration 001.
3. Inspect all existing `storage.objects` policies. PostgreSQL permissive policies combine with OR, so a broad existing policy could override the intended admin-only upload restriction. Remove or narrow any broad policy that grants unauthorised access to `topic-pdfs/`.
4. Sign in with an approved admin account, open Topic PDF Library, enter a topic, and upload a PDF up to 20 MB.
5. Test viewing/searching with an approved non-admin account, and verify that a non-admin cannot upload, replace, or delete topic PDFs.

The page creates signed links that expire after one hour. GitHub Pages does not store PDFs itself; they are stored in Supabase Storage. Do not upload confidential operational documents until your department approves the hosting and you have tested the actual Storage policies.
