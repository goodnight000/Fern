'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Clock } from 'lucide-react';

/**
 * TimeSelector Props
 */
export interface TimeSelectorProps {
  /**
   * Unique identifier
   */
  id: string;
  /**
   * Current time value in 24-hour format (HH:MM)
   */
  value?: string;
  /**
   * Change handler receiving time in 24-hour format
   */
  onChange?: (time: string) => void;
  /**
   * Whether the selector is disabled
   */
  disabled?: boolean;
  /**
   * Placeholder text when no value is selected
   */
  placeholder?: string;
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * ARIA description id for accessibility
   */
  'aria-describedby'?: string;
  /**
   * ARIA label for the time selector
   */
  'aria-label'?: string;
}

/**
 * Time option structure
 */
interface TimeOption {
  value: string; // 24-hour format (HH:MM)
  label: string; // 12-hour display format
}

/**
 * Generate time options in 15-minute increments
 * Returns times in both 24-hour (value) and 12-hour (label) formats
 */
function generateTimeOptions(): TimeOption[] {
  const options: TimeOption[] = [];

  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      // 24-hour format value
      const value = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

      // 12-hour format label
      const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      const period = hour < 12 ? 'AM' : 'PM';
      const label = `${hour12}:${minute.toString().padStart(2, '0')} ${period}`;

      options.push({ value, label });
    }
  }

  return options;
}

/**
 * Memoized time options to avoid regenerating on every render
 */
const TIME_OPTIONS = generateTimeOptions();

/**
 * TimeSelector Component
 *
 * A specialized select component for choosing time values.
 * Displays times in 12-hour format with AM/PM while storing
 * values in 24-hour format for consistency.
 *
 * Features:
 * - 15-minute increments for practical time selection
 * - 12-hour display format with AM/PM
 * - 24-hour storage format for backend compatibility
 * - Clock icon for visual identification
 * - Full keyboard accessibility
 */
export function TimeSelector({
  id,
  value,
  onChange,
  disabled = false,
  placeholder = 'Select time',
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
}: TimeSelectorProps) {
  const handleChange = React.useCallback(
    (newValue: string) => {
      onChange?.(newValue);
    },
    [onChange]
  );

  // Find the label for the current value
  const selectedOption = TIME_OPTIONS.find((opt) => opt.value === value);

  return (
    <Select
      value={value ?? ''}
      onValueChange={handleChange}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className={cn(
          'w-[160px]',
          'bg-surface-primary border-border-default',
          'text-text-primary',
          'focus:ring-accent-primary focus:border-accent-primary',
          className
        )}
        aria-describedby={ariaDescribedBy}
        aria-label={ariaLabel}
      >
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-text-muted" aria-hidden="true" />
          <SelectValue placeholder={placeholder}>
            {selectedOption?.label || placeholder}
          </SelectValue>
        </div>
      </SelectTrigger>
      <SelectContent
        className={cn(
          'bg-bg-overlay border-border-default',
          'max-h-[280px]'
        )}
      >
        {TIME_OPTIONS.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className={cn(
              'text-text-primary',
              'focus:bg-accent-primary-muted focus:text-accent-primary',
              'cursor-pointer'
            )}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

TimeSelector.displayName = 'TimeSelector';

/**
 * Helper to convert 24-hour time to 12-hour display format
 */
export function formatTime12Hour(time24: string): string {
  const option = TIME_OPTIONS.find((opt) => opt.value === time24);
  return option?.label || time24;
}

/**
 * Helper to get common time presets
 */
export const TIME_PRESETS = {
  MORNING_EARLY: '06:00',
  MORNING: '08:00',
  MORNING_LATE: '09:00',
  NOON: '12:00',
  AFTERNOON: '14:00',
  EVENING: '18:00',
  NIGHT: '21:00',
} as const;
