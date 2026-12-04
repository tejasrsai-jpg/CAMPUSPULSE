import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatusBadge } from '../components/StatusBadge';
import { useCampus } from '../context/CampusContext';

export function SmartRecommendationsView() {
  const { recommendations, navigate } = useCampus();

  const topRec = recommendations[0] || null;

  return (
    <AppShell>
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Smart Recommendations
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Rule-based alternatives matched by availability status, occupancy percentage, facility category, and estimated wait time.
        </p>
      </div>

      {recommendations.length === 0 ? (
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            No crowded bottlenecks right now
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg">
            Every active campus facility currently has manageable occupancy. You can inspect all open spaces directly in the Resource Explorer.
          </p>
          <button
            type="button"
            onClick={() => navigate('explorer')}
            className="mt-1 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            Browse All Resources
          </button>
        </section>
      ) : (
        <>
          {/* Primary Recommendation Callout */}
          {topRec && (
            <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-primary dark:border-dark-primary rounded-md p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                    Top Alternative Right Now
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
                    Switch from {topRec.sourceResource.name} ({topRec.sourceResource.occupancy_pct}%) to{' '}
                    {topRec.recommendedResource.name} ({topRec.recommendedResource.occupancy_pct}%)
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {topRec.explanation}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('explorer', { resourceId: topRec.recommendedResource.id })
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-sm transition-colors duration-state-change shrink-0 whitespace-nowrap"
              >
                <span className="font-label text-label-lg">
                  View {topRec.recommendedResource.name}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </section>
          )}

          {/* Recommendation Cards Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {recommendations.map((rec) => {
              const openSeats = Math.max(
                0,
                rec.recommendedResource.total_capacity - rec.recommendedResource.current_occupancy
              );
              return (
                <article
                  key={rec.id}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4 h-full"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-outline dark:text-dark-outline truncate">
                        Instead of {rec.sourceResource.name} ({rec.sourceResource.occupancy_pct}%)
                      </span>
                      <StatusBadge
                        status={rec.recommendedResource.availability_status}
                        label={`${rec.recommendedResource.free_pct}% free`}
                      />
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {rec.recommendedResource.name} — {rec.recommendedResource.location}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {rec.explanation}
                    </p>
                  </div>
                  <footer className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {openSeats} open ·{' '}
                      {rec.waitSavingsMinutes > 0
                        ? `Saves ~${rec.waitSavingsMinutes}m wait`
                        : rec.recommendedResource.estimated_wait_time === 0
                        ? 'No wait'
                        : `~${rec.recommendedResource.estimated_wait_time}m wait`}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('explorer', { resourceId: rec.recommendedResource.id })
                      }
                      className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                    >
                      Select
                    </button>
                  </footer>
                </article>
              );
            })}
          </section>
        </>
      )}
    </AppShell>
  );
}
