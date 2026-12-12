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

-- IMPORTANT: Storage policies are combined with existing policies. Review existing
-- policies on storage.objects for broad permissive rules that may allow access to
-- topic-pdfs despite these policies. Test with an approved non-admin account.
