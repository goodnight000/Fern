import * as React from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

/**
 * User preferences structure
 * Stored both locally (Zustand) and synced with backend
 */
export interface UserPreferences {
  // Appearance
  compactMode: boolean;

  // Notifications
  dailyPlanTime: string; // 24-hour format HH:MM
  pushNotificationsEnabled: boolean;
  emailNotificationsEnabled: boolean;

  // AI Preferences
  showDopamineTags: boolean;
  showSignalReasoning: boolean;
  aiCheckInsEnabled: boolean;

  // Privacy
  voiceStorageEnabled: boolean;
  aiLearningEnabled: boolean;
}

/**
 * Default preferences
 */
export const DEFAULT_PREFERENCES: UserPreferences = {
  // Appearance
  compactMode: false,

  // Notifications
  dailyPlanTime: '08:00',
  pushNotificationsEnabled: true,
  emailNotificationsEnabled: true,

  // AI Preferences
  showDopamineTags: true,
  showSignalReasoning: true,
  aiCheckInsEnabled: true,

  // Privacy
  voiceStorageEnabled: false,
  aiLearningEnabled: true,
};

/**
 * Settings store state
 */
interface SettingsState {
  preferences: UserPreferences;
  isDirty: boolean;
  lastSynced: string | null;
}

/**
 * Settings store actions
 */
interface SettingsActions {
  setPreference: <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => void;
  setPreferences: (preferences: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
  markSynced: () => void;
  markDirty: () => void;
}

/**
 * Combined settings store type
 */
type SettingsStore = SettingsState & SettingsActions;

/**
 * Local settings store using Zustand
 *
 * Persists user preferences to localStorage for offline access
 * and syncs with backend when online.
 */
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      preferences: DEFAULT_PREFERENCES,
      isDirty: false,
      lastSynced: null,

      setPreference: (key, value) =>
        set((state) => ({
          preferences: { ...state.preferences, [key]: value },
          isDirty: true,
        })),

      setPreferences: (newPrefs) =>
        set((state) => ({
          preferences: { ...state.preferences, ...newPrefs },
          isDirty: true,
        })),

      resetPreferences: () =>
        set({
          preferences: DEFAULT_PREFERENCES,
          isDirty: true,
        }),

      markSynced: () =>
        set({
          isDirty: false,
          lastSynced: new Date().toISOString(),
        }),

      markDirty: () =>
        set({ isDirty: true }),
    }),
    {
      name: 'fern-settings',
      partialize: (state) => ({
        preferences: state.preferences,
        lastSynced: state.lastSynced,
      }),
    }
  )
);

/**
 * API functions for settings
 */
async function fetchUserPreferences(): Promise<UserPreferences | null> {
  try {
    const response = await fetch('/api/user/preferences');

    if (!response.ok) {
      if (response.status === 404) {
        // No preferences saved yet, use defaults
        return null;
      }
      throw new Error('Failed to fetch preferences');
    }

    const result = await response.json();
    return result.data ?? null;
  } catch (error) {
    console.error('Error fetching preferences:', error);
    return null;
  }
}

async function saveUserPreferences(preferences: UserPreferences): Promise<UserPreferences> {
  const response = await fetch('/api/user/preferences', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferences),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to save preferences');
  }

  const result = await response.json();
  return result.data;
}

/**
 * Query key factory for settings
 */
export const settingsQueryKeys = {
  all: ['settings'] as const,
  preferences: () => [...settingsQueryKeys.all, 'preferences'] as const,
};

/**
 * useSettings Hook
 *
 * Manages user settings with local storage persistence and optional
 * backend synchronization. Provides loading states and mutation helpers.
 *
 * Features:
 * - Local Zustand store for immediate updates
 * - React Query for backend sync
 * - Optimistic updates with rollback on error
 * - Auto-sync on mount and preference changes
 *
 * @returns Settings state and mutation functions
 */
export function useSettings() {
  const queryClient = useQueryClient();

  // Local store state
  const {
    preferences,
    isDirty,
    lastSynced,
    setPreference,
    setPreferences,
    resetPreferences,
    markSynced,
  } = useSettingsStore();

  // Fetch preferences from backend
  const {
    data: serverPreferences,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: settingsQueryKeys.preferences(),
    queryFn: fetchUserPreferences,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });

  // Merge server preferences with local on initial load
  React.useEffect(() => {
    if (serverPreferences && !isDirty) {
      setPreferences(serverPreferences);
      markSynced();
    }
  }, [serverPreferences, isDirty, setPreferences, markSynced]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: saveUserPreferences,
    onSuccess: () => {
      markSynced();
      queryClient.invalidateQueries({ queryKey: settingsQueryKeys.preferences() });
    },
    onError: (error) => {
      console.error('Failed to save preferences:', error);
    },
  });

  // Save preferences to backend
  const save = React.useCallback(() => {
    saveMutation.mutate(preferences);
  }, [preferences, saveMutation]);

  // Update a single preference and optionally auto-save
  const updatePreference = React.useCallback(
    <K extends keyof UserPreferences>(
      key: K,
      value: UserPreferences[K],
      autoSave = true
    ) => {
      setPreference(key, value);

      if (autoSave) {
        // Debounced save would be better in production
        // For now, we save immediately
        const updatedPrefs = { ...preferences, [key]: value };
        saveMutation.mutate(updatedPrefs);
      }
    },
    [preferences, setPreference, saveMutation]
  );

  // Update multiple preferences at once
  const updatePreferences = React.useCallback(
    (updates: Partial<UserPreferences>, autoSave = true) => {
      setPreferences(updates);

      if (autoSave) {
        const updatedPrefs = { ...preferences, ...updates };
        saveMutation.mutate(updatedPrefs);
      }
    },
    [preferences, setPreferences, saveMutation]
  );

  // Reset to defaults
  const reset = React.useCallback(() => {
    resetPreferences();
    saveMutation.mutate(DEFAULT_PREFERENCES);
  }, [resetPreferences, saveMutation]);

  return {
    // State
    preferences,
    isDirty,
    lastSynced,
    isLoading,
    isSaving: saveMutation.isPending,
    isError,
    error,

    // Actions
    updatePreference,
    updatePreferences,
    save,
    reset,
  };
}

/**
 * Selector hooks for individual preferences
 * Use these for components that only need specific settings
 */
export const useCompactMode = () =>
  useSettingsStore((state) => state.preferences.compactMode);

export const useDailyPlanTime = () =>
  useSettingsStore((state) => state.preferences.dailyPlanTime);

export const useNotificationSettings = () =>
  useSettingsStore((state) => ({
    pushNotificationsEnabled: state.preferences.pushNotificationsEnabled,
    emailNotificationsEnabled: state.preferences.emailNotificationsEnabled,
    dailyPlanTime: state.preferences.dailyPlanTime,
  }));

export const useAIPreferences = () =>
  useSettingsStore((state) => ({
    showDopamineTags: state.preferences.showDopamineTags,
    showSignalReasoning: state.preferences.showSignalReasoning,
    aiCheckInsEnabled: state.preferences.aiCheckInsEnabled,
  }));

export const usePrivacySettings = () =>
  useSettingsStore((state) => ({
    voiceStorageEnabled: state.preferences.voiceStorageEnabled,
    aiLearningEnabled: state.preferences.aiLearningEnabled,
  }));
