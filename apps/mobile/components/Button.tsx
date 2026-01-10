import {
  Pressable,
  PressableProps,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useTheme, typography, spacing, borderRadius } from "@/lib/theme";

interface ButtonProps extends Omit<PressableProps, "style"> {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
}

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  style,
  textStyle,
  haptic = true,
  onPress,
  ...props
}: ButtonProps) {
  const theme = useTheme();

  const handlePress = (e: any) => {
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress?.(e);
  };

  const getBackgroundColor = (pressed: boolean) => {
    if (disabled) {
      return theme.colors.surfaceSecondary;
    }

    switch (variant) {
      case "primary":
        return pressed ? "#0D9669" : theme.colors.primary;
      case "secondary":
        return pressed ? theme.colors.surfaceSecondary : theme.colors.surface;
      case "outline":
      case "ghost":
        return pressed ? theme.colors.surface : "transparent";
      default:
        return theme.colors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) {
      return theme.colors.textTertiary;
    }

    switch (variant) {
      case "primary":
        return "#FFFFFF";
      case "secondary":
        return theme.colors.text;
      case "outline":
        return theme.colors.primary;
      case "ghost":
        return theme.colors.text;
      default:
        return "#FFFFFF";
    }
  };

  const getBorderColor = () => {
    if (disabled) {
      return theme.colors.border;
    }

    switch (variant) {
      case "outline":
        return theme.colors.primary;
      default:
        return "transparent";
    }
  };

  const sizeStyles = {
    sm: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      fontSize: typography.fontSize.sm,
    },
    md: {
      paddingVertical: spacing.sm + 4,
      paddingHorizontal: spacing.lg,
      fontSize: typography.fontSize.base,
    },
    lg: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      fontSize: typography.fontSize.lg,
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: getBackgroundColor(pressed),
          borderColor: getBorderColor(),
          borderWidth: variant === "outline" ? 1.5 : 0,
          paddingVertical: currentSize.paddingVertical,
          paddingHorizontal: currentSize.paddingHorizontal,
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "primary" ? "#FFFFFF" : theme.colors.primary}
        />
      ) : (
        <Text
          style={[
            styles.text,
            {
              color: getTextColor(),
              fontSize: currentSize.fontSize,
            },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: borderRadius.lg,
    flexDirection: "row",
    minHeight: 44,
  },
  text: {
    fontWeight: "600",
    textAlign: "center",
  },
});
