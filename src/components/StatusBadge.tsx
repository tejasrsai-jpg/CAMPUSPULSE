import { AvailabilityStatus, DataFreshness } from '../types';

interface StatusBadgeProps {
  status: AvailabilityStatus;
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const config =
    status === 'Available'
      ? {
          container: 'bg-success-container text-on-success-container',
          dot: 'bg-success',
        }
      : status === 'Moderately Occupied'
      ? {
          container: 'bg-warning-container text-on-warning-container',
          dot: 'bg-warning',
        }
      : {
          container:
            'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container',
          dot: 'bg-light-error dark:bg-dark-error',
        };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap ${config.container}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <span className="font-label text-label-md">{label || status}</span>
    </span>
  );
}

export function FreshnessLabel({
  freshness,
  isDemoSeed,
}: {
  freshness: DataFreshness;
  isDemoSeed?: boolean;
}) {
  if (isDemoSeed) {
    return (
      <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline">
        Seeded baseline
      </span>
    );
  }
  if (freshness === 'Live') {
    return <span className="font-mono text-mono-sm text-success">Live weighted</span>;
  }
  if (freshness === 'Aging') {
    return <span className="font-mono text-mono-sm text-warning">Aging data</span>;
  }
  return (
    <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline">
      {freshness}
    </span>
  );
}

export function getStatusBarColor(status: AvailabilityStatus): string {
  if (status === 'Available') return 'bg-success';
  if (status === 'Moderately Occupied') return 'bg-warning';
  return 'bg-light-error dark:bg-dark-error';
}

export function getStatusTextColor(status: AvailabilityStatus): string {
  if (status === 'Available') return 'text-success';
  if (status === 'Moderately Occupied') return 'text-warning';
  return 'text-light-error dark:text-dark-error';
}
