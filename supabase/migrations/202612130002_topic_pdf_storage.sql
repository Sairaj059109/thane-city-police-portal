-- Topic PDF library storage rules.
-- Apply after 202612130001_leave_tasks.sql in the intended Supabase project.
-- These policies do not make other station-files paths public.
drop policy if exists "approved users read topic PDFs" on storage.objects;
create policy "approved users read topic PDFs"
on storage.objects for select to authenticated
using (
  bucket_id = 'station-files'
  and name like 'topic-pdfs/%'
  and public.portal_user_is_approved()
);

drop policy if exists "admins upload topic PDFs" on storage.objects;
create policy "admins upload topic PDFs"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'station-files'
  and name like 'topic-pdfs/%'
  and public.portal_user_is_admin()
);

drop policy if exists "admins update topic PDFs" on storage.objects;
create policy "admins update topic PDFs"
on storage.objects for update to authenticated
using (
  bucket_id = 'station-files'
  and name like 'topic-pdfs/%'
  and public.portal_user_is_admin()
)
with check (
  bucket_id = 'station-files'
  and name like 'topic-pdfs/%'
  and public.portal_user_is_admin()
);

drop policy if exists "admins delete topic PDFs" on storage.objects;
create policy "admins delete topic PDFs"
on storage.objects for delete to authenticated
using (
  bucket_id = 'station-files'
  and name like 'topic-pdfs/%'
  and public.portal_user_is_admin()
);

-- Restrictive guardrails ensure broader pre-existing permissive policies cannot
-- bypass the intended rules for this folder. Other bucket paths are unaffected.
drop policy if exists "topic PDFs require approved reader" on storage.objects;
create policy "topic PDFs require approved reader"
on storage.objects as restrictive for select to authenticated
using (
  bucket_id <> 'station-files'
  or name not like 'topic-pdfs/%'
  or public.portal_user_is_approved()
);

drop policy if exists "topic PDFs require admin upload" on storage.objects;
create policy "topic PDFs require admin upload"
on storage.objects as restrictive for insert to authenticated
with check (
  bucket_id <> 'station-files'
  or name not like 'topic-pdfs/%'
  or public.portal_user_is_admin()
);

drop policy if exists "topic PDFs require admin update" on storage.objects;
create policy "topic PDFs require admin update"
on storage.objects as restrictive for update to authenticated
using (
  bucket_id <> 'station-files'
  or name not like 'topic-pdfs/%'
  or public.portal_user_is_admin()
)
with check (
  bucket_id <> 'station-files'
  or name not like 'topic-pdfs/%'
  or public.portal_user_is_admin()
);

drop policy if exists "topic PDFs require admin delete" on storage.objects;
create policy "topic PDFs require admin delete"
on storage.objects as restrictive for delete to authenticated
using (
  bucket_id <> 'station-files'
  or name not like 'topic-pdfs/%'
  or public.portal_user_is_admin()
);

-- Test with an approved non-admin account and an unapproved account. Ensure
-- the existing Storage policies permit normal approved users to list/read this
-- folder but do not grant public or unauthorised access.
