'use client';

import * as React from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { ChevronDown, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NoiseBadge } from './NoiseBadge';
import { NoiseTaskCard } from './NoiseTaskCard';
import type { Task } from '@fern/shared';

export interface NoiseDrawerProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Array of noise/deferred tasks to display.
   */
  tasks: Task[];
  /**
   * Whether the drawer is initially expanded.
   * @default false
   */
  defaultExpanded?: boolean;
  /**
   * Controlled expanded state (makes component controlled).
   */
  expanded?: boolean;
  /**
   * Callback when expansion state changes.
   */
  onExpandedChange?: (expanded: boolean) => void;
  /**
   * Callback when a task's completion state changes.
   */
  onTaskComplete?: (taskId: string, completed: boolean) => void;
  /**
   * Callback when a task is clicked.
   */
  onTaskClick?: (task: Task) => void;
  /**
   * Custom label for the drawer header.
   * @default "Deferred"
   */
  label?: string;
  /**
   * Whether to show the total estimated time when expanded.
   * @default true
   */
  showEstimatedTime?: boolean;
}

/**
 * Calculates total estimated time from an array of tasks.
 */
function calculateTotalEstimatedTime(tasks: Task[]): number {
  return tasks.reduce((total, task) => {
    return total + (task.estimated_minutes ?? 0);
  }, 0);
}

/**
 * Formats total minutes into a human-readable string.
 */
function formatTotalTime(minutes: number): string {
  if (minutes === 0) return 'No time estimated';
  if (minutes < 60) return `${minutes} min total`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h total`;
  }
  return `${hours}h ${remainingMinutes}m total`;
}

/**
 * Animation variants for the drawer content.
 */
const contentVariants: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
      opacity: { duration: 0.15, ease: 'easeOut' },
    },
  },
  expanded: {
    height: 'auto',
    opacity: 1,
    transition: {
      height: { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
      opacity: { duration: 0.2, delay: 0.1, ease: 'easeIn' },
    },
  },
};

/**
 * Animation variants for the chevron icon.
 */
const chevronVariants = {
  collapsed: { rotate: 0 },
  expanded: { rotate: 180 },
};

/**
 * NoiseDrawer Component
 *
 * A collapsible section that displays noise/deferred tasks.
 * Features smooth expand/collapse animations using Framer Motion,
 * with a header showing task count and total estimated time.
 *
 * Design System Specs:
 * - Collapsed by default
 * - "Deferred" label with count badge
 * - ChevronDown/ChevronUp icon to indicate state
 * - Smooth expand/collapse animation
 * - 12px spacing between task cards
 * - Total estimated time shown when expanded
 *
 * @example
 * ```tsx
 * <NoiseDrawer
 *   tasks={deferredTasks}
 *   onTaskComplete={(id, completed) => handleComplete(id, completed)}
 *   onTaskClick={(task) => openTaskDetail(task)}
 * />
 * ```
 */
const NoiseDrawer = React.forwardRef<HTMLDivElement, NoiseDrawerProps>(
  (
    {
      className,
      tasks,
      defaultExpanded = false,
      expanded: controlledExpanded,
      onExpandedChange,
      onTaskComplete,
      onTaskClick,
      label = 'Deferred',
      showEstimatedTime = true,
      ...props
    },
    ref
  ) => {
    // Generate unique ID for aria relationships
    const drawerId = React.useId();
    const contentId = `noise-drawer-content-${drawerId}`;
    const liveRegionId = `noise-drawer-live-${drawerId}`;

    // Support both controlled and uncontrolled modes
    const [internalExpanded, setInternalExpanded] = React.useState(defaultExpanded);
    const isControlled = controlledExpanded !== undefined;
    const isExpanded = isControlled ? controlledExpanded : internalExpanded;

    // Track previous expanded state for announcements
    const [announcement, setAnnouncement] = React.useState('');

    const totalEstimatedTime = React.useMemo(
      () => calculateTotalEstimatedTime(tasks),
      [tasks]
    );

    const handleToggle = React.useCallback(() => {
      const newExpanded = !isExpanded;
      if (!isControlled) {
        setInternalExpanded(newExpanded);
      }
      onExpandedChange?.(newExpanded);

      // Announce state change to screen readers
      const taskCount = tasks.length;
      const taskText = taskCount === 1 ? '1 task' : `${taskCount} tasks`;
      setAnnouncement(
        newExpanded
          ? `${label} section expanded. ${taskText} shown.`
          : `${label} section collapsed.`
      );
    }, [isExpanded, isControlled, onExpandedChange, tasks.length, label]);

    // Don't render if there are no tasks
    if (tasks.length === 0) {
      return null;
    }

    return (
      <section
        ref={ref}
        className={cn('w-full', className)}
        aria-label={`${label} tasks section`}
        {...props}
      >
        {/* Visually hidden live region for screen reader announcements */}
        <div
          id={liveRegionId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {announcement}
        </div>
        {/* Header / Toggle Button */}
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isExpanded}
          aria-controls={contentId}
          className={cn(
            'flex w-full items-center justify-between',
            'py-3 px-1',
            'text-left',
            'group',
            'transition-colors duration-150 ease-out',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2',
            'rounded-lg'
          )}
        >
          {/* Left side: Label and badge */}
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'text-[14px] font-medium',
                'text-[var(--noise-text)]',
                'group-hover:text-[var(--text-secondary)]',
                'transition-colors duration-150'
              )}
            >
              {label}
            </span>
            <NoiseBadge
              variant="count"
              aria-label={`${tasks.length} deferred task${tasks.length === 1 ? '' : 's'}`}
            >
              {tasks.length}
            </NoiseBadge>
          </div>

          {/* Right side: Chevron icon */}
          <motion.div
            initial={false}
            animate={isExpanded ? 'expanded' : 'collapsed'}
            variants={chevronVariants}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className={cn(
              'text-[var(--noise-accent)]',
              'group-hover:text-[var(--text-secondary)]',
              'transition-colors duration-150'
            )}
            aria-hidden="true"
          >
            <ChevronDown className="h-5 w-5" />
          </motion.div>
        </button>

        {/* Collapsible Content */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              id={contentId}
              role="region"
              aria-label={`${label} tasks list`}
              initial="collapsed"
              animate="expanded"
              exit="collapsed"
              variants={contentVariants}
              className="overflow-hidden"
            >
              <div className="pt-2 pb-1">
                {/* Estimated Time Header (when expanded) */}
                {showEstimatedTime && totalEstimatedTime > 0 && (
                  <div
                    className={cn(
                      'flex items-center gap-1.5',
                      'mb-3 px-1',
                      'text-[11px] text-[var(--text-muted)]'
                    )}
                    aria-label={formatTotalTime(totalEstimatedTime)}
                  >
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{formatTotalTime(totalEstimatedTime)}</span>
                  </div>
                )}

                {/* Task Cards with 12px gap (gap-3 = 0.75rem = 12px) */}
                <div className="flex flex-col gap-3" role="list">
                  {tasks.map((task) => (
                    <NoiseTaskCard
                      key={task.id}
                      task={task}
                      tabIndex={0}
                      {...(onTaskComplete && { onComplete: onTaskComplete })}
                      {...(onTaskClick && { onTaskClick })}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    );
  }
);

NoiseDrawer.displayName = 'NoiseDrawer';

export { NoiseDrawer };
