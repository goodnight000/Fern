/**
 * Settings Components
 *
 * Reusable components for building the Settings page and
 * any other settings-related UI throughout the application.
 */

// Section wrapper component
export { SettingsSection } from './SettingsSection';
export type { SettingsSectionProps } from './SettingsSection';

// Row component for individual settings
export { SettingsRow } from './SettingsRow';
export type {
  SettingsRowProps,
  SettingsControlType,
  SelectOption,
} from './SettingsRow';

// Time picker component
export { TimeSelector, formatTime12Hour, TIME_PRESETS } from './TimeSelector';
export type { TimeSelectorProps } from './TimeSelector';

// Profile section component
export { ProfileSection } from './ProfileSection';
export type { ProfileSectionProps, UserProfile } from './ProfileSection';
