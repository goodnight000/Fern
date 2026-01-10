'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/stores/theme-store';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  /**
   * Additional CSS classes to apply to the button
   */
  className?: string;
  /**
   * Size of the toggle button
   * @default 'default'
   */
  size?: 'sm' | 'default' | 'lg';
  /**
   * Whether to show the tooltip
   * @default true
   */
  showTooltip?: boolean;
}

/**
 * ThemeToggle Component
 *
 * A button that toggles between light and dark themes.
 * Shows a sun icon for light mode and a moon icon for dark mode.
 *
 * Features:
 * - Smooth icon transition animation
 * - Tooltip showing current theme state
 * - Accessible with keyboard navigation
 * - Uses design system colors and spacing
 */
export function ThemeToggle({
  className,
  size = 'default',
  showTooltip = true,
}: ThemeToggleProps) {
  const { toggleTheme, isDark } = useTheme();

  // Determine icon size based on button size
  const iconSize = {
    sm: 16,
    default: 18,
    lg: 20,
  }[size];

  // Determine button size classes
  const sizeClasses = {
    sm: 'h-8 w-8',
    default: 'h-10 w-10',
    lg: 'h-12 w-12',
  }[size];

  const tooltipText = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const button = (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className={cn(
        sizeClasses,
        'relative rounded-md',
        'text-text-secondary hover:text-text-primary',
        'hover:bg-bg-subtle',
        'transition-colors duration-150',
        'focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2',
        'focus-visible:ring-offset-bg-base',
        className
      )}
      aria-label={tooltipText}
    >
      {/* Sun icon - visible in dark mode (to switch to light) */}
      <Sun
        size={iconSize}
        className={cn(
          'absolute transition-all duration-200 ease-out',
          isDark
            ? 'rotate-0 scale-100 opacity-100'
            : 'rotate-90 scale-0 opacity-0'
        )}
      />
      {/* Moon icon - visible in light mode (to switch to dark) */}
      <Moon
        size={iconSize}
        className={cn(
          'absolute transition-all duration-200 ease-out',
          isDark
            ? '-rotate-90 scale-0 opacity-0'
            : 'rotate-0 scale-100 opacity-100'
        )}
      />
      <span className="sr-only">{tooltipText}</span>
    </Button>
  );

  if (!showTooltip) {
    return button;
  }

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="bottom" className="text-sm">
          <p>{tooltipText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/**
 * ThemeToggleDropdown Component
 *
 * An alternative theme toggle that provides a dropdown menu
 * with explicit light/dark/system options.
 */
export function ThemeToggleWithLabel({
  className,
}: {
  className?: string;
}) {
  const { setTheme, isDark } = useTheme();

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-md',
        'text-text-secondary hover:text-text-primary',
        'hover:bg-bg-subtle cursor-pointer',
        'transition-colors duration-150',
        className
      )}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setTheme(isDark ? 'light' : 'dark');
        }
      }}
    >
      <div className="relative h-5 w-5">
        <Sun
          size={20}
          className={cn(
            'absolute transition-all duration-200 ease-out',
            isDark
              ? 'rotate-0 scale-100 opacity-100'
              : 'rotate-90 scale-0 opacity-0'
          )}
        />
        <Moon
          size={20}
          className={cn(
            'absolute transition-all duration-200 ease-out',
            isDark
              ? '-rotate-90 scale-0 opacity-0'
              : 'rotate-0 scale-100 opacity-100'
          )}
        />
      </div>
      <span className="text-sm font-medium">
        {isDark ? 'Light mode' : 'Dark mode'}
      </span>
    </div>
  );
}
