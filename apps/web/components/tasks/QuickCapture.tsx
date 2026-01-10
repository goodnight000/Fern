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
 * Validation constants for task title input
 */
const TITLE_MAX_LENGTH = 500;
const TITLE_WARNING_THRESHOLD = 450; // Show character count when approaching limit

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
  const [validationError, setValidationError] = useState<string | null>(null);

  const createTaskMutation = useCreateTask({
    onSuccess: (task) => {
      // Clear input and validation state on success
      setValue('');
      setDetectedTag(null);
      setValidationError(null);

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

  // Parse input for dopamine tags and validate as user types
  useEffect(() => {
    const { title, dopamineTag } = parseTaskInput(value);
    setDetectedTag(dopamineTag);

    // Clear validation error when user starts typing valid input
    if (title.length <= TITLE_MAX_LENGTH) {
      setValidationError(null);
    } else {
      setValidationError(`Title must be ${TITLE_MAX_LENGTH} characters or less`);
    }
  }, [value]);

  // Computed values for character count display
  const { title: parsedTitle } = parseTaskInput(value);
  const titleLength = parsedTitle.length;
  const showCharacterCount = titleLength >= TITLE_WARNING_THRESHOLD || titleLength > TITLE_MAX_LENGTH;
  const isOverLimit = titleLength > TITLE_MAX_LENGTH;
  const charactersRemaining = TITLE_MAX_LENGTH - titleLength;

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      const { title } = parseTaskInput(value);

      // Validate non-empty
      if (!title.trim()) {
        setValidationError('Please enter a task title');
        toast({
          title: 'Task title required',
          description: 'Please enter a task title',
          variant: 'destructive',
        });
        return;
      }

      // Validate maximum length
      if (title.length > TITLE_MAX_LENGTH) {
        setValidationError(`Title must be ${TITLE_MAX_LENGTH} characters or less. Currently ${title.length} characters.`);
        toast({
          title: 'Title too long',
          description: `Task titles must be ${TITLE_MAX_LENGTH} characters or less. Please shorten your title.`,
          variant: 'destructive',
        });
        return;
      }

      // Clear any validation errors before submitting
      setValidationError(null);

      // Create the task
      createTaskMutation.mutate({
        title: title.trim(),
        ...(defaultScheduledDate && { scheduled_date: defaultScheduledDate }),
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
  const tagConfig = detectedTag
    ? Object.values(DOPAMINE_SHORTCUTS).find((config) => config.tag === detectedTag) ?? null
    : null;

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
          isFocused && !validationError && 'border-accent-primary shadow-glow',
          // Validation error styles
          validationError && 'border-red-500 focus-within:border-red-500',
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

        {/* Visually hidden label for accessibility */}
        <label htmlFor="quick-capture-input" className="sr-only">
          Quick capture task input. Press N to focus. Use !r for rewarding, !g for grind, !q for quick win, !d for deep work
        </label>

        {/* Input field */}
        <input
          ref={inputRef}
          id="quick-capture-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={displayPlaceholder}
          disabled={isLoading}
          autoFocus={autoFocus}
          maxLength={TITLE_MAX_LENGTH + 50} // Allow slight overflow to show error gracefully
          className={cn(
            'flex-1 min-w-0',
            'bg-transparent',
            'text-[15px] text-text-primary',
            'placeholder:text-text-muted',
            'border-0 outline-none focus:outline-none focus:ring-0',
            'disabled:cursor-not-allowed',
            isOverLimit && 'text-red-500'
          )}
          aria-invalid={!!validationError}
          aria-describedby={cn(
            showShortcutHint && 'quick-capture-hint',
            validationError && 'quick-capture-error',
            showCharacterCount && 'quick-capture-char-count'
          ) || undefined}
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

        {/* Character count indicator (visible when approaching limit) */}
        {showCharacterCount && (
          <span
            id="quick-capture-char-count"
            className={cn(
              'flex-shrink-0 text-xs tabular-nums',
              isOverLimit ? 'text-red-500 font-medium' : 'text-text-muted'
            )}
            aria-live="polite"
          >
            {charactersRemaining}
          </span>
        )}

        {/* Submit button (visible on focus or when there's content) */}
        {(isFocused || value.trim()) && !isLoading && (
          <button
            type="submit"
            disabled={!value.trim() || isLoading || isOverLimit}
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

      {/* Validation error message */}
      {validationError && (
        <div
          id="quick-capture-error"
          role="alert"
          className={cn(
            'mt-1.5 text-xs text-red-500',
            'animate-fade-in'
          )}
        >
          {validationError}
        </div>
      )}

      {/* Keyboard shortcut hints (visible on focus, hidden when there's an error) */}
      {showShortcutHint && isFocused && !validationError && (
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
      placeholder="Add task..."
      showShortcutHint={false}
      {...(className !== undefined && { className })}
      {...(onTaskCreated !== undefined && { onTaskCreated })}
      {...(defaultScheduledDate !== undefined && { defaultScheduledDate })}
    />
  );
}

export default QuickCapture;
