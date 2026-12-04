import {
  AppNotification,
  Profile,
  ResourceHistoryPoint,
  ResourceRecord,
} from '../types';

export const DEMO_STUDENT_PROFILE: Profile = {
  id: '00000000-0000-4000-8000-000000000001',
  full_name: 'Sai Tejas',
  email: 'tejas@example.com',
  role: 'student',
  avatar_url: null,
  created_at: '2026-09-01T08:00:00.000Z',
};

// Clearly identified demonstration seed facilities matching the 6 core CampusPulse spaces.
// Note: No fabricated live student reports are seeded here.
export const DEMO_SEED_RESOURCES: ResourceRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    name: 'Central Library',
    description: 'Three-story main research library with silent reading zones and bookable study pods.',
    category: 'Libraries & Study',
    location: 'North Quad · Floors 1–3',
    total_capacity: 240,
    current_occupancy: 221,
    is_active: true,
    created_at: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    name: 'Computer Lab 01',
    description: 'Engineering workstation cluster with dual monitors, CAD, and Linux compute nodes.',
    category: 'Computer Labs',
    location: 'Engineering · Hall B',
    total_capacity: 45,
    current_occupancy: 29,
    is_active: true,
    created_at: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    name: 'Computer Lab 02',
    description: 'Media & Design Suite with 40 workstations equipped with Python, MATLAB, and Figma.',
    category: 'Computer Labs',
    location: 'Media Suite · Hall C',
    total_capacity: 40,
    current_occupancy: 12,
    is_active: true,
    created_at: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    name: 'Campus Canteen',
    description: 'Main campus dining commons with hot food counters, salad bar, and communal seating.',
    category: 'Dining & Commons',
    location: 'Main Commons · Ground Level',
    total_capacity: 180,
    current_occupancy: 168,
    is_active: true,
    created_at: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    name: 'Study Hall',
    description: 'Quiet individual desks with power outlets at every seat and high-speed eduroam.',
    category: 'Libraries & Study',
    location: 'West Wing · Floors 1–2',
    total_capacity: 120,
    current_occupancy: 42,
    is_active: true,
    created_at: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    name: 'Printing Centre',
    description: 'High-speed laser printing, large-format plotters, and thesis binding terminals.',
    category: 'Student Services',
    location: 'Student Union · Room 104',
    total_capacity: 10,
    current_occupancy: 6,
    is_active: true,
    created_at: '2026-09-01T08:00:00.000Z',
  },
];

export function buildDemoSeedHistory(): ResourceHistoryPoint[] {
  const now = Date.now();
  const points: ResourceHistoryPoint[] = [];
  const offsets = [5, 4, 3, 2, 1];
  const deltas = [-35, -22, -10, -4, 0];

  for (const res of DEMO_SEED_RESOURCES) {
    const basePct = Math.round((res.current_occupancy / res.total_capacity) * 100);
    offsets.forEach((hoursAgo, idx) => {
      const pct = Math.min(100, Math.max(10, basePct + deltas[idx]));
      points.push({
        id: `demo-hist-${res.id.slice(-4)}-${hoursAgo}`,
        resource_id: res.id,
        occupancy: pct,
        recorded_at: new Date(now - hoursAgo * 3600 * 1000).toISOString(),
      });
    });
  }

  return points;
}

export function buildDemoInitialNotifications(fullName: string): AppNotification[] {
  return [
    {
      id: 'demo-notif-1',
      user_id: DEMO_STUDENT_PROFILE.id,
      title: `Welcome, ${fullName}`,
      message:
        'CampusPulse is running in Demonstration Mode with seeded campus facilities. Connect Supabase env variables to enable live PostgreSQL persistence.',
      is_read: false,
      created_at: new Date(Date.now() - 2 * 60000).toISOString(),
    },
    {
      id: 'demo-notif-2',
      user_id: DEMO_STUDENT_PROFILE.id,
      title: `Study tip for ${fullName}`,
      message:
        'Central Library baseline occupancy is high (92%). Study Hall in West Wing is seeded at 35% occupancy.',
      is_read: false,
      created_at: new Date(Date.now() - 8 * 60000).toISOString(),
    },
  ];
}
