'use client';

import { useEffect, useCallback, useRef } from 'react';

/**
 * Modifier keys that can be used in keyboard shortcuts
 */
export interface ModifierKeys {
  /** Meta key (Cmd on Mac, Win key on Windows) */
  meta?: boolean;
  /** Ctrl key */
  ctrl?: boolean;
  /** Alt/Option key */
  alt?: boolean;
  /** Shift key */
  shift?: boolean;
}

/**
 * Configuration for a keyboard shortcut
 */
export interface KeyboardShortcutConfig {
  /** The key to listen for (e.g., 'n', 'Enter', 'Escape') */
  key: string;
  /** Modifier keys required for the shortcut */
  modifiers?: ModifierKeys;
  /** Callback function when the shortcut is triggered */
  callback: (event: KeyboardEvent) => void;
  /** Whether the shortcut should work when focus is on input/textarea elements */
  enableOnInputs?: boolean;
  /** Whether to prevent the default browser behavior */
  preventDefault?: boolean;
  /** Whether the shortcut is currently enabled */
  enabled?: boolean;
}

/**
 * Elements that should typically ignore keyboard shortcuts
 */
const INPUT_ELEMENTS = new Set([
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
]);

/**
 * Checks if the currently focused element is an input-like element
 */
function isInputElement(element: Element | null): boolean {
  if (!element) return false;

  // Check if it's an input element
  if (INPUT_ELEMENTS.has(element.tagName)) {
    return true;
  }

  // Check if it has contentEditable attribute
  if (element instanceof HTMLElement && element.isContentEditable) {
    return true;
  }

  // Check for role="textbox" for custom input components
  if (element.getAttribute('role') === 'textbox') {
    return true;
  }

  return false;
}

/**
 * Checks if the modifier keys match the event
 */
function matchesModifiers(event: KeyboardEvent, modifiers?: ModifierKeys): boolean {
  const { meta = false, ctrl = false, alt = false, shift = false } = modifiers || {};

  return (
    event.metaKey === meta &&
    event.ctrlKey === ctrl &&
    event.altKey === alt &&
    event.shiftKey === shift
  );
}

/**
 * Hook to register a single keyboard shortcut
 *
 * @param config - The keyboard shortcut configuration
 *
 * @example
 * ```tsx
 * // Simple shortcut without modifiers
 * useKeyboardShortcut({
 *   key: 'n',
 *   callback: () => focusInput(),
 * });
 *
 * // Shortcut with modifiers
 * useKeyboardShortcut({
 *   key: 'k',
 *   modifiers: { meta: true },
 *   callback: () => openCommandPalette(),
 *   preventDefault: true,
 * });
 *
 * // Shortcut that works in inputs
 * useKeyboardShortcut({
 *   key: 'Escape',
 *   callback: () => closeModal(),
 *   enableOnInputs: true,
 * });
 * ```
 */
export function useKeyboardShortcut(config: KeyboardShortcutConfig): void {
  const {
    key,
    modifiers,
    callback,
    enableOnInputs = false,
    preventDefault = false,
    enabled = true,
  } = config;

  // Use ref to avoid stale closure issues with the callback
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Check if shortcut is enabled
      if (!enabled) return;

      // Check if the key matches (case-insensitive for letter keys)
      const pressedKey = event.key.toLowerCase();
      const targetKey = key.toLowerCase();

      if (pressedKey !== targetKey) return;

      // Check if modifiers match
      if (!matchesModifiers(event, modifiers)) return;

      // Check if we should ignore input elements
      if (!enableOnInputs && isInputElement(document.activeElement)) {
        return;
      }

      // Prevent default if requested
      if (preventDefault) {
        event.preventDefault();
      }

      // Call the callback
      callbackRef.current(event);
    },
    [key, modifiers, enableOnInputs, preventDefault, enabled]
  );

  useEffect(() => {
    if (!enabled) return;

    // Add event listener
    document.addEventListener('keydown', handleKeyDown);

    // Cleanup on unmount
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, enabled]);
}

/**
 * Hook to register multiple keyboard shortcuts at once
 *
 * @param shortcuts - Array of keyboard shortcut configurations
 *
 * @example
 * ```tsx
 * useKeyboardShortcuts([
 *   { key: 'n', callback: () => newTask() },
 *   { key: 'Escape', callback: () => closePanel(), enableOnInputs: true },
 *   { key: 'k', modifiers: { meta: true }, callback: () => search(), preventDefault: true },
 * ]);
 * ```
 */
export function useKeyboardShortcuts(shortcuts: KeyboardShortcutConfig[]): void {
  // Use refs to avoid stale closures
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      for (const config of shortcutsRef.current) {
        const {
          key,
          modifiers,
          callback,
          enableOnInputs = false,
          preventDefault = false,
          enabled = true,
        } = config;

        // Check if shortcut is enabled
        if (!enabled) continue;

        // Check if the key matches (case-insensitive for letter keys)
        const pressedKey = event.key.toLowerCase();
        const targetKey = key.toLowerCase();

        if (pressedKey !== targetKey) continue;

        // Check if modifiers match
        if (!matchesModifiers(event, modifiers)) continue;

        // Check if we should ignore input elements
        if (!enableOnInputs && isInputElement(document.activeElement)) {
          continue;
        }

        // Prevent default if requested
        if (preventDefault) {
          event.preventDefault();
        }

        // Call the callback
        callback(event);

        // Only trigger the first matching shortcut
        break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}

/**
 * Returns the platform-appropriate modifier key symbol
 * Useful for displaying keyboard shortcuts in the UI
 */
export function useModifierSymbol(): { meta: string; ctrl: string; alt: string } {
  // Check if we're on Mac
  const isMac = typeof window !== 'undefined' &&
    navigator.platform.toLowerCase().includes('mac');

  return {
    meta: isMac ? '\u2318' : 'Win',  // Command symbol on Mac
    ctrl: isMac ? '\u2303' : 'Ctrl', // Control symbol on Mac
    alt: isMac ? '\u2325' : 'Alt',   // Option symbol on Mac
  };
}
