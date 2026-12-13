-- Administrator announcements shown in the portal notification bell.
create table if not exists public.admin_messages (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 140),
  message text not null check (char_length(trim(message)) between 1 and 2000),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

alter table public.admin_messages enable row level security;

drop policy if exists "Authenticated users can read admin messages" on public.admin_messages;
create policy "Authenticated users can read admin messages"
  on public.admin_messages for select
  to authenticated
  using (true);

drop policy if exists "Only admins can publish admin messages" on public.admin_messages;
create policy "Only admins can publish admin messages"
  on public.admin_messages for insert
  to authenticated
  with check (
    created_by = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
        and p.is_approved = true
    )
  );

do $$
begin
  alter publication supabase_realtime add table public.admin_messages;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
