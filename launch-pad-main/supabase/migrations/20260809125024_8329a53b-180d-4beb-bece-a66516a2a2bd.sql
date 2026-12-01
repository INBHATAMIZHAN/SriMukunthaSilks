create table if not exists public.tryon_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  height_cm numeric,
  weight_kg numeric,
  body_shape text check (body_shape in ('hourglass','pear','apple','rectangle','inverted_triangle','not_sure')),
  bust_cm numeric,
  waist_cm numeric,
  hip_cm numeric,
  shoulder_cm numeric,
  skin_tone text,
  age_range text,
  saved_photo_path text,
  photo_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

grant select, insert, update, delete on public.tryon_profiles to authenticated;
grant all on public.tryon_profiles to service_role;

alter table public.tryon_profiles enable row level security;

create policy "Users manage their own try-on profile"
  on public.tryon_profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.tryon_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  session_id text,
  saree_id text not null,
  mode text not null check (mode in ('photo','measurements')),
  source_photo_path text,
  result_image_url text,
  status text not null default 'pending' check (status in ('pending','processing','completed','failed')),
  is_demo boolean not null default false,
  error_message text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

grant select, insert, delete on public.tryon_results to authenticated;
grant select, insert on public.tryon_results to anon;
grant all on public.tryon_results to service_role;

alter table public.tryon_results enable row level security;

create policy "Users see their own try-on results"
  on public.tryon_results
  for select
  using (auth.uid() = user_id or session_id = current_setting('request.jwt.claims', true)::json->>'session_id');

create policy "Users insert their own try-on results"
  on public.tryon_results
  for insert
  with check (true);

create policy "Users delete their own try-on results"
  on public.tryon_results
  for delete
  using (auth.uid() = user_id);

create index if not exists tryon_results_saree_idx on public.tryon_results (saree_id);
create index if not exists tryon_results_session_idx on public.tryon_results (session_id);

create policy "Users manage their own try-on photos"
  on storage.objects for all
  using (bucket_id = 'tryon-photos' and auth.uid() is not null)
  with check (bucket_id = 'tryon-photos' and auth.uid() is not null);

create policy "Read of saree reference images"
  on storage.objects for select
  using (bucket_id = 'tryon-references');

create policy "Admins manage saree reference images"
  on storage.objects for insert
  with check (bucket_id = 'tryon-references' and auth.uid() is not null);
