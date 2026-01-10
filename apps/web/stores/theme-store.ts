import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setResolvedTheme: (resolvedTheme: ResolvedTheme) => void;
}

/**
 * Get the system's preferred color scheme
 */
export function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') {
    return 'dark'; // Default to dark on server
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Resolve the actual theme based on the theme setting
 */
export function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
}

/**
 * Theme store using Zustand with localStorage persistence
 *
 * Features:
 * - Supports 'light', 'dark', and 'system' theme options
 * - Persists theme preference to localStorage with key 'fern-theme'
 * - Tracks resolved theme (actual light/dark) when using system preference
 * - Provides toggle function for quick theme switching
 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark', // Default theme (dark is primary per design system)
      resolvedTheme: 'dark', // Initially dark

      setTheme: (theme: Theme) => {
        const resolvedTheme = resolveTheme(theme);
        set({ theme, resolvedTheme });
      },

      toggleTheme: () => {
        const currentTheme = get().theme;
        // When toggling, we cycle through dark -> light -> system -> dark
        // But for simplicity, we'll just toggle between dark and light
        // If on system, we'll switch to the opposite of the current resolved theme
        let newTheme: Theme;

        if (currentTheme === 'system') {
          // If on system, switch to the opposite of current resolved theme
          newTheme = get().resolvedTheme === 'dark' ? 'light' : 'dark';
        } else {
          // Simple toggle between light and dark
          newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        }

        const resolvedTheme = resolveTheme(newTheme);
        set({ theme: newTheme, resolvedTheme });
      },

      setResolvedTheme: (resolvedTheme: ResolvedTheme) => {
        set({ resolvedTheme });
      },
    }),
    {
      name: 'fern-theme', // localStorage key
      partialize: (state) => ({ theme: state.theme }), // Only persist the theme setting, not resolved
    }
  )
);

/**
 * Hook to get the current theme values
 * Convenience wrapper around the store
 */
export function useTheme() {
  const theme = useThemeStore((state) => state.theme);
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    isDark: resolvedTheme === 'dark',
    isLight: resolvedTheme === 'light',
    isSystem: theme === 'system',
  };
}
