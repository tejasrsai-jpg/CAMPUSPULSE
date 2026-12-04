export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse" aria-busy="true" aria-label="Loading campus data">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 h-24"
          >
            <div className="h-3 w-24 bg-light-surface-container dark:bg-dark-surface-container rounded mb-4" />
            <div className="h-6 w-16 bg-light-surface-container dark:bg-dark-surface-container rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 h-44"
          >
            <div className="h-4 w-36 bg-light-surface-container dark:bg-dark-surface-container rounded mb-2" />
            <div className="h-3 w-24 bg-light-surface-container dark:bg-dark-surface-container rounded mb-6" />
            <div className="h-2 w-full bg-light-surface-container dark:bg-dark-surface-container rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
