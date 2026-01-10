'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

/**
 * Control types supported by SettingsRow
 */
export type SettingsControlType = 'switch' | 'select' | 'input' | 'custom';

/**
 * Option type for select controls
 */
export interface SelectOption {
  value: string;
  label: string;
}

/**
 * SettingsRow Props
 */
export interface SettingsRowProps {
  /**
   * Primary label for the setting
   */
  label: string;
  /**
   * Optional description shown below the label
   */
  description?: string;
  /**
   * Type of control to render
   */
  controlType: SettingsControlType;
  /**
   * Unique identifier for the control
   */
  id: string;
  /**
   * Current value (for controlled components)
   */
  value?: string | boolean;
  /**
   * Change handler for the control
   */
  onChange?: (value: string | boolean) => void;
  /**
   * Options for select control
   */
  options?: SelectOption[];
  /**
   * Placeholder text for input/select
   */
  placeholder?: string;
  /**
   * Whether the control is disabled
   */
  disabled?: boolean;
  /**
   * Custom control element (when controlType is 'custom')
   */
  customControl?: React.ReactNode;
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * Input type (when controlType is 'input')
   */
  inputType?: React.HTMLInputTypeAttribute;
}

/**
 * SettingsRow Component
 *
 * A row component for settings that displays a label and description
 * on the left side and a control (switch, select, input, or custom) on the right.
 *
 * Features:
 * - Label and optional description layout
 * - Multiple control types: switch, select, input, custom
 * - Proper accessibility with label associations
 * - Consistent spacing and styling
 * - Disabled state support
 */
export function SettingsRow({
  label,
  description,
  controlType,
  id,
  value,
  onChange,
  options = [],
  placeholder,
  disabled = false,
  customControl,
  className,
  inputType = 'text',
}: SettingsRowProps) {
  const handleSwitchChange = React.useCallback(
    (checked: boolean) => {
      onChange?.(checked);
    },
    [onChange]
  );

  const handleSelectChange = React.useCallback(
    (newValue: string) => {
      onChange?.(newValue);
    },
    [onChange]
  );

  const handleInputChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.value);
    },
    [onChange]
  );

  const renderControl = () => {
    switch (controlType) {
      case 'switch':
        return (
          <Switch
            id={id}
            checked={value as boolean}
            onCheckedChange={handleSwitchChange}
            disabled={disabled}
            aria-describedby={description ? `${id}-description` : undefined}
            aria-label={`${label}: ${value ? 'enabled' : 'disabled'}`}
            className={cn(
              'data-[state=checked]:bg-accent-primary',
              'data-[state=unchecked]:bg-surface-secondary'
            )}
          />
        );

      case 'select':
        return (
          <Select
            value={value as string}
            onValueChange={handleSelectChange}
            disabled={disabled}
          >
            <SelectTrigger
              id={id}
              className={cn(
                'w-[180px]',
                'bg-surface-primary border-border-default',
                'text-text-primary',
                'focus:ring-accent-primary focus:border-accent-primary'
              )}
              aria-describedby={description ? `${id}-description` : undefined}
            >
              <SelectValue placeholder={placeholder || 'Select...'} />
            </SelectTrigger>
            <SelectContent className="bg-bg-overlay border-border-default">
              {options.map((option) => (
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

      case 'input':
        return (
          <Input
            id={id}
            type={inputType}
            value={value as string}
            onChange={handleInputChange}
            placeholder={placeholder}
            disabled={disabled}
            aria-describedby={description ? `${id}-description` : undefined}
            className={cn(
              'w-[200px]',
              'bg-surface-primary border-border-default',
              'text-text-primary placeholder:text-text-muted',
              'focus:ring-accent-primary focus:border-accent-primary'
            )}
          />
        );

      case 'custom':
        return customControl;

      default:
        return null;
    }
  };

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 px-5 py-4',
        disabled && 'opacity-50',
        className
      )}
    >
      {/* Left side: Label and description */}
      <div className="flex-1 min-w-0">
        <Label
          htmlFor={id}
          className={cn(
            'text-sm font-medium text-text-primary',
            'cursor-pointer',
            disabled && 'cursor-not-allowed'
          )}
        >
          {label}
        </Label>
        {description && (
          <p
            id={`${id}-description`}
            className="mt-0.5 text-sm text-text-secondary"
          >
            {description}
          </p>
        )}
      </div>

      {/* Right side: Control */}
      <div className="flex-shrink-0">
        {renderControl()}
      </div>
    </div>
  );
}

SettingsRow.displayName = 'SettingsRow';
