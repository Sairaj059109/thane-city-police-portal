-- Per-user AI connections. Secrets are encrypted by the Edge Function before storage.
create table if not exists public.user_ai_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('gemini','groq','openrouter','cloudflare','cohere','openai','anthropic','sarvam')),
  encrypted_key text not null,
  key_iv text not null,
  key_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, provider)
);
alter table public.user_ai_connections enable row level security;
revoke all on public.user_ai_connections from anon, authenticated;
-- All reads/writes must go through the authenticated Edge Function using service-role access.
create table if not exists public.user_ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  usage_date date not null default (timezone('utc', now()))::date,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, provider, usage_date)
);
alter table public.user_ai_usage enable row level security;
revoke all on public.user_ai_usage from anon, authenticated;
