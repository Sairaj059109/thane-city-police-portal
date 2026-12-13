-- Ensure the authorization helpers exist even if this migration is run by itself.
-- Matches the portal's existing approved-profile and administrator checks.
create or replace function public.portal_user_is_approved()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_approved = true and p.role in ('admin', 'officer')
  );
$$;

create or replace function public.portal_user_is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_approved = true and p.role = 'admin'
  );
$$;

revoke all on function public.portal_user_is_approved() from public, anon;
revoke all on function public.portal_user_is_admin() from public, anon;
grant execute on function public.portal_user_is_approved() to authenticated;
grant execute on function public.portal_user_is_admin() to authenticated;

-- Unified administrative workspace for station-level non-sensitive administration.
-- Apply only in the intended Supabase project after review. Never store confidential case data here.
create table if not exists public.portal_work_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('duty_roster','correspondence','personnel_training','circular','helpdesk','attendance','daily_activity','knowledge','reminder')),
  title text not null check (char_length(trim(title)) between 1 and 160),
  details text not null default '' check (char_length(details) <= 2000),
  station text not null check (char_length(trim(station)) between 1 and 160),
  assigned_to uuid references auth.users(id) on delete set null,
  due_at timestamptz,
  status text not null default 'Open' check (status in ('Open','In progress','Completed','Acknowledged','Cancelled')),
  priority text not null default 'Normal' check (priority in ('Low','Normal','High','Urgent')),
  created_by uuid not null references auth.users(id) on delete cascade,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists portal_work_items_station_created_idx on public.portal_work_items (station, created_at desc);
create index if not exists portal_work_items_category_status_idx on public.portal_work_items (category, status, due_at);
alter table public.portal_work_items enable row level security;

drop policy if exists "approved users read station work items" on public.portal_work_items;
create policy "approved users read station work items" on public.portal_work_items for select to authenticated
using (public.portal_user_is_approved() and (public.portal_user_is_admin() or station = (select p.police_station from public.profiles p where p.id = auth.uid())));

drop policy if exists "approved users create station work items" on public.portal_work_items;
create policy "approved users create station work items" on public.portal_work_items for insert to authenticated
with check (public.portal_user_is_approved() and created_by = auth.uid() and status = 'Open' and (public.portal_user_is_admin() or station = (select p.police_station from public.profiles p where p.id = auth.uid())));

drop policy if exists "approved users update station work items" on public.portal_work_items;
create policy "approved users update station work items" on public.portal_work_items for update to authenticated
using (public.portal_user_is_approved() and (public.portal_user_is_admin() or (station = (select p.police_station from public.profiles p where p.id = auth.uid()) and (created_by = auth.uid() or assigned_to = auth.uid()))))
with check (public.portal_user_is_approved() and (public.portal_user_is_admin() or (station = (select p.police_station from public.profiles p where p.id = auth.uid()) and (created_by = auth.uid() or assigned_to = auth.uid()))));

drop policy if exists "creators or admins delete station work items" on public.portal_work_items;
create policy "creators or admins delete station work items" on public.portal_work_items for delete to authenticated
using (
  public.portal_user_is_approved()
  and (
    public.portal_user_is_admin()
    or (created_by = auth.uid() and station = (select p.police_station from public.profiles p where p.id = auth.uid()))
  )
);

create or replace function public.guard_portal_work_item_changes()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.created_by <> auth.uid() or new.status <> 'Open' then raise exception 'Work items must be created by the signed-in user with Open status'; end if;
    if not public.portal_user_is_admin() and new.station is distinct from (select p.police_station from public.profiles p where p.id = auth.uid()) then raise exception 'Officers may create records only for their own station'; end if;
    new.updated_at := now(); return new;
  end if;
  if new.created_by is distinct from old.created_by or new.station is distinct from old.station or new.created_at is distinct from old.created_at then raise exception 'Creator, station, and creation time cannot be changed'; end if;
  if not public.portal_user_is_admin() and (new.assigned_to is distinct from old.assigned_to or new.category is distinct from old.category or new.priority is distinct from old.priority) then raise exception 'Only administrators may change assignment, category, or priority'; end if;
  new.updated_at := now(); return new;
end;
$$;
drop trigger if exists guard_portal_work_item_changes on public.portal_work_items;
create trigger guard_portal_work_item_changes before insert or update on public.portal_work_items for each row execute function public.guard_portal_work_item_changes();

create table if not exists public.portal_work_item_acknowledgements (
  item_id uuid not null references public.portal_work_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  acknowledged_at timestamptz not null default now(),
  primary key (item_id, user_id)
);
alter table public.portal_work_item_acknowledgements enable row level security;
drop policy if exists "approved users read own acknowledgements" on public.portal_work_item_acknowledgements;
create policy "approved users read own acknowledgements" on public.portal_work_item_acknowledgements for select to authenticated
using (public.portal_user_is_approved() and (user_id = auth.uid() or public.portal_user_is_admin()));
drop policy if exists "approved users acknowledge station circulars" on public.portal_work_item_acknowledgements;
create policy "approved users acknowledge station circulars" on public.portal_work_item_acknowledgements for insert to authenticated
with check (public.portal_user_is_approved() and user_id = auth.uid() and exists (select 1 from public.portal_work_items w where w.id = item_id and w.category = 'circular' and (public.portal_user_is_admin() or w.station = (select p.police_station from public.profiles p where p.id = auth.uid()))));
drop policy if exists "users may update own acknowledgement time" on public.portal_work_item_acknowledgements;
create policy "users may update own acknowledgement time" on public.portal_work_item_acknowledgements for update to authenticated
using (public.portal_user_is_approved() and user_id = auth.uid()) with check (public.portal_user_is_approved() and user_id = auth.uid());
grant select, insert, update, delete on public.portal_work_items to authenticated;
grant select, insert, update on public.portal_work_item_acknowledgements to authenticated;

-- Immutable audit history for creates and updates in the administrative workspace.
create table if not exists public.portal_work_item_audit (
  id bigint generated always as identity primary key,
  item_id uuid not null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  before_row jsonb,
  after_row jsonb,
  created_at timestamptz not null default now()
);
create index if not exists portal_work_item_audit_item_created_idx on public.portal_work_item_audit (item_id, created_at desc);
alter table public.portal_work_item_audit enable row level security;
drop policy if exists "admins read work item audit" on public.portal_work_item_audit;
create policy "admins read work item audit" on public.portal_work_item_audit for select to authenticated
using (public.portal_user_is_admin());
revoke all on public.portal_work_item_audit from anon, authenticated;
grant select on public.portal_work_item_audit to authenticated;

alter table public.portal_work_item_audit drop constraint if exists portal_work_item_audit_action_check;
alter table public.portal_work_item_audit add constraint portal_work_item_audit_action_check check (action in ('INSERT','UPDATE','DELETE'));

create or replace function public.log_portal_work_item_change()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    insert into public.portal_work_item_audit (item_id, actor_id, action, before_row)
    values (old.id, auth.uid(), 'DELETE', to_jsonb(old));
    return old;
  end if;
  if tg_op = 'INSERT' then
    insert into public.portal_work_item_audit (item_id, actor_id, action, after_row)
    values (new.id, auth.uid(), 'INSERT', to_jsonb(new));
    return new;
  end if;
  insert into public.portal_work_item_audit (item_id, actor_id, action, before_row, after_row)
  values (new.id, auth.uid(), 'UPDATE', to_jsonb(old), to_jsonb(new));
  return new;
end;
$$;
drop trigger if exists log_portal_work_item_change on public.portal_work_items;
create trigger log_portal_work_item_change after insert or update or delete on public.portal_work_items
for each row execute function public.log_portal_work_item_change();
