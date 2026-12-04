import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

export function MainDashboardView() {
  const { resources, reports, recommendations, profile, navigate, isDemoMode } = useCampus();

  const displayName = profile?.full_name || 'Sai Tejas';

  const availableCount = resources.filter(
    (r) => r.availability_status === 'Available'
  ).length;
  const openPercentage = ((availableCount / Math.max(1, resources.length)) * 100).toFixed(0);
  const crowdedCount = resources.filter(
    (r) => r.availability_status === 'Crowded' || r.availability_status === 'Full'
  ).length;

  const chartData = resources.slice(0, 8).map((r) => ({
    name: r.name.length > 14 ? `${r.name.slice(0, 13)}…` : r.name,
    fullName: r.name,
    occupancy: r.occupancy_pct,
    status: r.availability_status,
  }));

  const topRec = recommendations[0] || null;
  const recentReports = reports.slice(0, 4);

  return (
    <AppShell>
      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Good afternoon, {displayName}!
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {isDemoMode
              ? 'Viewing seeded demonstration baseline across campus facilities. Submit a pulse to test live recalculation.'
              : "Here's real-time weighted occupancy across your campus facilities."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('report')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-sm transition-colors duration-state-change self-start sm:self-auto whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Report Availability</span>
        </button>
      </section>

      {/* Statistics Cards */}
      <section
        aria-label="Campus statistics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Resources
            </span>
            <Building2
              className="w-4 h-4 text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {resources.length}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Active spaces
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Available Resources
            </span>
            <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {availableCount}
            </span>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              {openPercentage}% open
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Crowded &amp; Full
            </span>
            <AlertTriangle
              className="w-4 h-4 text-light-error dark:text-dark-error"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {crowdedCount}
            </span>
            <span className="font-mono text-mono-sm text-light-error dark:text-dark-error tabular-nums">
              &ge;75% occupied
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Reports
            </span>
            <Zap
              className="w-4 h-4 text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {reports.length}
            </span>
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums">
              {isDemoMode ? 'Session pulses' : 'Live pulses'}
            </span>
          </div>
        </article>
      </section>

      {/* Resource Availability Cards */}
      <section aria-label="Resource availability" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Resource Availability
          </h2>
          <button
            type="button"
            onClick={() => navigate('explorer')}
            className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
          >
            View all {resources.length} resources
          </button>
        </div>

        {resources.length === 0 ? (
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No active campus resources are currently configured.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {resources.slice(0, 6).map((res) => (
              <article
                key={res.id}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4 h-full"
              >
                <header className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {res.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {res.location}
                    </p>
                  </div>
                  <StatusBadge status={res.availability_status} />
                </header>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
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
                  <div className="flex items-center justify-between">
                    <FreshnessLabel freshness={res.freshness} isDemoSeed={res.is_demo_seed} />
                    <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline tabular-nums">
                      {res.last_reported_at
                        ? formatTimeAgo(res.last_reported_at)
                        : 'No recent reports'}
                    </span>
                  </div>
                </div>

                <footer className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline tabular-nums">
                    Wait: {res.estimated_wait_time > 0 ? `~${res.estimated_wait_time}m` : 'None'}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('report', { prefillReportResourceId: res.id })}
                      className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary whitespace-nowrap"
                    >
                      Quick Report
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('explorer', { resourceId: res.id })}
                      className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                    >
                      Details
                    </button>
                  </div>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Occupancy Chart & Smart Recommendation + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Occupancy Chart */}
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Occupancy Snapshot by Facility
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Current occupancy percentage across active spaces
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('analytics')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
            >
              Full Analytics
            </button>
          </header>

          {chartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-body-md">
              No facility data available to chart.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value}% occupied`, 'Occupancy']}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.fullName || ''
                    }
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="occupancy" radius={[4, 4, 0, 0]} maxBarSize={44}>
                    {chartData.map((entry, idx) => {
                      const fill =
                        entry.status === 'Available'
                          ? '#047857'
                          : entry.status === 'Moderately Occupied'
                          ? '#B45309'
                          : '#BA1A1A';
                      return <Cell key={`cell-${idx}`} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        {/* Right Column: Top Smart Recommendation + Recent Activity */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Top Recommendation */}
          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-primary/40 dark:border-dark-primary/40 rounded-md p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary dark:text-dark-primary">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Smart Recommendation
              </span>
              <button
                type="button"
                onClick={() => navigate('recommendations')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                All suggestions
              </button>
            </div>

            {topRec ? (
              <>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {topRec.explanation}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-mono-sm text-success">
                    +{topRec.freeSeatsDelta}% more open space
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('explorer', { resourceId: topRec.recommendedResource.id })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                  >
                    <span>Inspect {topRec.recommendedResource.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Campus resources are comfortably balanced right now with no crowded bottlenecks detected.
              </p>
            )}
          </article>

          {/* Recent Activity Snippet */}
          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-3 flex-1">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                <Activity className="w-4 h-4 text-light-primary" aria-hidden="true" />
                Recent Activity
              </span>
              <button
                type="button"
                onClick={() => navigate('activity')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Live Feed
              </button>
            </div>

            {recentReports.length === 0 ? (
              <div className="py-4 flex flex-col items-start gap-2.5">
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No live student reports submitted yet. Submit an availability check-in to start the campus feed.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('report')}
                  className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container"
                >
                  Submit First Report
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {recentReports.map((rep) => (
                  <li key={rep.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {rep.resource_name || 'Campus Resource'}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {rep.reporter_name || displayName} · {rep.occupancy_level}% occupied
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={rep.availability_status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>
      </section>
    </AppShell>
  );
}
