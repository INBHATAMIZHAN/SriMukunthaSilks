create extension if not exists pgcrypto with schema extensions;

create table if not exists public.customer_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 32),
  message text not null check (char_length(message) between 5 and 1000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customer_enquiries_created_at_idx
  on public.customer_enquiries (created_at desc);

alter table public.customer_enquiries enable row level security;
revoke all on public.customer_enquiries from anon, authenticated;
grant all on public.customer_enquiries to service_role;

create table if not exists public.admin_users (
  username text primary key check (username ~ '^[A-Za-z0-9._-]{1,120}$'),
  password_hash text not null check (password_hash like '$2%'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant all on public.admin_users to service_role;

create table if not exists public.admin_sessions (
  session_hash text primary key check (session_hash ~ '^[a-f0-9]{64}$'),
  username text not null references public.admin_users (username) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists admin_sessions_expires_at_idx
  on public.admin_sessions (expires_at);

alter table public.admin_sessions enable row level security;
revoke all on public.admin_sessions from anon, authenticated;
grant all on public.admin_sessions to service_role;

create or replace function public.verify_admin_credentials(p_username text, p_password text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users as admin
    where admin.username = p_username
      and admin.is_active
      and admin.password_hash = extensions.crypt(p_password, admin.password_hash)
  );
$$;

revoke all on function public.verify_admin_credentials(text, text) from public, anon, authenticated;
grant execute on function public.verify_admin_credentials(text, text) to service_role;
