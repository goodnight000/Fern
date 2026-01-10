import { View, ViewProps, StyleSheet } from "react-native";
import { useTheme } from "@/lib/theme";

interface ThemedViewProps extends ViewProps {
  variant?: "default" | "surface" | "surfaceSecondary";
}

export function ThemedView({
  style,
  variant = "default",
  ...props
}: ThemedViewProps) {
  const theme = useTheme();

  const backgroundColor =
    variant === "default"
      ? theme.colors.background
      : variant === "surface"
        ? theme.colors.surface
        : theme.colors.surfaceSecondary;

  return <View style={[{ backgroundColor }, style]} {...props} />;
}

const styles = StyleSheet.create({});
