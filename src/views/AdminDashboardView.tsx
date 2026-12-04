import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  ClipboardCheck,
  Lock,
  Pencil,
  Plus,
  Power,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { useCampus } from '../context/CampusContext';
import { ComputedResource, ResourceCategory, UserRole } from '../types';
import { formatTimeAgo, getInitials } from '../utils/campusEngine';

type AdminSection = 'overview' | 'moderation' | 'resources' | 'users';

export function AdminDashboardView() {
  const {
    navigate,
    profile,
    userInitials,
    allProfiles,
    resources,
    reports,
    isDemoMode,
    demoAdminSandbox,
    setDemoAdminSandbox,
    createResource,
    updateResource,
    deleteResource,
    deleteReport,
    updateUserRole,
  } = useCampus();

  const isAuthorizedAdmin = profile?.role === 'admin' || (isDemoMode && demoAdminSandbox);

  const [activeNav, setActiveNav] = useState<AdminSection>('overview');
  const [showAddForm, setShowAddForm] = useState(false);

  // Create resource state
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newCategory, setNewCategory] = useState<ResourceCategory>('Libraries & Study');
  const [newCapacity, setNewCapacity] = useState<number>(60);
  const [newDescription, setNewDescription] = useState('');

  // Edit resource state
  const [editingResource, setEditingResource] = useState<ComputedResource | null>(null);
  const [editName, setEditName] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editCategory, setEditCategory] = useState<ResourceCategory>('Libraries & Study');
  const [editCapacity, setEditCapacity] = useState<number>(60);
  const [editDescription, setEditDescription] = useState('');

  // Confirmation dialogs
  const [confirmDeleteRes, setConfirmDeleteRes] = useState<ComputedResource | null>(null);
  const [confirmDeleteReportId, setConfirmDeleteReportId] = useState<string | null>(null);
  const [confirmRoleChange, setConfirmRoleChange] = useState<{
    userId: string;
    name: string;
    nextRole: UserRole;
  } | null>(null);

  const activeCount = useMemo(() => resources.filter((r) => r.is_active).length, [resources]);
  const avgOccupancy = useMemo(() => {
    if (resources.length === 0) return 0;
    return Math.round(
      resources.reduce((acc, r) => acc + r.occupancy_pct, 0) / resources.length
    );
  }, [resources]);

  if (!isAuthorizedAdmin) {
    return (
      <AppShell maxWidthClass="max-w-3xl">
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 shadow-sm flex flex-col items-start gap-4 mt-4">
          <div className="w-11 h-11 rounded bg-light-error-container text-light-on-error-container flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Administrator Authorization Required
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">
              Signed in as <strong>{profile?.full_name || 'Student'}</strong> ({profile?.role || 'student'}). Administrative operations—including resource creation, capacity updates, report moderation, and user role management—are restricted by PostgreSQL Row Level Security to accounts with the <code className="font-mono text-mono-sm">admin</code> role.
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
              Public registration strictly assigns the <code className="font-mono text-mono-sm">student</code> role. Administrators must be promoted securely via database administration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Student Dashboard</span>
            </button>

            {isDemoMode && (
              <button
                type="button"
                onClick={() => setDemoAdminSandbox(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container font-label text-label-md"
              >
                <Shield className="w-4 h-4 text-warning" aria-hidden="true" />
                <span>Enter Demo Admin Sandbox</span>
              </button>
            )}
          </div>
        </section>
      </AppShell>
    );
  }

  const jumpToSection = (section: AdminSection) => {
    setActiveNav(section);
    const el = document.getElementById(`admin-${section}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newLocation.trim()) return;
    const res = await createResource({
      name: newName,
      location: newLocation,
      category: newCategory,
      total_capacity: Math.max(5, Math.min(2000, Number(newCapacity) || 60)),
      description: newDescription.trim() || `${newCategory} facility in ${newLocation.trim()}.`,
      is_active: true,
    });
    if (res.ok) {
      setNewName('');
      setNewLocation('');
      setNewDescription('');
      setNewCapacity(60);
      setShowAddForm(false);
    }
  };

  const openEditModal = (res: ComputedResource) => {
    setEditingResource(res);
    setEditName(res.name);
    setEditLocation(res.location);
    setEditCategory(res.category);
    setEditCapacity(res.total_capacity);
    setEditDescription(res.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResource) return;
    const res = await updateResource(editingResource.id, {
      name: editName.trim(),
      location: editLocation.trim(),
      category: editCategory,
      total_capacity: Math.max(5, Math.min(2000, Number(editCapacity) || 60)),
      description: editDescription.trim(),
    });
    if (res.ok) {
      setEditingResource(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {/* Admin Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-4 justify-between sticky top-0 h-screen">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2.5 px-2 pt-1 text-left"
          >
            <div className="w-8 h-8 rounded bg-light-tertiary dark:bg-dark-tertiary flex items-center justify-center text-light-on-tertiary dark:text-dark-on-tertiary shrink-0">
              <Shield className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface block leading-none">
                CampusPulse
              </span>
              <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                Admin Console
              </span>
            </div>
          </button>

          <nav className="flex flex-col gap-1" aria-label="Admin navigation">
            {[
              {
                id: 'overview' as AdminSection,
                label: 'Admin Overview',
                icon: <Shield className="w-4 h-4" />,
              },
              {
                id: 'moderation' as AdminSection,
                label: 'Report Moderation',
                icon: <ClipboardCheck className="w-4 h-4" />,
              },
              {
                id: 'resources' as AdminSection,
                label: 'Resource Management',
                icon: <Building2 className="w-4 h-4" />,
              },
              {
                id: 'users' as AdminSection,
                label: 'User Management',
                icon: <Users className="w-4 h-4" />,
              },
            ].map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? 'flex items-center gap-3 px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-lg text-left'
                      : 'flex items-center gap-3 px-3 py-2 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface font-body text-body-md text-left transition-colors duration-state-change'
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-3 px-3 py-2 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface font-body text-body-md transition-colors duration-state-change mt-4 border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 text-left"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Student View</span>
            </button>
          </nav>
        </div>

        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 px-2">
          <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            {isDemoMode ? 'Demo Admin Sandbox' : 'Supabase RLS Enforced'}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {profile?.full_name || 'Sai Tejas'}
          </p>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="w-8 h-8 rounded bg-light-tertiary text-light-on-tertiary flex items-center justify-center">
              <Shield className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Admin Console
            </span>
          </div>

          <h1 className="hidden lg:block font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Campus Operations &amp; Moderation
          </h1>

          <div className="flex items-center gap-3">
            {isDemoMode && demoAdminSandbox && (
              <button
                type="button"
                onClick={() => setDemoAdminSandbox(false)}
                className="px-3 py-1.5 rounded border border-warning/40 bg-warning-container text-on-warning-container font-label text-label-md whitespace-nowrap"
              >
                Exit Demo Sandbox
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="lg:hidden font-label text-label-md text-light-primary dark:text-dark-primary"
            >
              Student View
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-light-outline-variant dark:border-dark-outline-variant">
              <div className="w-8 h-8 rounded-full bg-light-tertiary text-light-on-tertiary flex items-center justify-center font-label text-label-md">
                {userInitials}
              </div>
              <span className="hidden sm:inline font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                {profile?.full_name || 'Sai Tejas'}
              </span>
            </div>
          </div>
        </header>

        <main
          id="admin-overview"
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-8"
        >
          {/* Admin KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Registered Profiles
              </span>
              <div className="flex items-baseline justify-between">
                <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {allProfiles.length}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {allProfiles.filter((u) => u.role === 'admin').length} admin
                </span>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Managed Resources
              </span>
              <div className="flex items-baseline justify-between">
                <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {resources.length}
                </span>
                <span className="font-mono text-mono-sm text-success tabular-nums">
                  {activeCount} active
                </span>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Submitted Reports
              </span>
              <div className="flex items-baseline justify-between">
                <span className="font-headline text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
                  {reports.length}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Moderation pool
                </span>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Avg Campus Load
              </span>
              <div className="flex items-baseline justify-between">
                <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {avgOccupancy}%
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Across {activeCount} open
                </span>
              </div>
            </article>
          </section>

          {/* Report Moderation Table */}
          <section id="admin-moderation" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Report Moderation
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {reports.length} live {reports.length === 1 ? 'report' : 'reports'}
              </span>
            </div>

            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto shadow-sm">
              {reports.length === 0 ? (
                <div className="p-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No student reports in the moderation queue yet.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <tr>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Resource
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Reporter
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Reported State
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Time
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Moderation
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {reports.map((rep) => (
                      <tr key={rep.id}>
                        <td className="px-4 py-3 font-title text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                          {rep.resource_name || 'Campus Resource'}
                        </td>
                        <td className="px-4 py-3 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {rep.reporter_name || 'Student'}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            status={rep.availability_status}
                            label={`${rep.availability_status} (${rep.occupancy_level}%)`}
                          />
                        </td>
                        <td className="px-4 py-3 font-mono text-mono-sm text-light-outline dark:text-dark-outline whitespace-nowrap">
                          {formatTimeAgo(rep.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteReportId(rep.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded border border-light-error/30 text-light-error dark:text-dark-error hover:bg-light-error-container font-label text-label-md whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

          {/* Resource Management CRUD & User Management */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Resource Management */}
            <article
              id="admin-resources"
              className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
            >
              <header className="flex items-center justify-between gap-3">
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Resource Management
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddForm((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{showAddForm ? 'Close' : 'Add Resource'}</span>
                </button>
              </header>

              {showAddForm && (
                <form
                  onSubmit={handleCreateResource}
                  className="p-4 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Facility name (e.g. Physics Commons)"
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      required
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="Building / Wing"
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as ResourceCategory)}
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    >
                      <option>Libraries &amp; Study</option>
                      <option>Computer Labs</option>
                      <option>Dining &amp; Commons</option>
                      <option>Student Services</option>
                    </select>
                    <input
                      type="number"
                      required
                      min={5}
                      max={2000}
                      value={newCapacity}
                      onChange={(e) => setNewCapacity(Number(e.target.value))}
                      placeholder="Capacity"
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Short facility description"
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                    >
                      Create Resource
                    </button>
                  </div>
                </form>
              )}

              {/* Edit Resource Inline Form */}
              {editingResource && (
                <form
                  onSubmit={handleSaveEdit}
                  className="p-4 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-primary/40 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                      Editing: {editingResource.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingResource(null)}
                      className="font-label text-label-md text-light-on-surface-variant hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      required
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value as ResourceCategory)}
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    >
                      <option>Libraries &amp; Study</option>
                      <option>Computer Labs</option>
                      <option>Dining &amp; Commons</option>
                      <option>Student Services</option>
                    </select>
                    <input
                      type="number"
                      required
                      min={5}
                      max={2000}
                      value={editCapacity}
                      onChange={(e) => setEditCapacity(Number(e.target.value))}
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-sm"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-96 overflow-y-auto">
                {resources.map((res) => (
                  <div key={res.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                          {res.name}
                        </p>
                        {!res.is_active && (
                          <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container font-label text-label-sm">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-mono-sm text-light-outline dark:text-dark-outline tabular-nums">
                        {res.location} · Cap: {res.total_capacity} · {res.occupancy_pct}% full
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(res)}
                        title="Edit resource"
                        className="p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-light-primary"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void updateResource(res.id, { is_active: !res.is_active })
                        }
                        title={res.is_active ? 'Deactivate resource' : 'Activate resource'}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border font-label text-label-md ${
                          res.is_active
                            ? 'border-success/30 text-success hover:bg-success-container'
                            : 'border-warning/30 text-warning hover:bg-warning-container'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{res.is_active ? 'Active' : 'Inactive'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteRes(res)}
                        title="Delete resource"
                        className="p-1.5 rounded border border-light-error/30 text-light-error hover:bg-light-error-container"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            {/* User Management */}
            <article
              id="admin-users"
              className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
            >
              <header className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  User Management
                </h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {allProfiles.length} accounts
                </span>
              </header>
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {allProfiles.map((u) => {
                  const nextRole: UserRole = u.role === 'admin' ? 'student' : 'admin';
                  return (
                    <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center font-label text-label-md shrink-0">
                          {getInitials(u.full_name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                            {u.full_name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {u.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmRoleChange({
                            userId: u.id,
                            name: u.full_name,
                            nextRole,
                          })
                        }
                        className={
                          u.role === 'admin'
                            ? 'px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md shrink-0'
                            : 'px-2.5 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md shrink-0 hover:border-light-primary'
                        }
                      >
                        {u.role}
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          </section>
        </main>
      </div>

      {/* Compact Mobile Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant px-2 py-2 grid grid-cols-4 gap-1"
        aria-label="Admin mobile navigation"
      >
        {[
          { id: 'overview' as AdminSection, label: 'Overview', icon: <Shield className="w-4 h-4" /> },
          {
            id: 'moderation' as AdminSection,
            label: 'Reports',
            icon: <ClipboardCheck className="w-4 h-4" />,
          },
          {
            id: 'resources' as AdminSection,
            label: 'Spaces',
            icon: <Building2 className="w-4 h-4" />,
          },
          { id: 'users' as AdminSection, label: 'Users', icon: <Users className="w-4 h-4" /> },
        ].map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpToSection(item.id)}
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

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        open={confirmDeleteRes !== null}
        title="Delete Campus Resource?"
        description={`Are you sure you want to permanently remove "${confirmDeleteRes?.name}" and its associated report history?`}
        confirmLabel="Delete Resource"
        destructive
        onCancel={() => setConfirmDeleteRes(null)}
        onConfirm={() => {
          if (confirmDeleteRes) {
            void deleteResource(confirmDeleteRes.id);
          }
          setConfirmDeleteRes(null);
        }}
      />

      <ConfirmDialog
        open={confirmDeleteReportId !== null}
        title="Remove Flagged Report?"
        description="This removes the selected student report from the campus activity feed and recalculates occupancy."
        confirmLabel="Remove Report"
        destructive
        onCancel={() => setConfirmDeleteReportId(null)}
        onConfirm={() => {
          if (confirmDeleteReportId) {
            void deleteReport(confirmDeleteReportId);
          }
          setConfirmDeleteReportId(null);
        }}
      />

      <ConfirmDialog
        open={confirmRoleChange !== null}
        title="Update User Role?"
        description={`Change ${confirmRoleChange?.name}'s role to "${confirmRoleChange?.nextRole}"?`}
        confirmLabel="Update Role"
        onCancel={() => setConfirmRoleChange(null)}
        onConfirm={() => {
          if (confirmRoleChange) {
            void updateUserRole(confirmRoleChange.userId, confirmRoleChange.nextRole);
          }
          setConfirmRoleChange(null);
        }}
      />
    </div>
  );
}
