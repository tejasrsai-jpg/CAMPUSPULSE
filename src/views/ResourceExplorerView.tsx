import { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, List, PlusCircle, Search, SearchX } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import {
  FreshnessLabel,
  StatusBadge,
  getStatusBarColor,
  getStatusTextColor,
} from '../components/StatusBadge';
import { useCampus } from '../context/CampusContext';
import { formatTimeAgo } from '../utils/campusEngine';

export function ResourceExplorerView() {
  const {
    resources,
    history,
    selectedResourceId,
    setSelectedResourceId,
    navigate,
    globalSearch,
  } = useCampus();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [localSearch, setLocalSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All Categories');
  const [statusFilter, setStatusFilter] = useState<string>('All Statuses');

  useEffect(() => {
    if (globalSearch && !localSearch) {
      setLocalSearch(globalSearch);
    }
  }, [globalSearch, localSearch]);

  const filteredResources = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    return resources.filter((res) => {
      const matchesQuery =
        !q ||
        res.name.toLowerCase().includes(q) ||
        res.location.toLowerCase().includes(q) ||
        res.category.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q);

      const matchesCategory =
        categoryFilter === 'All Categories' || res.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'All Statuses' || res.availability_status === statusFilter;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [resources, localSearch, categoryFilter, statusFilter]);

  const activeResource = useMemo(() => {
    return (
      resources.find((r) => r.id === selectedResourceId) ||
      filteredResources[0] ||
      resources[0] ||
      null
    );
  }, [resources, selectedResourceId, filteredResources]);

  const resourceHistoryPoints = useMemo(() => {
    if (!activeResource) return [];
    return history
      .filter((pt) => pt.resource_id === activeResource.id)
      .sort((a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime())
      .slice(-12)
      .map((pt) => ({
        time: new Date(pt.recorded_at).toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
        occupancy: pt.occupancy,
      }));
  }, [history, activeResource]);

  return (
    <AppShell>
      {/* Header & Controls */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Explore Resources
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Filter {resources.length} campus facilities by category, availability status, or keyword.
            </p>
          </div>

          {/* Grid / List Toggle */}
          <div className="inline-flex items-center p-1 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant self-start">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={
                viewMode === 'grid'
                  ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm font-label text-label-md whitespace-nowrap'
                  : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md whitespace-nowrap'
              }
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={
                viewMode === 'list'
                  ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm font-label text-label-md whitespace-nowrap'
                  : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md whitespace-nowrap'
              }
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Search & Filters Bar */}
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-light-outline absolute left-3 top-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter by name, building, or description..."
              aria-label="Filter resources"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-background dark:bg-dark-background pl-10 pr-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Category filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
            >
              <option>All Categories</option>
              <option>Libraries &amp; Study</option>
              <option>Computer Labs</option>
              <option>Dining &amp; Commons</option>
              <option>Student Services</option>
            </select>

            <select
              aria-label="Availability filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="Available">Available (&lt;45%)</option>
              <option value="Moderately Occupied">Moderately Occupied (45–74%)</option>
              <option value="Crowded">Crowded (75–94%)</option>
              <option value="Full">Full (&ge;95%)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Split Explorer + Resource Detail Panel */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Resource Cards Collection */}
        <div
          className={
            viewMode === 'list'
              ? 'lg:col-span-7 grid grid-cols-1 gap-3'
              : 'lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4'
          }
        >
          {filteredResources.length === 0 ? (
            <div className="sm:col-span-2 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
              <SearchX className="w-8 h-8 text-light-outline" aria-hidden="true" />
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No matching facilities
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Adjust your search term or clear active category and availability filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setCategoryFilter('All Categories');
                  setStatusFilter('All Statuses');
                }}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredResources.map((res) => {
              const isSelected = activeResource?.id === res.id;

              return (
                <article
                  key={res.id}
                  onClick={() => setSelectedResourceId(res.id)}
                  className={`bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md p-5 shadow-sm flex flex-col justify-between gap-4 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-2 border-light-primary dark:border-dark-primary'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60'
                  }`}
                >
                  <header className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {res.name}
                      </h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {res.location} · {res.category}
                      </p>
                    </div>
                    <StatusBadge status={res.availability_status} />
                  </header>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {res.current_occupancy} / {res.total_capacity} seats
                      </span>
                      <span
                        className={`font-mono text-mono-md tabular-nums ${getStatusTextColor(
                          res.availability_status
                        )}`}
                      >
                        {res.free_pct}% free
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getStatusBarColor(
                          res.availability_status
                        )}`}
                        style={{ width: `${res.occupancy_pct}%` }}
                      />
                    </div>
                  </div>

                  <footer className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline tabular-nums">
                      Wait: {res.estimated_wait_time > 0 ? `~${res.estimated_wait_time}m` : 'None'}
                    </span>
                    {isSelected ? (
                      <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                        Selected
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedResourceId(res.id);
                        }}
                        className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
                      >
                        Inspect
                      </button>
                    )}
                  </footer>
                </article>
              );
            })
          )}
        </div>

        {/* Detailed Resource Information Panel */}
        {activeResource && (
          <aside
            id="detail-panel"
            className="lg:col-span-5 lg:sticky lg:top-24 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5"
          >
            <header className="flex items-start justify-between gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                    Resource Detail
                  </span>
                  <FreshnessLabel
                    freshness={activeResource.freshness}
                    isDemoSeed={activeResource.is_demo_seed}
                  />
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                  {activeResource.name}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeResource.location} · {activeResource.category}
                </p>
              </div>
              <StatusBadge
                status={activeResource.availability_status}
                label={`${activeResource.occupancy_pct}% Occupied`}
              />
            </header>

            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {activeResource.description}
            </p>

            {/* Occupancy & Capacity */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant rounded p-3">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Occupied
                </span>
                <p className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface tabular-nums mt-0.5">
                  {activeResource.current_occupancy}
                </p>
              </div>
              <div className="bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant rounded p-3">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Capacity
                </span>
                <p className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface tabular-nums mt-0.5">
                  {activeResource.total_capacity}
                </p>
              </div>
              <div className="bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant rounded p-3">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Est. Wait
                </span>
                <p
                  className={`font-headline text-headline-sm tabular-nums mt-0.5 ${getStatusTextColor(
                    activeResource.availability_status
                  )}`}
                >
                  {activeResource.estimated_wait_time > 0
                    ? `${activeResource.estimated_wait_time} min`
                    : 'None'}
                </p>
              </div>
            </div>

            {/* Historical Occupancy Chart */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Recorded Occupancy Trend
                </h3>
                <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline">
                  {resourceHistoryPoints.length} samples
                </span>
              </div>
              {resourceHistoryPoints.length < 2 ? (
                <div className="p-4 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Insufficient historical records for this facility yet. Submit reports to track trend curves.
                </div>
              ) : (
                <div className="h-32 w-full bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant rounded p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={resourceHistoryPoints}
                      margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 10, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 10, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(val) => [`${val}%`, 'Occupancy']}
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="occupancy"
                        stroke="#2563EB"
                        fill="#2563EB"
                        fillOpacity={0.14}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Recent Reports */}
            <div className="flex flex-col gap-3">
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Recent Reports
              </h3>
              {activeResource.recent_reports.length === 0 ? (
                <div className="p-3.5 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No live reports submitted yet — showing baseline capacity telemetry.
                </div>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {activeResource.recent_reports.map((rep) => (
                    <li
                      key={rep.id}
                      className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                          {rep.description
                            ? `"${rep.description}"`
                            : `Reported ${rep.occupancy_level}% occupancy`}
                        </p>
                        <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline mt-1 block">
                          {rep.reporter_name || 'Student'} · {formatTimeAgo(rep.created_at)}
                        </span>
                      </div>
                      <StatusBadge status={rep.availability_status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('report', { prefillReportResourceId: activeResource.id })}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-sm transition-colors duration-state-change"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Report Availability</span>
            </button>
          </aside>
        )}
      </section>
    </AppShell>
  );
}
