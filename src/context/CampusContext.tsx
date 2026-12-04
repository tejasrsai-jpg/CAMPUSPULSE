import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { campusService, CreateResourcePayload } from '../services/campusService';
import {
  buildDemoInitialNotifications,
  buildDemoSeedHistory,
  DEMO_SEED_RESOURCES,
  DEMO_STUDENT_PROFILE,
} from '../data/campusData';
import {
  calculateAvailabilityStatus,
  computeTimeWeightedResource,
  generateSmartRecommendations,
  getInitials,
  validateReportInput,
} from '../utils/campusEngine';
import {
  AppNotification,
  ComputedResource,
  Profile,
  RealtimeStatus,
  ResourceHistoryPoint,
  ResourceRecord,
  ResourceReport,
  RouteId,
  SmartRecommendation,
  ToastMessage,
  UserRole,
} from '../types';

const PROTECTED_ROUTES = new Set<RouteId>([
  'dashboard',
  'explorer',
  'report',
  'recommendations',
  'analytics',
  'activity',
  'profile',
  'admin',
]);

interface AuthActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

interface CampusContextValue {
  route: RouteId;
  navigate: (
    nextRoute: RouteId,
    options?: { resourceId?: string; prefillReportResourceId?: string }
  ) => void;
  isSupabaseConfigured: boolean;
  isDemoMode: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  dataError: string | null;
  realtimeStatus: RealtimeStatus;
  retryConnection: () => void;

  profile: Profile | null;
  userInitials: string;
  allProfiles: Profile[];

  resources: ComputedResource[];
  rawResources: ResourceRecord[];
  reports: ResourceReport[];
  history: ResourceHistoryPoint[];
  notifications: AppNotification[];
  recommendations: SmartRecommendation[];

  selectedResourceId: string;
  setSelectedResourceId: (id: string) => void;
  prefillReportResourceId: string;
  setPrefillReportResourceId: (id: string) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  demoAdminSandbox: boolean;
  setDemoAdminSandbox: (enabled: boolean) => void;

  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  registerStudent: (fullName: string, email: string, password: string) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  updateProfile: (fullName: string) => Promise<AuthActionResult>;

  submitReport: (input: {
    resourceId: string;
    occupancyLevel: number;
    estimatedWaitTime: number;
    description: string;
  }) => Promise<AuthActionResult>;

  createResource: (payload: CreateResourcePayload) => Promise<AuthActionResult>;
  updateResource: (id: string, updates: Partial<CreateResourcePayload>) => Promise<AuthActionResult>;
  deleteResource: (id: string) => Promise<AuthActionResult>;
  deleteReport: (id: string) => Promise<AuthActionResult>;
  updateUserRole: (userId: string, role: UserRole) => Promise<AuthActionResult>;

  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  darkMode: boolean;
  toggleDarkMode: () => void;
}

const CampusContext = createContext<CampusContextValue | null>(null);

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const isDemoMode = !isSupabaseConfigured;

  const [route, setRoute] = useState<RouteId>('landing');
  const [selectedResourceId, setSelectedResourceId] = useState<string>(DEMO_SEED_RESOURCES[0].id);
  const [prefillReportResourceId, setPrefillReportResourceId] = useState<string>(
    DEMO_SEED_RESOURCES[0].id
  );
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [darkMode, setDarkMode] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataError, setDataError] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>(
    isSupabaseConfigured ? 'connecting' : 'demo'
  );

  // Auth & Profile state
  const [profile, setProfile] = useState<Profile | null>(
    isDemoMode ? DEMO_STUDENT_PROFILE : null
  );
  const [demoAuthenticated, setDemoAuthenticated] = useState<boolean>(true);
  const [demoAdminSandbox, setDemoAdminSandbox] = useState<boolean>(false);

  // Core data state
  const [rawResources, setRawResources] = useState<ResourceRecord[]>(
    isDemoMode ? DEMO_SEED_RESOURCES : []
  );
  const [reports, setReports] = useState<ResourceReport[]>([]);
  const [history, setHistory] = useState<ResourceHistoryPoint[]>(
    isDemoMode ? buildDemoSeedHistory() : []
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    isDemoMode ? buildDemoInitialNotifications(DEMO_STUDENT_PROFILE.full_name) : []
  );
  const [allProfiles, setAllProfiles] = useState<Profile[]>(
    isDemoMode ? [DEMO_STUDENT_PROFILE] : []
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const reconnectTimerRef = useRef<number | null>(null);
  const [reconnectTick, setReconnectTick] = useState<number>(0);

  const isAuthenticated = isDemoMode ? demoAuthenticated && profile !== null : profile !== null;

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  const loadSupabaseData = useCallback(async (activeProfile: Profile | null) => {
    if (!isSupabaseConfigured) return;
    try {
      setDataError(null);
      const isAdmin = activeProfile?.role === 'admin';
      const [resRows, repRows, histRows] = await Promise.all([
        campusService.fetchResources(isAdmin),
        activeProfile ? campusService.fetchReports(120) : Promise.resolve([]),
        activeProfile ? campusService.fetchHistory(7) : Promise.resolve([]),
      ]);

      setRawResources(resRows);
      setReports(repRows);
      setHistory(histRows);

      if (resRows.length > 0) {
        setSelectedResourceId((curr) =>
          resRows.some((r) => r.id === curr) ? curr : resRows[0].id
        );
        setPrefillReportResourceId((curr) =>
          resRows.some((r) => r.id === curr) ? curr : resRows[0].id
        );
      }

      if (activeProfile) {
        const notifs = await campusService.fetchNotifications(activeProfile.id);
        setNotifications(notifs);

        if (isAdmin) {
          const profilesList = await campusService.fetchAllProfiles();
          setAllProfiles(profilesList);
        } else {
          setAllProfiles([activeProfile]);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load campus data from Supabase.';
      setDataError(msg);
    }
  }, []);

  // Initialize Supabase Auth session listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    async function syncSession() {
      if (!supabase) return;
      setIsLoading(true);
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        if (session?.user) {
          const prof = await campusService.fetchProfile(session.user.id);
          if (!mounted) return;
          setProfile(prof);
          await loadSupabaseData(prof);
        } else {
          setProfile(null);
          await loadSupabaseData(null);
        }
      } catch (err) {
        if (mounted) {
          setDataError(err instanceof Error ? err.message : 'Unable to initialize session.');
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    syncSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        try {
          const prof = await campusService.fetchProfile(session.user.id);
          if (!mounted) return;
          setProfile(prof);
          await loadSupabaseData(prof);
        } catch (err) {
          if (mounted) {
            setDataError(err instanceof Error ? err.message : 'Failed to load profile.');
          }
        }
      } else {
        setProfile(null);
        setReports([]);
        setNotifications([]);
        await loadSupabaseData(null);
      }
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadSupabaseData]);

  // Supabase Realtime Subscription with graceful reconnection
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !profile) {
      if (isSupabaseConfigured && !profile) {
        setRealtimeStatus('connecting');
      }
      return;
    }

    const sb = supabase;
    setRealtimeStatus('connecting');

    const channel = sb
      .channel(`campuspulse-live-${reconnectTick}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'resources' },
        () => {
          void loadSupabaseData(profile);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reports' },
        () => {
          void loadSupabaseData(profile);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` },
        () => {
          void campusService.fetchNotifications(profile.id).then(setNotifications).catch(() => {});
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'resource_history' },
        () => {
          void campusService.fetchHistory(7).then(setHistory).catch(() => {});
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeStatus('reconnecting');
          if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
          reconnectTimerRef.current = window.setTimeout(() => {
            setReconnectTick((n) => n + 1);
          }, 4000);
        } else if (status === 'CLOSED') {
          setRealtimeStatus('error');
        }
      });

    return () => {
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      void sb.removeChannel(channel);
    };
  }, [profile, reconnectTick, loadSupabaseData]);

  const retryConnection = useCallback(() => {
    if (!isSupabaseConfigured) return;
    setRealtimeStatus('reconnecting');
    setReconnectTick((n) => n + 1);
    void loadSupabaseData(profile);
  }, [loadSupabaseData, profile]);

  // Enforce protected route guard when unauthenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated && PROTECTED_ROUTES.has(route)) {
      setRoute('auth');
    }
  }, [isLoading, isAuthenticated, route]);

  const navigate = useCallback(
    (
      nextRoute: RouteId,
      options?: { resourceId?: string; prefillReportResourceId?: string }
    ) => {
      if (options?.resourceId) {
        setSelectedResourceId(options.resourceId);
      }
      if (options?.prefillReportResourceId) {
        setPrefillReportResourceId(options.prefillReportResourceId);
      }
      if (!isAuthenticated && PROTECTED_ROUTES.has(nextRoute)) {
        addToast({
          type: 'info',
          title: 'Sign in required',
          message: 'Please sign in with your student account to access that page.',
        });
        setRoute('auth');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAuthenticated, addToast]
  );

  // Computed time-weighted resources & recommendations
  const resources = useMemo<ComputedResource[]>(() => {
    const visible =
      profile?.role === 'admin' || (isDemoMode && demoAdminSandbox)
        ? rawResources
        : rawResources.filter((r) => r.is_active);
    return visible.map((res) => computeTimeWeightedResource(res, reports, isDemoMode));
  }, [rawResources, reports, profile, isDemoMode, demoAdminSandbox]);

  const recommendations = useMemo<SmartRecommendation[]>(() => {
    return generateSmartRecommendations(resources);
  }, [resources]);

  const userInitials = useMemo(() => {
    return profile ? getInitials(profile.full_name) : 'ST';
  }, [profile]);

  // Auth Actions
  const signIn = async (email: string, password: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Email and password are required.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      if (data.user) {
        const prof = await campusService.fetchProfile(data.user.id);
        setProfile(prof);
        await loadSupabaseData(prof);
      }
      addToast({ type: 'success', title: 'Signed in successfully' });
      return { ok: true };
    }

    // Demonstration mode sign-in
    const matched =
      allProfiles.find((p) => p.email.toLowerCase() === cleanEmail) || {
        ...DEMO_STUDENT_PROFILE,
        email: cleanEmail,
        full_name: cleanEmail === 'tejas@example.com' ? 'Sai Tejas' : cleanEmail.split('@')[0],
      };

    setProfile(matched);
    setDemoAuthenticated(true);
    addToast({
      type: 'info',
      title: `Signed in (Demonstration Mode)`,
      message: `Active session for ${matched.full_name}.`,
    });
    return { ok: true };
  };

  const registerStudent = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthActionResult> => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' };
    }

    if (isSupabaseConfigured && supabase) {
      // Never pass role from client registration; DB trigger enforces role = 'student'
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
          },
        },
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      if (data.user && !data.session) {
        return {
          ok: true,
          message: 'Check your email inbox to confirm your student account before signing in.',
        };
      }
      if (data.user && data.session) {
        const prof = await campusService.fetchProfile(data.user.id);
        setProfile(prof);
        await loadSupabaseData(prof);
      }
      addToast({ type: 'success', title: 'Student account created' });
      return { ok: true };
    }

    // Demonstration mode registration (always assigns student role)
    const demoUser: Profile = {
      id: `demo-user-${Date.now()}`,
      full_name: cleanName,
      email: cleanEmail,
      role: 'student',
      avatar_url: null,
      created_at: new Date().toISOString(),
    };
    setAllProfiles((prev) => [demoUser, ...prev.filter((p) => p.email !== cleanEmail)]);
    setProfile(demoUser);
    setDemoAuthenticated(true);
    setDemoAdminSandbox(false);
    addToast({
      type: 'info',
      title: 'Demo student registered',
      message: `${cleanName} registered with student role in Demonstration Mode.`,
    });
    return { ok: true };
  };

  const sendPasswordReset = async (email: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: window.location.origin,
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true, message: `Password recovery link sent to ${cleanEmail}.` };
    }

    return {
      ok: true,
      message: `Demonstration Mode: Password reset email simulated for ${cleanEmail}.`,
    };
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setProfile(null);
    } else {
      setDemoAuthenticated(false);
      setDemoAdminSandbox(false);
    }
    setRoute('auth');
    addToast({ type: 'info', title: 'Signed out' });
  };

  const updateProfile = async (fullName: string): Promise<AuthActionResult> => {
    if (!profile) return { ok: false, error: 'Not signed in.' };
    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      return { ok: false, error: 'Full name must be at least 2 characters.' };
    }

    if (isSupabaseConfigured) {
      try {
        const updated = await campusService.updateProfileName(profile.id, cleanName);
        setProfile(updated);
        setAllProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        addToast({ type: 'success', title: 'Profile updated' });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not update profile.';
        return { ok: false, error: msg };
      }
    }

    const updatedDemo: Profile = { ...profile, full_name: cleanName, avatar_url: null };
    setProfile(updatedDemo);
    setAllProfiles((prev) => prev.map((p) => (p.id === updatedDemo.id ? updatedDemo : p)));
    addToast({
      type: 'success',
      title: 'Profile updated (Demo Session)',
      message: `Display name updated to ${cleanName}.`,
    });
    return { ok: true };
  };

  // Report Submission with validation + rate limiting + availability recalculation
  const submitReport = async (input: {
    resourceId: string;
    occupancyLevel: number;
    estimatedWaitTime: number;
    description: string;
  }): Promise<AuthActionResult> => {
    if (!profile) {
      return { ok: false, error: 'You must be signed in to submit a report.' };
    }

    const userReports = reports.filter((r) => r.user_id === profile.id);
    const validation = validateReportInput(input, userReports);
    if (!validation.valid) {
      addToast({ type: 'warning', title: 'Report blocked', message: validation.error });
      return { ok: false, error: validation.error };
    }

    const clampedOcc = Math.min(100, Math.max(0, Math.round(input.occupancyLevel)));
    const clampedWait = Math.min(120, Math.max(0, Math.round(input.estimatedWaitTime)));
    const status = calculateAvailabilityStatus(clampedOcc);
    const targetResource = rawResources.find((r) => r.id === input.resourceId);

    if (!targetResource) {
      return { ok: false, error: 'Selected resource no longer exists.' };
    }

    if (isSupabaseConfigured) {
      try {
        await campusService.submitReport({
          resource_id: input.resourceId,
          user_id: profile.id,
          occupancy_level: clampedOcc,
          estimated_wait_time: clampedWait,
          availability_status: status,
          description: input.description.trim() || null,
        });
        await loadSupabaseData(profile);
        addToast({
          type: 'success',
          title: 'Live report published',
          message: `${targetResource.name} updated to ${status} (${clampedOcc}%).`,
        });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to submit report.';
        addToast({ type: 'error', title: 'Submission failed', message: msg });
        return { ok: false, error: msg };
      }
    }

    // Demonstration mode local submission
    const nowIso = new Date().toISOString();
    const newReport: ResourceReport = {
      id: `demo-rep-${Date.now()}`,
      resource_id: input.resourceId,
      user_id: profile.id,
      occupancy_level: clampedOcc,
      estimated_wait_time: clampedWait,
      availability_status: status,
      description: input.description.trim() || null,
      created_at: nowIso,
      reporter_name: profile.full_name,
      resource_name: targetResource.name,
    };

    const nextReports = [newReport, ...reports];
    setReports(nextReports);

    const recomputed = computeTimeWeightedResource(targetResource, nextReports, false);
    setRawResources((prev) =>
      prev.map((r) =>
        r.id === input.resourceId
          ? { ...r, current_occupancy: recomputed.current_occupancy }
          : r
      )
    );

    setHistory((prev) => [
      ...prev,
      {
        id: `demo-hist-${Date.now()}`,
        resource_id: input.resourceId,
        occupancy: recomputed.occupancy_pct,
        recorded_at: nowIso,
      },
    ]);

    setNotifications((prev) => [
      {
        id: `demo-notif-${Date.now()}`,
        user_id: profile.id,
        title: `Thanks, ${profile.full_name}!`,
        message: `Your ${status} report (${clampedOcc}%) for ${targetResource.name} updated campus availability.`,
        is_read: false,
        created_at: nowIso,
      },
      ...prev,
    ]);

    addToast({
      type: 'success',
      title: 'Report published (Demo Session)',
      message: `${targetResource.name} recalculated to ${recomputed.availability_status} (${recomputed.occupancy_pct}%).`,
    });
    return { ok: true };
  };

  // Admin Operations
  const isAuthorizedAdmin =
    profile?.role === 'admin' || (isDemoMode && demoAdminSandbox);

  const createResource = async (payload: CreateResourcePayload): Promise<AuthActionResult> => {
    if (!isAuthorizedAdmin) {
      return { ok: false, error: 'Administrator authorization required.' };
    }
    if (isSupabaseConfigured) {
      try {
        await campusService.createResource(payload);
        await loadSupabaseData(profile);
        addToast({ type: 'success', title: 'Resource created', message: payload.name });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to create resource.';
        return { ok: false, error: msg };
      }
    }

    const newRes: ResourceRecord = {
      id: `demo-res-${Date.now()}`,
      name: payload.name.trim(),
      description: payload.description.trim(),
      category: payload.category,
      location: payload.location.trim(),
      total_capacity: payload.total_capacity,
      current_occupancy: payload.current_occupancy ?? 0,
      is_active: payload.is_active ?? true,
      created_at: new Date().toISOString(),
    };
    setRawResources((prev) => [...prev, newRes]);
    addToast({ type: 'success', title: 'Resource created (Demo)', message: newRes.name });
    return { ok: true };
  };

  const updateResource = async (
    id: string,
    updates: Partial<CreateResourcePayload>
  ): Promise<AuthActionResult> => {
    if (!isAuthorizedAdmin) {
      return { ok: false, error: 'Administrator authorization required.' };
    }
    if (isSupabaseConfigured) {
      try {
        await campusService.updateResource(id, updates);
        await loadSupabaseData(profile);
        addToast({ type: 'success', title: 'Resource updated' });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update resource.';
        return { ok: false, error: msg };
      }
    }

    setRawResources((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextCap = updates.total_capacity ?? r.total_capacity;
        return {
          ...r,
          ...updates,
          total_capacity: nextCap,
          current_occupancy: Math.min(r.current_occupancy, nextCap),
        };
      })
    );
    addToast({ type: 'success', title: 'Resource updated (Demo)' });
    return { ok: true };
  };

  const deleteResource = async (id: string): Promise<AuthActionResult> => {
    if (!isAuthorizedAdmin) {
      return { ok: false, error: 'Administrator authorization required.' };
    }
    if (isSupabaseConfigured) {
      try {
        await campusService.deleteResource(id);
        await loadSupabaseData(profile);
        addToast({ type: 'info', title: 'Resource deleted' });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to delete resource.';
        return { ok: false, error: msg };
      }
    }

    setRawResources((prev) => prev.filter((r) => r.id !== id));
    setReports((prev) => prev.filter((rep) => rep.resource_id !== id));
    addToast({ type: 'info', title: 'Resource deleted (Demo)' });
    return { ok: true };
  };

  const deleteReport = async (id: string): Promise<AuthActionResult> => {
    if (!isAuthorizedAdmin) {
      return { ok: false, error: 'Administrator authorization required.' };
    }
    if (isSupabaseConfigured) {
      try {
        await campusService.deleteReport(id);
        await loadSupabaseData(profile);
        addToast({ type: 'info', title: 'Report removed by moderator' });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to remove report.';
        return { ok: false, error: msg };
      }
    }

    setReports((prev) => prev.filter((r) => r.id !== id));
    addToast({ type: 'info', title: 'Report removed (Demo)' });
    return { ok: true };
  };

  const updateUserRole = async (userId: string, role: UserRole): Promise<AuthActionResult> => {
    if (!isAuthorizedAdmin) {
      return { ok: false, error: 'Administrator authorization required.' };
    }
    if (isSupabaseConfigured) {
      try {
        const updated = await campusService.updateUserRole(userId, role);
        setAllProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        addToast({ type: 'success', title: `Role updated to ${role}` });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update user role.';
        return { ok: false, error: msg };
      }
    }

    setAllProfiles((prev) => prev.map((p) => (p.id === userId ? { ...p, role } : p)));
    addToast({ type: 'success', title: `Role updated to ${role} (Demo)` });
    return { ok: true };
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    if (isSupabaseConfigured) {
      await campusService.markNotificationRead(id).catch(() => {});
    }
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    if (isSupabaseConfigured && profile) {
      await campusService.markAllNotificationsRead(profile.id).catch(() => {});
    }
  };

  const toggleDarkMode = () => setDarkMode((d) => !d);

  return (
    <CampusContext.Provider
      value={{
        route,
        navigate,
        isSupabaseConfigured,
        isDemoMode,
        isAuthenticated,
        isLoading,
        dataError,
        realtimeStatus,
        retryConnection,
        profile,
        userInitials,
        allProfiles,
        resources,
        rawResources,
        reports,
        history,
        notifications,
        recommendations,
        selectedResourceId,
        setSelectedResourceId,
        prefillReportResourceId,
        setPrefillReportResourceId,
        globalSearch,
        setGlobalSearch,
        demoAdminSandbox,
        setDemoAdminSandbox,
        toasts,
        addToast,
        dismissToast,
        signIn,
        registerStudent,
        sendPasswordReset,
        signOut,
        updateProfile,
        submitReport,
        createResource,
        updateResource,
        deleteResource,
        deleteReport,
        updateUserRole,
        markNotificationRead,
        markAllNotificationsRead,
        darkMode,
        toggleDarkMode,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
