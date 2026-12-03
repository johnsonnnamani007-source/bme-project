create table if not exists public.class_bookings (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references auth.users(id) on delete cascade,
  class_name text not null check (class_name in ('Aerobics', 'Strength training', 'Yoga', 'BME Talks')),
  class_date date not null,
  created_at timestamptz not null default now(),
  unique (member_id, class_name, class_date)
);

alter table public.class_bookings enable row level security;

drop policy if exists "Members can view their own class bookings" on public.class_bookings;
create policy "Members can view their own class bookings"
  on public.class_bookings for select to authenticated
  using ((select auth.uid()) = member_id);

drop policy if exists "Members can create their own class bookings" on public.class_bookings;
create policy "Members can create their own class bookings"
  on public.class_bookings for insert to authenticated
  with check ((select auth.uid()) = member_id);

drop policy if exists "Members can cancel their own class bookings" on public.class_bookings;
create policy "Members can cancel their own class bookings"
  on public.class_bookings for delete to authenticated
  using ((select auth.uid()) = member_id);

grant select, insert, delete on public.class_bookings to authenticated;

create table if not exists public.progress_entries (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references auth.users(id) on delete cascade,
  activity text not null check (activity in ('Aerobics', 'Strength training', 'Yoga', 'BME Talks')),
  entry_date date not null,
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now()
);

alter table public.progress_entries enable row level security;

drop policy if exists "Members can view their own progress" on public.progress_entries;
create policy "Members can view their own progress"
  on public.progress_entries for select to authenticated
  using ((select auth.uid()) = member_id);

drop policy if exists "Members can create their own progress" on public.progress_entries;
create policy "Members can create their own progress"
  on public.progress_entries for insert to authenticated
  with check ((select auth.uid()) = member_id);

drop policy if exists "Members can delete their own progress" on public.progress_entries;
create policy "Members can delete their own progress"
  on public.progress_entries for delete to authenticated
  using ((select auth.uid()) = member_id);

grant select, insert, delete on public.progress_entries to authenticated;
