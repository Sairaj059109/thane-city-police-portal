-- Thane City Police Portal: optional leave and task workflow tables.
-- Apply only in the intended Supabase project after reviewing access rules.
-- This does not modify existing police records or the existing station-files bucket.

create or replace function public.portal_user_is_approved()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role in ('admin', 'officer')
  );
$$;

create or replace function public.portal_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_approved = true
      and p.role = 'admin'
  );
$$;

revoke all on function public.portal_user_is_approved() from public;
revoke all on function public.portal_user_is_admin() from public;
grant execute on function public.portal_user_is_approved() to authenticated;
grant execute on function public.portal_user_is_admin() to authenticated;

create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  leave_type text not null check (leave_type in ('Casual leave', 'Earned leave', 'Medical leave', 'Other')),
  start_date date not null,
  end_date date not null,
  reason text not null check (char_length(trim(reason)) between 1 and 1000),
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  reviewer_id uuid references auth.users(id) on delete set null,
  reviewer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leave_dates_ordered check (end_date >= start_date)
);

create index if not exists leave_requests_user_created_idx
  on public.leave_requests (user_id, created_at desc);
create index if not exists leave_requests_status_idx
  on public.leave_requests (status, created_at desc);

alter table public.leave_requests enable row level security;

drop policy if exists "approved users read own leave or admin reads all" on public.leave_requests;
create policy "approved users read own leave or admin reads all"
on public.leave_requests for select to authenticated
using (
  public.portal_user_is_approved()
  and (user_id = auth.uid() or public.portal_user_is_admin())
);

drop policy if exists "approved users submit own pending leave" on public.leave_requests;
create policy "approved users submit own pending leave"
on public.leave_requests for insert to authenticated
with check (
  public.portal_user_is_approved()
  and user_id = auth.uid()
  and status = 'Pending'
  and reviewer_id is null
);

drop policy if exists "admins review leave requests" on public.leave_requests;
create policy "admins review leave requests"
on public.leave_requests for update to authenticated
using (public.portal_user_is_admin())
with check (public.portal_user_is_admin());

create table if not exists public.work_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  due_date date,
  priority text not null default 'Normal' check (priority in ('Low', 'Normal', 'High')),
  status text not null default 'Open' check (status in ('Open', 'In progress', 'Completed', 'Cancelled')),
  created_by uuid not null references auth.users(id) on delete cascade,
  assigned_to uuid references auth.users(id) on delete set null,
  station text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists work_tasks_creator_idx
  on public.work_tasks (created_by, created_at desc);
create index if not exists work_tasks_assignee_idx
  on public.work_tasks (assigned_to, due_date);

alter table public.work_tasks enable row level security;

drop policy if exists "approved users read tasks they own or are assigned" on public.work_tasks;
create policy "approved users read tasks they own or are assigned"
on public.work_tasks for select to authenticated
using (
  public.portal_user_is_approved()
  and (created_by = auth.uid() or assigned_to = auth.uid() or public.portal_user_is_admin())
);

drop policy if exists "approved users create own tasks" on public.work_tasks;
create policy "approved users create own tasks"
on public.work_tasks for insert to authenticated
with check (
  public.portal_user_is_approved()
  and created_by = auth.uid()
);

drop policy if exists "task owner assignee or admin updates tasks" on public.work_tasks;
create policy "task owner assignee or admin updates tasks"
on public.work_tasks for update to authenticated
using (
  public.portal_user_is_approved()
  and (created_by = auth.uid() or assigned_to = auth.uid() or public.portal_user_is_admin())
)
with check (
  public.portal_user_is_approved()
  and (created_by = auth.uid() or assigned_to = auth.uid() or public.portal_user_is_admin())
);

grant select, insert, update on public.leave_requests to authenticated;
grant select, insert, update on public.work_tasks to authenticated;
