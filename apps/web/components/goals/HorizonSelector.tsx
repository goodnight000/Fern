'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { GoalHorizon } from '@fern/shared';

/**
 * Configuration for each horizon option
 */
interface HorizonOption {
  value: GoalHorizon;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

/**
 * Calendar icon for Yearly goals
 */
function CalendarYearIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <text x="12" y="18" textAnchor="middle" fontSize="8" fill="currentColor" stroke="none" fontWeight="bold">
        365
      </text>
    </svg>
  );
}

/**
 * Calendar icon for Monthly goals
 */
function CalendarMonthIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <text x="12" y="18" textAnchor="middle" fontSize="8" fill="currentColor" stroke="none" fontWeight="bold">
        30
      </text>
    </svg>
  );
}

/**
 * Calendar icon for Weekly goals
 */
function CalendarWeekIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <text x="12" y="18" textAnchor="middle" fontSize="8" fill="currentColor" stroke="none" fontWeight="bold">
        7
      </text>
    </svg>
  );
}

/**
 * Horizon options configuration
 */
const HORIZON_OPTIONS: HorizonOption[] = [
  {
    value: 'yearly',
    label: 'Yearly',
    description: 'Long-term vision and major milestones for the year',
    icon: <CalendarYearIcon className="w-8 h-8" />,
    color: 'purple',
  },
  {
    value: 'monthly',
    label: 'Monthly',
    description: 'Monthly objectives that build toward yearly goals',
    icon: <CalendarMonthIcon className="w-8 h-8" />,
    color: 'blue',
  },
  {
    value: 'weekly',
    label: 'Weekly',
    description: 'Weekly focus areas and sprint-style targets',
    icon: <CalendarWeekIcon className="w-8 h-8" />,
    color: 'green',
  },
];

/**
 * Props for the HorizonSelector component
 */
export interface HorizonSelectorProps {
  /** Currently selected horizon */
  value?: GoalHorizon;
  /** Callback when horizon changes */
  onChange?: (horizon: GoalHorizon) => void;
  /** Whether the selector is disabled */
  disabled?: boolean;
  /** Whether there's a validation error */
  error?: boolean;
  /** Error message to display */
  errorMessage?: string;
  /** Additional class names */
  className?: string;
  /** ID for accessibility */
  id?: string;
  /** Available horizon options (default: yearly, monthly, weekly) */
  options?: GoalHorizon[];
}

/**
 * HorizonSelector Component
 *
 * A visual card-based selector for choosing goal horizons.
 *
 * Features:
 * - Visual cards for each horizon option
 * - Icon, title, and description for each option
 * - Only one selectable at a time
 * - Accessible keyboard navigation (arrow keys)
 * - Color-coded options
 * - Disabled state support
 * - Error state support
 */
export function HorizonSelector({
  value,
  onChange,
  disabled = false,
  error = false,
  errorMessage,
  className,
  id,
  options = ['yearly', 'monthly', 'weekly'],
}: HorizonSelectorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Filter available options
  const availableOptions = HORIZON_OPTIONS.filter((opt) =>
    options.includes(opt.value)
  );

  const handleSelect = (horizon: GoalHorizon) => {
    if (!disabled && onChange) {
      onChange(horizon);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (disabled) return;

    let newIndex = index;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        newIndex = (index + 1) % availableOptions.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        newIndex = (index - 1 + availableOptions.length) % availableOptions.length;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        const selectedOption = availableOptions[index];
        if (selectedOption) {
          handleSelect(selectedOption.value);
        }
        return;
      default:
        return;
    }

    // Focus the new option
    const buttons = containerRef.current?.querySelectorAll('[role="radio"]');
    (buttons?.[newIndex] as HTMLElement)?.focus();
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        ref={containerRef}
        id={id}
        role="radiogroup"
        aria-label="Select goal horizon"
        aria-invalid={error}
        aria-describedby={error && errorMessage ? `${id}-error` : undefined}
        className={cn(
          'grid gap-4',
          availableOptions.length === 3 && 'grid-cols-1 sm:grid-cols-3',
          availableOptions.length === 2 && 'grid-cols-1 sm:grid-cols-2',
          availableOptions.length === 1 && 'grid-cols-1'
        )}
      >
        {availableOptions.map((option, index) => {
          const isSelected = value === option.value;
          const colorClasses = getColorClasses(option.color);

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected || (!value && index === 0) ? 0 : -1}
              disabled={disabled}
              onClick={() => handleSelect(option.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                // Base styles
                'relative flex flex-col items-center p-6 rounded-xl',
                'border-2 transition-all duration-200',
                'text-center',
                // Focus styles
                'focus-visible:outline-none focus-visible:ring-2',
                'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
                'focus-visible:ring-offset-bg-base',
                // Disabled styles
                disabled && 'opacity-50 cursor-not-allowed',
                !disabled && 'cursor-pointer',
                // Selected state
                isSelected && [
                  colorClasses.border,
                  colorClasses.bg,
                  'shadow-md',
                ],
                // Unselected state
                !isSelected && [
                  'border-border-default bg-bg-surface',
                  !disabled && 'hover:border-border-interactive hover:shadow-sm',
                ],
                // Error state
                error && !isSelected && 'border-error-border'
              )}
            >
              {/* Selection indicator */}
              {isSelected && (
                <div
                  className={cn(
                    'absolute top-3 right-3 w-5 h-5 rounded-full',
                    'flex items-center justify-center',
                    colorClasses.indicator
                  )}
                  aria-hidden="true"
                >
                  <svg
                    className="w-3 h-3 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              )}

              {/* Icon */}
              <div
                className={cn(
                  'mb-4 p-3 rounded-lg transition-colors duration-200',
                  isSelected ? colorClasses.iconBg : 'bg-surface-secondary'
                )}
              >
                <div className={cn(isSelected ? colorClasses.icon : 'text-text-muted')}>
                  {option.icon}
                </div>
              </div>

              {/* Label */}
              <h3
                className={cn(
                  'text-base font-semibold mb-1 transition-colors duration-200',
                  isSelected ? 'text-text-primary' : 'text-text-primary'
                )}
              >
                {option.label}
              </h3>

              {/* Description */}
              <p
                className={cn(
                  'text-sm transition-colors duration-200',
                  isSelected ? 'text-text-secondary' : 'text-text-muted'
                )}
              >
                {option.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Error message */}
      {error && errorMessage && (
        <p
          id={`${id}-error`}
          className="mt-2 text-sm text-error-text"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

/**
 * Color class configuration type
 */
interface ColorClasses {
  border: string;
  bg: string;
  iconBg: string;
  icon: string;
  indicator: string;
}

/**
 * Default color classes (blue)
 */
const DEFAULT_COLOR_CLASSES: ColorClasses = {
  border: 'border-blue-500 dark:border-blue-400',
  bg: 'bg-blue-50 dark:bg-blue-950/30',
  iconBg: 'bg-blue-100 dark:bg-blue-900/50',
  icon: 'text-blue-600 dark:text-blue-400',
  indicator: 'bg-blue-500 dark:bg-blue-400',
};

/**
 * Color map for horizon options
 */
const COLOR_MAP: Record<string, ColorClasses> = {
  purple: {
    border: 'border-purple-500 dark:border-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-950/30',
    iconBg: 'bg-purple-100 dark:bg-purple-900/50',
    icon: 'text-purple-600 dark:text-purple-400',
    indicator: 'bg-purple-500 dark:bg-purple-400',
  },
  blue: DEFAULT_COLOR_CLASSES,
  green: {
    border: 'border-green-500 dark:border-green-400',
    bg: 'bg-green-50 dark:bg-green-950/30',
    iconBg: 'bg-green-100 dark:bg-green-900/50',
    icon: 'text-green-600 dark:text-green-400',
    indicator: 'bg-green-500 dark:bg-green-400',
  },
  orange: {
    border: 'border-orange-500 dark:border-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/30',
    iconBg: 'bg-orange-100 dark:bg-orange-900/50',
    icon: 'text-orange-600 dark:text-orange-400',
    indicator: 'bg-orange-500 dark:bg-orange-400',
  },
};

/**
 * Get color classes based on the option color
 */
function getColorClasses(color: string): ColorClasses {
  return COLOR_MAP[color] ?? DEFAULT_COLOR_CLASSES;
}

HorizonSelector.displayName = 'HorizonSelector';

export default HorizonSelector;
