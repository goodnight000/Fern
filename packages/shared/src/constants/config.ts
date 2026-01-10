/**
 * Application configuration constants
 */

export const APP_NAME = 'Fern';
export const APP_DESCRIPTION = 'Psychology-powered task intelligence';

export const HORIZONS = ['yearly', 'monthly', 'weekly', 'daily'] as const;

export const SIGNAL_CLASSIFICATIONS = ['signal', 'noise', 'unclassified'] as const;

export const DOPAMINE_TAGS = ['rewarding', 'grind', 'quick_win', 'deep_work'] as const;

export const CONFIDENCE_THRESHOLDS = {
  AUTO_EXECUTE: 0.85,
  CONFIRM: 0.6,
  CLARIFY: 0.6,
} as const;

export const RATE_LIMITS = {
  FREE_MESSAGES_PER_DAY: 50,
  PRO_MESSAGES_PER_DAY: 500,
} as const;
