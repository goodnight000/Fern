'use client';

import * as React from 'react';
import type { DopamineTag as DopamineTagType } from '@fern/shared';
import { cn } from '@/lib/utils';

/**
 * Maps dopamine tag types to their display labels
 */
const TAG_LABELS: Record<DopamineTagType, string> = {
  rewarding: 'Rewarding',
  grind: 'Grind',
  quick_win: 'Quick Win',
  deep_work: 'Deep Work',
};

/**
 * Maps dopamine tag types to their CSS class names
 * These classes use CSS variables from the design system
 */
const TAG_STYLES: Record<DopamineTagType, string> = {
  rewarding: 'bg-tag-rewarding-bg text-tag-rewarding-text border-tag-rewarding-border',
  grind: 'bg-tag-grind-bg text-tag-grind-text border-tag-grind-border',
  quick_win: 'bg-tag-quickwin-bg text-tag-quickwin-text border-tag-quickwin-border',
  deep_work: 'bg-tag-deepwork-bg text-tag-deepwork-text border-tag-deepwork-border',
};

export interface DopamineTagProps {
  /** The type of dopamine tag to display */
  tag: DopamineTagType;
  /** Optional custom label override */
  label?: string;
  /** Optional additional class names */
  className?: string;
  /** Size variant */
  size?: 'sm' | 'md';
}

/**
 * DopamineTag Component
 *
 * Displays a dopamine tag badge with the appropriate styling based on the tag type.
 * Used to indicate the psychological profile of a task (rewarding, grind, quick_win, deep_work).
 *
 * Design System Specs:
 * - Border Radius: var(--radius-sm) = 4px
 * - Padding: 4px 8px
 * - Font: 12px, weight 500
 * - Each tag type has its own bg, border, text colors
 *
 * @example
 * ```tsx
 * <DopamineTag tag="rewarding" />
 * <DopamineTag tag="deep_work" size="sm" />
 * ```
 */
export function DopamineTag({
  tag,
  label,
  className,
  size = 'md',
}: DopamineTagProps) {
  const displayLabel = label ?? TAG_LABELS[tag];
  const tagStyle = TAG_STYLES[tag];

  return (
    <span
      className={cn(
        // Base styles
        'inline-flex items-center justify-center',
        'rounded-sm border',
        'font-medium tracking-wide',
        'select-none whitespace-nowrap',
        // Transition
        'transition-colors duration-fast',
        // Size variants
        size === 'md' && 'px-2 py-1 text-xs',
        size === 'sm' && 'px-1.5 py-0.5 text-[10px]',
        // Tag-specific colors
        tagStyle,
        className
      )}
      role="status"
      aria-label={`Task type: ${displayLabel}`}
    >
      {displayLabel}
    </span>
  );
}

DopamineTag.displayName = 'DopamineTag';

export default DopamineTag;
