-- Allow an approved officer to delete only their own station_records entries.
-- Approved admins may delete station_records entries for administrative cleanup.
-- Table-level DELETE is granted only to authenticated users; RLS limits the rows.
-- The restrictive policy prevents older/broader permissive policies from bypassing ownership.

alter table public.station_records enable row level security;
grant delete on table public.station_records to authenticated;

drop policy if exists station_records_delete_creator_or_admin on public.station_records;
create policy station_records_delete_creator_or_admin
on public.station_records
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
  )
  and (
    created_by = auth.uid()
    or exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.is_approved = true
        and p.role = 'admin'
    )
  )
);

drop policy if exists station_records_delete_requires_creator_or_admin on public.station_records;
create policy station_records_delete_requires_creator_or_admin
on public.station_records
as restrictive
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
  )
  and (
    created_by = auth.uid()
    or exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.is_approved = true
        and p.role = 'admin'
    )
  )
);
