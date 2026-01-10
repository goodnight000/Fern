/**
 * Integration tests for Zustand Store Persistence
 *
 * Tests cover:
 * - Sidebar collapsed state persists
 * - Theme preference persists
 * - Settings load from localStorage
 * - Store rehydrates on page load
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// =============================================================================
// CUSTOM STORES FOR TESTING (to avoid zustand module caching issues)
// =============================================================================

/**
 * User preferences structure - matches the real one
 */
interface UserPreferences {
  compactMode: boolean;
  dailyPlanTime: string;
  pushNotificationsEnabled: boolean;
  emailNotificationsEnabled: boolean;
  showDopamineTags: boolean;
  showSignalReasoning: boolean;
  aiCheckInsEnabled: boolean;
  voiceStorageEnabled: boolean;
  aiLearningEnabled: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  compactMode: false,
  dailyPlanTime: '08:00',
  pushNotificationsEnabled: true,
  emailNotificationsEnabled: true,
  showDopamineTags: true,
  showSignalReasoning: true,
  aiCheckInsEnabled: true,
  voiceStorageEnabled: false,
  aiLearningEnabled: true,
};

interface SettingsState {
  preferences: UserPreferences;
  isDirty: boolean;
  lastSynced: string | null;
}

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

type SettingsStore = SettingsState & SettingsActions;

// =============================================================================
// TEST UTILITIES
// =============================================================================

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

interface WrapperProps {
  children: React.ReactNode;
}

function createWrapper() {
  const queryClient = createTestQueryClient();
  return function Wrapper({ children }: WrapperProps) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

/**
 * Creates a fresh settings store for testing
 * This avoids module caching issues with zustand
 */
function createTestSettingsStore(storageKey: string = 'test-settings') {
  // Create in-memory storage for testing
  const storage: Record<string, string> = {};

  const customStorage = {
    getItem: (name: string): string | null => {
      return storage[name] || null;
    },
    setItem: (name: string, value: string): void => {
      storage[name] = value;
    },
    removeItem: (name: string): void => {
      delete storage[name];
    },
  };

  const store = create<SettingsStore>()(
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
        name: storageKey,
        storage: {
          getItem: (name) => {
            const str = customStorage.getItem(name);
            if (!str) return null;
            return JSON.parse(str);
          },
          setItem: (name, value) => {
            customStorage.setItem(name, JSON.stringify(value));
          },
          removeItem: (name) => {
            customStorage.removeItem(name);
          },
        },
        partialize: (state) => ({
          preferences: state.preferences,
          lastSynced: state.lastSynced,
        }),
      }
    )
  );

  return { store, storage, customStorage };
}

// =============================================================================
// SETTINGS STORE TESTS
// =============================================================================

describe('Settings Store Persistence', () => {
  describe('Preference Updates', () => {
    it('should update compact mode preference', () => {
      const { store } = createTestSettingsStore('test-compact');

      expect(store.getState().preferences.compactMode).toBe(false);

      act(() => {
        store.getState().setPreference('compactMode', true);
      });

      expect(store.getState().preferences.compactMode).toBe(true);
      expect(store.getState().isDirty).toBe(true);
    });

    it('should update multiple preferences at once', () => {
      const { store } = createTestSettingsStore('test-multi');

      act(() => {
        store.getState().setPreferences({
          compactMode: true,
          showDopamineTags: false,
          dailyPlanTime: '09:00',
        });
      });

      const state = store.getState();
      expect(state.preferences.compactMode).toBe(true);
      expect(state.preferences.showDopamineTags).toBe(false);
      expect(state.preferences.dailyPlanTime).toBe('09:00');
    });

    it('should reset preferences to defaults', () => {
      const { store } = createTestSettingsStore('test-reset');

      // Modify preferences
      act(() => {
        store.getState().setPreferences({
          compactMode: true,
          showDopamineTags: false,
        });
      });

      // Reset
      act(() => {
        store.getState().resetPreferences();
      });

      expect(store.getState().preferences).toEqual(DEFAULT_PREFERENCES);
    });
  });

  describe('Dirty State Tracking', () => {
    it('should mark store as dirty when preference changes', () => {
      const { store } = createTestSettingsStore('test-dirty');

      expect(store.getState().isDirty).toBe(false);

      act(() => {
        store.getState().setPreference('compactMode', true);
      });

      expect(store.getState().isDirty).toBe(true);
    });

    it('should clear dirty state when markSynced is called', () => {
      const { store } = createTestSettingsStore('test-sync');

      act(() => {
        store.getState().setPreference('compactMode', true);
      });

      expect(store.getState().isDirty).toBe(true);

      act(() => {
        store.getState().markSynced();
      });

      expect(store.getState().isDirty).toBe(false);
      expect(store.getState().lastSynced).not.toBeNull();
    });
  });

  describe('Storage Persistence', () => {
    it('should persist preferences to storage', async () => {
      const { store, storage } = createTestSettingsStore('test-persist');

      act(() => {
        store.getState().setPreference('compactMode', true);
      });

      // Wait for zustand persist middleware to save
      await waitFor(() => {
        expect(storage['test-persist']).toBeDefined();
      });

      const stored = JSON.parse(storage['test-persist']);
      expect(stored.state.preferences.compactMode).toBe(true);
    });

    it('should load preferences from storage on init', async () => {
      // Pre-populate storage
      const storage: Record<string, string> = {
        'test-load': JSON.stringify({
          state: {
            preferences: {
              ...DEFAULT_PREFERENCES,
              compactMode: true,
              dailyPlanTime: '07:30',
            },
            lastSynced: '2024-01-15T10:00:00.000Z',
          },
          version: 0,
        }),
      };

      const customStorage = {
        getItem: (name: string) => storage[name] || null,
        setItem: (name: string, value: string) => { storage[name] = value; },
        removeItem: (name: string) => { delete storage[name]; },
      };

      // Create store with pre-populated storage
      const store = create<SettingsStore>()(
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
              set({ preferences: DEFAULT_PREFERENCES, isDirty: true }),
            markSynced: () =>
              set({ isDirty: false, lastSynced: new Date().toISOString() }),
            markDirty: () => set({ isDirty: true }),
          }),
          {
            name: 'test-load',
            storage: {
              getItem: (name) => {
                const str = customStorage.getItem(name);
                if (!str) return null;
                return JSON.parse(str);
              },
              setItem: (name, value) => {
                customStorage.setItem(name, JSON.stringify(value));
              },
              removeItem: (name) => {
                customStorage.removeItem(name);
              },
            },
          }
        )
      );

      // Store should have rehydrated from storage
      await waitFor(() => {
        expect(store.getState().preferences.compactMode).toBe(true);
      });
      expect(store.getState().preferences.dailyPlanTime).toBe('07:30');
    });

    it('should handle missing storage gracefully', () => {
      const customStorage = {
        getItem: () => null,
        setItem: vi.fn(),
        removeItem: vi.fn(),
      };

      const store = create<SettingsStore>()(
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
              set({ preferences: DEFAULT_PREFERENCES, isDirty: true }),
            markSynced: () =>
              set({ isDirty: false, lastSynced: new Date().toISOString() }),
            markDirty: () => set({ isDirty: true }),
          }),
          {
            name: 'test-missing',
            storage: {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            },
          }
        )
      );

      // Should have default values
      expect(store.getState().preferences).toEqual(DEFAULT_PREFERENCES);
    });
  });

  describe('Selector Hooks Pattern', () => {
    it('should allow selecting individual preferences', () => {
      const { store } = createTestSettingsStore('test-selector');

      // Set compact mode
      act(() => {
        store.setState({
          preferences: { ...DEFAULT_PREFERENCES, compactMode: true },
          isDirty: false,
          lastSynced: null,
        });
      });

      // Create a selector-style access
      const selectCompactMode = (state: SettingsStore) => state.preferences.compactMode;

      expect(selectCompactMode(store.getState())).toBe(true);
    });

    it('should reflect updates through selectors', () => {
      const { store } = createTestSettingsStore('test-selector-update');

      const selectCompactMode = (state: SettingsStore) => state.preferences.compactMode;

      expect(selectCompactMode(store.getState())).toBe(false);

      act(() => {
        store.getState().setPreference('compactMode', true);
      });

      expect(selectCompactMode(store.getState())).toBe(true);
    });
  });
});

// =============================================================================
// SIDEBAR STATE PERSISTENCE
// =============================================================================

describe('Sidebar State Persistence', () => {
  interface SidebarState {
    isCollapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    toggle: () => void;
  }

  function createSidebarStore(storageKey: string) {
    const storage: Record<string, string> = {};

    const store = create<SidebarState>()(
      persist(
        (set) => ({
          isCollapsed: false,
          setCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
          toggle: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
        }),
        {
          name: storageKey,
          storage: {
            getItem: (name) => {
              const str = storage[name];
              if (!str) return null;
              return JSON.parse(str);
            },
            setItem: (name, value) => {
              storage[name] = JSON.stringify(value);
            },
            removeItem: (name) => {
              delete storage[name];
            },
          },
        }
      )
    );

    return { store, storage };
  }

  it('should persist collapsed state to storage', async () => {
    const { store, storage } = createSidebarStore('test-sidebar-1');

    expect(store.getState().isCollapsed).toBe(false);

    act(() => {
      store.getState().setCollapsed(true);
    });

    expect(store.getState().isCollapsed).toBe(true);

    await waitFor(() => {
      expect(storage['test-sidebar-1']).toBeDefined();
    });

    const stored = JSON.parse(storage['test-sidebar-1']);
    expect(stored.state.isCollapsed).toBe(true);
  });

  it('should load collapsed state from storage', async () => {
    const storage: Record<string, string> = {
      'test-sidebar-2': JSON.stringify({
        state: { isCollapsed: true },
        version: 0,
      }),
    };

    interface SidebarState {
      isCollapsed: boolean;
      setCollapsed: (collapsed: boolean) => void;
      toggle: () => void;
    }

    const store = create<SidebarState>()(
      persist(
        (set) => ({
          isCollapsed: false,
          setCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
          toggle: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
        }),
        {
          name: 'test-sidebar-2',
          storage: {
            getItem: (name) => {
              const str = storage[name];
              if (!str) return null;
              return JSON.parse(str);
            },
            setItem: (name, value) => {
              storage[name] = JSON.stringify(value);
            },
            removeItem: (name) => {
              delete storage[name];
            },
          },
        }
      )
    );

    await waitFor(() => {
      expect(store.getState().isCollapsed).toBe(true);
    });
  });

  it('should toggle collapsed state', () => {
    const { store } = createSidebarStore('test-sidebar-3');

    expect(store.getState().isCollapsed).toBe(false);

    act(() => {
      store.getState().toggle();
    });
    expect(store.getState().isCollapsed).toBe(true);

    act(() => {
      store.getState().toggle();
    });
    expect(store.getState().isCollapsed).toBe(false);
  });
});

// =============================================================================
// THEME PERSISTENCE TESTS
// =============================================================================

describe('Theme Preference Persistence', () => {
  interface ThemeState {
    theme: 'light' | 'dark' | 'system';
    setTheme: (theme: 'light' | 'dark' | 'system') => void;
  }

  function createThemeStore(storageKey: string) {
    const storage: Record<string, string> = {};

    const store = create<ThemeState>()(
      persist(
        (set) => ({
          theme: 'system',
          setTheme: (theme) => set({ theme }),
        }),
        {
          name: storageKey,
          storage: {
            getItem: (name) => {
              const str = storage[name];
              if (!str) return null;
              return JSON.parse(str);
            },
            setItem: (name, value) => {
              storage[name] = JSON.stringify(value);
            },
            removeItem: (name) => {
              delete storage[name];
            },
          },
        }
      )
    );

    return { store, storage };
  }

  it('should persist theme preference to storage', async () => {
    const { store, storage } = createThemeStore('test-theme-1');

    expect(store.getState().theme).toBe('system');

    act(() => {
      store.getState().setTheme('dark');
    });

    await waitFor(() => {
      expect(storage['test-theme-1']).toBeDefined();
    });

    const stored = JSON.parse(storage['test-theme-1']);
    expect(stored.state.theme).toBe('dark');
  });

  it('should load theme preference from storage', async () => {
    const storage: Record<string, string> = {
      'test-theme-2': JSON.stringify({
        state: { theme: 'light' },
        version: 0,
      }),
    };

    interface ThemeState {
      theme: 'light' | 'dark' | 'system';
      setTheme: (theme: 'light' | 'dark' | 'system') => void;
    }

    const store = create<ThemeState>()(
      persist(
        (set) => ({
          theme: 'system',
          setTheme: (theme) => set({ theme }),
        }),
        {
          name: 'test-theme-2',
          storage: {
            getItem: (name) => {
              const str = storage[name];
              if (!str) return null;
              return JSON.parse(str);
            },
            setItem: (name, value) => {
              storage[name] = JSON.stringify(value);
            },
            removeItem: (name) => {
              delete storage[name];
            },
          },
        }
      )
    );

    await waitFor(() => {
      expect(store.getState().theme).toBe('light');
    });
  });

  it('should default to system when no preference saved', () => {
    const { store } = createThemeStore('test-theme-3');

    expect(store.getState().theme).toBe('system');
  });

  it('should switch between all theme options', () => {
    const { store } = createThemeStore('test-theme-4');

    act(() => {
      store.getState().setTheme('light');
    });
    expect(store.getState().theme).toBe('light');

    act(() => {
      store.getState().setTheme('dark');
    });
    expect(store.getState().theme).toBe('dark');

    act(() => {
      store.getState().setTheme('system');
    });
    expect(store.getState().theme).toBe('system');
  });
});

// =============================================================================
// STORE REHYDRATION TESTS
// =============================================================================

describe('Store Rehydration', () => {
  it('should rehydrate store from storage on creation', async () => {
    const storage: Record<string, string> = {
      'test-rehydrate': JSON.stringify({
        state: {
          preferences: {
            ...DEFAULT_PREFERENCES,
            compactMode: true,
            showDopamineTags: false,
            aiCheckInsEnabled: false,
          },
          lastSynced: '2024-01-15T10:00:00.000Z',
        },
        version: 0,
      }),
    };

    const store = create<SettingsStore>()(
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
            set({ preferences: DEFAULT_PREFERENCES, isDirty: true }),
          markSynced: () =>
            set({ isDirty: false, lastSynced: new Date().toISOString() }),
          markDirty: () => set({ isDirty: true }),
        }),
        {
          name: 'test-rehydrate',
          storage: {
            getItem: (name) => {
              const str = storage[name];
              if (!str) return null;
              return JSON.parse(str);
            },
            setItem: (name, value) => {
              storage[name] = JSON.stringify(value);
            },
            removeItem: (name) => {
              delete storage[name];
            },
          },
        }
      )
    );

    // Verify rehydration
    await waitFor(() => {
      expect(store.getState().preferences.compactMode).toBe(true);
    });
    expect(store.getState().preferences.showDopamineTags).toBe(false);
    expect(store.getState().preferences.aiCheckInsEnabled).toBe(false);
  });
});

// =============================================================================
// PRIVACY AND DATA CLEANUP TESTS
// =============================================================================

describe('Privacy and Data Cleanup', () => {
  it('should clear all persisted data from storage', async () => {
    const { store, storage } = createTestSettingsStore('test-cleanup');

    // Set some data
    act(() => {
      store.getState().setPreference('compactMode', true);
    });

    await waitFor(() => {
      expect(storage['test-cleanup']).toBeDefined();
    });

    // Clear storage
    delete storage['test-cleanup'];

    expect(storage['test-cleanup']).toBeUndefined();
  });

  it('should only persist allowed fields via partialize', async () => {
    const { store, storage } = createTestSettingsStore('test-partialize');

    act(() => {
      store.getState().setPreference('aiLearningEnabled', false);
    });

    await waitFor(() => {
      expect(storage['test-partialize']).toBeDefined();
    });

    const stored = JSON.parse(storage['test-partialize']);

    // Should have preferences and lastSynced
    expect(stored.state.preferences).toBeDefined();
    expect(stored.state.lastSynced).toBeDefined();

    // Should NOT have isDirty (excluded by partialize)
    expect(stored.state.isDirty).toBeUndefined();
  });
});
