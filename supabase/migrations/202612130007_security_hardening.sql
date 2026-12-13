-- Security hardening: prevent profile privilege escalation and restrict admin announcements.
-- This migration preserves the existing sign-in flow and profile fields.
-- Apply to the intended Supabase project after reviewing the schema.

-- Prevent a non-admin from changing role/approval fields even if an older
-- permissive profiles UPDATE policy exists. Approved admins may manage other
-- profiles; users cannot change their own role or approval state.
create or replace function public.guard_profile_privilege_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_id uuid;
  caller_role text;
  caller_approved boolean;
  jwt_role text;
begin
  jwt_role := current_setting('request.jwt.claim.role', true);
  if jwt_role = 'service_role' then
    return new;
  end if;

  caller_id := auth.uid();
  if caller_id is null then
    raise exception 'A signed-in administrator is required to change profile privileges';
  end if;

  -- Ordinary profile edits are allowed; only protect privileged columns.
  if new.role is not distinct from old.role
     and new.is_approved is not distinct from old.is_approved then
    return new;
  end if;

  if new.id = caller_id then
    raise exception 'Users cannot change their own role or approval status';
  end if;

  select p.role, p.is_approved
    into caller_role, caller_approved
  from public.profiles p
  where p.id = caller_id;

  if caller_role = 'admin' and caller_approved is true then
    return new;
  end if;

  raise exception 'Only an approved administrator may change another profile role or approval status';
end;
$$;

drop trigger if exists guard_profile_privilege_changes on public.profiles;
create trigger guard_profile_privilege_changes
before update of role, is_approved on public.profiles
for each row
execute function public.guard_profile_privilege_changes();

-- Announcements are visible only to approved portal users. The restrictive
-- policy ensures an older permissive SELECT policy cannot expose them to
-- signed-in but unapproved accounts.
drop policy if exists "Authenticated users can read admin messages" on public.admin_messages;
create policy "Approved users can read admin messages"
on public.admin_messages
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
  )
);

drop policy if exists "admin messages require approved reader" on public.admin_messages;
create policy "admin messages require approved reader"
on public.admin_messages
as restrictive
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
  )
);

-- Publishing is limited to approved admins, even if a broad INSERT policy exists.
drop policy if exists "Only admins can publish admin messages" on public.admin_messages;
create policy "Only admins can publish admin messages"
on public.admin_messages
for insert
to authenticated
with check (
  created_by = auth.uid()
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.is_approved = true
  )
);

drop policy if exists "admin messages require admin publisher" on public.admin_messages;
create policy "admin messages require admin publisher"
on public.admin_messages
as restrictive
for insert
to authenticated
with check (
  created_by = auth.uid()
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.is_approved = true
  )
);

-- No editing/deleting announcements is implemented in the portal UI. Deny
-- those operations even if an older permissive policy accidentally exists.
drop policy if exists "admin messages cannot be updated by portal clients" on public.admin_messages;
create policy "admin messages cannot be updated by portal clients"
on public.admin_messages
as restrictive
for update
to authenticated
using (false)
with check (false);

drop policy if exists "admin messages cannot be deleted by portal clients" on public.admin_messages;
create policy "admin messages cannot be deleted by portal clients"
on public.admin_messages
as restrictive
for delete
to authenticated
using (false);
