import { useMemo, useState } from 'react';
import { CheckCircle2, PlusCircle } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatusBadge } from '../components/StatusBadge';
import { useCampus } from '../context/CampusContext';
import { formatTimeAgo, getInitials } from '../utils/campusEngine';

export function LiveActivityView() {
  const { reports, profile, navigate, isDemoMode, realtimeStatus } = useCampus();
  const [filterMine, setFilterMine] = useState<'all' | 'mine'>('all');

  const visibleReports = useMemo(() => {
    if (filterMine === 'mine') {
      return reports.filter((r) => r.user_id === profile?.id);
    }
    return reports;
  }, [reports, filterMine, profile]);

  return (
    <AppShell maxWidthClass="max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Live Activity Feed
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Real-time student check-ins and time-weighted facility occupancy updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <div className="inline-flex items-center p-1 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setFilterMine('all')}
              className={
                filterMine === 'all'
                  ? 'px-3 py-1 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm font-label text-label-md whitespace-nowrap'
                  : 'px-3 py-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md whitespace-nowrap'
              }
            >
              All Activity
            </button>
            <button
              type="button"
              onClick={() => setFilterMine('mine')}
              className={
                filterMine === 'mine'
                  ? 'px-3 py-1 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm font-label text-label-md whitespace-nowrap'
                  : 'px-3 py-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md whitespace-nowrap'
              }
            >
              My Reports
            </button>
          </div>

          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className={`w-2 h-2 rounded-full ${
                isDemoMode
                  ? 'bg-warning'
                  : realtimeStatus === 'connected'
                  ? 'bg-success'
                  : 'bg-warning'
              }`}
            />
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {reports.length} {reports.length === 1 ? 'report' : 'reports'}
            </span>
          </span>
        </div>
      </div>

      {/* Activity Feed List */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {visibleReports.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              {filterMine === 'mine'
                ? "You haven't submitted any availability reports yet."
                : 'No live reports have been submitted yet. Submit an availability update to see real-time campus pulses here.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('report')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Submit First Report</span>
            </button>
          </div>
        ) : (
          visibleReports.map((rep) => {
            const isMine = rep.user_id === profile?.id;
            const authorName = rep.reporter_name || (isMine ? profile?.full_name || 'Sai Tejas' : 'Student');
            const initials = getInitials(authorName);

            return (
              <article
                key={rep.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-md shrink-0 ${
                      isMine
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {initials}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('explorer', { resourceId: rep.resource_id })}
                        className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary text-left"
                      >
                        {rep.resource_name || 'Campus Resource'}
                      </button>
                      <StatusBadge
                        status={rep.availability_status}
                        label={`${rep.availability_status} (${rep.occupancy_level}%)`}
                      />
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {rep.description
                        ? rep.description
                        : `Reported ${rep.occupancy_level}% occupancy with ~${rep.estimated_wait_time} min estimated wait.`}
                    </p>
                    {isMine ? (
                      <span className="inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {authorName} (Your Contribution)
                      </span>
                    ) : (
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Student Contributor · {authorName}
                      </span>
                    )}
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline tabular-nums shrink-0">
                  {formatTimeAgo(rep.created_at)}
                </span>
              </article>
            );
          })
        )}
      </section>
    </AppShell>
  );
}
