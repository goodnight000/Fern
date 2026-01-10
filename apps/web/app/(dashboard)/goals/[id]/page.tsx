'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Calendar, Lightbulb, AlertTriangle, Info } from 'lucide-react';
import { useGoal } from '@/hooks/use-goals';
import type { Goal, GoalHorizon, SignalClassification } from '@fern/shared';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { GoalProgress } from '@/components/goals/GoalProgress';
import { GoalBreadcrumb } from '@/components/goals/GoalBreadcrumb';
import { GoalHeader } from '@/components/goals/GoalHeader';
import { ChildGoalsList } from '@/components/goals/ChildGoalsList';
import { LinkedTasksList } from '@/components/goals/LinkedTasksList';

/**
 * Horizon display configuration
 */
const HORIZON_CONFIG: Record<GoalHorizon, { label: string; icon: string }> = {
  yearly: { label: 'Yearly Goal', icon: 'Year' },
  monthly: { label: 'Monthly Goal', icon: 'Month' },
  weekly: { label: 'Weekly Goal', icon: 'Week' },
  daily: { label: 'Daily Goal', icon: 'Day' },
};

/**
 * Signal classification display configuration
 */
const SIGNAL_CONFIG: Record<SignalClassification, {
  label: string;
  description: string;
  variant: 'signal' | 'noise' | 'secondary';
  icon: typeof Lightbulb;
}> = {
  signal: {
    label: 'Signal',
    description: 'This goal has been classified as important and aligned with your priorities.',
    variant: 'signal',
    icon: Lightbulb,
  },
  noise: {
    label: 'Noise',
    description: 'This goal may be a distraction from your core priorities. Consider deferring or delegating.',
    variant: 'noise',
    icon: AlertTriangle,
  },
  unclassified: {
    label: 'Unclassified',
    description: 'This goal has not been classified yet.',
    variant: 'secondary',
    icon: Info,
  },
};

/**
 * Formats a date string for display
 */
function formatDate(dateString: string | null): string | null {
  if (!dateString) return null;

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return null;
  }
}

/**
 * Calculates days until or since a date
 */
function getDaysInfo(dateString: string | null): { days: number; isOverdue: boolean } | null {
  if (!dateString) return null;

  try {
    const date = new Date(dateString);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    const diff = date.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    return { days, isOverdue: days < 0 };
  } catch {
    return null;
  }
}

/**
 * Formats the deadline type display
 */
function getDeadlineDisplay(goal: Goal): string | null {
  const daysInfo = getDaysInfo(goal.target_date);
  if (!daysInfo) return null;

  if (goal.completed_at) {
    return 'Completed';
  }

  if (daysInfo.isOverdue) {
    const absDays = Math.abs(daysInfo.days);
    return absDays === 1 ? '1 day overdue' : `${absDays} days overdue`;
  }

  if (daysInfo.days === 0) return 'Due today';
  if (daysInfo.days === 1) return 'Due tomorrow';
  if (daysInfo.days <= 7) return `${daysInfo.days} days left`;
  if (daysInfo.days <= 30) return `${Math.ceil(daysInfo.days / 7)} weeks left`;

  return null;
}

/**
 * Signal Classification Card Component
 */
function SignalClassificationCard({ goal }: { goal: Goal }) {
  const config = SIGNAL_CONFIG[goal.signal_classification];
  const Icon = config.icon;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">
            Classification
          </CardTitle>
          <Badge variant={config.variant}>
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-start gap-3">
          <Icon
            className={cn(
              'h-5 w-5 mt-0.5 flex-shrink-0',
              goal.signal_classification === 'signal' && 'text-signal-accent',
              goal.signal_classification === 'noise' && 'text-noise-accent',
              goal.signal_classification === 'unclassified' && 'text-text-muted'
            )}
          />
          <p className="text-sm text-text-muted">
            {config.description}
          </p>
        </div>

        {/* Confidence score */}
        {goal.signal_confidence > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted">Confidence:</span>
            <div className="flex-1 h-1.5 rounded-full bg-bg-subtle overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-300',
                  goal.signal_classification === 'signal' && 'bg-signal-accent',
                  goal.signal_classification === 'noise' && 'bg-noise-accent',
                  goal.signal_classification === 'unclassified' && 'bg-text-muted'
                )}
                style={{ width: `${goal.signal_confidence * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium text-text-secondary">
              {Math.round(goal.signal_confidence * 100)}%
            </span>
          </div>
        )}

        {/* Reasoning */}
        {goal.signal_reasoning && (
          <div className="pt-2 border-t border-border-default">
            <p className="text-xs text-text-muted leading-relaxed">
              <span className="font-medium">Reasoning: </span>
              {goal.signal_reasoning}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Goal Metadata Card Component
 */
function GoalMetadataCard({ goal }: { goal: Goal }) {
  const horizonConfig = HORIZON_CONFIG[goal.horizon];
  const formattedDate = formatDate(goal.target_date);
  const deadlineDisplay = getDeadlineDisplay(goal);
  const daysInfo = getDaysInfo(goal.target_date);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">
          Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Horizon */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-text-muted">Time Horizon</span>
          <span className="text-sm font-medium text-text-primary">
            {horizonConfig.label}
          </span>
        </div>

        {/* Target date */}
        {formattedDate && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Target Date</span>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-text-muted" />
              <span className="text-sm font-medium text-text-primary">
                {formattedDate}
              </span>
            </div>
          </div>
        )}

        {/* Deadline indicator */}
        {deadlineDisplay && !goal.completed_at && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Status</span>
            <span
              className={cn(
                'text-sm font-medium',
                daysInfo?.isOverdue ? 'text-destructive' : 'text-text-primary'
              )}
            >
              {deadlineDisplay}
            </span>
          </div>
        )}

        {/* Created date */}
        <div className="flex items-center justify-between text-xs text-text-subtle">
          <span>Created</span>
          <span>{formatDate(goal.created_at)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Loading skeleton for the goal detail page
 */
function GoalDetailSkeleton() {
  return (
    <div
      className="min-h-screen p-6 lg:p-8"
      aria-busy="true"
      aria-label="Loading goal details"
      role="status"
    >
      <div className="mx-auto max-w-6xl">
        {/* Breadcrumb skeleton */}
        <div className="mb-6">
          <Skeleton className="h-5 w-48" />
        </div>

        {/* Header skeleton */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Skeleton className="h-9 w-32" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-[130px]" />
              <Skeleton className="h-10 w-10" />
            </div>
          </div>
          <Skeleton className="h-8 w-2/3 mb-2" />
        </div>

        {/* Content grid skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-20 w-full" />
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-full" />
            </div>

            {/* Subgoals */}
            <div className="space-y-4">
              <Skeleton className="h-5 w-32" />
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            </div>

            {/* Tasks */}
            <div className="space-y-4">
              <Skeleton className="h-5 w-24" />
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        </div>
      </div>

      {/* Screen reader announcement */}
      <span className="sr-only">Loading goal details, please wait...</span>
    </div>
  );
}

/**
 * Error state component
 */
function GoalDetailError({ message }: { message: string }) {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertTriangle className="h-8 w-8 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary mb-2">
          Goal Not Found
        </h2>
        <p className="text-sm text-text-muted mb-6">
          {message}
        </p>
        <button
          onClick={() => router.push('/goals')}
          className="text-sm font-medium text-accent-primary hover:underline"
        >
          Back to Goals
        </button>
      </div>
    </div>
  );
}

/**
 * Goal Detail Page
 *
 * Displays comprehensive information about a single goal including:
 * - Breadcrumb navigation showing goal hierarchy
 * - Header with title editing, status dropdown, and actions
 * - Description and progress
 * - Signal/Noise classification with reasoning
 * - Target date and deadline information
 * - Child goals list
 * - Linked tasks list
 *
 * @example Route: /goals/[id]
 */
export default function GoalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const goalId = params['id'] as string;

  const { data: goal, isLoading, error } = useGoal(goalId);

  // Placeholder for progress calculation
  // In a real app, this would be calculated from child goals or linked tasks
  const progress = React.useMemo(() => {
    if (!goal) return 0;
    if (goal.completed_at) return 100;
    return 0;
  }, [goal]);

  // Handle navigation to child goal
  const handleGoalClick = React.useCallback(
    (childGoal: Goal) => {
      router.push(`/goals/${childGoal.id}`);
    },
    [router]
  );

  // Placeholder handlers for add actions
  const handleAddSubgoal = React.useCallback(() => {
    // TODO: Open create goal modal with parent_goal_id preset
    console.log('Add subgoal clicked');
  }, []);

  const handleAddTask = React.useCallback(() => {
    // TODO: Open create task modal with goal_id preset
    console.log('Add task clicked');
  }, []);

  const handleEditGoal = React.useCallback(() => {
    // TODO: Open edit goal modal
    console.log('Edit goal clicked');
  }, []);

  // Loading state
  if (isLoading) {
    return <GoalDetailSkeleton />;
  }

  // Error state
  if (error || !goal) {
    return (
      <GoalDetailError
        message={error?.message || 'The goal you are looking for does not exist or has been deleted.'}
      />
    );
  }

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Skip links for keyboard navigation */}
      <nav aria-label="Skip links" className="sr-only focus-within:not-sr-only">
        <ul className="fixed top-4 left-4 z-50 flex flex-col gap-2 p-4 bg-bg-surface border border-border-default rounded-lg shadow-lg">
          {goal.description && (
            <li>
              <a
                href="#goal-description"
                className="block px-3 py-2 text-sm font-medium text-accent-primary hover:bg-accent-primary-muted rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
              >
                Skip to description
              </a>
            </li>
          )}
          <li>
            <a
              href="#goal-progress"
              className="block px-3 py-2 text-sm font-medium text-accent-primary hover:bg-accent-primary-muted rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
            >
              Skip to progress
            </a>
          </li>
          <li>
            <a
              href="#child-goals"
              className="block px-3 py-2 text-sm font-medium text-accent-primary hover:bg-accent-primary-muted rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
            >
              Skip to sub-goals
            </a>
          </li>
          <li>
            <a
              href="#linked-tasks"
              className="block px-3 py-2 text-sm font-medium text-accent-primary hover:bg-accent-primary-muted rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
            >
              Skip to tasks
            </a>
          </li>
        </ul>
      </nav>

      <div className="mx-auto max-w-6xl">
        {/* Breadcrumb navigation */}
        <div className="mb-6">
          <GoalBreadcrumb goal={goal} />
        </div>

        {/* Header section */}
        <GoalHeader goal={goal} onEdit={handleEditGoal} />

        {/* Main content */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column - Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            {goal.description && (
              <section id="goal-description" aria-labelledby="description-heading" tabIndex={-1}>
                <h3 id="description-heading" className="text-sm font-medium text-text-secondary mb-2">
                  Description
                </h3>
                <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                  {goal.description}
                </p>
              </section>
            )}

            {/* Progress */}
            <section id="goal-progress" aria-labelledby="progress-heading" tabIndex={-1}>
              <h3 id="progress-heading" className="text-sm font-medium text-text-secondary mb-3">
                Progress
              </h3>
              <GoalProgress progress={progress} size="md" />
            </section>

            <Separator />

            {/* Child Goals Section */}
            <section id="child-goals" aria-labelledby="child-goals-heading" tabIndex={-1}>
              <ChildGoalsList
                parentGoalId={goal.id}
                onAddSubgoal={handleAddSubgoal}
                onGoalClick={handleGoalClick}
              />
            </section>

            <Separator />

            {/* Linked Tasks Section */}
            <section id="linked-tasks" aria-labelledby="linked-tasks-heading" tabIndex={-1}>
              <LinkedTasksList
                goalId={goal.id}
                onAddTask={handleAddTask}
              />
            </section>
          </div>

          {/* Right column - Sidebar */}
          <div className="space-y-6">
            {/* Signal Classification Card */}
            <SignalClassificationCard goal={goal} />

            {/* Goal Metadata Card */}
            <GoalMetadataCard goal={goal} />

            {/* Parent Goal Link (if exists) */}
            {goal.parent_goal_id && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">
                    Parent Goal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <button
                    onClick={() => router.push(`/goals/${goal.parent_goal_id}`)}
                    className={cn(
                      'w-full text-left p-3 rounded-lg',
                      'border border-border-default',
                      'hover:border-border-interactive hover:bg-bg-subtle/50',
                      'transition-all duration-fast'
                    )}
                  >
                    <span className="text-sm font-medium text-accent-primary hover:underline">
                      View Parent Goal
                    </span>
                  </button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
