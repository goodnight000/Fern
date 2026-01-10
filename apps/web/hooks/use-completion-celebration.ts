'use client';

import * as React from 'react';

/**
 * Completion streak data structure
 */
export interface CompletionStreak {
  /** Current streak count (consecutive completions) */
  current: number;
  /** Best streak achieved in this session */
  best: number;
  /** Total completions in this session */
  totalCompletions: number;
  /** Timestamp of last completion */
  lastCompletedAt: number | null;
}

/**
 * Configuration options for the celebration hook
 */
export interface CompletionCelebrationOptions {
  /** Whether to trigger haptic feedback on mobile devices */
  enableHaptics?: boolean;
  /** Whether to play sound effects (if available) */
  enableSound?: boolean;
  /** Threshold for "strong" haptic feedback (milestone completions) */
  milestoneThreshold?: number;
  /** Time window in ms to consider completions as part of a streak (default: 5 minutes) */
  streakTimeWindow?: number;
  /** Callback when a milestone is reached */
  onMilestone?: (streak: number) => void;
}

/**
 * Return type for the celebration hook
 */
export interface UseCompletionCelebrationReturn {
  /** Trigger the celebration effect */
  celebrate: () => void;
  /** Current streak data */
  streak: CompletionStreak;
  /** Reset the streak counter */
  resetStreak: () => void;
  /** Whether haptic feedback is available on this device */
  isHapticsAvailable: boolean;
  /** Toggle haptic feedback */
  setHapticsEnabled: (enabled: boolean) => void;
  /** Toggle sound effects */
  setSoundEnabled: (enabled: boolean) => void;
  /** Current settings */
  settings: {
    hapticsEnabled: boolean;
    soundEnabled: boolean;
  };
}

/**
 * Storage keys for persisting settings
 */
const STORAGE_KEYS = {
  HAPTICS_ENABLED: 'fern:celebration:haptics',
  SOUND_ENABLED: 'fern:celebration:sound',
  STREAK_DATA: 'fern:celebration:streak',
} as const;

/**
 * Default streak state
 */
const DEFAULT_STREAK: CompletionStreak = {
  current: 0,
  best: 0,
  totalCompletions: 0,
  lastCompletedAt: null,
};

/**
 * Check if we're in a browser environment
 */
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Check if the Vibration API is available
 */
function isVibrationAvailable(): boolean {
  return isBrowser() && 'vibrate' in navigator;
}

/**
 * Trigger haptic feedback using the Vibration API
 * Uses subtle patterns following the "subtle is premium" design principle
 */
function triggerHaptic(intensity: 'light' | 'medium' | 'strong' = 'light'): void {
  if (!isVibrationAvailable()) return;

  try {
    const patterns = {
      // Very subtle - single short pulse for regular completions
      light: [10],
      // Slightly longer for notable achievements
      medium: [15, 50, 15],
      // Milestone pattern - satisfying but not obnoxious
      strong: [20, 40, 20, 40, 30],
    };

    navigator.vibrate(patterns[intensity]);
  } catch {
    // Silently fail if vibration is not available or blocked
  }
}

/**
 * Get stored value from localStorage with fallback
 */
function getStoredValue<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;

  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return fallback;
    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

/**
 * Store value in localStorage
 */
function setStoredValue<T>(key: string, value: T): void {
  if (!isBrowser()) return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently fail if localStorage is not available
  }
}

/**
 * useCompletionCelebration Hook
 *
 * A hook that provides celebration effects for task completion:
 * - Haptic feedback on mobile devices (using Vibration API)
 * - Sound effect toggle (prepared for future implementation)
 * - Completion streak tracking for gamification
 *
 * Design Principles:
 * - "Speed is respect" - effects are immediate, never blocking
 * - "Subtle is premium" - haptics are light and unobtrusive
 * - "Purpose over flair" - celebrations provide positive feedback
 *
 * @example
 * ```tsx
 * const { celebrate, streak, settings } = useCompletionCelebration({
 *   enableHaptics: true,
 *   milestoneThreshold: 5,
 *   onMilestone: (count) => toast(`${count} tasks completed!`),
 * });
 *
 * const handleComplete = () => {
 *   completeTask(taskId);
 *   celebrate();
 * };
 * ```
 */
export function useCompletionCelebration(
  options: CompletionCelebrationOptions = {}
): UseCompletionCelebrationReturn {
  const {
    enableHaptics: initialHaptics = true,
    enableSound: initialSound = false,
    milestoneThreshold = 5,
    streakTimeWindow = 5 * 60 * 1000, // 5 minutes
    onMilestone,
  } = options;

  // State for settings
  const [hapticsEnabled, setHapticsEnabledState] = React.useState(() =>
    getStoredValue(STORAGE_KEYS.HAPTICS_ENABLED, initialHaptics)
  );

  const [soundEnabled, setSoundEnabledState] = React.useState(() =>
    getStoredValue(STORAGE_KEYS.SOUND_ENABLED, initialSound)
  );

  // State for streak tracking
  const [streak, setStreak] = React.useState<CompletionStreak>(() =>
    getStoredValue(STORAGE_KEYS.STREAK_DATA, DEFAULT_STREAK)
  );

  // Check haptics availability
  const isHapticsAvailable = React.useMemo(() => isVibrationAvailable(), []);

  // Persist settings changes
  const setHapticsEnabled = React.useCallback((enabled: boolean) => {
    setHapticsEnabledState(enabled);
    setStoredValue(STORAGE_KEYS.HAPTICS_ENABLED, enabled);
  }, []);

  const setSoundEnabled = React.useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    setStoredValue(STORAGE_KEYS.SOUND_ENABLED, enabled);
  }, []);

  // Reset streak
  const resetStreak = React.useCallback(() => {
    const newStreak = DEFAULT_STREAK;
    setStreak(newStreak);
    setStoredValue(STORAGE_KEYS.STREAK_DATA, newStreak);
  }, []);

  // Main celebration function
  const celebrate = React.useCallback(() => {
    const now = Date.now();

    // Update streak
    setStreak((prevStreak) => {
      const timeSinceLastCompletion = prevStreak.lastCompletedAt
        ? now - prevStreak.lastCompletedAt
        : Infinity;

      // Check if this completion is within the streak window
      const isWithinWindow = timeSinceLastCompletion <= streakTimeWindow;

      const newCurrent = isWithinWindow ? prevStreak.current + 1 : 1;
      const newBest = Math.max(prevStreak.best, newCurrent);

      const newStreak: CompletionStreak = {
        current: newCurrent,
        best: newBest,
        totalCompletions: prevStreak.totalCompletions + 1,
        lastCompletedAt: now,
      };

      // Persist streak data
      setStoredValue(STORAGE_KEYS.STREAK_DATA, newStreak);

      // Check for milestones
      const isMilestone = newCurrent % milestoneThreshold === 0 && newCurrent > 0;

      // Trigger haptic feedback
      if (hapticsEnabled && isHapticsAvailable) {
        if (isMilestone) {
          triggerHaptic('strong');
        } else if (newCurrent >= 3) {
          triggerHaptic('medium');
        } else {
          triggerHaptic('light');
        }
      }

      // Callback for milestone
      if (isMilestone && onMilestone) {
        // Use setTimeout to avoid state update during render
        setTimeout(() => onMilestone(newCurrent), 0);
      }

      return newStreak;
    });

    // Sound effect placeholder
    // When sound is implemented, it should follow these principles:
    // - Very short duration (< 200ms)
    // - Soft, satisfying tone (not harsh or jarring)
    // - Volume should be subtle
    if (soundEnabled) {
      // Future: Play completion sound
      // playCompletionSound();
    }
  }, [
    hapticsEnabled,
    isHapticsAvailable,
    soundEnabled,
    milestoneThreshold,
    streakTimeWindow,
    onMilestone,
  ]);

  // Clear streak if too much time has passed (on mount and periodically)
  React.useEffect(() => {
    const checkStreakValidity = () => {
      if (streak.lastCompletedAt) {
        const timeSinceLastCompletion = Date.now() - streak.lastCompletedAt;
        if (timeSinceLastCompletion > streakTimeWindow && streak.current > 0) {
          // Reset current streak but keep best and total
          setStreak((prev) => {
            const newStreak = {
              ...prev,
              current: 0,
            };
            setStoredValue(STORAGE_KEYS.STREAK_DATA, newStreak);
            return newStreak;
          });
        }
      }
    };

    // Check on mount
    checkStreakValidity();

    // Check periodically (every minute)
    const interval = setInterval(checkStreakValidity, 60 * 1000);

    return () => clearInterval(interval);
  }, [streak.lastCompletedAt, streak.current, streakTimeWindow]);

  return {
    celebrate,
    streak,
    resetStreak,
    isHapticsAvailable,
    setHapticsEnabled,
    setSoundEnabled,
    settings: {
      hapticsEnabled,
      soundEnabled,
    },
  };
}

/**
 * useStreakDisplay Hook
 *
 * A companion hook for displaying streak information in the UI.
 * Provides formatted strings and milestone detection.
 *
 * @example
 * ```tsx
 * const { streakText, isMilestone, motivationalMessage } = useStreakDisplay(streak);
 *
 * return (
 *   <div>
 *     <span>{streakText}</span>
 *     {isMilestone && <Badge>{motivationalMessage}</Badge>}
 *   </div>
 * );
 * ```
 */
export function useStreakDisplay(streak: CompletionStreak) {
  const streakText = React.useMemo(() => {
    if (streak.current === 0) return null;
    if (streak.current === 1) return '1 task';
    return `${streak.current} tasks`;
  }, [streak.current]);

  const isMilestone = React.useMemo(() => {
    return streak.current > 0 && streak.current % 5 === 0;
  }, [streak.current]);

  const motivationalMessage = React.useMemo(() => {
    if (streak.current >= 20) return 'Unstoppable!';
    if (streak.current >= 15) return 'On fire!';
    if (streak.current >= 10) return 'Crushing it!';
    if (streak.current >= 5) return 'Great momentum!';
    if (streak.current >= 3) return 'Keep going!';
    return null;
  }, [streak.current]);

  const isNewBest = React.useMemo(() => {
    return streak.current > 0 && streak.current === streak.best;
  }, [streak.current, streak.best]);

  return {
    streakText,
    isMilestone,
    motivationalMessage,
    isNewBest,
    totalCompletions: streak.totalCompletions,
    bestStreak: streak.best,
  };
}

export default useCompletionCelebration;
