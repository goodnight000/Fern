'use client';

import * as React from 'react';
import { Plus, CheckSquare } from 'lucide-react';
import { useTasks, useCompleteTask, useUncompleteTask } from '@/hooks/use-tasks';
import type { Task } from '@fern/shared';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SignalTaskCard, NoiseTaskCard } from '@/components/tasks';

export interface LinkedTasksListProps {
  /** Goal ID to fetch linked tasks for */
  goalId: string;
  /** Callback when "Add task" button is clicked */
  onAddTask?: () => void;
  /** Callback when a task is clicked (for editing/viewing details) */
  onTaskClick?: (task: Task) => void;
  /** Additional class names */
  className?: string;
}

/**
 * Empty state component for when there are no linked tasks
 */
function EmptyState({ onAddTask }: { onAddTask?: () => void }) {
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
        <CheckSquare className="w-6 h-6 text-text-muted" />
      </div>
      <h4 className="text-base font-medium text-text-primary mb-1">
        No tasks yet
      </h4>
      <p className="text-sm text-text-muted text-center mb-4 max-w-xs">
        Add tasks to track actionable items that contribute to this goal.
      </p>
      {onAddTask && (
        <Button
          variant="outline"
          size="sm"
          onClick={onAddTask}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      )}
    </div>
  );
}

/**
 * Loading skeleton for the linked tasks list
 */
function LinkedTasksListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="p-4 rounded-lg border border-border-default bg-bg-surface">
          <div className="flex items-start gap-3">
            <Skeleton className="h-5 w-5 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * LinkedTasksList Component
 *
 * Displays a list of tasks linked to a specific goal.
 * Uses SignalTaskCard or NoiseTaskCard based on classification.
 *
 * Features:
 * - Fetches tasks using useTasks hook with goal_id filter
 * - Shows loading skeleton while fetching
 * - Displays empty state with add button when no tasks
 * - Inline task completion with optimistic updates
 * - Separates signal and noise tasks
 * - Add task button
 *
 * @example
 * ```tsx
 * <LinkedTasksList
 *   goalId={goal.id}
 *   onAddTask={() => openCreateTaskModal()}
 *   onTaskClick={(task) => openTaskDetail(task)}
 * />
 * ```
 */
export function LinkedTasksList({
  goalId,
  onAddTask,
  onTaskClick,
  className,
}: LinkedTasksListProps) {
  const { data: tasks, isLoading, error } = useTasks({ goal_id: goalId });
  const completeTask = useCompleteTask();
  const uncompleteTask = useUncompleteTask();

  // Separate tasks by classification
  const { signalTasks, noiseTasks, unclassifiedTasks } = React.useMemo(() => {
    if (!tasks) {
      return { signalTasks: [], noiseTasks: [], unclassifiedTasks: [] };
    }

    return {
      signalTasks: tasks.filter((t) => t.signal_classification === 'signal'),
      noiseTasks: tasks.filter((t) => t.signal_classification === 'noise'),
      unclassifiedTasks: tasks.filter((t) => t.signal_classification === 'unclassified'),
    };
  }, [tasks]);

  // Handle task completion toggle
  const handleTaskComplete = React.useCallback(
    (task: Task, completed: boolean) => {
      if (completed) {
        completeTask.mutate(task.id);
      } else {
        uncompleteTask.mutate(task.id);
      }
    },
    [completeTask, uncompleteTask]
  );

  // Handle noise task complete with the different signature
  const handleNoiseTaskComplete = React.useCallback(
    (taskId: string, completed: boolean) => {
      if (completed) {
        completeTask.mutate(taskId);
      } else {
        uncompleteTask.mutate(taskId);
      }
    },
    [completeTask, uncompleteTask]
  );

  // Count completed and total tasks
  const completedCount = tasks?.filter((t) => t.completed_at !== null).length ?? 0;
  const totalCount = tasks?.length ?? 0;

  // Error state
  if (error) {
    return (
      <div className={cn('p-4 rounded-lg bg-destructive/10 text-destructive', className)}>
        <p className="text-sm">Failed to load tasks. Please try again.</p>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={className}>
        <LinkedTasksListSkeleton />
      </div>
    );
  }

  // Empty state
  if (!tasks || tasks.length === 0) {
    const emptyStateProps = onAddTask ? { onAddTask } : {};
    return (
      <div className={className}>
        <EmptyState {...emptyStateProps} />
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with stats and add button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-text-secondary">
            Tasks
          </h3>
          <span className="text-xs text-text-muted">
            {completedCount}/{totalCount} completed
          </span>
        </div>
        {onAddTask && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onAddTask}
            className="gap-1.5 text-text-muted hover:text-text-primary"
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        )}
      </div>

      {/* Signal Tasks Section */}
      {signalTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-signal-accent" />
            <h4 className="text-xs font-medium text-text-muted uppercase tracking-wide">
              Signal ({signalTasks.length})
            </h4>
          </div>
          <div className="space-y-2">
            {signalTasks.map((task, index) => {
              const cardProps = {
                key: task.id,
                task,
                isHighestPriority: index === 0 && !task.completed_at,
                onComplete: (t: Task, completed: boolean) => handleTaskComplete(t, completed),
                ...(onTaskClick && { onClick: () => onTaskClick(task) }),
              };
              return <SignalTaskCard {...cardProps} />;
            })}
          </div>
        </div>
      )}

      {/* Unclassified Tasks Section */}
      {unclassifiedTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-text-muted" />
            <h4 className="text-xs font-medium text-text-muted uppercase tracking-wide">
              Unclassified ({unclassifiedTasks.length})
            </h4>
          </div>
          <div className="space-y-2">
            {unclassifiedTasks.map((task) => {
              const cardProps = {
                key: task.id,
                task,
                onComplete: (t: Task, completed: boolean) => handleTaskComplete(t, completed),
                ...(onTaskClick && { onClick: () => onTaskClick(task) }),
              };
              return <SignalTaskCard {...cardProps} />;
            })}
          </div>
        </div>
      )}

      {/* Noise Tasks Section */}
      {noiseTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-noise-accent" />
            <h4 className="text-xs font-medium text-text-muted uppercase tracking-wide">
              Noise / Deferred ({noiseTasks.length})
            </h4>
          </div>
          <div className="space-y-2">
            {noiseTasks.map((task) => {
              const cardProps = {
                key: task.id,
                task,
                onComplete: handleNoiseTaskComplete,
                ...(onTaskClick && { onTaskClick }),
              };
              return <NoiseTaskCard {...cardProps} />;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

LinkedTasksList.displayName = 'LinkedTasksList';

export default LinkedTasksList;
