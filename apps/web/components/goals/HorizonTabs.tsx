'use client';

import * as React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { GoalHorizon } from '@fern/shared';

/**
 * Tab configuration for each horizon
 */
export interface HorizonTabConfig {
  value: GoalHorizon;
  label: string;
  count?: number;
}

/**
 * Default horizon tabs configuration
 */
const DEFAULT_HORIZON_TABS: HorizonTabConfig[] = [
  { value: 'yearly', label: 'Yearly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'weekly', label: 'Weekly' },
];

/**
 * Props for the HorizonTabs component
 */
export interface HorizonTabsProps {
  /** Currently selected horizon */
  value?: GoalHorizon;
  /** Callback when horizon changes */
  onValueChange?: (horizon: GoalHorizon) => void;
  /** Counts for each horizon tab */
  counts?: Partial<Record<GoalHorizon, number>>;
  /** Custom tabs configuration (overrides default) */
  tabs?: HorizonTabConfig[];
  /** Whether the tabs are in a loading state */
  loading?: boolean;
  /** Content to render for each tab */
  children?: React.ReactNode;
  /** Additional class names for the root element */
  className?: string;
  /** Additional class names for the tabs list */
  tabsListClassName?: string;
}

/**
 * Count badge component for tabs
 */
function CountBadge({
  count,
  loading = false,
  isActive = false,
}: {
  count: number | undefined;
  loading: boolean;
  isActive: boolean;
}) {
  if (loading) {
    return (
      <span
        className={cn(
          'ml-2 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-xs font-medium',
          'bg-surface-secondary animate-pulse'
        )}
      >
        <span className="opacity-0">0</span>
      </span>
    );
  }

  if (count === undefined) return null;

  return (
    <span
      className={cn(
        'ml-2 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-xs font-medium transition-colors',
        isActive
          ? 'bg-accent-primary text-white'
          : 'bg-surface-secondary text-text-muted'
      )}
    >
      {count}
    </span>
  );
}

/**
 * Horizon labels for announcements
 */
const HORIZON_ANNOUNCEMENT_LABELS: Record<GoalHorizon, string> = {
  yearly: 'Yearly goals',
  monthly: 'Monthly goals',
  weekly: 'Weekly goals',
  daily: 'Daily goals',
};

/**
 * HorizonTabs Component
 *
 * A tab navigation component for switching between goal horizons (Yearly, Monthly, Weekly).
 * Uses shadcn Tabs component with Fern design system styling.
 *
 * Features:
 * - Three horizon tabs with smooth transitions
 * - Count badges on each tab
 * - Loading state support
 * - Controlled or uncontrolled usage
 * - Screen reader live region for tab change announcements
 */
export function HorizonTabs({
  value,
  onValueChange,
  counts = {},
  tabs = DEFAULT_HORIZON_TABS,
  loading = false,
  children,
  className,
  tabsListClassName,
}: HorizonTabsProps) {
  // Use internal state if uncontrolled
  const [internalValue, setInternalValue] = React.useState<GoalHorizon>(tabs[0]?.value ?? 'yearly');
  const [announcement, setAnnouncement] = React.useState<string>('');

  const currentValue = value ?? internalValue;

  const handleValueChange = (newValue: string) => {
    const horizonValue = newValue as GoalHorizon;
    if (!value) {
      setInternalValue(horizonValue);
    }
    onValueChange?.(horizonValue);

    // Announce tab change to screen readers
    const label = HORIZON_ANNOUNCEMENT_LABELS[horizonValue];
    const count = counts[horizonValue];
    const countText = count !== undefined ? `, ${count} goal${count !== 1 ? 's' : ''}` : '';
    setAnnouncement(`${label} panel${countText}${loading ? ', loading' : ''}`);
  };

  // Merge counts into tabs
  const tabsWithCounts = tabs.map((tab) => ({
    ...tab,
    count: counts[tab.value] ?? tab.count,
  }));

  return (
    <Tabs
      value={currentValue}
      onValueChange={handleValueChange}
      className={cn('w-full', className)}
    >
      {/* Live region for screen reader announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>

      <TabsList
        className={cn(
          'inline-flex h-11 items-center justify-start gap-1',
          'rounded-lg p-1',
          'bg-surface-secondary',
          'border border-border-subtle',
          tabsListClassName
        )}
        aria-label="Goal time horizons"
      >
        {tabsWithCounts.map((tab) => {
          const isActive = currentValue === tab.value;
          const countText = tab.count !== undefined ? `, ${tab.count} goal${tab.count !== 1 ? 's' : ''}` : '';

          return (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              aria-label={`${tab.label}${countText}`}
              className={cn(
                // Base styles
                'inline-flex items-center justify-center whitespace-nowrap',
                'rounded-md px-4 py-2',
                'text-sm font-medium',
                'ring-offset-bg-base',
                'transition-all duration-150',
                // Focus styles
                'focus-visible:outline-none focus-visible:ring-2',
                'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
                // Disabled styles
                'disabled:pointer-events-none disabled:opacity-50',
                // Inactive styles
                'text-text-secondary hover:text-text-primary',
                'hover:bg-surface-interactive',
                // Active styles
                'data-[state=active]:bg-bg-surface',
                'data-[state=active]:text-text-primary',
                'data-[state=active]:shadow-sm',
                'data-[state=active]:border data-[state=active]:border-border-subtle'
              )}
            >
              {tab.label}
              <CountBadge
                count={tab.count}
                loading={loading}
                isActive={isActive}
              />
            </TabsTrigger>
          );
        })}
      </TabsList>

      {/* Tab content panels */}
      {children}
    </Tabs>
  );
}

/**
 * Re-export TabsContent for convenience when using HorizonTabs
 */
export { TabsContent as HorizonTabContent };

/**
 * Horizon label mapping for sr-only headings
 */
const HORIZON_LABELS: Record<GoalHorizon, string> = {
  yearly: 'Yearly Goals',
  monthly: 'Monthly Goals',
  weekly: 'Weekly Goals',
  daily: 'Daily Goals',
};

/**
 * Props for HorizonTabPanel
 */
export interface HorizonTabPanelProps {
  /** The horizon value this panel represents */
  horizon: GoalHorizon;
  /** Content to render in the panel */
  children: React.ReactNode;
  /** Additional class names */
  className?: string;
}

/**
 * HorizonTabPanel Component
 *
 * A wrapper around TabsContent for use with HorizonTabs.
 * Provides consistent styling and animation.
 */
export function HorizonTabPanel({
  horizon,
  children,
  className,
}: HorizonTabPanelProps) {
  return (
    <TabsContent
      value={horizon}
      className={cn(
        'mt-6',
        'ring-offset-bg-base',
        'focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-accent-primary focus-visible:ring-offset-2',
        // Animation
        'data-[state=active]:animate-fade-in',
        className
      )}
      role="tabpanel"
      aria-label={HORIZON_LABELS[horizon]}
    >
      {/* Screen reader only heading for proper hierarchy */}
      <h2 className="sr-only">{HORIZON_LABELS[horizon]}</h2>
      {children}
    </TabsContent>
  );
}

/**
 * Skeleton loader for HorizonTabs
 */
export function HorizonTabsSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'inline-flex h-11 items-center gap-1',
          'rounded-lg p-1',
          'bg-surface-secondary',
          'border border-border-subtle'
        )}
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              'h-8 rounded-md animate-pulse',
              i === 1 ? 'w-24 bg-bg-surface' : 'w-20 bg-surface-secondary'
            )}
          />
        ))}
      </div>
    </div>
  );
}
