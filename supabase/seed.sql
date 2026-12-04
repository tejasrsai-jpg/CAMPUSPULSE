-- ============================================================================
-- CampusPulse Safe Demonstration Seed Script
-- Inserts the 6 core campus facilities and baseline demonstration history.
-- Note: Does NOT insert fabricated student report records.
-- ============================================================================

insert into public.resources (id, name, description, category, location, total_capacity, current_occupancy, is_active)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'Central Library',
    'Three-story main research library with silent reading zones and bookable study pods.',
    'Libraries & Study',
    'North Quad · Floors 1–3',
    240,
    221,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Computer Lab 01',
    'Engineering workstation cluster with dual monitors, CAD, and Linux compute nodes.',
    'Computer Labs',
    'Engineering · Hall B',
    45,
    29,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Computer Lab 02',
    'Media & Design Suite with 40 workstations equipped with Python, MATLAB, and Figma.',
    'Computer Labs',
    'Media Suite · Hall C',
    40,
    12,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Campus Canteen',
    'Main campus dining commons with hot food counters, salad bar, and communal seating.',
    'Dining & Commons',
    'Main Commons · Ground Level',
    180,
    168,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'Study Hall',
    'Quiet individual desks with power outlets at every seat and high-speed eduroam.',
    'Libraries & Study',
    'West Wing · Floors 1–2',
    120,
    42,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'Printing Centre',
    'High-speed laser printing, large-format plotters, and thesis binding terminals.',
    'Student Services',
    'Student Union · Room 104',
    10,
    6,
    true
  )
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  location = excluded.location,
  total_capacity = excluded.total_capacity;

-- Baseline demonstration history snapshots (last 6 hours) for initial charts
insert into public.resource_history (resource_id, occupancy, recorded_at)
select
  r.id,
  v.occ,
  now() - (v.hours_ago || ' hours')::interval
from public.resources r
cross join lateral (
  values
    (5, least(100, greatest(10, round((r.current_occupancy::numeric / r.total_capacity) * 100)::int - 35))),
    (4, least(100, greatest(15, round((r.current_occupancy::numeric / r.total_capacity) * 100)::int - 22))),
    (3, least(100, greatest(20, round((r.current_occupancy::numeric / r.total_capacity) * 100)::int - 10))),
    (2, least(100, greatest(15, round((r.current_occupancy::numeric / r.total_capacity) * 100)::int - 4))),
    (1, round((r.current_occupancy::numeric / r.total_capacity) * 100)::int)
) as v(hours_ago, occ)
where not exists (
  select 1 from public.resource_history h where h.resource_id = r.id
);

-- To promote an existing user to administrator securely, run manually in SQL Editor:
-- update public.profiles set role = 'admin' where email = 'admin-email@example.edu';
