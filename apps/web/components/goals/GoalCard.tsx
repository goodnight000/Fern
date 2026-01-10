'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { GoalProgress } from './GoalProgress';
import type { Goal, GoalHorizon } from '@fern/shared';

/**
 * Goal status types for visual representation
 */
export type GoalStatus = 'active' | 'completed' | 'paused' | 'blocked';

/**
 * Domain/category information for color coding
 */
export interface GoalDomain {
  id: string;
  name: string;
  color: string;
}

/**
 * Props for the GoalCard component
 */
export interface GoalCardProps {
  /** The goal data */
  goal: Goal;
  /** Current status of the goal */
  status?: GoalStatus;
  /** Progress percentage (0-100) */
  progress?: number;
  /** Number of child goals */
  childGoalsCount?: number;
  /** Number of linked tasks */
  linkedTasksCount?: number;
  /** Domain/category for color indicator */
  domain?: GoalDomain;
  /** Click handler for drill-down navigation */
  onClick?: () => void;
  /** Additional class names */
  className?: string;
}

/**
 * Status badge styling configuration
 */
const STATUS_CONFIG: Record<GoalStatus, { label: string; className: string }> = {
  active: {
    label: 'Active',
    className: 'bg-accent-primary-muted text-accent-primary border-accent-primary/20',
  },
  completed: {
    label: 'Completed',
    className: 'bg-success-bg text-success-text border-success-border',
  },
  paused: {
    label: 'Paused',
    className: 'bg-warning-bg text-warning-text border-warning-border',
  },
  blocked: {
    label: 'Blocked',
    className: 'bg-error-bg text-error-text border-error-border',
  },
};

/**
 * Horizon label configuration
 */
const HORIZON_LABELS: Record<GoalHorizon, string> = {
  yearly: 'Yearly',
  monthly: 'Monthly',
  weekly: 'Weekly',
  daily: 'Daily',
};

/**
 * Format target date for display
 */
function formatTargetDate(dateString: string | null): string | null {
  if (!dateString) return null;

  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    // If within the next 7 days, show relative
    if (diffDays >= 0 && diffDays <= 7) {
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Tomorrow';
      return `${diffDays} days left`;
    }

    // If overdue
    if (diffDays < 0) {
      const absDays = Math.abs(diffDays);
      if (absDays === 1) return '1 day overdue';
      return `${absDays} days overdue`;
    }

    // Otherwise show formatted date
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  } catch {
    return null;
  }
}

/**
 * Determine goal status from goal data
 */
function determineStatus(goal: Goal): GoalStatus {
  if (goal.completed_at) return 'completed';
  // Default to active - in a real app, you might check for blocked/paused flags
  return 'active';
}

/**
 * Target icon SVG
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
 * Layers icon for child goals
 */
function LayersIcon({ className }: { className?: string }) {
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
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

/**
 * Check square icon for tasks
 */
function CheckSquareIcon({ className }: { className?: string }) {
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
      <polyline points="9 11 12 14 22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

/**
 * Calendar icon for target date
 */
function CalendarIcon({ className }: { className?: string }) {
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
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

/**
 * Chevron right icon for navigation hint
 */
function ChevronRightIcon({ className }: { className?: string }) {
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
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

/**
 * GoalCard Component
 *
 * A card component for displaying goal information with:
 * - Title and description
 * - Progress bar showing completion percentage
 * - Status badge (active, completed, paused, blocked)
 * - Target date if set
 * - Child goals and linked tasks counts
 * - Domain/category color indicator
 * - Hover state with subtle lift effect
 * - Click handler for drill-down navigation
 */
export function GoalCard({
  goal,
  status: statusProp,
  progress = 0,
  childGoalsCount = 0,
  linkedTasksCount = 0,
  domain,
  onClick,
  className,
}: GoalCardProps) {
  const status = statusProp ?? determineStatus(goal);
  const statusConfig = STATUS_CONFIG[status];
  const formattedDate = formatTargetDate(goal.target_date);
  const isOverdue = goal.target_date && new Date(goal.target_date) < new Date() && !goal.completed_at;
  const isCompleted = status === 'completed';

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        // Base styles
        'relative group rounded-lg border p-4 transition-all duration-150',
        // Background and border
        'bg-bg-surface border-border-default',
        // Hover and focus states
        onClick && [
          'cursor-pointer',
          'hover:border-border-interactive',
          'hover:shadow-md',
          'hover:-translate-y-0.5',
          'focus-visible:outline-none',
          'focus-visible:ring-2',
          'focus-visible:ring-accent-primary',
          'focus-visible:ring-offset-2',
          'focus-visible:ring-offset-bg-base',
        ],
        // Completed state
        isCompleted && 'opacity-75',
        className
      )}
    >
      {/* Domain color indicator */}
      {domain && (
        <div
          className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full"
          style={{ backgroundColor: domain.color }}
          title={domain.name}
        />
      )}

      {/* Main content wrapper */}
      <div className={cn('flex flex-col gap-3', domain && 'pl-3')}>
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Title */}
            <h3
              className={cn(
                'text-base font-medium text-text-primary leading-snug',
                isCompleted && 'line-through text-text-secondary'
              )}
            >
              {goal.title}
            </h3>

            {/* Description preview if available */}
            {goal.description && (
              <p className="mt-1 text-sm text-text-secondary line-clamp-2">
                {goal.description}
              </p>
            )}
          </div>

          {/* Status badge and navigation hint */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className={cn(
                'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                statusConfig.className
              )}
            >
              {statusConfig.label}
            </span>
            {onClick && (
              <>
                <ChevronRightIcon className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                <span className="sr-only">Click to view details</span>
              </>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div
          aria-label={`Goal progress: ${progress}% complete`}
          role="group"
        >
          <GoalProgress
            progress={progress}
            size="sm"
            showLabel={true}
            animated={true}
          />
        </div>

        {/* Metadata row */}
        <div className="flex items-center gap-4 text-xs text-text-muted">
          {/* Horizon badge */}
          <span className="inline-flex items-center gap-1.5">
            <TargetIcon className="w-3.5 h-3.5" />
            {HORIZON_LABELS[goal.horizon]}
          </span>

          {/* Target date */}
          {formattedDate && (
            <span
              className={cn(
                'inline-flex items-center gap-1.5',
                isOverdue && 'text-error-text'
              )}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              {formattedDate}
            </span>
          )}

          {/* Child goals count */}
          {childGoalsCount > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <LayersIcon className="w-3.5 h-3.5" />
              {childGoalsCount} sub-goal{childGoalsCount !== 1 ? 's' : ''}
            </span>
          )}

          {/* Linked tasks count */}
          {linkedTasksCount > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <CheckSquareIcon className="w-3.5 h-3.5" />
              {linkedTasksCount} task{linkedTasksCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton loader for GoalCard
 */
export function GoalCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border-default bg-bg-surface p-4',
        className
      )}
    >
      <div className="flex flex-col gap-3">
        {/* Header skeleton */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 rounded bg-surface-secondary animate-pulse" />
            <div className="h-4 w-1/2 rounded bg-surface-secondary animate-pulse" />
          </div>
          <div className="h-5 w-16 rounded-full bg-surface-secondary animate-pulse" />
        </div>

        {/* Progress skeleton */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1 rounded-full bg-surface-secondary animate-pulse" />
          <div className="w-8 h-4 rounded bg-surface-secondary animate-pulse" />
        </div>

        {/* Metadata skeleton */}
        <div className="flex items-center gap-4">
          <div className="h-4 w-16 rounded bg-surface-secondary animate-pulse" />
          <div className="h-4 w-20 rounded bg-surface-secondary animate-pulse" />
          <div className="h-4 w-24 rounded bg-surface-secondary animate-pulse" />
        </div>
      </div>
    </div>
  );
}
