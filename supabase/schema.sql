-- ============================================================================
-- SKEMA DATABASE SUPABASE (POSTGRESQL) — TOEFL E-LEARNING & CERTIFICATION
-- Lengkap Fase 1–3: Auth, Progres Belajar, Riwayat Skor, Sertifikat & Pembayaran
-- Jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. PROFIL PENGGUNA
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default 'Peserta TOEFL',
  role text not null default 'student' check (role in ('student', 'admin')),
  institution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. PROGRES BELAJAR PERSONAL
create table if not exists public.learning_progress (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  target_score integer not null default 550,
  preferred_learn_style text not null default 'formula',
  module_mastery jsonb not null default '{}'::jsonb,
  mistake_bank jsonb not null default '[]'::jsonb,
  ci_user_answers jsonb not null default '{}'::jsonb,
  reading_mini_quiz jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. RIWAYAT LATIHAN & SIMULASI SKOR TOEFL
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  set_id text not null,
  title text not null,
  section text not null,
  mode text not null default 'practice',
  raw_correct integer not null default 0,
  total_questions integer not null default 0,
  accuracy_pct integer not null default 0,
  converted_score integer not null default 0,
  listening_scaled integer,
  structure_scaled integer,
  reading_scaled integer,
  total_toefl_score integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_exam_attempts_user_date
  on public.exam_attempts (user_id, created_at desc);

-- 4. SERTIFIKAT & ORDER PEMBAYARAN (FASE 3)
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_number text unique not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  attempt_id uuid references public.exam_attempts(id) on delete set null,
  participant_name text not null,
  listening_score integer not null,
  structure_score integer not null,
  reading_score integer not null,
  total_score integer not null,
  cefr_level text not null,
  status text not null default 'locked' check (status in ('locked', 'paid', 'revoked')),
  issued_at timestamptz not null default now()
);

create table if not exists public.certificate_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  certificate_id uuid not null references public.certificates(id) on delete cascade,
  amount_idr integer not null default 50000,
  payment_method text not null default 'qris_manual',
  payment_note text,
  payment_proof_url text,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'verified', 'rejected')),
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.learning_progress enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.certificates enable row level security;
alter table public.certificate_orders enable row level security;

-- PROFILES
drop policy if exists "Users view own profile or admin views all" on public.profiles;
create policy "Users view own profile or admin views all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- LEARNING PROGRESS
drop policy if exists "Users manage own progress" on public.learning_progress;
create policy "Users manage own progress"
  on public.learning_progress for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- EXAM ATTEMPTS
drop policy if exists "Users view own attempts or admin views all" on public.exam_attempts;
create policy "Users view own attempts or admin views all"
  on public.exam_attempts for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users insert own attempts" on public.exam_attempts;
create policy "Users insert own attempts"
  on public.exam_attempts for insert
  with check (auth.uid() = user_id);

-- CERTIFICATES
drop policy if exists "Public verify paid certificates or owner/admin views" on public.certificates;
create policy "Public verify paid certificates or owner/admin views"
  on public.certificates for select
  using (status = 'paid' or auth.uid() = user_id or public.is_admin());

drop policy if exists "Users insert own locked certificate" on public.certificates;
create policy "Users insert own locked certificate"
  on public.certificates for insert
  with check (auth.uid() = user_id and status = 'locked');

drop policy if exists "Users update own locked certificate name" on public.certificates;
create policy "Users update own locked certificate name"
  on public.certificates for update
  using (auth.uid() = user_id and status = 'locked')
  with check (auth.uid() = user_id and status = 'locked');

drop policy if exists "Admin manages certificates" on public.certificates;
create policy "Admin manages certificates"
  on public.certificates for all
  using (public.is_admin())
  with check (public.is_admin());

-- CERTIFICATE ORDERS
drop policy if exists "Users view own orders or admin views all" on public.certificate_orders;
create policy "Users view own orders or admin views all"
  on public.certificate_orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users create own orders" on public.certificate_orders;
create policy "Users create own orders"
  on public.certificate_orders for insert
  with check (auth.uid() = user_id);

drop policy if exists "Admin updates orders" on public.certificate_orders;
create policy "Admin updates orders"
  on public.certificate_orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- CARA MENJADIKAN AKUN ANDA SEBAGAI ADMIN:
-- update public.profiles set role = 'admin' where email = 'email-anda@gmail.com';
-- ============================================================================
