'use client';

import * as React from 'react';
import { useMemo } from 'react';
import { useTodayTasks } from '@/hooks/use-tasks';
import { cn } from '@/lib/utils';
import type { Task } from '@fern/shared';

/**
 * Calculate progress statistics from tasks
 */
interface ProgressStats {
  /** Total number of tasks */
  total: number;
  /** Number of completed tasks */
  completed: number;
  /** Number of signal tasks */
  signalTotal: number;
  /** Number of completed signal tasks */
  signalCompleted: number;
  /** Overall completion percentage (0-100) */
  overallPercent: number;
  /** Signal completion percentage (0-100) */
  signalPercent: number;
}

function calculateProgressStats(tasks: Task[]): ProgressStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed_at !== null).length;
  const signalTasks = tasks.filter((t) => t.signal_classification === 'signal');
  const signalTotal = signalTasks.length;
  const signalCompleted = signalTasks.filter((t) => t.completed_at !== null).length;

  return {
    total,
    completed,
    signalTotal,
    signalCompleted,
    overallPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
    signalPercent: signalTotal > 0 ? Math.round((signalCompleted / signalTotal) * 100) : 0,
  };
}

// SVG constants for circular progress
const CIRCLE_SIZE = 120;
const STROKE_WIDTH = 8;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Props for CircularProgress component
 */
interface CircularProgressProps {
  /** Primary progress percentage (0-100) - displayed as the main ring */
  primaryPercent: number;
  /** Secondary progress percentage (0-100) - displayed as inner ring */
  secondaryPercent?: number;
  /** Size of the circular progress in pixels */
  size?: number;
  /** Stroke width of the progress rings */
  strokeWidth?: number;
  /** Whether to animate the progress */
  animate?: boolean;
  /** Primary progress label */
  primaryLabel?: string;
  /** Secondary progress label */
  secondaryLabel?: string;
  /** Center content */
  children?: React.ReactNode;
  /** Additional class names */
  className?: string;
}

/**
 * CircularProgress - A reusable circular progress indicator
 * Displays one or two concentric progress rings with optional center content
 */
function CircularProgress({
  primaryPercent,
  secondaryPercent,
  size = CIRCLE_SIZE,
  strokeWidth = STROKE_WIDTH,
  animate = true,
  children,
  className,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate stroke dash offset for progress
  const primaryOffset = circumference - (primaryPercent / 100) * circumference;
  const secondaryOffset = secondaryPercent !== undefined
    ? circumference - (secondaryPercent / 100) * circumference
    : circumference;

  // Inner ring dimensions (slightly smaller)
  const innerStrokeWidth = strokeWidth * 0.6;
  const innerRadius = radius - strokeWidth - 2;
  const innerCircumference = 2 * Math.PI * innerRadius;
  const innerOffset = innerCircumference - (secondaryPercent ?? 0) / 100 * innerCircumference;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
        aria-hidden="true"
      >
        {/* Background circle (overall progress track) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-bg-subtle opacity-30"
        />

        {/* Primary progress ring (overall completion) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={primaryOffset}
          className={cn(
            'text-text-muted',
            animate && 'transition-[stroke-dashoffset] duration-500 ease-out'
          )}
        />

        {/* Secondary ring track (signal progress track) */}
        {secondaryPercent !== undefined && (
          <>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={innerRadius}
              fill="none"
              stroke="currentColor"
              strokeWidth={innerStrokeWidth}
              className="text-bg-subtle opacity-20"
            />

            {/* Secondary progress ring (signal completion) */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={innerRadius}
              fill="none"
              stroke="currentColor"
              strokeWidth={innerStrokeWidth}
              strokeLinecap="round"
              strokeDasharray={innerCircumference}
              strokeDashoffset={innerOffset}
              className={cn(
                'text-accent-primary',
                animate && 'transition-[stroke-dashoffset] duration-500 ease-out delay-100'
              )}
            />
          </>
        )}
      </svg>

      {/* Center content */}
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * Props for LinearProgress component
 */
interface LinearProgressProps {
  /** Primary progress percentage (0-100) */
  primaryPercent: number;
  /** Secondary progress percentage (0-100) - overlaid on top */
  secondaryPercent?: number;
  /** Height of the progress bar */
  height?: number;
  /** Whether to animate the progress */
  animate?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * LinearProgress - A horizontal progress bar with optional dual-track display
 */
function LinearProgress({
  primaryPercent,
  secondaryPercent,
  height = 8,
  animate = true,
  className,
}: LinearProgressProps) {
  return (
    <div
      className={cn('relative w-full rounded-full overflow-hidden', className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={primaryPercent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* Track background */}
      <div className="absolute inset-0 bg-bg-subtle opacity-30" />

      {/* Primary progress (overall) */}
      <div
        className={cn(
          'absolute inset-y-0 left-0 bg-text-muted rounded-full',
          animate && 'transition-all duration-500 ease-out'
        )}
        style={{ width: `${primaryPercent}%` }}
      />

      {/* Secondary progress (signal) - overlaid with higher z-index */}
      {secondaryPercent !== undefined && (
        <div
          className={cn(
            'absolute inset-y-0 left-0 bg-accent-primary rounded-full',
            animate && 'transition-all duration-500 ease-out delay-100'
          )}
          style={{
            width: `${secondaryPercent}%`,
            height: height * 0.6,
            top: height * 0.2,
          }}
        />
      )}
    </div>
  );
}

/**
 * Display variants for DailyProgress
 */
export type DailyProgressVariant = 'circular' | 'linear' | 'compact';

export interface DailyProgressProps {
  /** Visual variant of the progress indicator */
  variant?: DailyProgressVariant;
  /** Custom tasks to display (if not provided, uses useTodayTasks) */
  tasks?: Task[];
  /** Whether to show the signal vs overall breakdown */
  showSignalBreakdown?: boolean;
  /** Whether to animate progress changes */
  animate?: boolean;
  /** Size for circular variant */
  size?: number;
  /** Additional class names */
  className?: string;
  /** Title to display above the progress */
  title?: string;
}

/**
 * DailyProgress Component
 *
 * Displays daily task completion progress with support for signal/noise differentiation.
 * Signal tasks are shown in a distinct color to emphasize their importance.
 *
 * Features:
 * - Circular or linear progress visualization
 * - Signal vs overall completion rates
 * - Animated progress transitions
 * - Accessible progress indicators
 *
 * @example
 * ```tsx
 * // Circular progress (default)
 * <DailyProgress variant="circular" />
 *
 * // Linear progress bar
 * <DailyProgress variant="linear" showSignalBreakdown />
 *
 * // Compact variant for sidebars
 * <DailyProgress variant="compact" />
 *
 * // With custom tasks
 * <DailyProgress tasks={myTasks} variant="circular" />
 * ```
 */
export function DailyProgress({
  variant = 'circular',
  tasks: customTasks,
  showSignalBreakdown = true,
  animate = true,
  size = 120,
  className,
  title = "Today's Progress",
}: DailyProgressProps) {
  // Fetch today's tasks if not provided
  const { data: fetchedTasks, isLoading } = useTodayTasks({
    enabled: customTasks === undefined,
  });

  const tasks = customTasks ?? fetchedTasks ?? [];

  // Calculate progress stats
  const stats = useMemo(() => calculateProgressStats(tasks), [tasks]);

  // Loading skeleton
  if (isLoading && customTasks === undefined) {
    return (
      <div className={cn('animate-pulse', className)}>
        {variant === 'circular' ? (
          <div
            className="rounded-full bg-bg-subtle"
            style={{ width: size, height: size }}
          />
        ) : (
          <div className="h-8 rounded-full bg-bg-subtle w-full" />
        )}
      </div>
    );
  }

  // Empty state
  if (tasks.length === 0) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center text-center p-4',
          className
        )}
      >
        {variant === 'circular' && (
          <CircularProgress
            primaryPercent={0}
            secondaryPercent={showSignalBreakdown ? 0 : undefined}
            size={size}
            animate={false}
          >
            <div className="text-text-muted text-sm">No tasks</div>
          </CircularProgress>
        )}
        {variant === 'linear' && (
          <div className="w-full space-y-2">
            <LinearProgress primaryPercent={0} animate={false} />
            <p className="text-text-muted text-sm">No tasks scheduled for today</p>
          </div>
        )}
        {variant === 'compact' && (
          <span className="text-text-muted text-sm">No tasks</span>
        )}
      </div>
    );
  }

  // Circular variant
  if (variant === 'circular') {
    return (
      <div className={cn('flex flex-col items-center gap-4', className)}>
        {title && (
          <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
        )}

        <CircularProgress
          primaryPercent={stats.overallPercent}
          secondaryPercent={showSignalBreakdown ? stats.signalPercent : undefined}
          size={size}
          animate={animate}
        >
          <div className="flex flex-col items-center">
            <span className="text-2xl font-semibold text-text-primary">
              {stats.completed}
              <span className="text-lg text-text-muted">/{stats.total}</span>
            </span>
            <span className="text-xs text-text-muted">completed</span>
          </div>
        </CircularProgress>

        {/* Legend */}
        {showSignalBreakdown && stats.signalTotal > 0 && (
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-accent-primary" />
              <span className="text-text-secondary">
                Signal: {stats.signalCompleted}/{stats.signalTotal}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-text-muted" />
              <span className="text-text-secondary">
                All: {stats.completed}/{stats.total}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Linear variant
  if (variant === 'linear') {
    return (
      <div className={cn('space-y-3', className)}>
        {title && (
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
            <span className="text-sm text-text-muted">
              {stats.completed}/{stats.total} tasks
            </span>
          </div>
        )}

        <div className="space-y-2">
          {/* Overall progress */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Overall</span>
              <span className="text-text-secondary font-medium">
                {stats.overallPercent}%
              </span>
            </div>
            <LinearProgress
              primaryPercent={stats.overallPercent}
              animate={animate}
              height={6}
            />
          </div>

          {/* Signal progress (if there are signal tasks) */}
          {showSignalBreakdown && stats.signalTotal > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-accent-primary font-medium">Signal Tasks</span>
                <span className="text-text-secondary font-medium">
                  {stats.signalPercent}% ({stats.signalCompleted}/{stats.signalTotal})
                </span>
              </div>
              <div className="relative h-1.5 w-full rounded-full overflow-hidden bg-bg-subtle opacity-30">
                <div
                  className={cn(
                    'absolute inset-y-0 left-0 bg-accent-primary rounded-full',
                    animate && 'transition-all duration-500 ease-out'
                  )}
                  style={{ width: `${stats.signalPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Compact variant
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full',
        'bg-bg-subtle',
        className
      )}
      role="status"
      aria-label={`Daily progress: ${stats.completed} of ${stats.total} tasks completed`}
    >
      {/* Mini progress ring */}
      <svg
        width={20}
        height={20}
        viewBox="0 0 20 20"
        className="transform -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={10}
          cy={10}
          r={8}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="text-bg-elevated opacity-50"
        />
        <circle
          cx={10}
          cy={10}
          r={8}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 8}
          strokeDashoffset={2 * Math.PI * 8 * (1 - stats.overallPercent / 100)}
          className={cn(
            stats.signalTotal > 0 ? 'text-accent-primary' : 'text-text-muted',
            animate && 'transition-[stroke-dashoffset] duration-500 ease-out'
          )}
        />
      </svg>

      {/* Text */}
      <span className="text-sm font-medium text-text-primary">
        {stats.completed}/{stats.total}
      </span>

      {/* Signal indicator */}
      {showSignalBreakdown && stats.signalTotal > 0 && (
        <span className="text-xs text-accent-primary font-medium">
          {stats.signalCompleted}/{stats.signalTotal} signal
        </span>
      )}
    </div>
  );
}

/**
 * DailyProgressRing - Alias for circular variant
 */
export function DailyProgressRing(
  props: Omit<DailyProgressProps, 'variant'>
) {
  return <DailyProgress {...props} variant="circular" />;
}

/**
 * DailyProgressBar - Alias for linear variant
 */
export function DailyProgressBar(
  props: Omit<DailyProgressProps, 'variant'>
) {
  return <DailyProgress {...props} variant="linear" />;
}

/**
 * DailyProgressCompact - Alias for compact variant
 */
export function DailyProgressCompact(
  props: Omit<DailyProgressProps, 'variant'>
) {
  return <DailyProgress {...props} variant="compact" />;
}

export default DailyProgress;
