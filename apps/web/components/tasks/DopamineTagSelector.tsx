'use client';

import * as React from 'react';
import type { DopamineTag as DopamineTagType } from '@fern/shared';
import { cn } from '@/lib/utils';

/**
 * Configuration for dopamine tag display
 */
const DOPAMINE_TAGS: Array<{
  value: DopamineTagType;
  label: string;
  description: string;
}> = [
  {
    value: 'rewarding',
    label: 'Rewarding',
    description: 'Tasks that feel satisfying to complete',
  },
  {
    value: 'grind',
    label: 'Grind',
    description: 'Tasks that require sustained effort',
  },
  {
    value: 'quick_win',
    label: 'Quick Win',
    description: 'Fast tasks for momentum',
  },
  {
    value: 'deep_work',
    label: 'Deep Work',
    description: 'Tasks requiring focus and concentration',
  },
];

/**
 * Maps dopamine tag types to their CSS class names
 */
const TAG_STYLES: Record<DopamineTagType, string> = {
  rewarding: 'bg-tag-rewarding-bg text-tag-rewarding-text border-tag-rewarding-border hover:bg-tag-rewarding-bg/80',
  grind: 'bg-tag-grind-bg text-tag-grind-text border-tag-grind-border hover:bg-tag-grind-bg/80',
  quick_win: 'bg-tag-quickwin-bg text-tag-quickwin-text border-tag-quickwin-border hover:bg-tag-quickwin-bg/80',
  deep_work: 'bg-tag-deepwork-bg text-tag-deepwork-text border-tag-deepwork-border hover:bg-tag-deepwork-bg/80',
};

/**
 * Selected state styles for each tag type
 */
const TAG_SELECTED_STYLES: Record<DopamineTagType, string> = {
  rewarding: 'ring-2 ring-tag-rewarding-border ring-offset-2 ring-offset-background',
  grind: 'ring-2 ring-tag-grind-border ring-offset-2 ring-offset-background',
  quick_win: 'ring-2 ring-tag-quickwin-border ring-offset-2 ring-offset-background',
  deep_work: 'ring-2 ring-tag-deepwork-border ring-offset-2 ring-offset-background',
};

export interface DopamineTagSelectorProps {
  /** The currently selected dopamine tag */
  value?: DopamineTagType | null | undefined;
  /** Callback when a tag is selected */
  onChange?: ((value: DopamineTagType | null) => void) | undefined;
  /** Whether the selector is disabled */
  disabled?: boolean | undefined;
  /** Optional className for the container */
  className?: string | undefined;
  /** Whether to allow deselecting the current tag */
  allowDeselect?: boolean | undefined;
  /** Size variant for the pills */
  size?: 'sm' | 'md' | undefined;
  /** Name attribute for form accessibility */
  name?: string | undefined;
  /** Label for the field group */
  'aria-label'?: string | undefined;
}

/**
 * DopamineTagSelector Component
 *
 * A pill button selector for choosing a dopamine tag type.
 * Only one tag can be selected at a time.
 *
 * Features:
 * - Four pill buttons for each dopamine type
 * - Visual styling matching the tag colors
 * - Keyboard navigation support (arrow keys)
 * - Accessible with proper ARIA attributes
 * - Optional deselection by clicking the selected tag
 *
 * @example
 * ```tsx
 * <DopamineTagSelector
 *   value={selectedTag}
 *   onChange={(tag) => setSelectedTag(tag)}
 *   aria-label="Select task type"
 * />
 * ```
 */
export function DopamineTagSelector({
  value,
  onChange,
  disabled = false,
  className,
  allowDeselect = true,
  size = 'md',
  name = 'dopamine-tag',
  'aria-label': ariaLabel = 'Select task type',
}: DopamineTagSelectorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [focusedIndex, setFocusedIndex] = React.useState<number>(-1);

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (disabled) return;

      const currentIndex = focusedIndex >= 0 ? focusedIndex : 0;

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown': {
          event.preventDefault();
          const nextIndex = (currentIndex + 1) % DOPAMINE_TAGS.length;
          setFocusedIndex(nextIndex);
          break;
        }
        case 'ArrowLeft':
        case 'ArrowUp': {
          event.preventDefault();
          const prevIndex = (currentIndex - 1 + DOPAMINE_TAGS.length) % DOPAMINE_TAGS.length;
          setFocusedIndex(prevIndex);
          break;
        }
        case 'Enter':
        case ' ': {
          event.preventDefault();
          const tag = DOPAMINE_TAGS[currentIndex];
          if (tag) {
            handleTagSelect(tag.value);
          }
          break;
        }
        case 'Escape': {
          event.preventDefault();
          if (allowDeselect && value) {
            onChange?.(null);
          }
          break;
        }
        default:
          break;
      }
    },
    [disabled, focusedIndex, allowDeselect, value, onChange]
  );

  const handleTagSelect = React.useCallback(
    (tagValue: DopamineTagType) => {
      if (disabled) return;

      if (value === tagValue && allowDeselect) {
        onChange?.(null);
      } else {
        onChange?.(tagValue);
      }
    },
    [disabled, value, allowDeselect, onChange]
  );

  const handleTagClick = React.useCallback(
    (tagValue: DopamineTagType, index: number) => {
      setFocusedIndex(index);
      handleTagSelect(tagValue);
    },
    [handleTagSelect]
  );

  // Update focused button when focusedIndex changes
  React.useEffect(() => {
    if (focusedIndex >= 0 && containerRef.current) {
      const buttons = containerRef.current.querySelectorAll('button');
      const button = buttons[focusedIndex];
      if (button) {
        button.focus();
      }
    }
  }, [focusedIndex]);

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn('flex flex-wrap gap-2', className)}
      onKeyDown={handleKeyDown}
    >
      {DOPAMINE_TAGS.map((tag, index) => {
        const isSelected = value === tag.value;
        const isFocused = focusedIndex === index;

        return (
          <button
            key={tag.value}
            type="button"
            role="radio"
            name={name}
            aria-checked={isSelected}
            aria-label={`${tag.label}: ${tag.description}`}
            disabled={disabled}
            tabIndex={
              isSelected ? 0 : focusedIndex === index ? 0 : focusedIndex === -1 && index === 0 ? 0 : -1
            }
            onClick={() => handleTagClick(tag.value, index)}
            onFocus={() => setFocusedIndex(index)}
            className={cn(
              // Base styles
              'inline-flex items-center justify-center',
              'rounded-full border',
              'font-medium tracking-wide',
              'select-none whitespace-nowrap',
              // Transition
              'transition-all duration-fast',
              // Focus visible
              'focus:outline-none focus-visible:outline-none',
              // Size variants
              size === 'md' && 'px-3 py-1.5 text-sm',
              size === 'sm' && 'px-2 py-1 text-xs',
              // Disabled state
              disabled && 'opacity-50 cursor-not-allowed',
              !disabled && 'cursor-pointer',
              // Tag-specific colors
              TAG_STYLES[tag.value],
              // Selected state
              isSelected && TAG_SELECTED_STYLES[tag.value],
              // Focused but not selected
              isFocused && !isSelected && 'ring-2 ring-ring ring-offset-1 ring-offset-background'
            )}
          >
            {tag.label}
          </button>
        );
      })}
    </div>
  );
}

DopamineTagSelector.displayName = 'DopamineTagSelector';

export default DopamineTagSelector;
