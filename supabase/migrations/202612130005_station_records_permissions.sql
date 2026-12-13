-- Repair authenticated access to station_records without granting anonymous access.
-- Review and apply this migration in the Supabase project connected to the portal.
-- Existing records are preserved.

begin;

alter table public.station_records enable row level security;

grant select, insert, update, delete on table public.station_records to authenticated;
do $$
declare
  seq_name text;
begin
  seq_name := pg_get_serial_sequence('public.station_records', 'id');
  if seq_name is not null then
    execute format('grant usage, select on sequence %s to authenticated', seq_name);
  end if;
end;
$$;

drop policy if exists "approved users read station records" on public.station_records;
create policy "approved users read station records"
on public.station_records for select to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
  )
);

drop policy if exists "approved users create station records" on public.station_records;
create policy "approved users create station records"
on public.station_records for insert to authenticated
with check (
  created_by = auth.uid()
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
      and (
        p.role = 'admin'
        or station_records.station is null
        or station_records.station = p.police_station
      )
  )
);

drop policy if exists "creators or admins update station records" on public.station_records;
create policy "creators or admins update station records"
on public.station_records for update to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
      and (station_records.created_by = auth.uid() or p.role = 'admin')
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
      and (station_records.created_by = auth.uid() or p.role = 'admin')
  )
);

drop policy if exists "creators or admins delete station records" on public.station_records;
create policy "creators or admins delete station records"
on public.station_records for delete to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
      and (station_records.created_by = auth.uid() or p.role = 'admin')
  )
);

commit;
