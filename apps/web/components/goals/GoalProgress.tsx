'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Progress level thresholds for color styling
 */
const PROGRESS_THRESHOLDS = {
  low: 33,
  medium: 66,
} as const;

/**
 * Props for the GoalProgress component
 */
export interface GoalProgressProps {
  /** Current progress percentage (0-100) */
  progress: number;
  /** Whether to show the percentage label */
  showLabel?: boolean;
  /** Size variant of the progress bar */
  size?: 'sm' | 'md' | 'lg';
  /** Whether to animate the progress fill */
  animated?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * Get the progress color based on completion percentage
 */
function getProgressColor(progress: number): {
  bg: string;
  fill: string;
  text: string;
} {
  if (progress >= PROGRESS_THRESHOLDS.medium) {
    // High progress - success green
    return {
      bg: 'bg-success-bg',
      fill: 'bg-success-text',
      text: 'text-success-text',
    };
  }
  if (progress >= PROGRESS_THRESHOLDS.low) {
    // Medium progress - warning amber
    return {
      bg: 'bg-warning-bg',
      fill: 'bg-warning-text',
      text: 'text-warning-text',
    };
  }
  // Low progress - accent primary purple
  return {
    bg: 'bg-accent-primary-muted',
    fill: 'bg-accent-primary',
    text: 'text-accent-primary',
  };
}

/**
 * Get size classes for the progress bar
 */
function getSizeClasses(size: GoalProgressProps['size']): {
  bar: string;
  text: string;
} {
  switch (size) {
    case 'sm':
      return {
        bar: 'h-1',
        text: 'text-xs',
      };
    case 'lg':
      return {
        bar: 'h-3',
        text: 'text-base',
      };
    case 'md':
    default:
      return {
        bar: 'h-2',
        text: 'text-sm',
      };
  }
}

/**
 * GoalProgress Component
 *
 * A horizontal progress bar that displays goal completion percentage.
 * Changes color based on progress level (low/medium/high).
 * Supports animated fill and multiple size variants.
 */
export function GoalProgress({
  progress,
  showLabel = true,
  size = 'md',
  animated = true,
  className,
}: GoalProgressProps) {
  // Clamp progress between 0 and 100
  const clampedProgress = Math.max(0, Math.min(100, progress));
  const roundedProgress = Math.round(clampedProgress);

  const colors = getProgressColor(clampedProgress);
  const sizes = getSizeClasses(size);

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* Progress Bar Container */}
      <div
        className={cn(
          'flex-1 rounded-full overflow-hidden',
          sizes.bar,
          colors.bg
        )}
        role="progressbar"
        aria-valuenow={roundedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${roundedProgress}% complete`}
      >
        {/* Progress Fill */}
        <div
          className={cn(
            'h-full rounded-full',
            colors.fill,
            animated && 'transition-all duration-500 ease-out'
          )}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>

      {/* Percentage Label */}
      {showLabel && (
        <span
          className={cn(
            'font-medium tabular-nums min-w-[3ch] text-right',
            sizes.text,
            colors.text
          )}
        >
          {roundedProgress}%
        </span>
      )}
    </div>
  );
}

/**
 * Skeleton loader for GoalProgress
 */
export function GoalProgressSkeleton({
  size = 'md',
  className,
}: {
  size?: GoalProgressProps['size'];
  className?: string;
}) {
  const sizes = getSizeClasses(size);

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        className={cn(
          'flex-1 rounded-full animate-pulse bg-surface-secondary',
          sizes.bar
        )}
      />
      <div
        className={cn(
          'w-8 h-4 rounded animate-pulse bg-surface-secondary',
          sizes.text
        )}
      />
    </div>
  );
}
