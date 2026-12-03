alter table public.member_profiles
  add column if not exists phone text
  check (phone is null or char_length(phone) between 7 and 25);

create sequence if not exists public.member_number_seq start with 1;

create table if not exists public.member_memberships (
  member_id uuid primary key references auth.users(id) on delete cascade,
  member_number text not null unique,
  qr_token uuid not null unique default gen_random_uuid(),
  member_name text not null default 'BME member',
  email text,
  plan_name text not null default '',
  status text not null default 'inactive'
    check (status in ('active', 'paused', 'inactive')),
  expires_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.member_memberships
  add column if not exists member_name text not null default 'BME member',
  add column if not exists email text;

create table if not exists public.member_payments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.member_memberships(member_id) on delete cascade,
  plan_name text not null check (char_length(plan_name) between 1 and 80),
  amount_ngn integer not null check (amount_ngn between 1 and 2147483647),
  payment_method text not null check (payment_method in ('Cash', 'Bank transfer')),
  received_at timestamptz not null default now(),
  recorded_by uuid not null references auth.users(id),
  note text check (note is null or char_length(note) <= 300)
);

create index if not exists member_payments_member_received_idx
  on public.member_payments (member_id, received_at desc);

create table if not exists public.member_attendance (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.member_memberships(member_id) on delete cascade,
  workout_type text check (workout_type is null or workout_type in ('Aerobics', 'Strength training', 'Yoga', 'Running', 'Walking', 'Cycling', 'Other')),
  checked_in_at timestamptz not null default now(),
  recorded_by uuid not null references auth.users(id)
);

alter table public.member_attendance
  add column if not exists workout_type text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'member_attendance_workout_type_check'
      and conrelid = 'public.member_attendance'::regclass
  ) then
    alter table public.member_attendance
      add constraint member_attendance_workout_type_check
      check (workout_type is null or workout_type in ('Aerobics', 'Strength training', 'Yoga', 'Running', 'Walking', 'Cycling', 'Other'));
  end if;
end;
$$;

create index if not exists member_attendance_member_checked_in_idx
  on public.member_attendance (member_id, checked_in_at desc);

alter table public.member_memberships enable row level security;
alter table public.member_payments enable row level security;
alter table public.member_attendance enable row level security;

drop policy if exists "Members can view their own membership" on public.member_memberships;
create policy "Members can view their own membership"
  on public.member_memberships for select to authenticated
  using ((select auth.uid()) = member_id);

drop policy if exists "BME admins can view memberships" on public.member_memberships;
create policy "BME admins can view memberships"
  on public.member_memberships for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "BME admins can update memberships" on public.member_memberships;
create policy "BME admins can update memberships"
  on public.member_memberships for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Members can view their own payment records" on public.member_payments;
create policy "Members can view their own payment records"
  on public.member_payments for select to authenticated
  using ((select auth.uid()) = member_id);

drop policy if exists "BME admins can view member payments" on public.member_payments;
create policy "BME admins can view member payments"
  on public.member_payments for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "BME admins can record member payments" on public.member_payments;
create policy "BME admins can record member payments"
  on public.member_payments for insert to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and (select auth.uid()) = recorded_by
  );

drop policy if exists "Members can view their own attendance" on public.member_attendance;
create policy "Members can view their own attendance"
  on public.member_attendance for select to authenticated
  using ((select auth.uid()) = member_id);

drop policy if exists "BME admins can view member attendance" on public.member_attendance;
create policy "BME admins can view member attendance"
  on public.member_attendance for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "BME admins can record member attendance" on public.member_attendance;
create policy "BME admins can record member attendance"
  on public.member_attendance for insert to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and (select auth.uid()) = recorded_by
  );

grant select on public.member_memberships to authenticated;
grant update (plan_name, status, expires_at, updated_at) on public.member_memberships to authenticated;
grant select, insert on public.member_payments to authenticated;
grant select, insert on public.member_attendance to authenticated;

create or replace function public.create_member_membership()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  next_number bigint;
begin
  next_number := nextval('public.member_number_seq');
  insert into public.member_memberships (member_id, member_number, member_name, email)
  values (
    new.id,
    'BME-' || lpad(next_number::text, greatest(6, length(next_number::text)), '0'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'BME member'),
    new.email
  )
  on conflict (member_id) do nothing;
  return new;
end;
$$;

create or replace function public.sync_member_membership_identity()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.member_memberships
  set
    member_name = coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'BME member'),
    email = new.email,
    updated_at = now()
  where member_id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_assign_member_number on auth.users;
create trigger on_auth_user_created_assign_member_number
  after insert on auth.users
  for each row execute function public.create_member_membership();

drop trigger if exists on_auth_user_updated_sync_member_identity on auth.users;
create trigger on_auth_user_updated_sync_member_identity
  after update of email, raw_user_meta_data on auth.users
  for each row execute function public.sync_member_membership_identity();

do $$
declare
  existing_member record;
  next_number bigint;
begin
  for existing_member in
    select users.id, users.raw_user_meta_data, users.email
    from auth.users as users
    left join public.member_memberships as memberships on memberships.member_id = users.id
    where memberships.member_id is null
    order by users.created_at, users.id
  loop
    next_number := nextval('public.member_number_seq');
    insert into public.member_memberships (member_id, member_number, member_name, email)
    values (
      existing_member.id,
      'BME-' || lpad(next_number::text, greatest(6, length(next_number::text)), '0'),
      coalesce(nullif(trim(existing_member.raw_user_meta_data ->> 'full_name'), ''), 'BME member'),
      existing_member.email
    )
    on conflict (member_id) do nothing;
  end loop;
end;
$$;
