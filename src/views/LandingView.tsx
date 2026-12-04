import {
  ArrowRight,
  BarChart3,
  Compass,
  Gauge,
  LayoutDashboard,
  PlusCircle,
  Radio,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { StatusBadge, getStatusBarColor, getStatusTextColor } from '../components/StatusBadge';

export function LandingView() {
  const {
    navigate,
    resources,
    reports,
    isDemoMode,
    isAuthenticated,
    profile,
    userInitials,
  } = useCampus();

  const availableCount = resources.filter(
    (r) => r.availability_status === 'Available'
  ).length;
  const highOccCount = resources.filter(
    (r) => r.availability_status === 'Crowded' || r.availability_status === 'Full'
  ).length;

  const previewCards = resources.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded bg-light-primary flex items-center justify-center text-light-on-primary">
              <Radio className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-sm text-light-on-surface whitespace-nowrap">
              CampusPulse
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            <a
              href="#features"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#stats"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Campus Telemetry
            </a>
            <button
              type="button"
              onClick={() => navigate('explorer')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Directory
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated && profile ? (
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-sm">
                  {userInitials}
                </span>
                <span className="font-label text-label-lg">{profile.full_name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded text-light-on-surface hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg shadow-sm transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Explore Campus
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-20">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <span
                className={`w-2 h-2 rounded-full ${isDemoMode ? 'bg-warning' : 'bg-success'}`}
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {isDemoMode
                  ? `Demonstration Baseline · ${resources.length} campus facilities`
                  : `Live across ${resources.length} campus facilities · Supabase Realtime`}
              </span>
            </span>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Your Campus. In Real Time.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl text-pretty">
              Know what&apos;s available before you get there. CampusPulse tracks time-weighted seat occupancy, wait times, and crowd levels across libraries, computer labs, study halls, and dining spaces.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-sm transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-lg">Explore Campus</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container shadow-sm transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-lg">How It Works</span>
              </a>
            </div>
          </div>

          {/* Live Campus Dashboard Preview */}
          <div className="mt-12 lg:mt-16 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm overflow-hidden">
            <div className="bg-light-surface-container border-b border-light-outline-variant px-4 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant" />
                <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant" />
                <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant" />
                <span className="ml-2 font-mono text-mono-sm text-light-on-surface-variant">
                  campuspulse / overview
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${
                  isDemoMode
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? 'bg-warning' : 'bg-success'}`}
                />
                <span className="font-label text-label-md">
                  {isDemoMode ? 'Demo Baseline' : 'Live Sync'}
                </span>
              </span>
            </div>

            <div className="p-6 bg-light-background grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Mini Sidebar Preview */}
              <aside className="hidden lg:flex lg:col-span-3 flex-col gap-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="px-3 py-2 rounded bg-light-surface-container text-light-primary flex items-center gap-2.5 text-left"
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg">Overview</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('explorer')}
                  className="px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center gap-2.5 text-left transition-colors"
                >
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">Explore Resources</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('report')}
                  className="px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center gap-2.5 text-left transition-colors"
                >
                  <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">Live Reports</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('recommendations')}
                  className="px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center gap-2.5 text-left transition-colors"
                >
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">Smart Recommendations</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('analytics')}
                  className="px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center gap-2.5 text-left transition-colors"
                >
                  <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">Analytics</span>
                </button>
              </aside>

              {/* Mini Dashboard Content */}
              <div className="lg:col-span-9 flex flex-col gap-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5">
                    <p className="font-label text-label-md text-light-on-surface-variant">
                      Total Resources
                    </p>
                    <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                      {resources.length}
                    </p>
                  </div>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5">
                    <p className="font-label text-label-md text-light-on-surface-variant">
                      Available Now
                    </p>
                    <p className="font-headline text-headline-md text-success tabular-nums mt-1">
                      {availableCount}
                    </p>
                  </div>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5">
                    <p className="font-label text-label-md text-light-on-surface-variant">
                      Crowded / Full
                    </p>
                    <p className="font-headline text-headline-md text-light-error tabular-nums mt-1">
                      {highOccCount}
                    </p>
                  </div>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5">
                    <p className="font-label text-label-md text-light-on-surface-variant">
                      Live Reports
                    </p>
                    <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
                      {reports.length}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {previewCards.map((res) => (
                    <article
                      key={res.id}
                      onClick={() => navigate('explorer', { resourceId: res.id })}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3 cursor-pointer hover:border-light-primary transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-title text-title-md text-light-on-surface truncate">
                            {res.name}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {res.location}
                          </p>
                        </div>
                        <StatusBadge status={res.availability_status} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {res.current_occupancy} / {res.total_capacity} seats
                        </span>
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${getStatusTextColor(
                            res.availability_status
                          )}`}
                        >
                          {res.free_pct}% free
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className={`h-full rounded-full ${getStatusBarColor(
                            res.availability_status
                          )}`}
                          style={{ width: `${res.occupancy_pct}%` }}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Telemetry Summary Section */}
        <section
          id="stats"
          className="border-y border-light-outline-variant bg-light-surface-container-lowest"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col gap-1">
              <span className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface tabular-nums">
                {resources.length}
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                Monitored campus facilities
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface tabular-nums">
                {availableCount}
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                Facilities open under 45% load
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface tabular-nums">
                {reports.length}
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                Recorded student pulse reports
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface tabular-nums">
                45 min
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                Exponential decay weighting window
              </span>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="font-headline text-headline-lg text-light-on-surface mb-3 text-balance">
              Built for fast campus decisions
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Stop walking across campus only to find every seat taken. CampusPulse combines time-weighted student reports with smart facility routing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <div className="w-10 h-10 rounded bg-light-surface-container flex items-center justify-center text-light-primary">
                <Gauge className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Time-Weighted Occupancy
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Recent student pulses carry higher weight than older reports, and stale readings are explicitly flagged.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <div className="w-10 h-10 rounded bg-light-surface-container flex items-center justify-center text-light-primary">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Smart Alternatives
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                When your preferred library or lab reaches peak load, get instant routing to open spaces with shorter wait times.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <div className="w-10 h-10 rounded bg-light-surface-container flex items-center justify-center text-light-primary">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Rate-Limited Reporting
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Submit a verified occupancy pulse in seconds with server-side validation and anti-spam protection.
              </p>
            </article>
          </div>
        </section>

        {/* How CampusPulse Works */}
        <section
          id="how-it-works"
          className="bg-light-surface-container-lowest border-t border-light-outline-variant py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="font-headline text-headline-lg text-light-on-surface mb-3 text-balance">
                How CampusPulse works
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Three steps from checking availability to finding your seat.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col gap-3">
                <span className="font-mono text-mono-md text-light-primary">Step 1</span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Check weighted availability
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Open the live dashboard or filter by facility type to inspect current capacity, freshness, and wait times across campus.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <span className="font-mono text-mono-md text-light-primary">Step 2</span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Follow smart recommendations
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  If Central Library is crowded, CampusPulse explains and surfaces quieter alternatives like Study Hall with open seats.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <span className="font-mono text-mono-md text-light-primary">Step 3</span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Share a quick status pulse
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  When you arrive, submit a validated occupancy update so everyone sees real-time changes immediately.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant bg-light-background py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-light-primary flex items-center justify-center text-light-on-primary">
              <Radio className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="font-headline text-title-md text-light-on-surface">CampusPulse</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Real-Time Campus Resource Intelligence Platform
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('explorer')}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
            >
              Resources
            </button>
            <button
              type="button"
              onClick={() => navigate('analytics')}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
            >
              Analytics
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
