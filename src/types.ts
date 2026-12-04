export type RouteId =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'explorer'
  | 'report'
  | 'recommendations'
  | 'analytics'
  | 'activity'
  | 'profile'
  | 'admin';

export type UserRole = 'student' | 'admin';

export type AvailabilityStatus =
  | 'Available'
  | 'Moderately Occupied'
  | 'Crowded'
  | 'Full';

export type ResourceCategory =
  | 'Libraries & Study'
  | 'Computer Labs'
  | 'Dining & Commons'
  | 'Student Services';

export type DataFreshness = 'Live' | 'Aging' | 'Outdated' | 'Insufficient Data';

export type RealtimeStatus = 'connected' | 'connecting' | 'reconnecting' | 'error' | 'demo';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
}

export interface ResourceRecord {
  id: string;
  name: string;
  description: string;
  category: ResourceCategory;
  location: string;
  total_capacity: number;
  current_occupancy: number;
  is_active: boolean;
  created_at: string;
}

export interface ResourceReport {
  id: string;
  resource_id: string;
  user_id: string;
  occupancy_level: number;
  estimated_wait_time: number;
  availability_status: AvailabilityStatus;
  description: string | null;
  created_at: string;
  reporter_name?: string;
  resource_name?: string;
}

export interface ResourceHistoryPoint {
  id: string;
  resource_id: string;
  occupancy: number;
  recorded_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ComputedResource extends ResourceRecord {
  occupancy_pct: number;
  free_pct: number;
  availability_status: AvailabilityStatus;
  estimated_wait_time: number;
  freshness: DataFreshness;
  last_reported_at: string | null;
  recent_report_count: number;
  recent_reports: ResourceReport[];
  is_demo_seed: boolean;
}

export interface SmartRecommendation {
  id: string;
  sourceResource: ComputedResource;
  recommendedResource: ComputedResource;
  explanation: string;
  freeSeatsDelta: number;
  waitSavingsMinutes: number;
  score: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
