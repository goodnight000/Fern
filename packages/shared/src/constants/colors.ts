/**
 * Color palette for Fern
 */

export const colors = {
  primary: '#10B981',
  primaryDark: '#059669',
  signal: '#22C55E',
  noise: '#94A3B8',
  rewarding: '#22C55E',
  grind: '#F59E0B',
  quickWin: '#3B82F6',
  deepWork: '#8B5CF6',
} as const;

export type ColorKey = keyof typeof colors;
export type ColorValue = (typeof colors)[ColorKey];
