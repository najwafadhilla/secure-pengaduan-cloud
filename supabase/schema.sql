-- SIPMAS Cloud Secure - Supabase PostgreSQL Schema
-- Jalankan file ini di Supabase SQL Editor.

create extension if not exists pgcrypto;

-- =============================
-- 1. TABLES
-- =============================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text not null,
  phone text,
  role text not null default 'citizen' check (role in ('citizen', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 150),
  category text not null check (category in ('Infrastruktur', 'Kesehatan', 'Keamanan', 'Lingkungan', 'Administrasi', 'Lainnya')),
  description text not null check (char_length(description) between 20 and 2000),
  location text check (location is null or char_length(location) <= 200),
  priority text not null default 'normal' check (priority in ('rendah', 'normal', 'tinggi')),
  status text not null default 'diajukan' check (status in ('diajukan', 'diproses', 'selesai', 'ditolak')),
  attachment_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  admin_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 5 and 1200),
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip_note text,
  created_at timestamptz not null default now()
);

-- =============================
-- 2. UPDATED_AT TRIGGER
-- =============================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_complaints_updated_at on public.complaints;
create trigger set_complaints_updated_at
before update on public.complaints
for each row execute function public.set_updated_at();

-- =============================
-- 3. AUTO PROFILE AFTER SIGNUP
-- =============================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'Pengguna Baru'),
    new.raw_user_meta_data->>'phone',
    'citizen'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- =============================
-- 4. ROLE HELPER
-- =============================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- =============================
-- 5. ROW LEVEL SECURITY
-- =============================

alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
alter table public.responses enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles policies
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles
for select
to authenticated
using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own_limited" on public.profiles;
create policy "profiles_update_own_limited"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id and role = 'citizen');

-- Complaints policies
drop policy if exists "complaints_insert_own" on public.complaints;
create policy "complaints_insert_own"
on public.complaints
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "complaints_select_own_or_admin" on public.complaints;
create policy "complaints_select_own_or_admin"
on public.complaints
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "complaints_update_admin_only" on public.complaints;
create policy "complaints_update_admin_only"
on public.complaints
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Responses policies
drop policy if exists "responses_select_related" on public.responses;
create policy "responses_select_related"
on public.responses
for select
to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.complaints c
    where c.id = responses.complaint_id
      and c.user_id = auth.uid()
  )
);

drop policy if exists "responses_insert_admin_only" on public.responses;
create policy "responses_insert_admin_only"
on public.responses
for insert
to authenticated
with check (public.is_admin() and admin_id = auth.uid());

-- Audit log policies
drop policy if exists "audit_logs_insert_own" on public.audit_logs;
create policy "audit_logs_insert_own"
on public.audit_logs
for insert
to authenticated
with check (actor_id = auth.uid());

drop policy if exists "audit_logs_select_admin_or_own" on public.audit_logs;
create policy "audit_logs_select_admin_or_own"
on public.audit_logs
for select
to authenticated
using (public.is_admin() or actor_id = auth.uid());

-- =============================
-- 6. STORAGE BUCKET + POLICIES
-- =============================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'complaint-files',
  'complaint-files',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "complaint_files_insert_own_folder" on storage.objects;
create policy "complaint_files_insert_own_folder"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'complaint-files'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "complaint_files_select_own_or_admin" on storage.objects;
create policy "complaint_files_select_own_or_admin"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'complaint-files'
  and (
    auth.uid()::text = split_part(name, '/', 1)
    or public.is_admin()
  )
);

-- =============================
-- 7. INDEXES
-- =============================

create index if not exists idx_complaints_user_id on public.complaints(user_id);
create index if not exists idx_complaints_status on public.complaints(status);
create index if not exists idx_complaints_created_at on public.complaints(created_at desc);
create index if not exists idx_responses_complaint_id on public.responses(complaint_id);
create index if not exists idx_audit_logs_actor_id on public.audit_logs(actor_id);
create index if not exists idx_audit_logs_created_at on public.audit_logs(created_at desc);

-- =============================
-- 8. DEMO ADMIN HELPER
-- =============================
-- Setelah register satu akun admin, jalankan salah satu contoh berikut dengan email kamu:
-- update public.profiles set role = 'admin' where email = 'admin@example.com';
