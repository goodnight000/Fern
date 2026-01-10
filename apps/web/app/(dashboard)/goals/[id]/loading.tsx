import { Skeleton } from '@/components/ui/skeleton';

/**
 * Loading skeleton for the Goal Detail page
 *
 * Displayed automatically by Next.js while the page is loading.
 * Matches the layout of GoalDetailPage for a smooth transition.
 */
export default function GoalDetailLoading() {
  return (
    <div className="min-h-screen p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Breadcrumb skeleton */}
        <div className="mb-6 flex items-center gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-5 w-32" />
        </div>

        {/* Header skeleton */}
        <header className="mb-8 space-y-4">
          {/* Top row: Back button and actions */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-32" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-[130px]" />
              <Skeleton className="h-10 w-10" />
            </div>
          </div>

          {/* Title */}
          <Skeleton className="h-8 w-2/3" />
        </header>

        {/* Content grid skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description section */}
            <section className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </section>

            {/* Progress section */}
            <section className="space-y-3">
              <Skeleton className="h-4 w-16" />
              <div className="flex items-center gap-3">
                <Skeleton className="h-2 flex-1" />
                <Skeleton className="h-4 w-8" />
              </div>
            </section>

            {/* Separator */}
            <Skeleton className="h-px w-full" />

            {/* Subgoals section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-8 w-16" />
              </div>
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-border-default p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                      <Skeleton className="h-6 w-16 rounded-full" />
                    </div>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-1 flex-1" />
                      <Skeleton className="h-4 w-8" />
                    </div>
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Separator */}
            <Skeleton className="h-px w-full" />

            {/* Tasks section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-12" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-8 w-16" />
              </div>

              {/* Signal tasks */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-2 w-2 rounded-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="rounded-lg border-l-[3px] border border-border-default p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-5 w-5 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-12" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Noise tasks */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-2 w-2 rounded-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <div className="rounded-lg border border-border-default p-4">
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-4 w-4 rounded-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Classification card */}
            <div className="rounded-lg border border-border-default p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <div className="flex items-start gap-3">
                <Skeleton className="h-5 w-5" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-1.5 flex-1" />
                <Skeleton className="h-3 w-8" />
              </div>
            </div>

            {/* Details card */}
            <div className="rounded-lg border border-border-default p-6 space-y-4">
              <Skeleton className="h-5 w-16" />
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
