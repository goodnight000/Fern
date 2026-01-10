'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SignalBadgeProps {
  /** Optional additional class names */
  className?: string;
  /** Whether to show a subtle pulse animation */
  animated?: boolean;
}

/**
 * SignalBadge Component
 *
 * A small pill-shaped badge that displays "SIGNAL" to indicate a high-priority task.
 * Uses the signal color palette from the design system.
 *
 * Design System Specs:
 * - Background: var(--signal-bg)
 * - Border: 1px solid var(--signal-border)
 * - Color: var(--signal-text)
 * - Border Radius: var(--radius-full) = 9999px (pill shape)
 * - Padding: 4px 10px
 * - Font: 11px, weight 500
 * - Letter Spacing: 0.04em
 * - Text Transform: uppercase
 *
 * @example
 * ```tsx
 * <SignalBadge />
 * <SignalBadge animated />
 * ```
 */
export function SignalBadge({ className, animated = false }: SignalBadgeProps) {
  return (
    <span
      className={cn(
        // Base styles matching design system
        'inline-flex items-center justify-center',
        'rounded-full border',
        'px-2.5 py-1',
        'text-[11px] font-medium uppercase tracking-wider',
        'select-none whitespace-nowrap',
        // Signal color palette
        'bg-signal-bg border-signal-border text-signal-text',
        // Transition
        'transition-all duration-normal',
        // Optional subtle glow animation
        animated && 'shadow-signal',
        className
      )}
      role="status"
      aria-label="Signal priority task"
    >
      Signal
    </span>
  );
}

SignalBadge.displayName = 'SignalBadge';

export default SignalBadge;
