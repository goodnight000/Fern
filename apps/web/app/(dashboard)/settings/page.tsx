'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  SettingsSection,
  SettingsRow,
  ProfileSection,
  TimeSelector,
} from '@/components/settings';
import { useSettings, type UserPreferences } from '@/hooks/use-settings';
import { useTheme } from '@/stores/theme-store';
import {
  AlertTriangle,
  LogOut,
  Trash2,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

/**
 * Mock user profile data
 * In production, this would come from authentication context or API
 */
const MOCK_USER_PROFILE: { displayName: string; email: string; avatarUrl?: string } = {
  displayName: 'Alex Johnson',
  email: 'alex.johnson@example.com',
};

/**
 * Theme options for the theme selector
 */
const THEME_OPTIONS = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const;

/**
 * SettingsPage Component
 *
 * The main settings page for the Fern application.
 * Organized into logical sections for different categories of settings.
 *
 * Sections:
 * - Profile: User avatar, display name, email
 * - Appearance: Theme toggle, compact mode
 * - Notifications: Daily plan time, push/email toggles
 * - AI Preferences: Dopamine tags, signal reasoning, check-ins
 * - Privacy: Voice storage, AI learning
 * - Account: Logout, danger zone (account deletion)
 */
export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const {
    preferences,
    updatePreference,
    isLoading,
    isSaving,
  } = useSettings();

  // Dialog states
  const [showLogoutDialog, setShowLogoutDialog] = React.useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  // Profile state
  const [profile, setProfile] = React.useState(MOCK_USER_PROFILE);
  const [isProfileSaving, setIsProfileSaving] = React.useState(false);

  // Handle display name change
  const handleDisplayNameChange = React.useCallback((name: string) => {
    setIsProfileSaving(true);
    // Simulate API call
    setTimeout(() => {
      setProfile((prev) => ({ ...prev, displayName: name }));
      setIsProfileSaving(false);
    }, 500);
  }, []);

  // Handle avatar change placeholder
  const handleAvatarChange = React.useCallback(() => {
    // In production, this would open a file picker
    console.log('Avatar change triggered - would open file picker');
  }, []);

  // Handle logout
  const handleLogout = React.useCallback(async () => {
    setIsLoggingOut(true);
    try {
      // In production, call logout API
      await new Promise((resolve) => setTimeout(resolve, 1000));
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      setIsLoggingOut(false);
    }
  }, [router]);

  // Handle account deletion (placeholder)
  const handleDeleteAccount = React.useCallback(() => {
    console.log('Account deletion requested - would require confirmation flow');
    setShowDeleteDialog(false);
  }, []);

  // Type-safe handlers for boolean preferences (used with switch controls)
  const handleBooleanPreference = React.useCallback(
    (key: keyof UserPreferences) => (value: string | boolean) => {
      // SettingsRow switch controls always pass boolean values
      if (typeof value === 'boolean') {
        updatePreference(key, value as UserPreferences[typeof key]);
      }
    },
    [updatePreference]
  );

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary tracking-tight">
          Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your preferences and account settings
        </p>
      </header>

      {/* Settings content */}
      <div className="space-y-6">
        {/* Profile Section */}
        <SettingsSection
          title="Profile"
          description="Your personal information and avatar"
        >
          <ProfileSection
            profile={profile}
            onDisplayNameChange={handleDisplayNameChange}
            onAvatarChange={handleAvatarChange}
            isLoading={isLoading}
            isSaving={isProfileSaving}
          />
        </SettingsSection>

        {/* Appearance Section */}
        <SettingsSection
          title="Appearance"
          description="Customize how Fern looks"
        >
          <SettingsRow
            id="theme"
            label="Theme"
            description="Choose your preferred color scheme"
            controlType="custom"
            customControl={
              <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-secondary" role="group" aria-label="Theme selection">
                {THEME_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isActive = theme === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setTheme(option.value as 'light' | 'dark' | 'system')}
                      className={cn(
                        'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                        isActive
                          ? 'bg-bg-surface text-text-primary shadow-sm'
                          : 'text-text-primary opacity-70 hover:opacity-100'
                      )}
                      aria-pressed={isActive}
                      aria-label={`${option.label} theme${isActive ? ' (selected)' : ''}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            }
          />

          <SettingsRow
            id="compact-mode"
            label="Compact mode"
            description="Show more content with reduced spacing"
            controlType="switch"
            value={preferences.compactMode}
            onChange={handleBooleanPreference('compactMode')}
          />
        </SettingsSection>

        {/* Notifications Section */}
        <SettingsSection
          title="Notifications"
          description="Configure when and how you receive notifications"
        >
          <SettingsRow
            id="daily-plan-time"
            label="Daily plan notification"
            description="When to receive your daily plan summary"
            controlType="custom"
            customControl={
              <TimeSelector
                id="daily-plan-time-selector"
                value={preferences.dailyPlanTime}
                onChange={(time) => updatePreference('dailyPlanTime', time)}
                disabled={isSaving}
                aria-label="Select daily plan notification time"
              />
            }
          />

          <SettingsRow
            id="push-notifications"
            label="Push notifications"
            description="Receive push notifications on your device"
            controlType="switch"
            value={preferences.pushNotificationsEnabled}
            onChange={handleBooleanPreference('pushNotificationsEnabled')}
          />

          <SettingsRow
            id="email-notifications"
            label="Email notifications"
            description="Receive updates and reminders via email"
            controlType="switch"
            value={preferences.emailNotificationsEnabled}
            onChange={handleBooleanPreference('emailNotificationsEnabled')}
          />
        </SettingsSection>

        {/* AI Preferences Section */}
        <SettingsSection
          title="AI Preferences"
          description="Control how Fern's AI assistant helps you"
        >
          <SettingsRow
            id="dopamine-tags"
            label="Show dopamine tags"
            description="Display motivation indicators on tasks"
            controlType="switch"
            value={preferences.showDopamineTags}
            onChange={handleBooleanPreference('showDopamineTags')}
          />

          <SettingsRow
            id="signal-reasoning"
            label="Show signal reasoning"
            description="See why tasks are marked as Signal or Noise"
            controlType="switch"
            value={preferences.showSignalReasoning}
            onChange={handleBooleanPreference('showSignalReasoning')}
          />

          <SettingsRow
            id="ai-checkins"
            label="AI check-ins"
            description="Allow Fern to proactively check in on your progress"
            controlType="switch"
            value={preferences.aiCheckInsEnabled}
            onChange={handleBooleanPreference('aiCheckInsEnabled')}
          />
        </SettingsSection>

        {/* Privacy Section */}
        <SettingsSection
          title="Privacy"
          description="Manage your data and privacy preferences"
        >
          <SettingsRow
            id="voice-storage"
            label="Store voice recordings"
            description="Save voice input for improved accuracy"
            controlType="switch"
            value={preferences.voiceStorageEnabled}
            onChange={handleBooleanPreference('voiceStorageEnabled')}
          />

          <SettingsRow
            id="ai-learning"
            label="AI learning"
            description="Allow Fern to learn from your usage patterns"
            controlType="switch"
            value={preferences.aiLearningEnabled}
            onChange={handleBooleanPreference('aiLearningEnabled')}
          />
        </SettingsSection>

        {/* Account Section */}
        <SettingsSection title="Account">
          <div className="px-5 py-4">
            <Button
              variant="outline"
              onClick={() => setShowLogoutDialog(true)}
              className={cn(
                'w-full sm:w-auto',
                'border-border-default',
                'text-text-primary hover:text-text-primary',
                'hover:bg-bg-subtle'
              )}
            >
              <LogOut className="h-4 w-4 mr-2" aria-hidden="true" />
              Log out
            </Button>
          </div>
        </SettingsSection>

        {/* Danger Zone */}
        <SettingsSection
          title="Danger Zone"
          description="Irreversible and destructive actions"
          isDanger
        >
          <div className="px-5 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-sm font-medium text-error-text">
                  Delete account
                </h3>
                <p className="text-sm text-text-secondary mt-0.5">
                  Permanently delete your account and all associated data
                </p>
              </div>
              <Button
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
                className="sm:flex-shrink-0"
              >
                <Trash2 className="h-4 w-4 mr-2" aria-hidden="true" />
                Delete account
              </Button>
            </div>
          </div>
        </SettingsSection>
      </div>

      {/* Logout confirmation dialog */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent
          className="bg-bg-overlay border-border-default"
          onOpenAutoFocus={(e) => {
            // Focus the cancel button by default for safety
            e.preventDefault();
            const cancelButton = document.querySelector('[data-logout-cancel]');
            if (cancelButton instanceof HTMLElement) {
              cancelButton.focus();
            }
          }}
          onEscapeKeyDown={() => setShowLogoutDialog(false)}
          aria-labelledby="logout-dialog-title"
          aria-describedby="logout-dialog-description"
        >
          <DialogHeader>
            <DialogTitle id="logout-dialog-title" className="text-text-primary">Log out</DialogTitle>
            <DialogDescription id="logout-dialog-description" className="text-text-secondary">
              Are you sure you want to log out of your account?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowLogoutDialog(false)}
              className="border-border-default"
              data-logout-cancel
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogout}
              loading={isLoggingOut}
              aria-label="Confirm log out"
            >
              Log out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete account confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-bg-overlay border-border-default">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error-bg">
                <AlertTriangle className="h-5 w-5 text-error-text" />
              </div>
              <DialogTitle className="text-text-primary">
                Delete account
              </DialogTitle>
            </div>
            <DialogDescription className="text-text-secondary">
              This action cannot be undone. This will permanently delete your
              account, all your tasks, goals, and remove all associated data
              from our servers.
            </DialogDescription>
          </DialogHeader>
          <Separator className="my-2" />
          <div className="py-2">
            <p className="text-sm text-text-secondary">
              To confirm, please contact{' '}
              <a
                href="mailto:support@fern.app"
                className="text-accent-primary hover:underline"
              >
                support@fern.app
              </a>{' '}
              with your deletion request.
            </p>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="border-border-default"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
            >
              I understand, delete my account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
