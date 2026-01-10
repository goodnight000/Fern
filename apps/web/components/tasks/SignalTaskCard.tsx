'use client';

import * as React from 'react';
import { Clock } from 'lucide-react';
import type { Task } from '@fern/shared';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { DopamineTag } from './DopamineTag';
import { SignalBadge } from './SignalBadge';

export interface SignalTaskCardProps {
  /** The task data to display */
  task: Task;
  /** Whether this is the highest priority task (first in list) - shows shimmer animation */
  isHighestPriority?: boolean;
  /** Whether the task is currently selected */
  isSelected?: boolean;
  /** Callback when the card is clicked */
  onClick?: (task: Task) => void;
  /** Callback when the task completion state changes */
  onComplete?: (task: Task, completed: boolean) => void;
  /** Optional additional class names */
  className?: string;
  /** Tab index for keyboard navigation */
  tabIndex?: number;
}

/**
 * Formats a time string (HH:MM:SS or HH:MM) to a human-readable format
 */
function formatTime(timeString: string): string {
  const parts = timeString.split(':').map(Number);
  const hours = parts[0] ?? 0;
  const minutes = parts[1] ?? 0;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

/**
 * Formats estimated minutes to a human-readable string
 */
function formatEstimatedTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
}

/**
 * SignalTaskCard Component
 *
 * A premium task card component for displaying signal (high-priority) tasks.
 * Includes task title, due time, dopamine tag, estimated time, and completion checkbox.
 *
 * Design System Specs:
 * - Background: var(--signal-bg)
 * - Border: 1px solid var(--signal-border)
 * - Border-left: 3px solid var(--signal-accent)
 * - Border Radius: var(--radius-lg) = 12px
 * - Padding: 16px (--card-padding-md)
 * - Shadow: var(--shadow-signal)
 * - Hover: border color changes to signal-accent, transform: translateX(2px)
 *
 * Accessibility Features:
 * - Proper ARIA labels for interactive elements
 * - Keyboard navigation support
 * - Focus visible states
 * - Reduced motion support via CSS
 *
 * @example
 * ```tsx
 * <SignalTaskCard
 *   task={task}
 *   isHighestPriority={index === 0}
 *   onClick={(task) => selectTask(task)}
 *   onComplete={(task, completed) => completeTask(task, completed)}
 * />
 * ```
 */
export function SignalTaskCard({
  task,
  isHighestPriority = false,
  isSelected = false,
  onClick,
  onComplete,
  className,
  tabIndex = 0,
}: SignalTaskCardProps) {
  const isCompleted = task.completed_at !== null;
  const hasScheduledTime = task.scheduled_time !== null;
  const hasDopamineTag = task.dopamine_tag !== null;
  const hasEstimatedTime = task.estimated_minutes !== null;

  const handleCardClick = React.useCallback(
    (event: React.MouseEvent | React.KeyboardEvent) => {
      // Don't trigger card click if clicking on checkbox
      if (
        event.target instanceof HTMLElement &&
        (event.target.closest('[data-checkbox]') || event.target.closest('button'))
      ) {
        return;
      }
      onClick?.(task);
    },
    [onClick, task]
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleCardClick(event);
      }
    },
    [handleCardClick]
  );

  const handleCheckboxChange = React.useCallback(
    (checked: boolean | 'indeterminate') => {
      if (typeof checked === 'boolean') {
        onComplete?.(task, checked);
      }
    },
    [onComplete, task]
  );

  // Prevent checkbox click from bubbling to card
  const handleCheckboxContainerClick = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
    },
    []
  );

  return (
    <article
      role="listitem"
      tabIndex={tabIndex}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      aria-label={`Task: ${task.title}${isCompleted ? ', completed' : ''}${hasScheduledTime ? `, scheduled at ${formatTime(task.scheduled_time!)}` : ''}`}
      aria-current={isSelected ? 'true' : undefined}
      className={cn(
        // Base card styles from design system
        'relative group',
        'rounded-lg',
        'p-4',
        'border border-signal-border',
        'border-l-[3px] border-l-signal-accent',
        'bg-signal-bg',
        'shadow-signal',
        // Cursor and focus
        'cursor-pointer',
        'outline-none focus-visible:ring-2 focus-visible:ring-signal-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base',
        // Hover state - translateX(2px) and border color change
        'transition-all duration-normal ease-out',
        'hover:border-signal-accent hover:translate-x-0.5',
        // Selected state
        isSelected && 'border-signal-accent ring-1 ring-signal-accent',
        // Completed state
        isCompleted && 'opacity-60',
        // Shimmer animation for highest priority task
        isHighestPriority && !isCompleted && [
          'before:absolute before:inset-0',
          'before:rounded-lg',
          'before:bg-gradient-to-r before:from-transparent before:via-[rgba(196,166,212,0.08)] before:to-transparent',
          'before:bg-[length:200%_100%]',
          'before:animate-signal-shimmer',
          'before:pointer-events-none',
        ],
        className
      )}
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
            aria-label={`Mark "${task.title}" as ${isCompleted ? 'incomplete' : 'complete'}`}
            className={cn(
              'h-5 w-5',
              'border-signal-accent',
              'data-[state=checked]:bg-signal-accent data-[state=checked]:border-signal-accent',
              'focus-visible:ring-signal-accent',
              'transition-colors duration-fast'
            )}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Title row */}
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                'text-base font-medium leading-snug',
                'text-text-primary',
                'transition-colors duration-fast',
                isCompleted && 'line-through text-text-muted'
              )}
            >
              {task.title}
            </h3>

            {/* Signal badge for highest priority */}
            {isHighestPriority && !isCompleted && (
              <>
                <SignalBadge className="flex-shrink-0" animated />
                <span className="sr-only">Highest priority task</span>
              </>
            )}
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Scheduled time */}
            {hasScheduledTime && (
              <span
                className={cn(
                  'inline-flex items-center gap-1',
                  'text-sm text-text-muted',
                  isCompleted && 'text-text-subtle'
                )}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatTime(task.scheduled_time!)}</span>
              </span>
            )}

            {/* Estimated time */}
            {hasEstimatedTime && (
              <span
                className={cn(
                  'text-sm text-text-muted',
                  'px-1.5 py-0.5 rounded-sm',
                  'bg-surface-secondary',
                  isCompleted && 'text-text-subtle'
                )}
                aria-label={`Estimated time: ${formatEstimatedTime(task.estimated_minutes!)}`}
              >
                {formatEstimatedTime(task.estimated_minutes!)}
              </span>
            )}

            {/* Dopamine tag */}
            {hasDopamineTag && (
              <DopamineTag
                tag={task.dopamine_tag!}
                size="sm"
                className={cn(isCompleted && 'opacity-50')}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

SignalTaskCard.displayName = 'SignalTaskCard';

export default SignalTaskCard;
