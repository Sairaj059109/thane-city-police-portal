-- Allow the uploader of an ordinary station-files object, or an approved admin, to delete it.
-- Uses the existing profiles table directly; no helper functions are required.
-- Topic PDFs remain admin-managed by the existing 202612130002_topic_pdf_storage.sql rules.
-- RLS is retained; no public or anonymous delete access is granted.

drop policy if exists "station file owners or admins delete files" on storage.objects;
create policy "station file owners or admins delete files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'station-files'
  and name not like 'topic-pdfs/%'
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and (
        owner_id = auth.uid()::text
        or p.role = 'admin'
      )
  )
);

-- Restrictive guard prevents broader permissive policies from allowing a user
-- to delete another uploader's station-files object. Topic PDFs remain governed
-- by the existing admin-only policy.
drop policy if exists "station file deletion requires owner or admin" on storage.objects;
create policy "station file deletion requires owner or admin"
on storage.objects as restrictive for delete to authenticated
using (
  bucket_id <> 'station-files'
  or name like 'topic-pdfs/%'
  or exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and (
        owner_id = auth.uid()::text
        or p.role = 'admin'
      )
  )
);
