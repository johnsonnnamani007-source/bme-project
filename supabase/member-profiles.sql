create table if not exists public.member_profiles (
  member_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 80),
  phone text check (phone is null or char_length(phone) between 7 and 25),
  age integer check (age is null or age between 13 and 120),
  sex text check (sex is null or sex in ('Female', 'Male', 'Intersex', 'Prefer not to say')),
  weight_kg numeric(5, 1) check (weight_kg is null or weight_kg between 20 and 400),
  height_cm numeric(5, 1) check (height_cm is null or height_cm between 80 and 250),
  goal text check (
    goal is null or goal in (
      'General fitness',
      'Build strength',
      'Improve endurance',
      'Improve flexibility and mobility',
      'Weight management',
      'Manage stress',
      'Other / discuss with a coach'
    )
  ),
  experience text check (experience is null or experience in ('Beginner', 'Intermediate', 'Advanced')),
  training_days integer check (training_days is null or training_days between 1 and 7),
  limitations text check (limitations is null or char_length(limitations) <= 500),
  updated_at timestamptz not null default now()
);

alter table public.member_profiles
  add column if not exists phone text
  check (phone is null or char_length(phone) between 7 and 25);

alter table public.member_profiles enable row level security;

drop policy if exists "Members can view their own training profile" on public.member_profiles;
create policy "Members can view their own training profile"
  on public.member_profiles for select to authenticated
  using ((select auth.uid()) = member_id);

drop policy if exists "BME admins can view member training profiles" on public.member_profiles;
create policy "BME admins can view member training profiles"
  on public.member_profiles for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Members can create their own training profile" on public.member_profiles;
create policy "Members can create their own training profile"
  on public.member_profiles for insert to authenticated
  with check ((select auth.uid()) = member_id);

drop policy if exists "Members can update their own training profile" on public.member_profiles;
create policy "Members can update their own training profile"
  on public.member_profiles for update to authenticated
  using ((select auth.uid()) = member_id)
  with check ((select auth.uid()) = member_id);

grant select, insert, update on public.member_profiles to authenticated;
