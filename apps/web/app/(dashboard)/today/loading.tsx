import { cn } from '@/lib/utils';

/**
 * Today page loading skeleton
 *
 * Displayed by Next.js during route transitions and initial load.
 * Matches the layout of the Today page for a seamless loading experience.
 */
export default function TodayLoading() {
  return (
    <div className="min-h-full animate-pulse">
      {/* Header skeleton */}
      <header className="mb-8">
        {/* Date line */}
        <div className="h-4 w-40 rounded bg-muted mb-2" />
        {/* Summary line */}
        <div className="h-4 w-32 rounded bg-muted" />
      </header>

      {/* Signal Section */}
      <section className="mb-10" aria-label="Loading signal tasks">
        {/* Section header */}
        <div className="flex items-center gap-3 mb-4">
          {/* Signal dot */}
          <div
            className={cn(
              'w-2 h-2 rounded-full',
              'bg-signal-accent opacity-50'
            )}
          />
          {/* "Signal" label */}
          <div className="h-5 w-14 rounded bg-muted" />
          {/* Count badge */}
          <div className="h-5 w-6 rounded-full bg-muted ml-auto" />
        </div>

        {/* Signal task cards skeleton */}
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                'rounded-lg p-4',
                'border border-signal-border/50',
                'border-l-[3px] border-l-signal-accent/50',
                'bg-signal-bg/50'
              )}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox skeleton */}
                <div className="h-5 w-5 rounded-sm bg-muted flex-shrink-0" />

                {/* Content skeleton */}
                <div className="flex-1 space-y-2">
                  {/* Title */}
                  <div
                    className="h-5 rounded bg-muted"
                    style={{ width: `${70 - i * 10}%` }}
                  />
                  {/* Meta info (time, tag) */}
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-14 rounded bg-muted" />
                    <div className="h-4 w-16 rounded bg-muted" />
                  </div>
                </div>

                {/* Badge skeleton for first item */}
                {i === 1 && (
                  <div className="h-5 w-12 rounded-full bg-muted flex-shrink-0" />
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Noise Section (Deferred) */}
      <section aria-label="Loading deferred tasks">
        {/* Section header - collapsed state */}
        <div className="flex items-center gap-3 py-3 px-1">
          {/* Noise dot */}
          <div className="w-2 h-2 rounded-full bg-muted" />
          {/* "Deferred" label */}
          <div className="h-4 w-16 rounded bg-muted" />
          {/* Count badge */}
          <div className="h-4 w-5 rounded-full bg-muted" />
          {/* Chevron */}
          <div className="h-5 w-5 rounded bg-muted ml-auto" />
        </div>
      </section>

      {/* Floating action button skeleton */}
      <div
        className={cn(
          'fixed bottom-8 right-8',
          'w-14 h-14 rounded-full',
          'bg-muted opacity-60'
        )}
        aria-hidden="true"
      />
    </div>
  );
}
