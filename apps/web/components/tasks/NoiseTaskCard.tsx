'use client';

import * as React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import type { Task } from '@fern/shared';
import { formatDate, isToday, isPast } from '@fern/shared';

export interface NoiseTaskCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The task data to display.
   */
  task: Task;
  /**
   * Callback when the task completion state changes.
   */
  onComplete?: (taskId: string, completed: boolean) => void;
  /**
   * Callback when the task is clicked (for editing/viewing details).
   */
  onTaskClick?: (task: Task) => void;
  /**
   * Whether the card is in a loading state.
   */
  isLoading?: boolean;
  /**
   * Tab index for keyboard navigation.
   */
  tabIndex?: number;
}

/**
 * Formats estimated minutes into a human-readable string.
 */
function formatEstimatedTime(minutes: number | null): string | null {
  if (minutes === null || minutes <= 0) return null;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) return `${hours}h`;
  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Formats the due date with contextual styling.
 */
function formatDueDate(dueDate: string | null): { text: string; isOverdue: boolean } | null {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  const isOverdue = isPast(dueDate) && !isToday(dueDate);

  if (isToday(dueDate)) {
    return { text: 'Today', isOverdue: false };
  }

  return { text: formatDate(date), isOverdue };
}

/**
 * NoiseTaskCard Component
 *
 * A task card styled for "noise" or deferred tasks.
 * Features a visually recessed appearance with lower priority than signal cards.
 * Includes checkbox for completion, due date display, and estimated time.
 *
 * Design System Specs:
 * - Background: var(--noise-bg)
 * - Border: 1px solid var(--noise-border)
 * - Border Radius: var(--radius-lg) = 12px
 * - Padding: 16px (--card-padding-md)
 * - Opacity: 0.8 (1 on hover)
 * - Text: 13-14px, using noise-text color
 *
 * @example
 * ```tsx
 * <NoiseTaskCard
 *   task={myTask}
 *   onComplete={(id, completed) => handleComplete(id, completed)}
 *   onTaskClick={(task) => openTaskDetail(task)}
 * />
 * ```
 */
const NoiseTaskCard = React.forwardRef<HTMLDivElement, NoiseTaskCardProps>(
  ({ className, task, onComplete, onTaskClick, isLoading = false, tabIndex, ...props }, ref) => {
    const isCompleted = task.completed_at !== null;
    const dueInfo = formatDueDate(task.due_date);
    const estimatedTime = formatEstimatedTime(task.estimated_minutes);

    const handleCheckboxChange = React.useCallback(
      (checked: boolean | 'indeterminate') => {
        if (typeof checked === 'boolean') {
          onComplete?.(task.id, checked);
        }
      },
      [task.id, onComplete]
    );

    const handleCardClick = React.useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        // Don't trigger card click if clicking on the checkbox
        if ((e.target as HTMLElement).closest('[role="checkbox"]') ||
            (e.target as HTMLElement).closest('[data-checkbox]')) {
          return;
        }
        onTaskClick?.(task);
      },
      [task, onTaskClick]
    );

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTaskClick?.(task);
        }
      },
      [task, onTaskClick]
    );

    // Prevent checkbox click from bubbling to card
    const handleCheckboxContainerClick = React.useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
      },
      []
    );

    return (
      <article
        ref={ref}
        role="listitem"
        tabIndex={onTaskClick ? (tabIndex ?? 0) : undefined}
        onClick={handleCardClick}
        onKeyDown={onTaskClick ? handleKeyDown : undefined}
        aria-label={`Task: ${task.title}${isCompleted ? ', completed' : ''}${dueInfo ? `, due ${dueInfo.text}` : ''}`}
        className={cn(
          // Base noise-card styles from design system
          'relative group',
          'rounded-xl', // --radius-lg = 12px
          'p-4', // 16px padding (--card-padding-md)
          'opacity-80 hover:opacity-100',
          // Noise colors from CSS variables
          'bg-[var(--noise-bg)]',
          'border border-[var(--noise-border)]',
          // Hover effects
          'hover:border-[var(--border-interactive)]',
          // Transitions
          'transition-all duration-150 ease-out',
          // Focus states for accessibility
          'outline-none',
          onTaskClick && 'focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]',
          // Interactive styles
          onTaskClick && 'cursor-pointer',
          // Loading state
          isLoading && 'pointer-events-none animate-pulse',
          // Completed state
          isCompleted && 'opacity-50',
          className
        )}
        {...props}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <div
            data-checkbox
            onClick={handleCheckboxContainerClick}
            className="flex-shrink-0 pt-0.5"
          >
            <Checkbox
              checked={isCompleted}
              onCheckedChange={handleCheckboxChange}
              disabled={isLoading}
              aria-label={`Mark "${task.title}" as ${isCompleted ? 'incomplete' : 'complete'}`}
              className={cn(
                'h-4 w-4',
                'border-[var(--noise-border)]',
                'data-[state=checked]:bg-[var(--noise-accent)]',
                'data-[state=checked]:border-[var(--noise-accent)]',
                'focus-visible:ring-[var(--noise-accent)]',
                'transition-colors duration-150'
              )}
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Task Title */}
            <p
              className={cn(
                'text-[13px] font-medium leading-snug',
                'text-[var(--noise-text)]',
                isCompleted && 'line-through'
              )}
            >
              {task.title}
            </p>

            {/* Task Description (if exists, truncated) */}
            {task.description && (
              <p
                className={cn(
                  'mt-1 text-[12px] leading-relaxed',
                  'text-[var(--text-muted)]',
                  'line-clamp-2'
                )}
              >
                {task.description}
              </p>
            )}

            {/* Meta Information Row */}
            {(dueInfo || estimatedTime) && (
              <div className="mt-2 flex items-center gap-3">
                {/* Due Date */}
                {dueInfo && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1',
                      'text-[11px]',
                      dueInfo.isOverdue
                        ? 'text-[var(--error-text)]'
                        : 'text-[var(--text-muted)]'
                    )}
                    aria-label={`Due: ${dueInfo.text}${dueInfo.isOverdue ? ', overdue' : ''}`}
                  >
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {dueInfo.text}
                  </span>
                )}

                {/* Estimated Time */}
                {estimatedTime && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1',
                      'text-[11px] text-[var(--text-subtle)]'
                    )}
                    aria-label={`Estimated time: ${estimatedTime}`}
                  >
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {estimatedTime}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }
);

NoiseTaskCard.displayName = 'NoiseTaskCard';

export { NoiseTaskCard };
