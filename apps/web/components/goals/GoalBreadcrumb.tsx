'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRight, Target } from 'lucide-react';
import { useGoal } from '@/hooks/use-goals';
import type { Goal, GoalHorizon } from '@fern/shared';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Horizon display configuration
 */
const HORIZON_CONFIG: Record<GoalHorizon, { label: string; shortLabel: string }> = {
  yearly: { label: 'Yearly Goal', shortLabel: 'Year' },
  monthly: { label: 'Monthly Goal', shortLabel: 'Month' },
  weekly: { label: 'Weekly Goal', shortLabel: 'Week' },
  daily: { label: 'Daily Goal', shortLabel: 'Day' },
};

export interface GoalBreadcrumbProps {
  /** The current goal to show breadcrumbs for */
  goal: Goal;
  /** Whether to show compact labels */
  compact?: boolean;
  /** Whether to show the home/goals link */
  showHome?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * BreadcrumbItem - Individual item in the breadcrumb
 */
interface BreadcrumbItemProps {
  goal: Goal;
  compact?: boolean;
  isLast?: boolean;
}

function BreadcrumbItem({ goal, compact = false, isLast = false }: BreadcrumbItemProps) {
  const config = HORIZON_CONFIG[goal.horizon];
  const displayLabel = compact ? config.shortLabel : goal.title;

  if (isLast) {
    return (
      <span
        className={cn(
          'text-sm font-medium text-text-primary',
          'max-w-[200px] truncate'
        )}
        title={goal.title}
      >
        {goal.title}
      </span>
    );
  }

  return (
    <Link
      href={`/goals/${goal.id}`}
      className={cn(
        'text-sm text-text-muted hover:text-text-primary',
        'transition-colors duration-fast',
        'max-w-[150px] truncate',
        'hover:underline underline-offset-2'
      )}
      title={goal.title}
    >
      {displayLabel}
    </Link>
  );
}

/**
 * Recursive component to build the breadcrumb chain
 */
function ParentBreadcrumbs({
  parentGoalId,
  compact,
  items,
}: {
  parentGoalId: string;
  compact?: boolean;
  items: React.ReactNode[];
}) {
  const { data: parentGoal, isLoading } = useGoal(parentGoalId);

  if (isLoading) {
    return (
      <>
        <Skeleton className="h-4 w-20" />
        <ChevronRight className="h-4 w-4 text-text-subtle flex-shrink-0" aria-hidden="true" />
        {items}
      </>
    );
  }

  if (!parentGoal) {
    return <>{items}</>;
  }

  // Recursively get parent breadcrumbs
  const breadcrumbItemProps = compact !== undefined ? { goal: parentGoal, compact } : { goal: parentGoal };
  const currentItem = (
    <React.Fragment key={parentGoal.id}>
      <BreadcrumbItem {...breadcrumbItemProps} />
      <ChevronRight className="h-4 w-4 text-text-subtle flex-shrink-0" aria-hidden="true" />
    </React.Fragment>
  );

  if (parentGoal.parent_goal_id) {
    const recursiveProps = compact !== undefined
      ? { parentGoalId: parentGoal.parent_goal_id, compact, items: [currentItem, ...items] }
      : { parentGoalId: parentGoal.parent_goal_id, items: [currentItem, ...items] };
    return <ParentBreadcrumbs {...recursiveProps} />;
  }

  return (
    <>
      {currentItem}
      {items}
    </>
  );
}

/**
 * GoalBreadcrumb Component
 *
 * Shows the hierarchical path from root goals to the current goal.
 * Displays: Yearly > Monthly > Weekly > Daily or specific goal titles.
 *
 * Features:
 * - Clickable links to parent goals
 * - Horizon-based labels or goal titles
 * - Compact mode for smaller spaces
 * - Optional home/goals link
 * - Recursive parent fetching
 *
 * @example
 * ```tsx
 * <GoalBreadcrumb goal={currentGoal} />
 * <GoalBreadcrumb goal={currentGoal} compact showHome />
 * ```
 */
export function GoalBreadcrumb({
  goal,
  compact = false,
  showHome = true,
  className,
}: GoalBreadcrumbProps) {
  return (
    <nav
      aria-label="Goal hierarchy breadcrumb"
      className={cn('flex items-center gap-2 flex-wrap', className)}
    >
      {/* Home/Goals link */}
      {showHome && (
        <>
          <Link
            href="/goals"
            className={cn(
              'inline-flex items-center gap-1.5',
              'text-sm text-text-muted hover:text-text-primary',
              'transition-colors duration-fast',
              'hover:underline underline-offset-2'
            )}
          >
            <Target className="h-4 w-4" aria-hidden="true" />
            <span>Goals</span>
          </Link>
          <ChevronRight className="h-4 w-4 text-text-subtle flex-shrink-0" aria-hidden="true" />
        </>
      )}

      {/* Parent breadcrumbs (if any) */}
      {goal.parent_goal_id && (
        <ParentBreadcrumbs
          parentGoalId={goal.parent_goal_id}
          compact={compact}
          items={[]}
        />
      )}

      {/* Current goal (last item, not a link) */}
      <BreadcrumbItem goal={goal} compact={compact ?? false} isLast />
    </nav>
  );
}

GoalBreadcrumb.displayName = 'GoalBreadcrumb';

export default GoalBreadcrumb;
