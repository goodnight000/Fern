import { Text, TextProps, StyleSheet } from "react-native";
import { useTheme, typography } from "@/lib/theme";

interface ThemedTextProps extends TextProps {
  variant?: "default" | "secondary" | "tertiary" | "primary";
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
}

export function ThemedText({
  style,
  variant = "default",
  size = "base",
  weight = "normal",
  ...props
}: ThemedTextProps) {
  const theme = useTheme();

  const color =
    variant === "default"
      ? theme.colors.text
      : variant === "secondary"
        ? theme.colors.textSecondary
        : variant === "tertiary"
          ? theme.colors.textTertiary
          : theme.colors.primary;

  return (
    <Text
      style={[
        {
          color,
          fontSize: typography.fontSize[size],
          fontWeight: typography.fontWeight[weight],
        },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({});
