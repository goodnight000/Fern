export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-4xl">
      {/* Header skeleton */}
      <header className="mb-8">
        <div className="h-9 w-32 animate-pulse rounded bg-[var(--muted)]" />
        <div className="mt-2 h-5 w-48 animate-pulse rounded bg-[var(--muted)]" />
      </header>

      {/* Signal section skeleton */}
      <section className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-3 w-3 animate-pulse rounded-full bg-[var(--muted)]" />
          <div className="h-6 w-16 animate-pulse rounded bg-[var(--muted)]" />
        </div>

        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="fern-card">
              <div className="flex items-start gap-3">
                <div className="h-5 w-5 animate-pulse rounded-full bg-[var(--muted)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--muted)]" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--muted)]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Noise section skeleton */}
      <section className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-3 w-3 animate-pulse rounded-full bg-[var(--muted)]" />
          <div className="h-6 w-16 animate-pulse rounded bg-[var(--muted)]" />
        </div>

        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="fern-card">
              <div className="flex items-start gap-3">
                <div className="h-5 w-5 animate-pulse rounded-full bg-[var(--muted)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-[var(--muted)]" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--muted)]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
