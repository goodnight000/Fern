'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Camera, Mail, User } from 'lucide-react';

/**
 * User profile data structure
 */
export interface UserProfile {
  displayName: string;
  email: string;
  avatarUrl?: string;
}

/**
 * ProfileSection Props
 */
export interface ProfileSectionProps {
  /**
   * User profile data
   */
  profile: UserProfile;
  /**
   * Handler for display name changes
   */
  onDisplayNameChange?: (name: string) => void;
  /**
   * Handler for avatar change (placeholder - would trigger file picker)
   */
  onAvatarChange?: () => void;
  /**
   * Whether the section is in a loading state
   */
  isLoading?: boolean;
  /**
   * Whether the display name is being saved
   */
  isSaving?: boolean;
  /**
   * Additional CSS classes
   */
  className?: string;
}

/**
 * Get initials from a display name for avatar fallback
 */
function getInitials(name: string): string {
  if (!name) return 'U';

  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    const firstPart = parts[0];
    return firstPart ? firstPart.charAt(0).toUpperCase() : 'U';
  }

  const firstPart = parts[0];
  const lastPart = parts[parts.length - 1];
  const firstInitial = firstPart ? firstPart.charAt(0) : '';
  const lastInitial = lastPart ? lastPart.charAt(0) : '';
  return (firstInitial + lastInitial).toUpperCase() || 'U';
}

/**
 * ProfileSection Component
 *
 * A specialized settings section for displaying and editing user profile
 * information including avatar, display name, and email.
 *
 * Features:
 * - Avatar with image and fallback initials
 * - Change avatar button (placeholder functionality)
 * - Editable display name
 * - Read-only email display
 * - Loading and saving states
 * - Accessible form controls
 */
export function ProfileSection({
  profile,
  onDisplayNameChange,
  onAvatarChange,
  isLoading = false,
  isSaving = false,
  className,
}: ProfileSectionProps) {
  const [localDisplayName, setLocalDisplayName] = React.useState(profile.displayName);
  const [isDirty, setIsDirty] = React.useState(false);

  // Sync local state with props when profile changes
  React.useEffect(() => {
    setLocalDisplayName(profile.displayName);
    setIsDirty(false);
  }, [profile.displayName]);

  const handleDisplayNameChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newName = e.target.value;
      setLocalDisplayName(newName);
      setIsDirty(newName !== profile.displayName);
    },
    [profile.displayName]
  );

  const handleDisplayNameBlur = React.useCallback(() => {
    if (isDirty && localDisplayName.trim()) {
      onDisplayNameChange?.(localDisplayName.trim());
      setIsDirty(false);
    }
  }, [isDirty, localDisplayName, onDisplayNameChange]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.currentTarget.blur();
      }
    },
    []
  );

  if (isLoading) {
    return (
      <div className={cn('px-5 py-6', className)}>
        <div className="flex items-start gap-6">
          {/* Skeleton avatar */}
          <div className="h-20 w-20 rounded-full bg-surface-secondary animate-pulse" />

          {/* Skeleton content */}
          <div className="flex-1 space-y-4">
            <div className="h-4 w-32 bg-surface-secondary animate-pulse rounded" />
            <div className="h-10 w-full bg-surface-secondary animate-pulse rounded" />
            <div className="h-4 w-24 bg-surface-secondary animate-pulse rounded" />
            <div className="h-10 w-full bg-surface-secondary animate-pulse rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('px-5 py-6', className)}>
      <div className="flex flex-col sm:flex-row items-start gap-6">
        {/* Avatar section */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <Avatar className="h-20 w-20 ring-2 ring-border-subtle">
              <AvatarImage
                src={profile.avatarUrl}
                alt={`${profile.displayName}'s avatar`}
              />
              <AvatarFallback className="bg-accent-primary-muted text-accent-primary text-xl font-semibold">
                {getInitials(profile.displayName)}
              </AvatarFallback>
            </Avatar>

            {/* Change avatar button overlay */}
            <Button
              variant="outline"
              size="icon"
              onClick={onAvatarChange}
              className={cn(
                'absolute -bottom-1 -right-1',
                'h-8 w-8 rounded-full',
                'bg-bg-surface border-border-default',
                'hover:bg-bg-subtle hover:border-border-interactive',
                'transition-colors'
              )}
              aria-label="Change avatar"
            >
              <Camera className="h-4 w-4 text-text-secondary" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onAvatarChange}
            className="text-xs text-text-secondary hover:text-text-primary"
          >
            Change photo
          </Button>
        </div>

        {/* Profile fields */}
        <div className="flex-1 w-full space-y-4">
          {/* Display Name */}
          <div className="space-y-2">
            <Label
              htmlFor="display-name"
              className="text-sm font-medium text-text-primary flex items-center gap-2"
            >
              <User className="h-4 w-4 text-text-muted" aria-hidden="true" />
              Display Name
            </Label>
            <div className="relative">
              <Input
                id="display-name"
                type="text"
                value={localDisplayName}
                onChange={handleDisplayNameChange}
                onBlur={handleDisplayNameBlur}
                onKeyDown={handleKeyDown}
                placeholder="Enter your display name"
                disabled={isSaving}
                className={cn(
                  'bg-surface-primary border-border-default',
                  'text-text-primary placeholder:text-text-muted',
                  'focus:ring-accent-primary focus:border-accent-primary',
                  isDirty && 'border-accent-primary'
                )}
              />
              {isSaving && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="h-4 w-4 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            {isDirty && (
              <p className="text-xs text-text-muted">
                Press Enter or click outside to save
              </p>
            )}
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm font-medium text-text-primary flex items-center gap-2"
            >
              <Mail className="h-4 w-4 text-text-muted" aria-hidden="true" />
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={profile.email}
              disabled
              readOnly
              className={cn(
                'bg-surface-secondary border-border-subtle',
                'text-text-secondary',
                'cursor-not-allowed'
              )}
            />
            <p className="text-xs text-text-muted">
              Email cannot be changed. Contact support if you need to update it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

ProfileSection.displayName = 'ProfileSection';
