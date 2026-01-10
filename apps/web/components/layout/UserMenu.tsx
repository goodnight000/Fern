'use client';

import * as React from 'react';
import Link from 'next/link';
import { User, Settings, LogOut, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeToggleWithLabel } from '@/components/ui/theme-toggle';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

export interface UserMenuProps {
  /**
   * Whether the sidebar is in collapsed state
   * When collapsed, only the avatar is shown
   */
  collapsed?: boolean;
  /**
   * Additional CSS classes
   */
  className?: string;
}

/**
 * UserMenu Component
 *
 * Displays the current user's avatar and name at the bottom of the sidebar.
 * On click, shows a dropdown menu with navigation and actions.
 *
 * Features:
 * - User avatar with fallback initials
 * - Truncated display name for long names
 * - Dropdown menu with:
 *   - Profile link
 *   - Settings link
 *   - Theme toggle
 *   - Logout button with loading state
 * - Full keyboard accessibility
 * - Responsive to sidebar collapsed state
 *
 * @example
 * ```tsx
 * <UserMenu collapsed={false} />
 * ```
 */
export function UserMenu({ collapsed = false, className }: UserMenuProps) {
  const { user, userInitials, displayName, isLoading, logout, isLoggingOut } = useAuth();

  // Handle logout with keyboard
  const handleLogoutKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!isLoggingOut) {
          logout();
        }
      }
    },
    [logout, isLoggingOut]
  );

  // Loading skeleton
  if (isLoading) {
    return (
      <div
        className={cn(
          'flex items-center gap-3 rounded-lg',
          collapsed ? 'justify-center p-2' : 'px-3 py-2',
          className
        )}
      >
        <Skeleton className="h-8 w-8 rounded-full shrink-0" />
        {!collapsed && (
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        )}
      </div>
    );
  }

  // Not authenticated - show minimal state
  if (!user) {
    return (
      <div
        className={cn(
          'flex items-center gap-3 rounded-lg',
          collapsed ? 'justify-center p-2' : 'px-3 py-2',
          className
        )}
      >
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className="bg-surface-secondary text-text-muted text-sm font-medium">
            ?
          </AvatarFallback>
        </Avatar>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-muted">Not signed in</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex items-center gap-3 rounded-lg w-full transition-colors duration-normal ease-default',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated',
            'hover:bg-bg-subtle',
            collapsed ? 'justify-center p-2' : 'px-3 py-2 text-left',
            className
          )}
          aria-label={`User menu for ${displayName}`}
          aria-haspopup="menu"
        >
          <Avatar className="h-8 w-8 shrink-0">
            {user.image && (
              <AvatarImage
                src={user.image}
                alt={displayName}
                referrerPolicy="no-referrer"
              />
            )}
            <AvatarFallback className="bg-accent-primary-muted text-accent-primary text-sm font-medium">
              {userInitials}
            </AvatarFallback>
          </Avatar>

          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-text-primary">
                {displayName}
              </p>
              {user.email && (
                <p className="text-xs truncate text-text-muted">{user.email}</p>
              )}
            </div>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={collapsed ? 'center' : 'start'}
        side="top"
        sideOffset={8}
        className={cn(
          'w-56',
          'bg-bg-overlay border-border-default',
          'shadow-lg'
        )}
        // Radix DropdownMenu handles focus management by default:
        // - onOpenAutoFocus: Focus moves to first focusable item when opened
        // - onCloseAutoFocus: Focus returns to trigger when closed
        // No custom handlers needed as Radix provides accessible defaults
      >
        {/* User info header */}
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-text-primary truncate">
              {displayName}
            </p>
            {user.email && (
              <p className="text-xs text-text-muted truncate">{user.email}</p>
            )}
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="bg-border-subtle" />

        {/* Profile link */}
        <DropdownMenuItem asChild>
          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-2 cursor-pointer',
              'text-text-secondary hover:text-text-primary',
              'focus:bg-surface-interactive focus:text-text-primary'
            )}
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span>Profile</span>
          </Link>
        </DropdownMenuItem>

        {/* Settings link */}
        <DropdownMenuItem asChild>
          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-2 cursor-pointer',
              'text-text-secondary hover:text-text-primary',
              'focus:bg-surface-interactive focus:text-text-primary'
            )}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-border-subtle" />

        {/* Theme toggle */}
        <div className="px-1 py-0.5">
          <ThemeToggleWithLabel />
        </div>

        <DropdownMenuSeparator className="bg-border-subtle" />

        {/* Logout button */}
        <DropdownMenuItem
          onClick={() => {
            if (!isLoggingOut) {
              logout();
            }
          }}
          onKeyDown={handleLogoutKeyDown}
          disabled={isLoggingOut}
          className={cn(
            'flex items-center gap-2 cursor-pointer',
            'text-text-secondary hover:text-text-primary',
            'focus:bg-surface-interactive focus:text-text-primary',
            isLoggingOut && 'opacity-50 cursor-not-allowed'
          )}
        >
          {isLoggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * UserMenuSkeleton Component
 *
 * A loading skeleton for the UserMenu component.
 * Use this when you need to show a placeholder before auth state is known.
 */
export function UserMenuSkeleton({ collapsed = false, className }: UserMenuProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg',
        collapsed ? 'justify-center p-2' : 'px-3 py-2',
        className
      )}
    >
      <Skeleton className="h-8 w-8 rounded-full shrink-0" />
      {!collapsed && (
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-32" />
        </div>
      )}
    </div>
  );
}

export default UserMenu;
