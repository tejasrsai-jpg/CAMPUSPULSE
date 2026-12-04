import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Compass,
  LayoutDashboard,
  PlusCircle,
  Radio,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { RouteId } from '../types';
import { DashboardSkeleton } from './LoadingSkeletons';

interface AppShellProps {
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function AppShell({ children, maxWidthClass = 'max-w-7xl' }: AppShellProps) {
  const {
    route,
    navigate,
    resources,
    globalSearch,
    setGlobalSearch,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    profile,
    userInitials,
    signOut,
    darkMode,
    toggleDarkMode,
    isDemoMode,
    isLoading,
    dataError,
    realtimeStatus,
    retryConnection,
  } = useCampus();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const searchMatches = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    return resources
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [globalSearch, resources]);

  const roleLabel = profile?.role === 'admin' ? 'Administrator' : 'Student';
  const displayName = profile?.full_name || 'Sai Tejas';

  const sidebarItems: { id: RouteId; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'explorer', label: 'Explore Resources', icon: <Compass className="w-4 h-4 shrink-0" /> },
    { id: 'report', label: 'Live Reports', icon: <PlusCircle className="w-4 h-4 shrink-0" /> },
    {
      id: 'recommendations',
      label: 'Smart Recommendations',
      icon: <Sparkles className="w-4 h-4 shrink-0" />,
    },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { id: 'activity', label: 'My Activity', icon: <Activity className="w-4 h-4 shrink-0" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4 shrink-0" /> },
    { id: 'admin', label: 'Admin Console', icon: <Shield className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-4 justify-between sticky top-0 h-screen">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2.5 px-2 pt-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <div className="w-8 h-8 rounded bg-light-primary flex items-center justify-center text-light-on-primary shrink-0">
              <Radio className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              CampusPulse
            </span>
          </button>

          <nav className="flex flex-col gap-1" aria-label="Primary sidebar">
            {sidebarItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? 'flex items-center gap-3 px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-lg text-left transition-colors duration-state-change whitespace-nowrap'
                      : 'flex items-center gap-3 px-3 py-2 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface font-body text-body-md text-left transition-colors duration-state-change whitespace-nowrap'
                  }
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Profile Section (No photo, CSS Initials Avatar only) */}
        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-left transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0">
              {userInitials}
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                {displayName}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {roleLabel}
              </p>
            </div>
          </button>

          <div className="px-2 flex items-center justify-between">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {isDemoMode
                ? 'Demo Mode'
                : realtimeStatus === 'connected'
                ? 'Realtime Active'
                : realtimeStatus === 'reconnecting'
                ? 'Reconnecting...'
                : 'Connecting...'}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                isDemoMode
                  ? 'bg-warning'
                  : realtimeStatus === 'connected'
                  ? 'bg-success'
                  : 'bg-warning'
              }`}
              title={isDemoMode ? 'Demonstration Mode' : `Realtime: ${realtimeStatus}`}
            />
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2.5 lg:hidden text-left"
          >
            <div className="w-8 h-8 rounded bg-light-primary flex items-center justify-center text-light-on-primary">
              <Radio className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              CampusPulse
            </span>
          </button>

          {/* Search Input with Live Dropdown */}
          <div ref={searchRef} className="hidden sm:flex flex-1 max-w-md relative items-center">
            <Search
              className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={globalSearch}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchMatches.length > 0) {
                  navigate('explorer', { resourceId: searchMatches[0].id });
                  setSearchFocused(false);
                }
              }}
              placeholder="Search campus resources, labs, or halls..."
              aria-label="Search campus resources"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-background dark:bg-dark-background pl-10 pr-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
            {searchFocused && globalSearch.trim().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-md overflow-hidden z-40">
                {searchMatches.length === 0 ? (
                  <div className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No matching campus facilities found.
                  </div>
                ) : (
                  <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {searchMatches.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate('explorer', { resourceId: item.id });
                            setSearchFocused(false);
                          }}
                          className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {item.name}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {item.location}
                            </p>
                          </div>
                          <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                            {item.free_pct}% free
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto sm:ml-0">
            {/* Notifications Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-md z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Alerts for {displayName}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void markAllNotificationsRead()}
                        className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      No notifications yet for {displayName}.
                    </div>
                  ) : (
                    <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-80 overflow-y-auto">
                      {notifications.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => {
                              void markNotificationRead(n.id);
                              setNotifOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors ${
                              n.is_read ? 'opacity-70' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                                {n.title}
                              </span>
                              {!n.is_read && (
                                <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                              {n.message}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* User Profile Chip & Menu (Strict CSS Initials Avatar, no image) */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                className="flex items-center gap-2.5 pl-2 border-l border-light-outline-variant dark:border-dark-outline-variant text-left hover:opacity-90 transition-opacity"
              >
                <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                  {userInitials}
                </div>
                <div className="hidden md:block">
                  <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface leading-tight whitespace-nowrap">
                    {displayName}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight whitespace-nowrap">
                    {roleLabel}
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-md z-40 py-1">
                  <div className="px-4 py-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {displayName}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {profile?.email || 'tejas@example.com'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('profile');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                  >
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleDarkMode();
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low flex items-center justify-between"
                  >
                    <span>Appearance</span>
                    <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                      {darkMode ? 'Dark' : 'Light'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('admin');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                  >
                    Admin Console
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      void signOut();
                    }}
                    className="w-full px-4 py-2 text-left font-body text-body-md text-light-error dark:text-dark-error hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Honest Environment / Connection Banner */}
        {isDemoMode ? (
          <div className="bg-warning-container border-b border-warning/30 px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-body text-body-sm text-on-warning-container">
              <strong>Demonstration Mode:</strong> Supabase credentials are not configured. Showing seeded baseline resources for {displayName}; changes persist in this browser session only.
            </p>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="font-label text-label-md text-on-warning-container underline whitespace-nowrap"
            >
              Supabase Setup Guide
            </button>
          </div>
        ) : (
          (realtimeStatus === 'reconnecting' || realtimeStatus === 'error' || dataError) && (
            <div className="bg-light-error-container border-b border-light-error/30 px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
              <p className="font-body text-body-sm text-light-on-error-container">
                {dataError || 'Live Realtime sync interrupted. Attempting to reconnect...'}
              </p>
              <button
                type="button"
                onClick={retryConnection}
                className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-error-container underline"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Sync
              </button>
            </div>
          )
        )}

        <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${maxWidthClass} w-full mx-auto flex flex-col gap-6`}>
          {isLoading ? <DashboardSkeleton /> : children}
        </main>

        <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant py-3">
          <div className={`${maxWidthClass} w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center sm:justify-end`}>
            <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline text-center sm:text-right">
              CampusPulse – Version 1.1
            </span>
          </div>
        </footer>
      </div>

      {/* Compact Mobile Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant px-2 py-2 grid grid-cols-5 gap-1"
        aria-label="Mobile navigation"
      >
        {[
          { id: 'dashboard' as RouteId, label: 'Home', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'explorer' as RouteId, label: 'Explore', icon: <Compass className="w-4 h-4" /> },
          { id: 'report' as RouteId, label: 'Report', icon: <PlusCircle className="w-4 h-4" /> },
          { id: 'recommendations' as RouteId, label: 'Smart', icon: <Sparkles className="w-4 h-4" /> },
          {
            id: (route === 'profile' ? 'profile' : 'analytics') as RouteId,
            label: route === 'profile' ? 'Profile' : 'Stats',
            icon: route === 'profile' ? <User className="w-4 h-4" /> : <BarChart3 className="w-4 h-4" />,
          },
        ].map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 py-1 ${
                active
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {item.icon}
              <span className="font-label text-label-md">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
