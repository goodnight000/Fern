'use client';

import * as React from 'react';
import { Plus, Target } from 'lucide-react';
import { useChildGoals } from '@/hooks/use-goals';
import type { Goal } from '@fern/shared';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { GoalCard, GoalCardSkeleton } from './GoalCard';

export interface ChildGoalsListProps {
  /** Parent goal ID to fetch children for */
  parentGoalId: string;
  /** Callback when "Add subgoal" button is clicked */
  onAddSubgoal?: () => void;
  /** Callback when a child goal is clicked */
  onGoalClick?: (goal: Goal) => void;
  /** Additional class names */
  className?: string;
}

/**
 * Empty state component for when there are no child goals
 */
function EmptyState({ onAddSubgoal }: { onAddSubgoal?: () => void }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center',
        'py-12 px-6',
        'rounded-lg border border-dashed border-border-default',
        'bg-bg-subtle/50'
      )}
    >
      <div
        className={cn(
          'w-12 h-12 rounded-full',
          'bg-surface-secondary',
          'flex items-center justify-center',
          'mb-4'
        )}
      >
        <Target className="w-6 h-6 text-text-muted" />
      </div>
      <h4 className="text-base font-medium text-text-primary mb-1">
        No subgoals yet
      </h4>
      <p className="text-sm text-text-muted text-center mb-4 max-w-xs">
        Break this goal down into smaller, actionable subgoals to track progress.
      </p>
      {onAddSubgoal && (
        <Button
          variant="outline"
          size="sm"
          onClick={onAddSubgoal}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Subgoal
        </Button>
      )}
    </div>
  );
}

/**
 * Loading skeleton for the child goals list
 */
function ChildGoalsListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <GoalCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * ChildGoalsList Component
 *
 * Displays a list of child goals (subgoals) for a parent goal.
 * Uses GoalCard component for each child goal.
 *
 * Features:
 * - Fetches child goals using useChildGoals hook
 * - Shows loading skeleton while fetching
 * - Displays empty state with add button when no children
 * - Clickable cards for navigation
 * - Add subgoal button
 *
 * @example
 * ```tsx
 * <ChildGoalsList
 *   parentGoalId={goal.id}
 *   onAddSubgoal={() => openCreateGoalModal()}
 *   onGoalClick={(goal) => router.push(`/goals/${goal.id}`)}
 * />
 * ```
 */
export function ChildGoalsList({
  parentGoalId,
  onAddSubgoal,
  onGoalClick,
  className,
}: ChildGoalsListProps) {
  const { data: childGoals, isLoading, error } = useChildGoals(parentGoalId);

  // Calculate progress for each child goal
  // In a real app, this might come from the API or be calculated differently
  const getGoalProgress = React.useCallback((goal: Goal): number => {
    if (goal.completed_at) return 100;
    // For now, return 0 for non-completed goals
    // This could be enhanced to calculate based on child goals or linked tasks
    return 0;
  }, []);

  // Error state
  if (error) {
    return (
      <div className={cn('p-4 rounded-lg bg-destructive/10 text-destructive', className)}>
        <p className="text-sm">Failed to load subgoals. Please try again.</p>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={className}>
        <ChildGoalsListSkeleton />
      </div>
    );
  }

  // Empty state
  if (!childGoals || childGoals.length === 0) {
    const emptyStateProps = onAddSubgoal ? { onAddSubgoal } : {};
    return (
      <div className={className}>
        <EmptyState {...emptyStateProps} />
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header with add button */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-text-secondary">
          Subgoals ({childGoals.length})
        </h3>
        {onAddSubgoal && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onAddSubgoal}
            className="gap-1.5 text-text-muted hover:text-text-primary"
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        )}
      </div>

      {/* Goal cards list */}
      <div className="space-y-3">
        {childGoals.map((goal) => {
          const cardProps = {
            key: goal.id,
            goal,
            progress: getGoalProgress(goal),
            ...(onGoalClick && { onClick: () => onGoalClick(goal) }),
          };
          return <GoalCard {...cardProps} />;
        })}
      </div>
    </div>
  );
}

ChildGoalsList.displayName = 'ChildGoalsList';

export default ChildGoalsList;
