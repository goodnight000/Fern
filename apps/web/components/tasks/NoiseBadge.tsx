'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface NoiseBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /**
   * The label to display in the badge.
   * Can be a string like "DEFERRED" or a number for task counts.
   */
  children: React.ReactNode;
  /**
   * Optional variant for different badge styles.
   * - 'default': Standard noise badge styling
   * - 'count': Optimized for displaying numeric counts
   */
  variant?: 'default' | 'count';
  /**
   * Accessible label for the badge, useful for count variant.
   * @example "3 deferred tasks"
   */
  'aria-label'?: string;
}

/**
 * NoiseBadge Component
 *
 * A small pill-shaped badge that indicates deferred/noise tasks.
 * Uses noise colors from the design system with a subtle, recessed appearance.
 *
 * @example
 * ```tsx
 * <NoiseBadge>DEFERRED</NoiseBadge>
 * <NoiseBadge variant="count">{3}</NoiseBadge>
 * ```
 */
const NoiseBadge = React.forwardRef<HTMLSpanElement, NoiseBadgeProps>(
  ({ className, children, variant = 'default', 'aria-label': ariaLabel, ...props }, ref) => {
    // Generate default aria-label for count variant
    const defaultAriaLabel = variant === 'count' && typeof children === 'number'
      ? `${children} deferred task${children === 1 ? '' : 's'}`
      : undefined;

    return (
      <span
        ref={ref}
        role="status"
        aria-label={ariaLabel ?? defaultAriaLabel}
        className={cn(
          // Base styles matching design system
          'inline-flex items-center justify-center',
          'rounded-full', // --radius-full (pill shape)
          'px-2.5 py-1', // 4px 10px as specified
          'text-[11px] font-medium', // 11px, weight 500
          'uppercase tracking-wider', // text-transform: uppercase with letter-spacing: 0.04em
          'select-none whitespace-nowrap',
          // Noise colors from CSS variables
          'bg-[var(--noise-bg)]',
          'text-[var(--noise-text)]',
          'border border-[var(--noise-border)]',
          // Subtle transition for hover states
          'transition-colors duration-150 ease-out',
          // Variant-specific styles
          variant === 'count' && [
            'min-w-[24px]',
            'tabular-nums',
          ],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

NoiseBadge.displayName = 'NoiseBadge';

export { NoiseBadge };
