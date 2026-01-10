'use client';

import * as React from 'react';
import { Search, Target, ChevronDown, X, Check } from 'lucide-react';
import type { Goal, GoalHorizon } from '@fern/shared';
import { cn } from '@/lib/utils';
import { useGoals } from '@/hooks/use-goals';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

/**
 * Horizon hierarchy - maps a horizon to valid parent horizons
 * Weekly goals can have monthly or yearly parents
 * Monthly goals can have yearly parents
 * Yearly goals cannot have parents
 */
const PARENT_HORIZON_MAP: Record<GoalHorizon, GoalHorizon[]> = {
  daily: ['weekly', 'monthly', 'yearly'],
  weekly: ['monthly', 'yearly'],
  monthly: ['yearly'],
  yearly: [],
};

/**
 * Horizon display configuration
 */
const HORIZON_LABELS: Record<GoalHorizon, string> = {
  yearly: 'Yearly',
  monthly: 'Monthly',
  weekly: 'Weekly',
  daily: 'Daily',
};

const HORIZON_COLORS: Record<GoalHorizon, string> = {
  yearly: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/50',
  monthly: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50',
  weekly: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/50',
  daily: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/50',
};

/**
 * Props for the ParentGoalSelector component
 */
export interface ParentGoalSelectorProps {
  /** Currently selected parent goal ID */
  value?: string | null;
  /** Callback when parent goal changes */
  onChange?: (goalId: string | null) => void;
  /** The horizon of the goal being created (determines which parent horizons are valid) */
  childHorizon: GoalHorizon;
  /** Whether the selector is disabled */
  disabled?: boolean;
  /** Whether the field has an error */
  error?: boolean;
  /** Error message to display */
  errorMessage?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Additional class names */
  className?: string;
  /** ID for accessibility */
  id?: string;
}

/**
 * ParentGoalSelector Component
 *
 * A searchable dropdown for selecting a parent goal.
 * Only shows goals of higher horizons based on the child goal's horizon.
 *
 * Features:
 * - Filters goals by valid parent horizons
 * - Searchable dropdown
 * - Groups goals by horizon
 * - Optional selection (goals can be top-level)
 * - Clear selection option
 * - Accessible keyboard navigation
 */
export function ParentGoalSelector({
  value,
  onChange,
  childHorizon,
  disabled = false,
  error = false,
  errorMessage,
  placeholder = 'Select parent goal (optional)...',
  className,
  id,
}: ParentGoalSelectorProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Get valid parent horizons based on child horizon
  const validParentHorizons = PARENT_HORIZON_MAP[childHorizon];

  // Fetch all goals
  const { data: allGoals = [], isLoading } = useGoals();

  // Filter goals to only show valid parent horizons
  const eligibleGoals = React.useMemo(
    () => allGoals.filter(
      (goal) =>
        validParentHorizons.includes(goal.horizon) &&
        !goal.completed_at // Don't show completed goals as potential parents
    ),
    [allGoals, validParentHorizons]
  );

  // Find the currently selected goal
  const selectedGoal = React.useMemo(
    () => eligibleGoals.find((goal) => goal.id === value),
    [eligibleGoals, value]
  );

  // Filter goals based on search query
  const filteredGoals = React.useMemo(() => {
    if (!searchQuery.trim()) return eligibleGoals;

    const query = searchQuery.toLowerCase().trim();
    return eligibleGoals.filter(
      (goal) =>
        goal.title.toLowerCase().includes(query) ||
        goal.horizon.toLowerCase().includes(query)
    );
  }, [eligibleGoals, searchQuery]);

  // Group goals by horizon for display
  const groupedGoals = React.useMemo(() => {
    const groups: Partial<Record<GoalHorizon, Goal[]>> = {};

    // Initialize only valid parent horizons
    validParentHorizons.forEach((horizon) => {
      groups[horizon] = [];
    });

    // Group filtered goals
    filteredGoals.forEach((goal) => {
      if (groups[goal.horizon]) {
        groups[goal.horizon]!.push(goal);
      }
    });

    return groups;
  }, [filteredGoals, validParentHorizons]);

  // Check if there are any eligible goals
  const hasEligibleGoals = eligibleGoals.length > 0;
  const hasFilteredGoals = filteredGoals.length > 0;

  const handleSelect = React.useCallback(
    (goalId: string | null) => {
      onChange?.(goalId);
      setIsOpen(false);
      setSearchQuery('');
    },
    [onChange]
  );

  const handleClear = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      onChange?.(null);
    },
    [onChange]
  );

  const handleOpenChange = React.useCallback(
    (open: boolean) => {
      setIsOpen(open);
      if (!open) {
        setSearchQuery('');
      }
    },
    []
  );

  // Focus search input when popover opens
  React.useEffect(() => {
    if (isOpen && searchInputRef.current) {
      const timeout = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [isOpen]);

  // If no valid parent horizons, show disabled state
  if (validParentHorizons.length === 0) {
    return (
      <div className={cn('w-full', className)}>
        <Button
          id={id}
          variant="outline"
          disabled
          className="w-full justify-start text-left font-normal text-muted-foreground"
        >
          <Target className="mr-2 h-4 w-4 flex-shrink-0" aria-hidden="true" />
          <span>Yearly goals cannot have parent goals</span>
        </Button>
        {errorMessage && (
          <p className="mt-1 text-sm text-error-text">{errorMessage}</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-expanded={isOpen}
            aria-label={selectedGoal ? `Selected parent goal: ${selectedGoal.title}` : placeholder}
            aria-invalid={error}
            aria-describedby={error && errorMessage ? `${id}-error` : undefined}
            disabled={disabled}
            className={cn(
              'w-full justify-between text-left font-normal',
              !selectedGoal && 'text-muted-foreground',
              error && 'border-destructive focus-visible:ring-destructive'
            )}
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Target className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              {selectedGoal ? (
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="truncate">{selectedGoal.title}</span>
                  <span
                    className={cn(
                      'text-xs px-1.5 py-0.5 rounded-sm flex-shrink-0',
                      HORIZON_COLORS[selectedGoal.horizon]
                    )}
                  >
                    {HORIZON_LABELS[selectedGoal.horizon]}
                  </span>
                </div>
              ) : (
                <span className="truncate">{placeholder}</span>
              )}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              {selectedGoal && !disabled && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-sm opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  aria-label="Clear selection"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <ChevronDown className="h-4 w-4 opacity-50" aria-hidden="true" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[--radix-popover-trigger-width] p-0"
          align="start"
        >
          {/* Search input */}
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder="Search goals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9"
                aria-label="Search parent goals"
              />
            </div>
          </div>

          {/* Goals list */}
          <div
            className="max-h-[300px] overflow-y-auto"
            role="listbox"
            aria-label="Available parent goals"
          >
            {isLoading ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                Loading goals...
              </div>
            ) : !hasEligibleGoals ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                <p>No {validParentHorizons.map((h) => HORIZON_LABELS[h].toLowerCase()).join(' or ')} goals available.</p>
                <p className="mt-1 text-xs">Create a higher-level goal first, or leave this empty.</p>
              </div>
            ) : !hasFilteredGoals ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No goals found matching &quot;{searchQuery}&quot;
              </div>
            ) : (
              <div className="p-1">
                {/* No parent option */}
                <button
                  type="button"
                  role="option"
                  aria-selected={!value}
                  onClick={() => handleSelect(null)}
                  className={cn(
                    'w-full flex items-center gap-2 px-2 py-2 text-sm rounded-sm mb-1',
                    'cursor-pointer transition-colors duration-fast',
                    'hover:bg-accent hover:text-accent-foreground',
                    'focus:outline-none focus:bg-accent focus:text-accent-foreground',
                    !value && 'bg-accent'
                  )}
                >
                  <X className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <div className="flex-1 text-left text-muted-foreground">
                    No parent (top-level goal)
                  </div>
                  {!value && (
                    <Check className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  )}
                </button>

                {/* Divider */}
                <div className="h-px bg-border my-1" />

                {/* Grouped goals */}
                {(['yearly', 'monthly', 'weekly'] as const).map((horizon) => {
                  const horizonGoals = groupedGoals[horizon];
                  if (!horizonGoals || horizonGoals.length === 0) return null;

                  return (
                    <div key={horizon} className="mb-1 last:mb-0">
                      <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                        {HORIZON_LABELS[horizon]} Goals
                      </div>
                      {horizonGoals.map((goal) => {
                        const isSelected = goal.id === value;

                        return (
                          <button
                            key={goal.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(goal.id)}
                            className={cn(
                              'w-full flex items-center gap-2 px-2 py-2 text-sm rounded-sm',
                              'cursor-pointer transition-colors duration-fast',
                              'hover:bg-accent hover:text-accent-foreground',
                              'focus:outline-none focus:bg-accent focus:text-accent-foreground',
                              isSelected && 'bg-accent'
                            )}
                          >
                            <span
                              className={cn(
                                'w-2 h-2 rounded-full flex-shrink-0',
                                horizon === 'yearly' && 'bg-purple-500',
                                horizon === 'monthly' && 'bg-blue-500',
                                horizon === 'weekly' && 'bg-green-500'
                              )}
                              aria-hidden="true"
                            />
                            <div className="flex-1 text-left truncate">
                              {goal.title}
                            </div>
                            {isSelected && (
                              <Check
                                className="h-4 w-4 flex-shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Helper text */}
          <div className="border-t border-border px-3 py-2">
            <p className="text-xs text-muted-foreground">
              {childHorizon === 'weekly' && 'Weekly goals can be linked to monthly or yearly goals.'}
              {childHorizon === 'monthly' && 'Monthly goals can be linked to yearly goals.'}
              {childHorizon === 'daily' && 'Daily goals can be linked to weekly, monthly, or yearly goals.'}
            </p>
          </div>
        </PopoverContent>
      </Popover>

      {/* Error message */}
      {error && errorMessage && (
        <p
          id={`${id}-error`}
          className="mt-1 text-sm text-error-text"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

ParentGoalSelector.displayName = 'ParentGoalSelector';

export default ParentGoalSelector;
