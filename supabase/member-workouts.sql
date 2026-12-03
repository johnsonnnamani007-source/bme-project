create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references auth.users(id) on delete cascade,
  activity text not null check (
    activity in ('Aerobics', 'Strength training', 'Yoga', 'Running', 'Walking', 'Cycling', 'Other')
  ),
  duration_seconds integer not null check (duration_seconds between 10 and 86400),
  steps integer check (steps is null or steps between 0 and 200000),
  distance_meters numeric(10, 2) check (distance_meters is null or distance_meters between 0 and 500000),
  average_heart_rate integer check (average_heart_rate is null or average_heart_rate between 30 and 250),
  notes text check (notes is null or char_length(notes) <= 500),
  route_points jsonb check (
    route_points is null or (
      jsonb_typeof(route_points) = 'array'
      and jsonb_array_length(route_points) <= 5000
    )
  ),
  created_at timestamptz not null default now()
);

alter table public.workout_sessions enable row level security;

drop policy if exists "Members can view their own workout sessions" on public.workout_sessions;
create policy "Members can view their own workout sessions"
  on public.workout_sessions for select to authenticated
  using ((select auth.uid()) = member_id);

drop policy if exists "Members can create their own workout sessions" on public.workout_sessions;
create policy "Members can create their own workout sessions"
  on public.workout_sessions for insert to authenticated
  with check ((select auth.uid()) = member_id);

drop policy if exists "Members can delete their own workout sessions" on public.workout_sessions;
create policy "Members can delete their own workout sessions"
  on public.workout_sessions for delete to authenticated
  using ((select auth.uid()) = member_id);

grant select, insert, delete on public.workout_sessions to authenticated;
