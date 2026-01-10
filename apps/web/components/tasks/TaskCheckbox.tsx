'use client';

import * as React from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface TaskCheckboxProps {
  /** Whether the checkbox is checked */
  checked: boolean;
  /** Callback when the checkbox state changes */
  onCheckedChange: (checked: boolean) => void;
  /** Whether the checkbox is in a loading state (API call in progress) */
  isLoading?: boolean;
  /** Whether the checkbox is disabled */
  disabled?: boolean;
  /** Accessible label for the checkbox */
  'aria-label'?: string;
  /** ID of the element that labels this checkbox */
  'aria-labelledby'?: string;
  /** Size variant of the checkbox */
  size?: 'sm' | 'md' | 'lg';
  /** Visual variant for signal vs noise tasks */
  variant?: 'signal' | 'noise' | 'default';
  /** Additional class names */
  className?: string;
  /** Tab index for keyboard navigation */
  tabIndex?: number;
}

/**
 * Design system motion constants
 * From DESIGN_SYSTEM.md:
 * - Duration fast: 100ms
 * - Duration normal: 150ms
 * - Ease out: cubic-bezier(0, 0, 0.2, 1)
 */
const MOTION = {
  duration: {
    fast: 0.1,
    normal: 0.15,
  },
  easing: {
    out: [0, 0, 0.2, 1] as const,
    bounce: [0.34, 1.56, 0.64, 1] as const,
  },
} as const;

/**
 * Size configurations
 */
const SIZE_CONFIG = {
  sm: {
    box: 'h-4 w-4',
    icon: 12,
    strokeWidth: 2.5,
    ring: 'ring-offset-1',
  },
  md: {
    box: 'h-5 w-5',
    icon: 14,
    strokeWidth: 2.5,
    ring: 'ring-offset-2',
  },
  lg: {
    box: 'h-6 w-6',
    icon: 16,
    strokeWidth: 2,
    ring: 'ring-offset-2',
  },
} as const;

/**
 * Variant color configurations
 */
const VARIANT_CONFIG = {
  signal: {
    border: 'border-signal-accent',
    checked: 'bg-signal-accent border-signal-accent',
    ring: 'focus-visible:ring-signal-accent',
    hoverBorder: 'hover:border-signal-accent',
  },
  noise: {
    border: 'border-noise-accent',
    checked: 'bg-noise-accent border-noise-accent',
    ring: 'focus-visible:ring-noise-accent',
    hoverBorder: 'hover:border-noise-accent',
  },
  default: {
    border: 'border-accent-primary',
    checked: 'bg-accent-primary border-accent-primary',
    ring: 'focus-visible:ring-accent-primary',
    hoverBorder: 'hover:border-accent-primary',
  },
} as const;

/**
 * AnimatedCheckIcon Component
 *
 * An SVG checkmark that draws itself when appearing
 */
function AnimatedCheckIcon({
  size,
  strokeWidth,
  shouldReduceMotion,
}: {
  size: number;
  strokeWidth: number;
  shouldReduceMotion: boolean | null;
}) {
  // Checkmark path for draw animation
  const checkmarkPath = 'M3.5 8.5L7 12L13 5';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className="text-white"
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.5 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
      transition={{
        duration: shouldReduceMotion ? 0 : MOTION.duration.fast,
        ease: MOTION.easing.out,
      }}
    >
      <motion.path
        d={checkmarkPath}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: shouldReduceMotion ? 0 : MOTION.duration.normal,
          ease: MOTION.easing.out,
          delay: shouldReduceMotion ? 0 : 0.05,
        }}
      />
    </motion.svg>
  );
}

/**
 * LoadingSpinner Component
 *
 * A subtle loading indicator for the checkbox
 */
function LoadingSpinner({ size }: { size: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className="text-current"
      animate={{ rotate: 360 }}
      transition={{
        duration: 0.6,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      <circle
        cx="8"
        cy="8"
        r="5"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="20 10"
        opacity={0.8}
      />
    </motion.svg>
  );
}

/**
 * TaskCheckbox Component
 *
 * A custom styled checkbox for task completion with:
 * - Animated checkmark that draws itself on check
 * - Uses accent-primary color when checked (or signal/noise variants)
 * - Subtle scale effect on click
 * - Loading state support for async operations
 * - Full accessibility with proper ARIA attributes
 * - Respects prefers-reduced-motion
 *
 * Design System Specs:
 * - Border Radius: var(--radius-sm) = 4px
 * - Transition: var(--duration-fast) = 100ms
 * - Checked Background: var(--accent-primary) or variant color
 *
 * @example
 * ```tsx
 * <TaskCheckbox
 *   checked={isCompleted}
 *   onCheckedChange={(checked) => completeTask(checked)}
 *   isLoading={isPending}
 *   aria-label="Mark task as complete"
 *   variant="signal"
 * />
 * ```
 */
export function TaskCheckbox({
  checked,
  onCheckedChange,
  isLoading = false,
  disabled = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  size = 'md',
  variant = 'default',
  className,
  tabIndex = 0,
}: TaskCheckboxProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isPressed, setIsPressed] = React.useState(false);

  const sizeConfig = SIZE_CONFIG[size];
  const variantConfig = VARIANT_CONFIG[variant];

  const isDisabled = disabled || isLoading;

  const handleClick = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      if (!isDisabled) {
        onCheckedChange(!checked);
      }
    },
    [checked, isDisabled, onCheckedChange]
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        if (!isDisabled) {
          onCheckedChange(!checked);
        }
      }
    },
    [checked, isDisabled, onCheckedChange]
  );

  const handleMouseDown = React.useCallback(() => {
    if (!isDisabled) {
      setIsPressed(true);
    }
  }, [isDisabled]);

  const handleMouseUp = React.useCallback(() => {
    setIsPressed(false);
  }, []);

  const handleMouseLeave = React.useCallback(() => {
    setIsPressed(false);
  }, []);

  // Scale animation variants
  const scaleVariants = {
    idle: { scale: 1 },
    pressed: { scale: 0.9 },
    checked: { scale: [1, 1.1, 1] },
  };

  const currentScale = React.useMemo(() => {
    if (isPressed) return 'pressed';
    return 'idle';
  }, [isPressed]);

  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-busy={isLoading}
      disabled={isDisabled}
      tabIndex={isDisabled ? -1 : tabIndex}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      initial={false}
      animate={currentScale}
      variants={shouldReduceMotion ? {} : scaleVariants}
      transition={{
        duration: MOTION.duration.fast,
        ease: MOTION.easing.out,
      }}
      className={cn(
        // Base styles
        'relative inline-flex shrink-0 items-center justify-center',
        'rounded-sm border-2',
        'transition-colors',
        sizeConfig.box,
        // Focus styles
        'outline-none',
        `focus-visible:ring-2 ${variantConfig.ring} focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base`,
        // Unchecked state
        !checked && [
          'bg-transparent',
          variantConfig.border,
          !isDisabled && variantConfig.hoverBorder,
        ],
        // Checked state
        checked && variantConfig.checked,
        // Disabled state
        isDisabled && 'cursor-not-allowed opacity-50',
        !isDisabled && 'cursor-pointer',
        className
      )}
    >
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION.duration.fast }}
            className={cn(checked ? 'text-white' : 'text-text-muted')}
          >
            <LoadingSpinner size={sizeConfig.icon} />
          </motion.div>
        ) : checked ? (
          <AnimatedCheckIcon
            key="check"
            size={sizeConfig.icon}
            strokeWidth={sizeConfig.strokeWidth}
            shouldReduceMotion={shouldReduceMotion}
          />
        ) : null}
      </AnimatePresence>

      {/* Ripple effect on check (only when transitioning to checked) */}
      <AnimatePresence>
        {checked && !isLoading && !shouldReduceMotion && (
          <motion.span
            className={cn(
              'absolute inset-0 rounded-sm',
              variant === 'signal' && 'bg-signal-accent',
              variant === 'noise' && 'bg-noise-accent',
              variant === 'default' && 'bg-accent-primary'
            )}
            initial={{ scale: 1, opacity: 0.3 }}
            animate={{ scale: 1.5, opacity: 0 }}
            exit={{ scale: 1, opacity: 0 }}
            transition={{
              duration: MOTION.duration.normal * 2,
              ease: MOTION.easing.out,
            }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}

TaskCheckbox.displayName = 'TaskCheckbox';

export default TaskCheckbox;
