import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, LogOut, Save, ShieldCheck } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useCampus } from '../context/CampusContext';

export function ProfileView() {
  const {
    profile,
    userInitials,
    reports,
    updateProfile,
    signOut,
    isSupabaseConfigured,
    isDemoMode,
    realtimeStatus,
    navigate,
  } = useCampus();

  const [fullName, setFullName] = useState(profile?.full_name || 'Sai Tejas');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (profile?.full_name) {
      setFullName(profile.full_name);
    }
  }, [profile?.full_name]);

  const userReportsCount = reports.filter((r) => r.user_id === profile?.id).length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice(false);
    setSaving(true);
    const res = await updateProfile(fullName);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || 'Failed to save profile.');
      return;
    }
    setSavedNotice(true);
  };

  return (
    <AppShell maxWidthClass="max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Student Profile
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Manage your CampusPulse account details and review database connection status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-label text-label-md self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Identity Overview Card (Strict CSS Initials Avatar — No Profile Image) */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">
            {userInitials}
          </div>
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {profile?.full_name || 'Sai Tejas'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {profile?.email || 'tejas@example.com'} ·{' '}
              {profile?.role === 'admin' ? 'Administrator' : 'Student'}
            </p>
            <p className="font-mono text-mono-sm text-light-outline dark:text-dark-outline mt-1">
              Profile Image: Not configured
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Submitted Reports
            </span>
            <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {userReportsCount}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('activity')}
            className="px-3.5 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-md hover:opacity-90"
          >
            View My Activity
          </button>
        </div>
      </section>

      {/* Edit Profile Form */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm">
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-4">
          Update Profile Information
        </h2>

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Full Name
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setError('');
                  setSavedNotice(false);
                }}
                required
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-background dark:bg-dark-background px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Account Email
              </span>
              <input
                type="email"
                value={profile?.email || 'tejas@example.com'}
                disabled
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container px-3.5 py-2.5 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-not-allowed"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Assigned Role
              </span>
              <div className="px-3.5 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-light-primary dark:text-dark-primary" />
                <span>{profile?.role === 'admin' ? 'Administrator' : 'Student (Default)'}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Profile Picture
              </span>
              <div className="px-3.5 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Not configured (Initials: {userInitials})
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error">
              {error}
            </p>
          )}

          {savedNotice && (
            <div
              role="status"
              className="p-3 rounded bg-success-container text-on-success-container font-body text-body-sm flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Profile updated successfully.</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-lg"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>

      {/* Supabase Environment & SQL Setup Transparency Card */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Supabase PostgreSQL &amp; Realtime Integration
            </h2>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full font-label text-label-md ${
              isSupabaseConfigured
                ? 'bg-success-container text-on-success-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            {isSupabaseConfigured ? `Connected (${realtimeStatus})` : 'Not Configured (Demo Mode)'}
          </span>
        </div>

        {isDemoMode ? (
          <div className="flex flex-col gap-3 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <p>
              To switch from Demonstration Mode to live PostgreSQL persistence, Authentication, and Realtime subscriptions:
            </p>
            <ol className="list-decimal pl-5 flex flex-col gap-1.5">
              <li>
                Run <code className="font-mono text-mono-sm">supabase/schema.sql</code> in your Supabase SQL Editor to create <code className="font-mono text-mono-sm">profiles</code>, <code className="font-mono text-mono-sm">resources</code>, <code className="font-mono text-mono-sm">reports</code>, <code className="font-mono text-mono-sm">notifications</code>, <code className="font-mono text-mono-sm">resource_history</code>, RLS policies, and triggers.
              </li>
              <li>
                Optionally run <code className="font-mono text-mono-sm">supabase/seed.sql</code> to populate the 6 demonstration campus facilities.
              </li>
              <li>
                Configure <code className="font-mono text-mono-sm">VITE_SUPABASE_URL</code> and <code className="font-mono text-mono-sm">VITE_SUPABASE_ANON_KEY</code> in your environment (see <code className="font-mono text-mono-sm">.env.example</code>).
              </li>
            </ol>
          </div>
        ) : (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Connected to Supabase PostgreSQL with Row Level Security and live Realtime table listeners active.
          </p>
        )}
      </section>
    </AppShell>
  );
}
