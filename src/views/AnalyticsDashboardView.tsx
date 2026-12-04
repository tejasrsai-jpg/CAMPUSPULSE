import { useMemo, useState } from 'react';
import { BarChart3, Clock, FileText, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { useCampus } from '../context/CampusContext';

type RangeFilter = '24h' | '7d' | 'all';

export function AnalyticsDashboardView() {
  const { resources, history, reports, navigate, isDemoMode } = useCampus();
  const [range, setRange] = useState<RangeFilter>('24h');

  const cutoffMs = useMemo(() => {
    const now = Date.now();
    if (range === '24h') return now - 24 * 60 * 60 * 1000;
    if (range === '7d') return now - 7 * 24 * 60 * 60 * 1000;
    return 0;
  }, [range]);

  const filteredHistory = useMemo(
    () => history.filter((h) => new Date(h.recorded_at).getTime() >= cutoffMs),
    [history, cutoffMs]
  );

  const filteredReports = useMemo(
    () => reports.filter((r) => new Date(r.created_at).getTime() >= cutoffMs),
    [reports, cutoffMs]
  );

  // 1. Occupancy Trends (aggregate filteredHistory by chronological bucket)
  const occupancyTrendData = useMemo(() => {
    if (filteredHistory.length === 0) return [];
    const buckets = new Map<string, { sum: number; count: number; ts: number }>();

    for (const pt of filteredHistory) {
      const d = new Date(pt.recorded_at);
      const label =
        range === '24h'
          ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
          : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      const existing = buckets.get(label);
      if (existing) {
        existing.sum += pt.occupancy;
        existing.count += 1;
      } else {
        buckets.set(label, { sum: pt.occupancy, count: 1, ts: d.getTime() });
      }
    }

    return Array.from(buckets.entries())
      .sort((a, b) => a[1].ts - b[1].ts)
      .slice(-14)
      .map(([label, val]) => ({
        label,
        avgOccupancy: Math.round(val.sum / val.count),
      }));
  }, [filteredHistory, range]);

  // 2. Peak Usage Hours (aggregate filteredHistory by hour of day)
  const peakHoursData = useMemo(() => {
    if (filteredHistory.length === 0) return [];
    const byHour = new Map<number, { sum: number; count: number }>();

    for (const pt of filteredHistory) {
      const hr = new Date(pt.recorded_at).getHours();
      const prev = byHour.get(hr) || { sum: 0, count: 0 };
      byHour.set(hr, { sum: prev.sum + pt.occupancy, count: prev.count + 1 });
    }

    return Array.from(byHour.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([hour, val]) => {
        const suffix = hour >= 12 ? 'PM' : 'AM';
        const displayHr = hour % 12 === 0 ? 12 : hour % 12;
        return {
          hourLabel: `${displayHr}${suffix}`,
          occupancy: Math.round(val.sum / val.count),
        };
      });
  }, [filteredHistory]);

  const peakHourSummary = useMemo(() => {
    if (peakHoursData.length === 0) return 'No peak data yet';
    const max = [...peakHoursData].sort((a, b) => b.occupancy - a.occupancy)[0];
    return `Peak: ${max.hourLabel} (${max.occupancy}%)`;
  }, [peakHoursData]);

  // 3. Most-Used Resources & Utilization (from active resources + report counts)
  const utilizationData = useMemo(() => {
    return [...resources]
      .sort((a, b) => b.occupancy_pct - a.occupancy_pct)
      .map((res) => ({
        id: res.id,
        name: res.name.length > 18 ? `${res.name.slice(0, 17)}…` : res.name,
        fullName: res.name,
        occupancy: res.occupancy_pct,
        status: res.availability_status,
        reportCount: filteredReports.filter((r) => r.resource_id === res.id).length,
      }));
  }, [resources, filteredReports]);

  // 4. Daily Report Activity (strictly from real submitted reports)
  const dailyReportActivity = useMemo(() => {
    if (filteredReports.length === 0) return [];
    const byDay = new Map<string, { count: number; ts: number }>();

    for (const rep of filteredReports) {
      const d = new Date(rep.created_at);
      const dayKey = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      const existing = byDay.get(dayKey);
      if (existing) {
        existing.count += 1;
      } else {
        byDay.set(dayKey, { count: 1, ts: d.getTime() });
      }
    }

    return Array.from(byDay.entries())
      .sort((a, b) => a[1].ts - b[1].ts)
      .slice(-10)
      .map(([day, val]) => ({
        day,
        reports: val.count,
      }));
  }, [filteredReports]);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Campus Analytics
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {isDemoMode
              ? 'Recorded baseline occupancy history and live session reporting velocity.'
              : 'Recorded historical occupancy trends, peak hours, and live report activity.'}
          </p>
        </div>

        <select
          aria-label="Time range"
          value={range}
          onChange={(e) => setRange(e.target.value as RangeFilter)}
          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2 font-label text-label-md text-light-on-surface dark:text-dark-on-surface self-start sm:self-auto"
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="all">All Recorded</option>
        </select>
      </div>

      {/* Top Row: Occupancy Trends + Peak Usage Hours */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Occupancy Trends */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Occupancy Trends
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Average campus occupancy across recorded snapshots
                </p>
              </div>
            </div>
            <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline tabular-nums">
              {filteredHistory.length} pts
            </span>
          </header>

          {occupancyTrendData.length < 2 ? (
            <div className="h-56 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col items-center justify-center text-center gap-2">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Insufficient historical data in this time window to plot occupancy trends.
              </p>
              <button
                type="button"
                onClick={() => navigate('report')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Submit a report to record a new snapshot
              </button>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={occupancyTrendData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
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
                    formatter={(val) => [`${val}%`, 'Avg Occupancy']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgOccupancy"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.14}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        {/* Peak Usage Hours */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Peak Usage Hours
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Average facility load grouped by hour of day
                </p>
              </div>
            </div>
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
              {peakHourSummary}
            </span>
          </header>

          {peakHoursData.length === 0 ? (
            <div className="h-56 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-6 flex items-center justify-center text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No hourly usage records exist for the selected range yet.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={peakHoursData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="hourLabel"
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
                    formatter={(val) => [`${val}%`, 'Avg Load']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="occupancy" radius={[4, 4, 0, 0]} maxBarSize={36}>
                    {peakHoursData.map((entry, idx) => (
                      <Cell
                        key={`hr-${idx}`}
                        fill={entry.occupancy >= 75 ? '#004AC6' : '#93C5FD'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </section>

      {/* Bottom Row: Resource Utilization & Most-Used + Daily Report Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Resource Utilization & Most-Used Resources */}
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Resource Utilization &amp; Most-Used Facilities
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Current utilization ordered from highest to lowest demand
                </p>
              </div>
            </div>
          </header>

          {utilizationData.length === 0 ? (
            <div className="h-56 flex items-center justify-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No active campus facilities found.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={utilizationData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={125}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val) => [`${val}%`, 'Utilization']}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.fullName || ''
                    }
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="occupancy" radius={[0, 4, 4, 0]} maxBarSize={22}>
                    {utilizationData.map((item, idx) => {
                      const fill =
                        item.status === 'Available'
                          ? '#047857'
                          : item.status === 'Moderately Occupied'
                          ? '#B45309'
                          : '#BA1A1A';
                      return <Cell key={`util-${idx}`} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        {/* Daily Report Activity */}
        <article className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Daily Report Activity
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Actual student crowd reports submitted per day
                </p>
              </div>
            </div>
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums">
              {filteredReports.length} total
            </span>
          </header>

          {dailyReportActivity.length === 0 ? (
            <div className="flex-1 min-h-48 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col items-center justify-center text-center gap-3">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No live reports recorded yet — submit a report to populate daily reporting trends.
              </p>
              <button
                type="button"
                onClick={() => navigate('report')}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                Submit a Report
              </button>
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyReportActivity}
                  margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val) => [`${val} reports`, 'Submitted']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="reports" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </section>
    </AppShell>
  );
}
