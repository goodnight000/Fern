'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Clock, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export interface DateTimePickerProps {
  /** The selected date value */
  date?: Date | null | undefined;
  /** Callback when the date changes */
  onDateChange?: ((date: Date | null) => void) | undefined;
  /** The selected time value in HH:mm format */
  time?: string | null | undefined;
  /** Callback when the time changes */
  onTimeChange?: ((time: string | null) => void) | undefined;
  /** Whether to show the time picker */
  showTime?: boolean | undefined;
  /** Placeholder text for the date button */
  placeholder?: string | undefined;
  /** Whether the picker is disabled */
  disabled?: boolean | undefined;
  /** Optional className for the trigger button */
  className?: string | undefined;
  /** Optional id for accessibility */
  id?: string | undefined;
  /** Whether the field has an error */
  error?: boolean | undefined;
  /** Whether to allow clearing the date */
  clearable?: boolean | undefined;
}

/**
 * DateTimePicker Component
 *
 * A combined date and time picker component that uses the shadcn Calendar.
 * Supports optional time input and clearable dates.
 *
 * Design System Specs:
 * - Uses standard input styling
 * - Calendar uses shadcn/ui Calendar component
 * - Time input uses 24-hour format internally, displays appropriately
 *
 * @example
 * ```tsx
 * <DateTimePicker
 *   date={scheduledDate}
 *   onDateChange={setScheduledDate}
 *   time={scheduledTime}
 *   onTimeChange={setScheduledTime}
 *   showTime
 *   placeholder="Select date and time"
 * />
 * ```
 */
export function DateTimePicker({
  date,
  onDateChange,
  time,
  onTimeChange,
  showTime = false,
  placeholder = 'Pick a date',
  disabled = false,
  className,
  id,
  error = false,
  clearable = true,
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleDateSelect = React.useCallback(
    (selectedDate: Date | undefined) => {
      onDateChange?.(selectedDate ?? null);
      if (!showTime) {
        setIsOpen(false);
      }
    },
    [onDateChange, showTime]
  );

  const handleTimeChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      onTimeChange?.(value || null);
    },
    [onTimeChange]
  );

  const handleClear = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      onDateChange?.(null);
      onTimeChange?.(null);
    },
    [onDateChange, onTimeChange]
  );

  const formatDisplayDate = React.useCallback(() => {
    if (!date) return null;

    const dateStr = format(date, 'PPP');
    if (showTime && time) {
      return `${dateStr} at ${formatTimeDisplay(time)}`;
    }
    return dateStr;
  }, [date, time, showTime]);

  const displayValue = formatDisplayDate();
  const hasValue = date !== null && date !== undefined;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          disabled={disabled}
          className={cn(
            'w-full justify-start text-left font-normal',
            !hasValue && 'text-muted-foreground',
            error && 'border-destructive focus-visible:ring-destructive',
            className
          )}
          aria-label={displayValue || placeholder}
        >
          <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate">
            {displayValue || placeholder}
          </span>
          {clearable && hasValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="ml-2 rounded-sm opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              aria-label="Clear date"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date ?? undefined}
          onSelect={handleDateSelect}
          initialFocus
        />
        {showTime && (
          <div className="border-t border-border p-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="time-input" className="sr-only">
                Time
              </Label>
              <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="time-input"
                type="time"
                value={time ?? ''}
                onChange={handleTimeChange}
                className="flex-1"
                aria-label="Select time"
              />
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Formats a time string (HH:mm) for display
 */
function formatTimeDisplay(timeString: string): string {
  const [hours, minutes] = timeString.split(':').map(Number);
  if (hours === undefined || minutes === undefined) return timeString;

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

export interface DatePickerProps {
  /** The selected date value */
  date?: Date | null | undefined;
  /** Callback when the date changes */
  onDateChange?: ((date: Date | null) => void) | undefined;
  /** Placeholder text for the date button */
  placeholder?: string | undefined;
  /** Whether the picker is disabled */
  disabled?: boolean | undefined;
  /** Optional className for the trigger button */
  className?: string | undefined;
  /** Optional id for accessibility */
  id?: string | undefined;
  /** Whether the field has an error */
  error?: boolean | undefined;
  /** Whether to allow clearing the date */
  clearable?: boolean | undefined;
}

/**
 * DatePicker Component
 *
 * A simplified date-only picker without time input.
 */
export function DatePicker({
  date,
  onDateChange,
  placeholder = 'Pick a date',
  disabled = false,
  className,
  id,
  error = false,
  clearable = true,
}: DatePickerProps) {
  return (
    <DateTimePicker
      date={date}
      onDateChange={onDateChange}
      placeholder={placeholder}
      showTime={false}
      disabled={disabled}
      className={className}
      id={id}
      error={error}
      clearable={clearable}
    />
  );
}

DateTimePicker.displayName = 'DateTimePicker';
DatePicker.displayName = 'DatePicker';

export default DateTimePicker;
