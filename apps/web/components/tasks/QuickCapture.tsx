'use client';

import * as React from 'react';
import { useRef, useState, useCallback, useEffect } from 'react';
import { Plus, Loader2, Sparkles, Zap, Target, Brain } from 'lucide-react';
import { useCreateTask } from '@/hooks/use-tasks';
import { useKeyboardShortcut } from '@/hooks/use-keyboard-shortcut';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { DopamineTag } from '@fern/shared';

/**
 * Dopamine tag shortcut mappings
 * Users can type these shortcuts at the start of their task to set the dopamine tag
 */
const DOPAMINE_SHORTCUTS: Record<string, { tag: DopamineTag; label: string; icon: typeof Sparkles }> = {
  '!r': { tag: 'rewarding', label: 'Rewarding', icon: Sparkles },
  '!g': { tag: 'grind', label: 'Grind', icon: Target },
  '!q': { tag: 'quick_win', label: 'Quick Win', icon: Zap },
  '!d': { tag: 'deep_work', label: 'Deep Work', icon: Brain },
};

/**
 * Parses the input text to extract dopamine tag shortcuts
 * Returns the cleaned title and any detected dopamine tag
 */
function parseTaskInput(input: string): { title: string; dopamineTag: DopamineTag | null } {
  const trimmed = input.trim();

  // Check for dopamine shortcuts at the start
  for (const [shortcut, config] of Object.entries(DOPAMINE_SHORTCUTS)) {
    if (trimmed.startsWith(shortcut + ' ')) {
      return {
        title: trimmed.slice(shortcut.length + 1).trim(),
        dopamineTag: config.tag,
      };
    }
    // Also support shortcut at the end
    if (trimmed.endsWith(' ' + shortcut)) {
      return {
        title: trimmed.slice(0, -shortcut.length - 1).trim(),
        dopamineTag: config.tag,
      };
    }
  }

  return { title: trimmed, dopamineTag: null };
}

export interface QuickCaptureProps {
  /** Optional class name for styling */
  className?: string;
  /** Placeholder text for the input */
  placeholder?: string;
  /** Whether to show the global keyboard shortcut hint */
  showShortcutHint?: boolean;
  /** Callback after a task is successfully created */
  onTaskCreated?: (taskId: string) => void;
  /** Whether to auto-focus on mount */
  autoFocus?: boolean;
  /** Default scheduled date for new tasks (ISO date string) */
  defaultScheduledDate?: string;
}

/**
 * QuickCapture Component
 *
 * A fast task input component for quickly adding tasks to the system.
 * Supports keyboard shortcuts for focusing and dopamine tag shortcuts.
 *
 * Features:
 * - Press 'N' anywhere on the page to focus the input
 * - Type !r, !g, !q, or !d followed by task title to set dopamine tag
 * - Press Enter to create the task
 * - Press Escape to blur the input
 * - Shows loading state while creating
 * - Success toast on creation
 *
 * @example
 * ```tsx
 * <QuickCapture
 *   placeholder="What needs to be done?"
 *   onTaskCreated={(id) => console.log('Created:', id)}
 * />
 * ```
 */
export function QuickCapture({
  className,
  placeholder = 'Add a task...',
  showShortcutHint = true,
  onTaskCreated,
  autoFocus = false,
  defaultScheduledDate,
}: QuickCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [detectedTag, setDetectedTag] = useState<DopamineTag | null>(null);

  const createTaskMutation = useCreateTask({
    onSuccess: (task) => {
      // Clear input on success
      setValue('');
      setDetectedTag(null);

      // Show success toast
      toast({
        title: 'Task created',
        description: task.title,
        variant: 'success',
      });

      // Call callback if provided
      onTaskCreated?.(task.id);
    },
    onError: (error) => {
      toast({
        title: 'Failed to create task',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Global keyboard shortcut to focus the input
  useKeyboardShortcut({
    key: 'n',
    callback: () => {
      inputRef.current?.focus();
    },
    enableOnInputs: false,
  });

  // Escape to blur the input
  useKeyboardShortcut({
    key: 'Escape',
    callback: () => {
      inputRef.current?.blur();
    },
    enableOnInputs: true,
  });

  // Parse input for dopamine tags as user types
  useEffect(() => {
    const { dopamineTag } = parseTaskInput(value);
    setDetectedTag(dopamineTag);
  }, [value]);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      const { title, dopamineTag } = parseTaskInput(value);

      // Validate non-empty
      if (!title.trim()) {
        toast({
          title: 'Task title required',
          description: 'Please enter a task title',
          variant: 'destructive',
        });
        return;
      }

      // Create the task
      createTaskMutation.mutate({
        title: title.trim(),
        scheduled_date: defaultScheduledDate,
      });
    },
    [value, createTaskMutation, defaultScheduledDate]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  // Get the detected tag config for display
  const tagConfig = detectedTag ? DOPAMINE_SHORTCUTS[
    Object.keys(DOPAMINE_SHORTCUTS).find(
      (key) => DOPAMINE_SHORTCUTS[key].tag === detectedTag
    ) || ''
  ] : null;

  const isLoading = createTaskMutation.isPending;

  // Dynamic placeholder based on focus state
  const displayPlaceholder = isFocused && showShortcutHint
    ? 'Type task title... (!r !g !q !d for tags)'
    : showShortcutHint
      ? `${placeholder} (Press N)`
      : placeholder;

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('relative', className)}
    >
      <div
        className={cn(
          // Base styles from design system
          'flex items-center gap-3',
          'bg-surface-primary',
          'border border-border rounded-md',
          'px-3.5 py-2.5',
          'shadow-inner',
          'transition-all duration-150',
          // Focus styles
          isFocused && 'border-accent-primary shadow-glow',
          // Loading state
          isLoading && 'opacity-70 pointer-events-none'
        )}
      >
        {/* Plus icon or loading spinner */}
        <div className="flex-shrink-0">
          {isLoading ? (
            <Loader2
              className="h-5 w-5 text-text-muted animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Plus
              className={cn(
                'h-5 w-5 transition-colors duration-150',
                isFocused ? 'text-accent-primary' : 'text-text-muted'
              )}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Input field */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={displayPlaceholder}
          disabled={isLoading}
          autoFocus={autoFocus}
          className={cn(
            'flex-1 min-w-0',
            'bg-transparent',
            'text-[15px] text-text-primary',
            'placeholder:text-text-muted',
            'border-0 outline-none focus:outline-none focus:ring-0',
            'disabled:cursor-not-allowed'
          )}
          aria-label="Quick capture task input"
          aria-describedby={showShortcutHint ? 'quick-capture-hint' : undefined}
        />

        {/* Detected dopamine tag indicator */}
        {tagConfig && (
          <div
            className={cn(
              'flex items-center gap-1.5 px-2 py-1 rounded',
              'text-xs font-medium',
              'animate-scale-in',
              detectedTag === 'rewarding' && 'bg-tag-rewarding-bg text-tag-rewarding-text',
              detectedTag === 'grind' && 'bg-tag-grind-bg text-tag-grind-text',
              detectedTag === 'quick_win' && 'bg-tag-quickwin-bg text-tag-quickwin-text',
              detectedTag === 'deep_work' && 'bg-tag-deepwork-bg text-tag-deepwork-text'
            )}
          >
            <tagConfig.icon className="h-3 w-3" aria-hidden="true" />
            <span>{tagConfig.label}</span>
          </div>
        )}

        {/* Submit button (visible on focus or when there's content) */}
        {(isFocused || value.trim()) && !isLoading && (
          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className={cn(
              'flex-shrink-0',
              'px-3 py-1.5 rounded',
              'text-sm font-medium',
              'bg-accent-primary text-accent-primary-text',
              'hover:bg-accent-primary-hover',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors duration-150',
              'animate-fade-in'
            )}
            aria-label="Create task"
          >
            Add
          </button>
        )}
      </div>

      {/* Keyboard shortcut hints (visible on focus) */}
      {showShortcutHint && isFocused && (
        <div
          id="quick-capture-hint"
          className={cn(
            'absolute left-0 right-0 mt-2',
            'flex flex-wrap items-center gap-2',
            'text-xs text-text-muted',
            'animate-slide-down'
          )}
        >
          <span>Shortcuts:</span>
          {Object.entries(DOPAMINE_SHORTCUTS).map(([shortcut, config]) => (
            <span
              key={shortcut}
              className={cn(
                'inline-flex items-center gap-1 px-1.5 py-0.5 rounded',
                'bg-bg-subtle',
                'font-mono'
              )}
            >
              <code>{shortcut}</code>
              <span className="text-text-subtle">{config.label}</span>
            </span>
          ))}
          <span className="ml-auto">
            <kbd className="px-1.5 py-0.5 rounded bg-bg-subtle font-mono">Enter</kbd>
            <span className="ml-1">to add</span>
          </span>
        </div>
      )}
    </form>
  );
}

/**
 * QuickCaptureCompact - A minimal version of QuickCapture
 * Suitable for sidebars or smaller spaces
 */
export function QuickCaptureCompact({
  className,
  onTaskCreated,
  defaultScheduledDate,
}: Pick<QuickCaptureProps, 'className' | 'onTaskCreated' | 'defaultScheduledDate'>) {
  return (
    <QuickCapture
      className={className}
      placeholder="Add task..."
      showShortcutHint={false}
      onTaskCreated={onTaskCreated}
      defaultScheduledDate={defaultScheduledDate}
    />
  );
}

export default QuickCapture;
