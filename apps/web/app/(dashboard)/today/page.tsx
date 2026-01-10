'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useTodayTasks, useCompleteTask, useUncompleteTask } from '@/hooks/use-tasks';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcut';
import { useRightPanel } from '@/components/layout/RightPanelContext';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  SignalTaskCard,
  NoiseDrawer,
  QuickCapture,
} from '@/components/tasks';
import { TaskDetailsPanel } from '@/components/tasks/TaskDetailsPanel';
import { Skeleton } from '@/components/ui/skeleton';
import type { Task } from '@fern/shared';

/**
 * Formats the current date for display
 * Returns format: "Thursday, January 9"
 */
function formatDateHeader(): string {
  const today = new Date();
  return today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Get today's date in ISO format for scheduling new tasks
 */
function getTodayISO(): string {
  const date = new Date().toISOString().split('T')[0];
  if (!date) {
    throw new Error('Failed to parse date');
  }
  return date;
}

/**
 * Empty state component with elegant illustration
 */
function EmptyState({ onAddClick }: { onAddClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {/* Elegant empty state icon */}
      <div
        className={cn(
          'w-16 h-16 mb-6 rounded-full',
          'flex items-center justify-center',
          'bg-surface-secondary'
        )}
      >
        <svg
          className="w-8 h-8 text-text-muted"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      </div>

      <p className="text-lg text-text-secondary mb-2">Nothing pressing today</p>
      <p className="text-sm text-text-muted mb-6">
        Take a moment to breathe, or add something to focus on.
      </p>

      <button
        onClick={onAddClick}
        className={cn(
          'inline-flex items-center gap-2',
          'px-4 py-2 rounded-lg',
          'text-sm font-medium',
          'text-text-muted hover:text-accent-primary',
          'bg-transparent hover:bg-surface-secondary',
          'border border-transparent hover:border-border',
          'transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2'
        )}
      >
        Add something
      </button>
    </div>
  );
}

/**
 * Error state component
 */
function ErrorState({
  error,
  onRetry,
}: {
  error: Error;
  onRetry: () => void;
}) {
  // Determine helpful guidance based on error type
  const getErrorGuidance = (errorMessage: string) => {
    if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
      return 'Please check your internet connection and try again.';
    }
    if (errorMessage.includes('timeout')) {
      return 'The request took too long. Please try again in a moment.';
    }
    if (errorMessage.includes('unauthorized') || errorMessage.includes('401')) {
      return 'Your session may have expired. Please refresh the page or log in again.';
    }
    return 'This might be a temporary issue. Please try again, or refresh the page if the problem persists.';
  };

  const guidance = getErrorGuidance(error.message?.toLowerCase() || '');

  return (
    <div
      className="flex flex-col items-center justify-center py-16 text-center"
      role="alert"
      aria-live="assertive"
    >
      <div
        className={cn(
          'w-16 h-16 mb-6 rounded-full',
          'flex items-center justify-center',
          'bg-destructive/10'
        )}
      >
        <svg
          className="w-8 h-8 text-destructive"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <h2 className="text-lg font-medium text-text-secondary mb-2">
        Unable to load tasks
      </h2>
      <p className="text-sm text-text-muted mb-2">
        {error.message || 'Something went wrong. Please try again.'}
      </p>
      <p className="text-sm text-text-muted mb-6 max-w-md">
        {guidance}
      </p>

      <button
        onClick={onRetry}
        aria-label="Retry loading tasks"
        className={cn(
          'inline-flex items-center gap-2',
          'px-4 py-2 rounded-lg',
          'text-sm font-medium',
          'text-white',
          'bg-accent-primary hover:bg-accent-primary-hover',
          'transition-colors duration-150',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2'
        )}
      >
        Try again
      </button>

      {/* Screen reader announcement */}
      <span className="sr-only">
        Error loading tasks: {error.message || 'Unknown error'}. {guidance} Press the Try again button to retry.
      </span>
    </div>
  );
}

/**
 * Loading skeleton for the Today page
 */
function TodayLoadingSkeleton() {
  return (
    <div
      className="animate-in fade-in duration-200"
      aria-busy="true"
      aria-label="Loading today's tasks"
      role="status"
    >
      {/* Header skeleton */}
      <header className="mb-8">
        <Skeleton className="h-5 w-40 mb-2" />
        <div className="flex items-baseline gap-3">
          <Skeleton className="h-8 w-48" />
        </div>
      </header>

      {/* Signal section skeleton */}
      <section className="mb-10" aria-label="Loading signal tasks">
        <div className="flex items-center gap-3 mb-4">
          <Skeleton className="h-2 w-2 rounded-full" />
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-6 ml-auto rounded-full" />
        </div>

        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                'rounded-lg p-4',
                'border border-signal-border border-l-[3px] border-l-signal-accent',
                'bg-signal-bg'
              )}
            >
              <div className="flex items-start gap-3">
                <Skeleton className="h-5 w-5 rounded-sm flex-shrink-0" />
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
      </section>

      {/* Noise section skeleton */}
      <section aria-label="Loading deferred tasks">
        <div className="flex items-center gap-3 py-3">
          <Skeleton className="h-2 w-2 rounded-full" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-6 rounded-full" />
          <Skeleton className="h-5 w-5 ml-auto" />
        </div>
      </section>

      {/* Screen reader announcement */}
      <span className="sr-only">Loading your tasks, please wait...</span>
    </div>
  );
}

/**
 * Today View Page
 *
 * The main command center for daily task management.
 * Displays signal tasks prominently and noise tasks in a collapsible drawer.
 *
 * Features:
 * - Real-time data from API via useTodayTasks hook
 * - Optimistic updates for task completion
 * - Keyboard navigation (J/K to navigate, Enter to expand, N for new task)
 * - Right panel integration for task details
 * - Floating action button for quick task creation
 */
export default function TodayPage() {
  const quickCaptureRef = React.useRef<HTMLInputElement>(null);
  const [selectedTaskIndex, setSelectedTaskIndex] = React.useState<number>(-1);
  const [showQuickCapture, setShowQuickCapture] = React.useState(false);

  // Fetch today's tasks
  const {
    data: tasks = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTodayTasks();

  // Task mutations with optimistic updates
  const completeTaskMutation = useCompleteTask({
    onError: (error) => {
      toast({
        title: 'Failed to complete task',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const uncompleteTaskMutation = useUncompleteTask({
    onError: (error) => {
      toast({
        title: 'Failed to uncomplete task',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Right panel context for task details
  const { setRightPanel } = useRightPanel();

  // Separate tasks into signal and noise
  const signalTasks = React.useMemo(
    () => tasks.filter((task) => task.signal_classification === 'signal'),
    [tasks]
  );

  const noiseTasks = React.useMemo(
    () => tasks.filter((task) => task.signal_classification !== 'signal'),
    [tasks]
  );

  // All tasks for keyboard navigation (signal first, then noise)
  const allTasks = React.useMemo(
    () => [...signalTasks, ...noiseTasks],
    [signalTasks, noiseTasks]
  );

  // Count of incomplete signal tasks
  const signalCount = React.useMemo(
    () => signalTasks.filter((t) => t.completed_at === null).length,
    [signalTasks]
  );

  // Handle task completion toggle
  const handleTaskComplete = React.useCallback(
    (task: Task, completed: boolean) => {
      if (completed) {
        completeTaskMutation.mutate(task.id);
      } else {
        uncompleteTaskMutation.mutate(task.id);
      }
    },
    [completeTaskMutation, uncompleteTaskMutation]
  );

  // Handle task click to open details panel
  const handleTaskClick = React.useCallback(
    (task: Task) => {
      const index = allTasks.findIndex((t) => t.id === task.id);
      setSelectedTaskIndex(index);
      setRightPanel(
        <TaskDetailsPanel
          task={task}
          onClose={() => {
            setRightPanel(null);
            setSelectedTaskIndex(-1);
          }}
          onComplete={(completed) => handleTaskComplete(task, completed)}
        />
      );
    },
    [allTasks, setRightPanel, handleTaskComplete]
  );

  // Focus quick capture input
  const focusQuickCapture = React.useCallback(() => {
    setShowQuickCapture(true);
    // Delay to allow animation
    setTimeout(() => {
      quickCaptureRef.current?.focus();
    }, 100);
  }, []);

  // Memoized keyboard shortcut callbacks to prevent unnecessary re-registrations
  const handleMoveDown = React.useCallback(() => {
    if (allTasks.length === 0) return;
    const newIndex = Math.min(selectedTaskIndex + 1, allTasks.length - 1);
    setSelectedTaskIndex(newIndex);
    const task = allTasks[newIndex];
    if (task) handleTaskClick(task);
  }, [allTasks, selectedTaskIndex, handleTaskClick]);

  const handleMoveUp = React.useCallback(() => {
    if (allTasks.length === 0) return;
    const newIndex = Math.max(selectedTaskIndex - 1, 0);
    setSelectedTaskIndex(newIndex);
    const task = allTasks[newIndex];
    if (task) handleTaskClick(task);
  }, [allTasks, selectedTaskIndex, handleTaskClick]);

  const handleExpandSelected = React.useCallback(() => {
    if (selectedTaskIndex >= 0 && selectedTaskIndex < allTasks.length) {
      const task = allTasks[selectedTaskIndex];
      if (task) handleTaskClick(task);
    }
  }, [allTasks, selectedTaskIndex, handleTaskClick]);

  const handleClosePanel = React.useCallback(() => {
    setRightPanel(null);
    setSelectedTaskIndex(-1);
  }, [setRightPanel]);

  // Memoized shortcuts array to prevent unnecessary effect re-runs
  const shortcuts = React.useMemo(
    () => [
      // N to open quick capture (already handled in QuickCapture component)
      // but we add it here for the FAB
      {
        key: 'n',
        callback: focusQuickCapture,
        enableOnInputs: false,
      },
      // J to move down
      {
        key: 'j',
        callback: handleMoveDown,
        enableOnInputs: false,
      },
      // K to move up
      {
        key: 'k',
        callback: handleMoveUp,
        enableOnInputs: false,
      },
      // Enter to expand selected task
      {
        key: 'Enter',
        callback: handleExpandSelected,
        enableOnInputs: false,
      },
      // Escape to close panel
      {
        key: 'Escape',
        callback: handleClosePanel,
        enableOnInputs: true,
      },
    ],
    [focusQuickCapture, handleMoveDown, handleMoveUp, handleExpandSelected, handleClosePanel]
  );

  // Keyboard shortcuts
  useKeyboardShortcuts(shortcuts);

  // Handle new task created
  const handleTaskCreated = React.useCallback(() => {
    setShowQuickCapture(false);
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-full">
        <TodayLoadingSkeleton />
      </div>
    );
  }

  // Error state
  if (isError && error) {
    return (
      <div className="min-h-full">
        <ErrorState error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  // Format date for header
  const dateString = formatDateHeader();
  const todayISO = getTodayISO();

  return (
    <div className="min-h-full pb-24">
      {/* Header */}
      <header className="mb-8">
        <p className="text-sm font-medium tracking-wide uppercase mb-1 text-text-muted">
          {dateString}
        </p>
        {signalCount > 0 && (
          <p className="text-sm text-text-secondary">
            {signalCount} signal task{signalCount !== 1 ? 's' : ''} today
          </p>
        )}
      </header>

      {/* Empty State */}
      {tasks.length === 0 && (
        <EmptyState onAddClick={focusQuickCapture} />
      )}

      {/* Signal Section */}
      {signalTasks.length > 0 && (
        <section className="mb-10" aria-label="Signal tasks">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-2 h-2 rounded-full bg-signal-accent"
              aria-hidden="true"
            />
            <h2 className="text-base font-medium text-text-primary">
              Signal
            </h2>
            <span className="badge-signal ml-auto" aria-label={`${signalTasks.length} signal tasks`}>
              {signalTasks.length}
            </span>
          </div>

          <div
            className="space-y-3 max-h-[70vh] overflow-y-auto pr-1"
            role="list"
            aria-label="Signal tasks list"
          >
            {signalTasks.map((task, index) => (
              <SignalTaskCard
                key={task.id}
                task={task}
                isHighestPriority={index === 0 && task.completed_at === null}
                isSelected={
                  selectedTaskIndex === allTasks.findIndex((t) => t.id === task.id)
                }
                onClick={handleTaskClick}
                onComplete={handleTaskComplete}
                tabIndex={0}
              />
            ))}
          </div>
        </section>
      )}

      {/* Noise Section (Deferred) */}
      {noiseTasks.length > 0 && (
        <section className="mb-10" aria-label="Deferred tasks">
          <NoiseDrawer
            tasks={noiseTasks}
            label="Deferred"
            onTaskComplete={(taskId, completed) => {
              const task = noiseTasks.find((t) => t.id === taskId);
              if (task) handleTaskComplete(task, completed);
            }}
            onTaskClick={handleTaskClick}
          />
        </section>
      )}

      {/* Quick Capture (shown when activated) */}
      {showQuickCapture && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 z-50 animate-in slide-in-from-bottom-4 fade-in duration-200">
          <QuickCapture
            autoFocus
            defaultScheduledDate={todayISO}
            onTaskCreated={handleTaskCreated}
            showShortcutHint
            className="shadow-xl"
          />
        </div>
      )}

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8 flex flex-col items-end gap-2 z-40">
        {/* Keyboard shortcut hint */}
        <div
          className={cn(
            'hidden lg:block',
            'text-xs text-text-subtle',
            'opacity-0 group-hover:opacity-100 transition-opacity'
          )}
        >
          Press{' '}
          <kbd
            className={cn(
              'px-1.5 py-0.5 rounded text-xs',
              'bg-surface-secondary border border-border'
            )}
          >
            N
          </kbd>{' '}
          to add
        </div>

        <button
          onClick={focusQuickCapture}
          className={cn(
            'group',
            'w-14 h-14 min-w-[44px] min-h-[44px] rounded-full',
            'flex items-center justify-center',
            'shadow-lg hover:shadow-xl',
            'transition-all duration-150',
            'bg-gradient-to-br from-accent-primary to-accent-primary-hover',
            'text-white',
            'hover:scale-105 active:scale-95',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2'
          )}
          aria-label="Add new task"
        >
          <Plus className="w-6 h-6" aria-hidden="true" />
        </button>
      </div>

      {/* Desktop keyboard hint */}
      <div
        className={cn(
          'fixed bottom-8 right-28',
          'hidden lg:block',
          'text-xs text-text-subtle'
        )}
      >
        Press{' '}
        <kbd
          className={cn(
            'px-1.5 py-0.5 rounded',
            'bg-surface-secondary border border-border'
          )}
        >
          N
        </kbd>{' '}
        to add
      </div>
    </div>
  );
}
