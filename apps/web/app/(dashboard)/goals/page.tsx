'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useGoalsByHorizon, useGoalsByHorizonGroups } from '@/hooks/use-goals';
import {
  HorizonTabs,
  HorizonTabPanel,
  GoalCard,
  GoalCardSkeleton,
} from '@/components/goals';
import type { Goal, GoalHorizon } from '@fern/shared';

/**
 * Plus icon for the floating action button
 */
function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

/**
 * Target icon for empty state
 */
function TargetIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

/**
 * Empty state messages for each horizon
 */
const EMPTY_STATE_MESSAGES: Record<GoalHorizon, { title: string; description: string }> = {
  yearly: {
    title: 'No yearly goals yet',
    description: 'Set ambitious goals that guide your year forward.',
  },
  monthly: {
    title: 'No monthly goals yet',
    description: 'Break down your yearly goals into monthly milestones.',
  },
  weekly: {
    title: 'No weekly goals yet',
    description: 'Focus on what matters most this week.',
  },
  daily: {
    title: 'No daily goals yet',
    description: 'Set intentions for today.',
  },
};

/**
 * Calculate progress for a goal based on child goals or linked tasks
 * In a real implementation, this would come from the backend
 */
function calculateProgress(goal: Goal, childGoals?: Goal[]): number {
  // If goal is completed, return 100%
  if (goal.completed_at) return 100;

  // If there are child goals, calculate based on their completion
  if (childGoals && childGoals.length > 0) {
    const completed = childGoals.filter((g) => g.completed_at).length;
    return Math.round((completed / childGoals.length) * 100);
  }

  // Default to 0 if no child goals
  return 0;
}

/**
 * EmptyState Component
 */
function EmptyState({
  horizon,
  onAddGoal,
}: {
  horizon: GoalHorizon;
  onAddGoal?: () => void;
}) {
  const { title, description } = EMPTY_STATE_MESSAGES[horizon];

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-6 text-center',
        'rounded-lg border border-dashed border-border-default',
        'bg-bg-surface/50'
      )}
    >
      <div
        className={cn(
          'w-14 h-14 rounded-full flex items-center justify-center mb-5',
          'bg-surface-secondary'
        )}
      >
        <TargetIcon className="w-7 h-7 text-text-muted" />
      </div>
      <h2 className="text-lg font-medium text-text-primary mb-2">{title}</h2>
      <p className="text-sm text-text-secondary max-w-xs mb-6">{description}</p>
      {onAddGoal && (
        <button
          onClick={onAddGoal}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg',
            'text-sm font-medium',
            'bg-accent-primary text-white',
            'hover:bg-accent-primary-hover',
            'transition-colors duration-150',
            'focus-visible:outline-none focus-visible:ring-2',
            'focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base'
          )}
        >
          <PlusIcon className="w-4 h-4" />
          Add {horizon} goal
        </button>
      )}
    </div>
  );
}

/**
 * Loading skeleton for goals list
 */
function GoalsListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <GoalCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * GoalsList Component
 */
function GoalsList({
  goals,
  isLoading,
  horizon,
  onGoalClick,
  onAddGoal,
}: {
  goals: Goal[];
  isLoading: boolean;
  horizon: GoalHorizon;
  onGoalClick: (goalId: string) => void;
  onAddGoal?: () => void;
}) {
  if (isLoading) {
    return <GoalsListSkeleton />;
  }

  if (goals.length === 0) {
    return onAddGoal
      ? <EmptyState horizon={horizon} onAddGoal={onAddGoal} />
      : <EmptyState horizon={horizon} />;
  }

  return (
    <div className="space-y-3">
      {goals.map((goal) => (
        <GoalCard
          key={goal.id}
          goal={goal}
          progress={calculateProgress(goal)}
          onClick={() => onGoalClick(goal.id)}
        />
      ))}
    </div>
  );
}

/**
 * Goals Page Component
 *
 * Main page for viewing and managing goals across different horizons.
 * Features:
 * - Horizon tabs (Yearly / Monthly / Weekly)
 * - Goal cards with progress and status
 * - Loading states with skeletons
 * - Empty states for each horizon
 * - Floating "New Goal" button
 */
export default function GoalsPage() {
  const router = useRouter();
  const [activeHorizon, setActiveHorizon] = React.useState<GoalHorizon>('yearly');

  // Fetch goals for all horizons to get counts
  const { data: groupedGoals, isLoading: isLoadingGroups } = useGoalsByHorizonGroups();

  // Fetch goals for active horizon
  const { data: activeGoals, isLoading: isLoadingActive } = useGoalsByHorizon(activeHorizon);

  // Calculate counts for tabs
  const counts: Partial<Record<GoalHorizon, number>> = {
    yearly: groupedGoals?.yearly?.length ?? 0,
    monthly: groupedGoals?.monthly?.length ?? 0,
    weekly: groupedGoals?.weekly?.length ?? 0,
  };

  // Navigation handlers
  const handleGoalClick = (goalId: string) => {
    router.push(`/goals/${goalId}`);
  };

  const handleAddGoal = () => {
    router.push('/goals/new');
  };

  return (
    <div className="min-h-full">
      {/* Page Header */}
      <header className="mb-8">
        <h1
          className="text-2xl font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Goals
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          Track your progress across different time horizons
        </p>
      </header>

      {/* Horizon Tabs */}
      <HorizonTabs
        value={activeHorizon}
        onValueChange={setActiveHorizon}
        counts={counts}
        loading={isLoadingGroups}
      >
        {/* Yearly Goals Panel */}
        <HorizonTabPanel horizon="yearly">
          <GoalsList
            goals={activeHorizon === 'yearly' ? (activeGoals ?? []) : (groupedGoals?.yearly ?? [])}
            isLoading={activeHorizon === 'yearly' ? isLoadingActive : isLoadingGroups}
            horizon="yearly"
            onGoalClick={handleGoalClick}
            onAddGoal={handleAddGoal}
          />
        </HorizonTabPanel>

        {/* Monthly Goals Panel */}
        <HorizonTabPanel horizon="monthly">
          <GoalsList
            goals={activeHorizon === 'monthly' ? (activeGoals ?? []) : (groupedGoals?.monthly ?? [])}
            isLoading={activeHorizon === 'monthly' ? isLoadingActive : isLoadingGroups}
            horizon="monthly"
            onGoalClick={handleGoalClick}
            onAddGoal={handleAddGoal}
          />
        </HorizonTabPanel>

        {/* Weekly Goals Panel */}
        <HorizonTabPanel horizon="weekly">
          <GoalsList
            goals={activeHorizon === 'weekly' ? (activeGoals ?? []) : (groupedGoals?.weekly ?? [])}
            isLoading={activeHorizon === 'weekly' ? isLoadingActive : isLoadingGroups}
            horizon="weekly"
            onGoalClick={handleGoalClick}
            onAddGoal={handleAddGoal}
          />
        </HorizonTabPanel>
      </HorizonTabs>

      {/* Floating Add Button */}
      <button
        onClick={handleAddGoal}
        className={cn(
          'fixed bottom-20 right-6 lg:bottom-8 lg:right-8',
          'w-14 h-14 min-w-[44px] min-h-[44px] rounded-full',
          'flex items-center justify-center',
          'shadow-lg',
          'transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2',
          'focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base'
        )}
        style={{
          background: 'var(--gradient-accent)',
          color: 'white',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
        }}
        aria-label="Add new goal"
      >
        <PlusIcon className="w-6 h-6" />
      </button>

      {/* Keyboard shortcut hint */}
      <div
        className="fixed bottom-8 right-28 text-xs hidden lg:block"
        style={{ color: 'var(--text-subtle)' }}
      >
        Press{' '}
        <kbd
          className="px-1.5 py-0.5 rounded text-xs"
          style={{
            backgroundColor: 'var(--surface-secondary)',
            border: '1px solid var(--border-default)',
          }}
        >
          G
        </kbd>{' '}
        to add
      </div>
    </div>
  );
}
