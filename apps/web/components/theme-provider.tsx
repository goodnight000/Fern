'use client';

import { useLayoutEffect, useEffect, useCallback, type ReactNode } from 'react';
import {
  useThemeStore,
  resolveTheme,
  type Theme,
  type ResolvedTheme,
} from '@/stores/theme-store';

interface ThemeProviderProps {
  children: ReactNode;
  /**
   * Default theme to use if no stored preference exists
   * @default 'dark'
   */
  defaultTheme?: Theme;
  /**
   * Key used for storing theme in localStorage
   * @default 'fern-theme'
   */
  storageKey?: string;
}

/**
 * Apply theme to the document element
 * Sets the data-theme attribute which triggers CSS variable changes
 */
function applyTheme(theme: ResolvedTheme) {
  const root = document.documentElement;

  // Remove existing theme classes/attributes
  root.removeAttribute('data-theme');
  root.classList.remove('light', 'dark');

  // Apply the resolved theme
  root.setAttribute('data-theme', theme);
  root.classList.add(theme);

  // Update color-scheme for browser UI elements (scrollbars, form controls, etc.)
  root.style.colorScheme = theme;
}

/**
 * ThemeProvider Component
 *
 * Manages theme state and applies it to the document.
 * Uses useLayoutEffect to prevent flash of wrong theme on initial load.
 *
 * Features:
 * - Applies theme to document element via data-theme attribute
 * - Handles system preference changes in real-time
 * - Persists theme preference to localStorage
 * - Prevents flash of unstyled content (FOUC) using useLayoutEffect
 */
export function ThemeProvider({
  children,
  defaultTheme = 'dark',
  storageKey = 'fern-theme',
}: ThemeProviderProps) {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const setResolvedTheme = useThemeStore((state) => state.setResolvedTheme);

  // Handle applying the theme to the document
  const handleThemeChange = useCallback(
    (themeValue: Theme) => {
      const resolved = resolveTheme(themeValue);
      applyTheme(resolved);
      setResolvedTheme(resolved);
    },
    [setResolvedTheme]
  );

  // Apply theme on mount and when theme changes
  // Using useLayoutEffect to prevent flash
  useLayoutEffect(() => {
    handleThemeChange(theme);
  }, [theme, handleThemeChange]);

  // Handle system preference changes when theme is set to 'system'
  useEffect(() => {
    if (theme !== 'system') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      const newResolvedTheme: ResolvedTheme = event.matches ? 'dark' : 'light';
      applyTheme(newResolvedTheme);
      setResolvedTheme(newResolvedTheme);
    };

    // Listen for system preference changes
    mediaQuery.addEventListener('change', handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, [theme, setResolvedTheme]);

  // Initialize theme from localStorage on first mount
  useEffect(() => {
    // Check if we need to apply stored theme
    // The Zustand persist middleware should handle this, but we ensure
    // the resolved theme is correctly set on hydration
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.state?.theme) {
          const storedTheme = parsed.state.theme as Theme;
          handleThemeChange(storedTheme);
        }
      } else {
        // No stored preference, use default
        setTheme(defaultTheme);
      }
    } catch {
      // If parsing fails, use default theme
      setTheme(defaultTheme);
    }
  }, [defaultTheme, storageKey, setTheme, handleThemeChange]);

  return <>{children}</>;
}

/**
 * Generate the theme initialization script content
 * This is a pure function that returns the script string
 * The script reads from localStorage and applies the theme before React hydration
 *
 * Security Note: This script only uses hardcoded values and localStorage data
 * that the user controls. The storageKey is validated to be alphanumeric with hyphens.
 */
export function getThemeScript(storageKey: string = 'fern-theme'): string {
  // Sanitize storageKey to only allow safe characters
  const safeStorageKey = storageKey.replace(/[^a-zA-Z0-9-_]/g, '');

  return `
    (function() {
      try {
        var stored = localStorage.getItem('${safeStorageKey}');
        var theme = 'dark';

        if (stored) {
          var parsed = JSON.parse(stored);
          if (parsed && parsed.state && parsed.state.theme) {
            theme = parsed.state.theme;
          }
        }

        if (theme === 'system') {
          theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }

        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.classList.add(theme);
        document.documentElement.style.colorScheme = theme;
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
      }
    })();
  `.trim();
}
