'use client';

import * as React from 'react';
import {
  X,
  Calendar,
  Clock,
  Target,
  FileText,
  CheckCircle2,
  Circle,
  Sparkles,
  Zap,
  Brain,
  Flag,
} from 'lucide-react';
import type { Task, DopamineTag, SignalClassification } from '@fern/shared';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export interface TaskDetailsPanelProps {
  /** The task to display details for */
  task: Task;
  /** Callback to close the panel */
  onClose: () => void;
  /** Callback when task completion state changes */
  onComplete?: (completed: boolean) => void;
  /** Optional callback to edit the task */
  onEdit?: (task: Task) => void;
  /** Whether the panel is in a loading state */
  isLoading?: boolean;
}

/**
 * Dopamine tag configuration with icons and colors
 */
const DOPAMINE_CONFIG: Record<
  DopamineTag,
  { label: string; icon: typeof Sparkles; className: string }
> = {
  rewarding: {
    label: 'Rewarding',
    icon: Sparkles,
    className: 'bg-tag-rewarding-bg text-tag-rewarding-text',
  },
  grind: {
    label: 'Grind',
    icon: Target,
    className: 'bg-tag-grind-bg text-tag-grind-text',
  },
  quick_win: {
    label: 'Quick Win',
    icon: Zap,
    className: 'bg-tag-quickwin-bg text-tag-quickwin-text',
  },
  deep_work: {
    label: 'Deep Work',
    icon: Brain,
    className: 'bg-tag-deepwork-bg text-tag-deepwork-text',
  },
};

/**
 * Signal classification configuration
 */
const SIGNAL_CONFIG: Record<
  SignalClassification,
  { label: string; className: string }
> = {
  signal: {
    label: 'Signal',
    className: 'bg-signal-bg text-signal-accent border-signal-border',
  },
  noise: {
    label: 'Noise',
    className: 'bg-noise-bg text-noise-accent border-noise-border',
  },
  unclassified: {
    label: 'Unclassified',
    className: 'bg-muted text-muted-foreground',
  },
};

/**
 * Formats a time string (HH:MM:SS or HH:MM) to human-readable format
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
 * Formats a date string to human-readable format
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats estimated minutes to a human-readable string
 */
function formatEstimatedTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  }
  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Info row component for displaying task metadata
 */
function InfoRow({
  icon: Icon,
  label,
  value,
  valueClassName,
}: {
  icon: typeof Calendar;
  label: string;
  value: React.ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-surface-secondary">
        <Icon className="w-4 h-4 text-text-muted" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-text-muted mb-0.5">{label}</p>
        <p className={cn('text-sm text-text-primary', valueClassName)}>
          {value}
        </p>
      </div>
    </div>
  );
}

/**
 * TaskDetailsPanel Component
 *
 * A slide-in panel that displays detailed information about a task.
 * Used in the right panel zone of the dashboard layout.
 *
 * Features:
 * - Task title and description
 * - Completion status with toggle
 * - Signal/noise classification
 * - Dopamine tag with icon
 * - Scheduled date and time
 * - Due date
 * - Estimated duration
 * - Signal confidence and reasoning
 *
 * @example
 * ```tsx
 * <TaskDetailsPanel
 *   task={selectedTask}
 *   onClose={() => setRightPanel(null)}
 *   onComplete={(completed) => handleComplete(completed)}
 * />
 * ```
 */
export function TaskDetailsPanel({
  task,
  onClose,
  onComplete,
  // Reserved for future edit functionality
  onEdit: _onEdit,
  isLoading = false,
}: TaskDetailsPanelProps) {
  const isCompleted = task.completed_at !== null;
  const signalConfig = SIGNAL_CONFIG[task.signal_classification];
  const dopamineConfig = task.dopamine_tag
    ? DOPAMINE_CONFIG[task.dopamine_tag]
    : null;

  const handleToggleComplete = React.useCallback(() => {
    onComplete?.(!isCompleted);
  }, [isCompleted, onComplete]);

  return (
    <div
      className="flex flex-col h-full"
      role="complementary"
      aria-label={`Details for task: ${task.title}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-4">
        <div className="flex-1 min-w-0">
          {/* Signal/Noise Badge */}
          <div className="flex items-center gap-2 mb-2">
            <span
              className={cn(
                'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
                signalConfig.className
              )}
            >
              {signalConfig.label}
            </span>

            {/* Dopamine Tag */}
            {dopamineConfig && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
                  dopamineConfig.className
                )}
              >
                <dopamineConfig.icon className="w-3 h-3" aria-hidden="true" />
                {dopamineConfig.label}
              </span>
            )}
          </div>

          {/* Title */}
          <h2
            className={cn(
              'text-lg font-semibold text-text-primary leading-snug',
              isCompleted && 'line-through text-text-muted'
            )}
          >
            {task.title}
          </h2>
        </div>

        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="flex-shrink-0 -mt-1 -mr-2"
          aria-label="Close panel"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Completion Toggle */}
      <button
        onClick={handleToggleComplete}
        disabled={isLoading}
        className={cn(
          'flex items-center gap-3 w-full p-3 rounded-lg mb-4',
          'border transition-colors duration-150',
          isCompleted
            ? 'bg-success/10 border-success/20 text-success'
            : 'bg-surface-secondary border-border hover:border-accent-primary',
          isLoading && 'opacity-50 cursor-not-allowed'
        )}
        aria-pressed={isCompleted}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Circle className="w-5 h-5 text-text-muted" aria-hidden="true" />
        )}
        <span className="text-sm font-medium">
          {isCompleted ? 'Completed' : 'Mark as complete'}
        </span>
        {task.completed_at && (
          <span className="ml-auto text-xs text-text-muted">
            {formatDate(task.completed_at)}
          </span>
        )}
      </button>

      <Separator className="mb-4" />

      {/* Description */}
      {task.description && (
        <>
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-text-muted" aria-hidden="true" />
              <h3 className="text-sm font-medium text-text-secondary">
                Description
              </h3>
            </div>
            <p className="text-sm text-text-primary leading-relaxed pl-6">
              {task.description}
            </p>
          </div>
          <Separator className="mb-4" />
        </>
      )}

      {/* Task Metadata */}
      <div className="space-y-1 flex-1">
        {/* Scheduled Date */}
        {task.scheduled_date && (
          <InfoRow
            icon={Calendar}
            label="Scheduled"
            value={
              <>
                {formatDate(task.scheduled_date)}
                {task.scheduled_time && (
                  <span className="text-text-muted">
                    {' '}
                    at {formatTime(task.scheduled_time)}
                  </span>
                )}
              </>
            }
          />
        )}

        {/* Due Date */}
        {task.due_date && (
          <InfoRow
            icon={Flag}
            label="Due Date"
            value={formatDate(task.due_date)}
            {...(new Date(task.due_date) < new Date() && !isCompleted
              ? { valueClassName: 'text-destructive' }
              : {})}
          />
        )}

        {/* Estimated Time */}
        {task.estimated_minutes && (
          <InfoRow
            icon={Clock}
            label="Estimated Duration"
            value={formatEstimatedTime(task.estimated_minutes)}
          />
        )}

        {/* Scheduled Context */}
        {task.scheduled_context && (
          <InfoRow
            icon={Target}
            label="Context"
            value={task.scheduled_context}
          />
        )}
      </div>

      {/* Signal Reasoning */}
      {task.signal_reasoning && (
        <>
          <Separator className="my-4" />
          <div className="pb-2">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-text-muted" aria-hidden="true" />
              <h3 className="text-sm font-medium text-text-secondary">
                AI Reasoning
              </h3>
              {task.signal_confidence !== null && (
                <Badge variant="secondary" className="ml-auto text-xs">
                  {Math.round(task.signal_confidence * 100)}% confident
                </Badge>
              )}
            </div>
            <p className="text-sm text-text-muted leading-relaxed pl-6 italic">
              "{task.signal_reasoning}"
            </p>
          </div>
        </>
      )}

      {/* Timestamps */}
      <div className="mt-auto pt-4 border-t border-border-subtle">
        <div className="flex items-center justify-between text-xs text-text-subtle">
          <span>Created {formatDate(task.created_at)}</span>
          {task.updated_at !== task.created_at && (
            <span>Updated {formatDate(task.updated_at)}</span>
          )}
        </div>
      </div>
    </div>
  );
}

TaskDetailsPanel.displayName = 'TaskDetailsPanel';

export default TaskDetailsPanel;
