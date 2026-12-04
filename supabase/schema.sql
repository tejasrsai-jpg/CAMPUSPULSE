-- ============================================================================
-- CampusPulse PostgreSQL Schema, RLS Policies, Triggers & Realtime Setup
-- Run this script in your Supabase SQL Editor to initialize the database.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  avatar_url text default null,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

-- 2. RESOURCES
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  description text not null default '',
  category text not null check (category in ('Libraries & Study', 'Computer Labs', 'Dining & Commons', 'Student Services')),
  location text not null,
  total_capacity integer not null check (total_capacity > 0 and total_capacity <= 10000),
  current_occupancy integer not null default 0 check (current_occupancy >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint chk_occupancy_within_capacity check (current_occupancy <= total_capacity)
);

create index if not exists idx_resources_active_category on public.resources(is_active, category);

-- 3. REPORTS
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  occupancy_level integer not null check (occupancy_level between 0 and 100),
  estimated_wait_time integer not null default 0 check (estimated_wait_time between 0 and 120),
  availability_status text not null check (availability_status in ('Available', 'Moderately Occupied', 'Crowded', 'Full')),
  description text check (description is null or char_length(description) <= 400),
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_resource_created on public.reports(resource_id, created_at desc);
create index if not exists idx_reports_user_created on public.reports(user_id, created_at desc);

-- 4. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_read on public.notifications(user_id, is_read, created_at desc);

-- 5. RESOURCE HISTORY
create table if not exists public.resource_history (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources(id) on delete cascade,
  occupancy integer not null check (occupancy between 0 and 100),
  recorded_at timestamptz not null default now()
);

create index if not exists idx_history_resource_recorded on public.resource_history(resource_id, recorded_at desc);

-- ============================================================================
-- SECURITY HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Automatically provision a student profile on signup (never grants admin via signup)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  derived_name text;
begin
  derived_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    split_part(coalesce(new.email, 'Student'), '@', 1)
  );

  insert into public.profiles (id, full_name, email, role, avatar_url)
  values (new.id, derived_name, lower(new.email), 'student', null)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-admin users from escalating their own role
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only administrators may modify user roles.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

-- Validate report rate limits, recompute time-weighted resource occupancy, log history & notify
create or replace function public.handle_report_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
  weighted_sum numeric := 0;
  weight_total numeric := 0;
  rec record;
  age_minutes numeric;
  w numeric;
  res_cap integer;
  res_name text;
  computed_pct integer;
  computed_occ integer;
begin
  -- Verify resource exists and is active
  select total_capacity, name into res_cap, res_name
  from public.resources
  where id = new.resource_id and is_active = true;

  if res_cap is null then
    raise exception 'Resource does not exist or is inactive.';
  end if;

  -- Enforce 2-minute per-user per-resource anti-spam cooldown
  select count(*) into recent_count
  from public.reports
  where user_id = new.user_id
    and resource_id = new.resource_id
    and created_at > now() - interval '2 minutes';

  if recent_count > 0 then
    raise exception 'Rate limit: Please wait 2 minutes before submitting another report for this resource.';
  end if;

  -- Recompute time-weighted occupancy over the last 3 hours including this new report
  weighted_sum := new.occupancy_level * 1.0;
  weight_total := 1.0;

  for rec in
    select occupancy_level, created_at
    from public.reports
    where resource_id = new.resource_id
      and created_at > now() - interval '3 hours'
    order by created_at desc
    limit 25
  loop
    age_minutes := greatest(0, extract(epoch from (now() - rec.created_at)) / 60.0);
    w := exp(-age_minutes / 45.0);
    weighted_sum := weighted_sum + (rec.occupancy_level * w);
    weight_total := weight_total + w;
  end loop;

  computed_pct := least(100, greatest(0, round(weighted_sum / weight_total)::integer));
  computed_occ := least(res_cap, greatest(0, round((computed_pct / 100.0) * res_cap)::integer));

  update public.resources
  set current_occupancy = computed_occ
  where id = new.resource_id;

  insert into public.resource_history (resource_id, occupancy, recorded_at)
  values (new.resource_id, computed_pct, now());

  insert into public.notifications (user_id, title, message, is_read)
  values (
    new.user_id,
    'Report published for ' || res_name,
    'Your ' || new.availability_status || ' update (' || new.occupancy_level || '% occupancy) is now live.',
    false
  );

  return new;
end;
$$;

drop trigger if exists trg_before_report_insert on public.reports;
create trigger trg_before_report_insert
  before insert on public.reports
  for each row execute function public.handle_report_submission();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.resources enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;
alter table public.resource_history enable row level security;

-- PROFILES
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- RESOURCES
drop policy if exists "Anyone can view active resources; admins view all" on public.resources;
create policy "Anyone can view active resources; admins view all"
  on public.resources for select
  using (is_active = true or public.is_admin());

drop policy if exists "Only admins insert resources" on public.resources;
create policy "Only admins insert resources"
  on public.resources for insert
  with check (public.is_admin());

drop policy if exists "Only admins update resources" on public.resources;
create policy "Only admins update resources"
  on public.resources for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins delete resources" on public.resources;
create policy "Only admins delete resources"
  on public.resources for delete
  using (public.is_admin());

-- REPORTS
drop policy if exists "Authenticated users view reports" on public.reports;
create policy "Authenticated users view reports"
  on public.reports for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated users submit own reports" on public.reports;
create policy "Authenticated users submit own reports"
  on public.reports for insert
  with check (auth.uid() = user_id);

drop policy if exists "Admins or owners can delete reports" on public.reports;
create policy "Admins or owners can delete reports"
  on public.reports for delete
  using (auth.uid() = user_id or public.is_admin());

-- NOTIFICATIONS
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

drop policy if exists "Users mark own notifications read" on public.notifications;
create policy "Users mark own notifications read"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- RESOURCE HISTORY
drop policy if exists "Authenticated users view resource history" on public.resource_history;
create policy "Authenticated users view resource history"
  on public.resource_history for select
  using (auth.role() = 'authenticated');

drop policy if exists "Only admins insert manual history" on public.resource_history;
create policy "Only admins insert manual history"
  on public.resource_history for insert
  with check (public.is_admin());

-- ============================================================================
-- REALTIME PUBLICATION
-- ============================================================================
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'resources') then
    alter publication supabase_realtime add table public.resources;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reports') then
    alter publication supabase_realtime add table public.reports;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications') then
    alter publication supabase_realtime add table public.notifications;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'resource_history') then
    alter publication supabase_realtime add table public.resource_history;
  end if;
end $$;
