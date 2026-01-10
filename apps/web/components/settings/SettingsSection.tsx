'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * SettingsSection Props
 */
export interface SettingsSectionProps {
  /**
   * Section title displayed at the top
   */
  title: string;
  /**
   * Optional description below the title
   */
  description?: string;
  /**
   * Child elements (typically SettingsRow components)
   */
  children: React.ReactNode;
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * Whether this section contains danger zone items (destructive actions)
   */
  isDanger?: boolean;
}

/**
 * SettingsSection Component
 *
 * A reusable section wrapper for the Settings page.
 * Provides consistent styling with title, optional description,
 * and proper spacing for child content.
 *
 * Features:
 * - Consistent card styling following design system
 * - Optional description for additional context
 * - Danger zone variant for destructive actions
 * - Proper semantic structure with heading
 */
export function SettingsSection({
  title,
  description,
  children,
  className,
  isDanger = false,
}: SettingsSectionProps) {
  return (
    <section
      className={cn(
        'rounded-lg border',
        isDanger
          ? 'border-error-border bg-error-bg/30'
          : 'border-border-default bg-bg-surface',
        className
      )}
      aria-labelledby={`settings-section-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Section header */}
      <div className="px-5 py-4 border-b border-border-subtle">
        <h2
          id={`settings-section-${title.toLowerCase().replace(/\s+/g, '-')}`}
          className={cn(
            'text-base font-semibold',
            isDanger ? 'text-error-text' : 'text-text-primary'
          )}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-text-secondary">
            {description}
          </p>
        )}
      </div>

      {/* Section content */}
      <div className="divide-y divide-border-subtle">
        {children}
      </div>
    </section>
  );
}

SettingsSection.displayName = 'SettingsSection';
