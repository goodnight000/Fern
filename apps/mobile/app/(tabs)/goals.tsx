import { useState } from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme, spacing, borderRadius } from "@/lib/theme";

type Horizon = "year" | "month" | "week" | "day";

const horizons: { key: Horizon; label: string }[] = [
  { key: "year", label: "Year" },
  { key: "month", label: "Month" },
  { key: "week", label: "Week" },
  { key: "day", label: "Day" },
];

export default function GoalsScreen() {
  const [activeHorizon, setActiveHorizon] = useState<Horizon>("week");
  const theme = useTheme();

  const handleHorizonChange = (horizon: Horizon) => {
    Haptics.selectionAsync();
    setActiveHorizon(horizon);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText size="3xl" weight="bold">
            Goals
          </ThemedText>
        </View>

        {/* Horizon Tabs */}
        <View
          style={[
            styles.tabsContainer,
            { backgroundColor: theme.colors.surfaceSecondary },
          ]}
        >
          {horizons.map((horizon) => (
            <Pressable
              key={horizon.key}
              onPress={() => handleHorizonChange(horizon.key)}
              style={[
                styles.tab,
                activeHorizon === horizon.key && {
                  backgroundColor: theme.colors.background,
                },
              ]}
            >
              <ThemedText
                size="sm"
                weight={activeHorizon === horizon.key ? "semibold" : "normal"}
                variant={activeHorizon === horizon.key ? "default" : "secondary"}
              >
                {horizon.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Horizon Header */}
          <View style={styles.horizonHeader}>
            <ThemedText size="lg" weight="semibold">
              {activeHorizon === "year" && "2025 Goals"}
              {activeHorizon === "month" && "This Month"}
              {activeHorizon === "week" && "This Week"}
              {activeHorizon === "day" && "Today's Focus"}
            </ThemedText>
            <ThemedText variant="secondary" size="sm">
              {activeHorizon === "year" && "Long-term vision and objectives"}
              {activeHorizon === "month" && "Monthly milestones"}
              {activeHorizon === "week" && "Weekly priorities"}
              {activeHorizon === "day" && "Daily commitments"}
            </ThemedText>
          </View>

          {/* Goals List Placeholder */}
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <ThemedText variant="secondary" style={styles.emptyTitle}>
              No {activeHorizon === "day" ? "daily" : activeHorizon + "ly"} goals yet
            </ThemedText>
            <ThemedText
              variant="tertiary"
              size="sm"
              style={styles.emptyDescription}
            >
              Add goals by chatting with Fern or tapping the + button
            </ThemedText>
          </View>

          {/* Hierarchy View */}
          <View style={styles.hierarchySection}>
            <ThemedText
              size="sm"
              variant="secondary"
              weight="medium"
              style={styles.hierarchyTitle}
            >
              GOAL HIERARCHY
            </ThemedText>
            <View
              style={[
                styles.hierarchyCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.hierarchyItem}>
                <View
                  style={[
                    styles.hierarchyDot,
                    { backgroundColor: theme.colors.primary },
                  ]}
                />
                <ThemedText variant="secondary" size="sm">
                  Year goals cascade to monthly milestones
                </ThemedText>
              </View>
              <View style={styles.hierarchyItem}>
                <View
                  style={[
                    styles.hierarchyDot,
                    { backgroundColor: theme.colors.signal },
                  ]}
                />
                <ThemedText variant="secondary" size="sm">
                  Monthly milestones break into weekly priorities
                </ThemedText>
              </View>
              <View style={styles.hierarchyItem}>
                <View
                  style={[
                    styles.hierarchyDot,
                    { backgroundColor: theme.colors.noise },
                  ]}
                />
                <ThemedText variant="secondary" size="sm">
                  Weekly priorities become daily tasks
                </ThemedText>
              </View>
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
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  tabsContainer: {
    flexDirection: "row",
    marginHorizontal: spacing.lg,
    padding: 4,
    borderRadius: borderRadius.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: borderRadius.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing["2xl"],
  },
  horizonHeader: {
    marginBottom: spacing.lg,
  },
  emptyState: {
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    marginBottom: spacing.xs,
  },
  emptyDescription: {
    textAlign: "center",
  },
  hierarchySection: {
    marginTop: spacing.md,
  },
  hierarchyTitle: {
    marginBottom: spacing.sm,
  },
  hierarchyCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  hierarchyItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  hierarchyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
});
