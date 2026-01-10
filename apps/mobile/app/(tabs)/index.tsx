import { StyleSheet, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme, spacing, borderRadius } from "@/lib/theme";

export default function TodayScreen() {
  const theme = useTheme();

  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <ThemedText size="sm" variant="secondary">
              {formattedDate}
            </ThemedText>
            <ThemedText size="3xl" weight="bold" style={styles.title}>
              Today
            </ThemedText>
          </View>

          {/* Focus Section */}
          <View
            style={[
              styles.focusCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <ThemedText size="sm" variant="secondary" weight="medium">
              DAILY FOCUS
            </ThemedText>
            <ThemedText
              size="lg"
              weight="semibold"
              style={styles.focusText}
            >
              Set your intention for today
            </ThemedText>
            <ThemedText variant="secondary" size="sm">
              Tap to add your focus
            </ThemedText>
          </View>

          {/* Tasks Section */}
          <View style={styles.section}>
            <ThemedText size="lg" weight="semibold" style={styles.sectionTitle}>
              High Signal Tasks
            </ThemedText>
            <View
              style={[
                styles.emptyState,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <ThemedText variant="secondary">
                No tasks for today yet
              </ThemedText>
              <ThemedText variant="tertiary" size="sm" style={styles.emptyHint}>
                Add tasks via chat or the + button
              </ThemedText>
            </View>
          </View>

          {/* Schedule Section */}
          <View style={styles.section}>
            <ThemedText size="lg" weight="semibold" style={styles.sectionTitle}>
              Schedule
            </ThemedText>
            <View
              style={[
                styles.emptyState,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <ThemedText variant="secondary">
                No events scheduled
              </ThemedText>
              <ThemedText variant="tertiary" size="sm" style={styles.emptyHint}>
                Connect your calendar to see events
              </ThemedText>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing["2xl"],
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    marginTop: spacing.xs,
  },
  focusCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  focusText: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  emptyState: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyHint: {
    marginTop: spacing.xs,
  },
});
