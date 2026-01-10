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
 * Horizon display configuration
 */
const HORIZON_LABELS: Record<GoalHorizon, string> = {
  yearly: 'Yearly',
  monthly: 'Monthly',
  weekly: 'Weekly',
  daily: 'Daily',
};

const HORIZON_COLORS: Record<GoalHorizon, string> = {
  yearly: 'text-purple-600 dark:text-purple-400',
  monthly: 'text-blue-600 dark:text-blue-400',
  weekly: 'text-green-600 dark:text-green-400',
  daily: 'text-orange-600 dark:text-orange-400',
};

export interface GoalSelectorProps {
  /** The currently selected goal ID */
  value?: string | null | undefined;
  /** Callback when a goal is selected */
  onChange?: ((goalId: string | null) => void) | undefined;
  /** Whether the selector is disabled */
  disabled?: boolean | undefined;
  /** Optional className for the trigger button */
  className?: string | undefined;
  /** Placeholder text when no goal is selected */
  placeholder?: string | undefined;
  /** Whether the field has an error */
  error?: boolean | undefined;
  /** Optional id for accessibility */
  id?: string | undefined;
  /** Whether to allow clearing the selection */
  clearable?: boolean | undefined;
}

/**
 * GoalSelector Component
 *
 * A searchable select dropdown for linking tasks to goals.
 * Displays goal title and horizon, with search/filter capability.
 *
 * Features:
 * - Search/filter goals by title
 * - Groups goals by horizon
 * - Shows goal horizon badge
 * - Clearable selection
 * - Keyboard navigation
 * - Uses useGoals hook for data fetching
 *
 * @example
 * ```tsx
 * <GoalSelector
 *   value={selectedGoalId}
 *   onChange={(goalId) => setSelectedGoalId(goalId)}
 *   placeholder="Link to goal..."
 * />
 * ```
 */
export function GoalSelector({
  value,
  onChange,
  disabled = false,
  className,
  placeholder = 'Link to goal...',
  error = false,
  id,
  clearable = true,
}: GoalSelectorProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Fetch goals using the hook
  const { data: goals = [], isLoading } = useGoals();

  // Find the currently selected goal
  const selectedGoal = React.useMemo(
    () => goals.find((goal) => goal.id === value),
    [goals, value]
  );

  // Filter goals based on search query
  const filteredGoals = React.useMemo(() => {
    if (!searchQuery.trim()) return goals;

    const query = searchQuery.toLowerCase().trim();
    return goals.filter(
      (goal) =>
        goal.title.toLowerCase().includes(query) ||
        goal.horizon.toLowerCase().includes(query)
    );
  }, [goals, searchQuery]);

  // Group goals by horizon for display
  const groupedGoals = React.useMemo(() => {
    const groups: Record<GoalHorizon, Goal[]> = {
      yearly: [],
      monthly: [],
      weekly: [],
      daily: [],
    };

    filteredGoals.forEach((goal) => {
      groups[goal.horizon].push(goal);
    });

    return groups;
  }, [filteredGoals]);

  // Check if there are any goals to display
  const hasGoals = filteredGoals.length > 0;

  const handleSelect = React.useCallback(
    (goalId: string) => {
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
      // Small delay to ensure popover is rendered
      const timeout = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [isOpen]);

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={isOpen}
          aria-label={selectedGoal ? `Selected goal: ${selectedGoal.title}` : placeholder}
          disabled={disabled}
          className={cn(
            'w-full justify-between text-left font-normal',
            !selectedGoal && 'text-muted-foreground',
            error && 'border-destructive focus-visible:ring-destructive',
            className
          )}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Target className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            {selectedGoal ? (
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="truncate">{selectedGoal.title}</span>
                <span
                  className={cn(
                    'text-xs px-1.5 py-0.5 rounded-sm bg-muted flex-shrink-0',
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
            {clearable && selectedGoal && !disabled && (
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
              aria-label="Search goals"
            />
          </div>
        </div>

        {/* Goals list */}
        <div
          className="max-h-[300px] overflow-y-auto"
          role="listbox"
          aria-label="Available goals"
        >
          {isLoading ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Loading goals...
            </div>
          ) : !hasGoals ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              {searchQuery ? 'No goals found' : 'No goals available'}
            </div>
          ) : (
            <div className="p-1">
              {(['yearly', 'monthly', 'weekly', 'daily'] as const).map((horizon) => {
                const horizonGoals = groupedGoals[horizon];
                if (horizonGoals.length === 0) return null;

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

        {/* Clear option at bottom if goal is selected */}
        {selectedGoal && clearable && (
          <div className="border-t border-border p-1">
            <button
              type="button"
              onClick={() => {
                onChange?.(null);
                setIsOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-2 text-sm rounded-sm',
                'cursor-pointer transition-colors duration-fast',
                'text-muted-foreground',
                'hover:bg-accent hover:text-accent-foreground',
                'focus:outline-none focus:bg-accent focus:text-accent-foreground'
              )}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Remove goal link
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

GoalSelector.displayName = 'GoalSelector';

export default GoalSelector;
