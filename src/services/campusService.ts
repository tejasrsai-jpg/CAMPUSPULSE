import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AppNotification,
  AvailabilityStatus,
  Profile,
  ResourceCategory,
  ResourceHistoryPoint,
  ResourceRecord,
  ResourceReport,
  UserRole,
} from '../types';

export interface CreateResourcePayload {
  name: string;
  description: string;
  category: ResourceCategory;
  location: string;
  total_capacity: number;
  current_occupancy?: number;
  is_active?: boolean;
}

export interface SubmitReportPayload {
  resource_id: string;
  user_id: string;
  occupancy_level: number;
  estimated_wait_time: number;
  availability_status: AvailabilityStatus;
  description: string | null;
}

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export const campusService = {
  async fetchProfile(userId: string): Promise<Profile | null> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('profiles')
      .select('id, full_name, email, role, avatar_url, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data as Profile | null;
  },

  async fetchAllProfiles(): Promise<Profile[]> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('profiles')
      .select('id, full_name, email, role, avatar_url, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as Profile[];
  },

  async updateProfileName(userId: string, fullName: string): Promise<Profile> {
    const client = assertSupabase();
    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      throw new Error('Full name must be at least 2 characters.');
    }
    const { data, error } = await client
      .from('profiles')
      .update({ full_name: cleanName })
      .eq('id', userId)
      .select('id, full_name, email, role, avatar_url, created_at')
      .single();

    if (error) throw error;
    return data as Profile;
  },

  async updateUserRole(userId: string, role: UserRole): Promise<Profile> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('profiles')
      .update({ role })
      .eq('id', userId)
      .select('id, full_name, email, role, avatar_url, created_at')
      .single();

    if (error) throw error;
    return data as Profile;
  },

  async fetchResources(includeInactive = false): Promise<ResourceRecord[]> {
    const client = assertSupabase();
    let query = client
      .from('resources')
      .select('id, name, description, category, location, total_capacity, current_occupancy, is_active, created_at')
      .order('created_at', { ascending: true });

    if (!includeInactive) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as ResourceRecord[];
  },

  async createResource(payload: CreateResourcePayload): Promise<ResourceRecord> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('resources')
      .insert({
        name: payload.name.trim(),
        description: payload.description.trim(),
        category: payload.category,
        location: payload.location.trim(),
        total_capacity: payload.total_capacity,
        current_occupancy: payload.current_occupancy ?? 0,
        is_active: payload.is_active ?? true,
      })
      .select('id, name, description, category, location, total_capacity, current_occupancy, is_active, created_at')
      .single();

    if (error) throw error;
    return data as ResourceRecord;
  },

  async updateResource(id: string, updates: Partial<CreateResourcePayload>): Promise<ResourceRecord> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('resources')
      .update(updates)
      .eq('id', id)
      .select('id, name, description, category, location, total_capacity, current_occupancy, is_active, created_at')
      .single();

    if (error) throw error;
    return data as ResourceRecord;
  },

  async deleteResource(id: string): Promise<void> {
    const client = assertSupabase();
    const { error } = await client.from('resources').delete().eq('id', id);
    if (error) throw error;
  },

  async fetchReports(limit = 100): Promise<ResourceReport[]> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('reports')
      .select(`
        id,
        resource_id,
        user_id,
        occupancy_level,
        estimated_wait_time,
        availability_status,
        description,
        created_at,
        profiles:user_id ( full_name ),
        resources:resource_id ( name )
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return ((data || []) as Array<Record<string, unknown>>).map((row) => {
      const profileRel = row.profiles as { full_name?: string } | null;
      const resourceRel = row.resources as { name?: string } | null;
      return {
        id: String(row.id),
        resource_id: String(row.resource_id),
        user_id: String(row.user_id),
        occupancy_level: Number(row.occupancy_level),
        estimated_wait_time: Number(row.estimated_wait_time),
        availability_status: row.availability_status as AvailabilityStatus,
        description: (row.description as string | null) ?? null,
        created_at: String(row.created_at),
        reporter_name: profileRel?.full_name || 'Verified Student',
        resource_name: resourceRel?.name || 'Campus Facility',
      };
    });
  },

  async submitReport(payload: SubmitReportPayload): Promise<ResourceReport> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('reports')
      .insert({
        resource_id: payload.resource_id,
        user_id: payload.user_id,
        occupancy_level: payload.occupancy_level,
        estimated_wait_time: payload.estimated_wait_time,
        availability_status: payload.availability_status,
        description: payload.description ? payload.description.trim() : null,
      })
      .select('id, resource_id, user_id, occupancy_level, estimated_wait_time, availability_status, description, created_at')
      .single();

    if (error) throw error;
    return data as ResourceReport;
  },

  async deleteReport(id: string): Promise<void> {
    const client = assertSupabase();
    const { error } = await client.from('reports').delete().eq('id', id);
    if (error) throw error;
  },

  async fetchHistory(days = 7): Promise<ResourceHistoryPoint[]> {
    const client = assertSupabase();
    const sinceIso = new Date(Date.now() - days * 24 * 3600 * 1000).toISOString();
    const { data, error } = await client
      .from('resource_history')
      .select('id, resource_id, occupancy, recorded_at')
      .gte('recorded_at', sinceIso)
      .order('recorded_at', { ascending: true });

    if (error) throw error;
    return (data || []) as ResourceHistoryPoint[];
  },

  async fetchNotifications(userId: string): Promise<AppNotification[]> {
    const client = assertSupabase();
    const { data, error } = await client
      .from('notifications')
      .select('id, user_id, title, message, is_read, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    return (data || []) as AppNotification[];
  },

  async markNotificationRead(id: string): Promise<void> {
    const client = assertSupabase();
    const { error } = await client
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);
    if (error) throw error;
  },

  async markAllNotificationsRead(userId: string): Promise<void> {
    const client = assertSupabase();
    const { error } = await client
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    if (error) throw error;
  },
};
