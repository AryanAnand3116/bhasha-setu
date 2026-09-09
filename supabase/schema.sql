-- ============================================================
-- Bhasha Setu — Supabase schema
-- Run this in the Supabase SQL editor, then run seed.sql.
-- ============================================================

create extension if not exists "pgcrypto";

-- ── reference tables ────────────────────────────────────────

create table if not exists public.schools (
  id                text primary key,
  name              text not null,
  block             text,
  district          text not null,
  dominant_language text not null,
  students          int  default 0,
  teachers          int  default 0,
  connectivity      text check (connectivity in ('offline','intermittent','online')) default 'intermittent',
  created_at        timestamptz default now()
);

-- Mirrors auth.users; the trigger below keeps it in sync on sign-up.
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null default '',
  email         text,
  role          text not null default 'teacher' check (role in ('teacher','student','admin')),
  mother_tongue text not null default 'sat',
  school_id     text references public.schools(id),
  grade         int,
  created_at    timestamptz default now()
);

create table if not exists public.students (
  id                  text primary key,
  full_name           text not null,
  gender              text check (gender in ('M','F')),
  grade               int  not null check (grade between 1 and 5),
  school_id           text references public.schools(id) on delete cascade,
  mother_tongue       text not null,
  attendance_pct      int  check (attendance_pct between 0 and 100),
  comprehension_score int  check (comprehension_score between 0 and 100),
  hindi_readiness     int  check (hindi_readiness between 0 and 100),
  lessons_completed   int  default 0,
  last_active         timestamptz,
  guardian_phone      text,
  created_at          timestamptz default now()
);
create index if not exists students_school_idx on public.students(school_id);
create index if not exists students_grade_idx  on public.students(grade);

create table if not exists public.progress (
  id             text primary key,
  student_id     text references public.students(id) on delete cascade,
  lesson_id      text not null,
  score          int  check (score between 0 and 100),
  time_spent_min int  default 0,
  completed_at   timestamptz default now(),
  offline_sync   boolean default false
);
create index if not exists progress_student_idx on public.progress(student_id);
create index if not exists progress_lesson_idx  on public.progress(lesson_id);

-- Every translation the tool serves, so we can see which languages and which
-- classroom phrases the corpus is weakest on.
create table if not exists public.translation_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  source_lang text not null,
  target_lang text not null,
  source_text text not null,
  output_text text,
  confidence  numeric(3,2),
  engine      text default 'lexicon',
  created_at  timestamptz default now()
);

-- The human-in-the-loop corpus. This is how the tribal-language coverage grows.
create table if not exists public.corrections (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  source_text text not null,
  from_lang   text not null,
  to_lang     text not null,
  machine     text,
  suggestion  text not null,
  status      text default 'pending' check (status in ('pending','accepted','rejected')),
  reviewed_by uuid references auth.users(id),
  created_at  timestamptz default now()
);
create index if not exists corrections_status_idx on public.corrections(status);

-- ── profile bootstrap ───────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role, mother_tongue, school_id, grade)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'teacher'),
    coalesce(new.raw_user_meta_data->>'mother_tongue', 'sat'),
    new.raw_user_meta_data->>'school_id',
    nullif(new.raw_user_meta_data->>'grade', '')::int
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── row level security ──────────────────────────────────────

alter table public.profiles         enable row level security;
alter table public.schools          enable row level security;
alter table public.students         enable row level security;
alter table public.progress         enable row level security;
alter table public.translation_logs enable row level security;
alter table public.corrections      enable row level security;

-- helper: the caller's school
create or replace function public.my_school()
returns text language sql stable security definer set search_path = public as $$
  select school_id from public.profiles where id = auth.uid()
$$;

create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

-- profiles: you see and edit only your own row
drop policy if exists "own profile read"  on public.profiles;
create policy "own profile read"  on public.profiles for select using (auth.uid() = id);
drop policy if exists "own profile write" on public.profiles;
create policy "own profile write" on public.profiles for update using (auth.uid() = id);

-- schools: readable by any signed-in user (needed for the sign-up picker)
drop policy if exists "schools readable" on public.schools;
create policy "schools readable" on public.schools for select to authenticated using (true);

-- students: a teacher sees only their own school; an admin sees everything.
-- This is the policy that keeps one school's children out of another's roster.
drop policy if exists "students scoped to school" on public.students;
create policy "students scoped to school" on public.students
  for select to authenticated
  using (public.my_role() = 'admin' or school_id = public.my_school());

drop policy if exists "progress scoped to school" on public.progress;
create policy "progress scoped to school" on public.progress
  for select to authenticated
  using (
    public.my_role() = 'admin'
    or exists (
      select 1 from public.students s
      where s.id = progress.student_id and s.school_id = public.my_school()
    )
  );

drop policy if exists "progress insert" on public.progress;
create policy "progress insert" on public.progress
  for insert to authenticated with check (true);

-- logs and corrections: you write your own, admins read all
drop policy if exists "own logs" on public.translation_logs;
create policy "own logs" on public.translation_logs
  for select to authenticated using (user_id = auth.uid() or public.my_role() = 'admin');
drop policy if exists "insert logs" on public.translation_logs;
create policy "insert logs" on public.translation_logs
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "read corrections" on public.corrections;
create policy "read corrections" on public.corrections
  for select to authenticated using (true);
drop policy if exists "insert corrections" on public.corrections;
create policy "insert corrections" on public.corrections
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "review corrections" on public.corrections;
create policy "review corrections" on public.corrections
  for update to authenticated using (public.my_role() in ('teacher','admin'));
