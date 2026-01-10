import { useColorScheme } from "react-native";

export const colors = {
  // Brand colors
  primary: "#10B981", // Emerald - main brand color
  signal: "#22C55E", // Green - high signal tasks
  noise: "#94A3B8", // Slate - low signal/noise

  // Semantic colors
  success: "#22C55E",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",

  // Light mode
  light: {
    background: "#FFFFFF",
    surface: "#F8FAFC",
    surfaceSecondary: "#F1F5F9",
    text: "#0F172A",
    textSecondary: "#64748B",
    textTertiary: "#94A3B8",
    border: "#E2E8F0",
    borderSecondary: "#CBD5E1",
  },

  // Dark mode
  dark: {
    background: "#0F172A",
    surface: "#1E293B",
    surfaceSecondary: "#334155",
    text: "#F8FAFC",
    textSecondary: "#94A3B8",
    textTertiary: "#64748B",
    border: "#334155",
    borderSecondary: "#475569",
  },
} as const;

export const typography = {
  // Font families (system fonts for now)
  fontFamily: {
    regular: "System",
    medium: "System",
    semibold: "System",
    bold: "System",
  },

  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 36,
  },

  // Line heights
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Font weights (for fontWeight style)
  fontWeight: {
    normal: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  "3xl": 64,
} as const;

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export type ThemeColors = typeof colors.light | typeof colors.dark;

export interface Theme {
  colors: ThemeColors & {
    primary: string;
    signal: string;
    noise: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  typography: typeof typography;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  isDark: boolean;
}

export function useTheme(): Theme {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const themeColors = isDark ? colors.dark : colors.light;

  return {
    colors: {
      ...themeColors,
      primary: colors.primary,
      signal: colors.signal,
      noise: colors.noise,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      info: colors.info,
    },
    typography,
    spacing,
    borderRadius,
    isDark,
  };
}

export function getTheme(isDark: boolean): Theme {
  const themeColors = isDark ? colors.dark : colors.light;

  return {
    colors: {
      ...themeColors,
      primary: colors.primary,
      signal: colors.signal,
      noise: colors.noise,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      info: colors.info,
    },
    typography,
    spacing,
    borderRadius,
    isDark,
  };
}
