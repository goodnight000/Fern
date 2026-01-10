import { useState } from "react";
import { StyleSheet, View, ScrollView, TextInput, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme, spacing, borderRadius } from "@/lib/theme";

interface Contact {
  id: string;
  name: string;
  relationship: string;
  lastInteraction?: Date;
}

export default function NetworkScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [contacts] = useState<Contact[]>([]);
  const theme = useTheme();

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText size="3xl" weight="bold">
            Network
          </ThemedText>
          <ThemedText variant="secondary" size="sm">
            Manage your relationships
          </ThemedText>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.searchIcon}>
              <View
                style={[
                  styles.searchCircle,
                  { borderColor: theme.colors.textTertiary },
                ]}
              />
              <View
                style={[
                  styles.searchHandle,
                  { backgroundColor: theme.colors.textTertiary },
                ]}
              />
            </View>
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              placeholder="Search contacts..."
              placeholderTextColor={theme.colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {contacts.length === 0 ? (
            <View style={styles.emptyState}>
              <View
                style={[
                  styles.emptyCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <ThemedText size="lg" weight="semibold" style={styles.emptyTitle}>
                  Build Your Network
                </ThemedText>
                <ThemedText
                  variant="secondary"
                  style={styles.emptyDescription}
                >
                  Add contacts to track relationships and stay connected with
                  people who matter.
                </ThemedText>
                <Pressable
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  style={[
                    styles.addButton,
                    { backgroundColor: theme.colors.primary },
                  ]}
                >
                  <ThemedText style={{ color: "#FFFFFF" }} weight="semibold">
                    Add Contact
                  </ThemedText>
                </Pressable>
              </View>

              {/* Feature Preview */}
              <View style={styles.features}>
                <ThemedText
                  size="sm"
                  variant="secondary"
                  weight="medium"
                  style={styles.featuresTitle}
                >
                  COMING SOON
                </ThemedText>

                <FeatureItem
                  theme={theme}
                  title="Relationship Tracking"
                  description="Keep notes on interactions and set reminders to stay in touch"
                />
                <FeatureItem
                  theme={theme}
                  title="Context Awareness"
                  description="Fern remembers your conversations about people"
                />
                <FeatureItem
                  theme={theme}
                  title="Smart Suggestions"
                  description="Get prompts to reach out at the right time"
                />
              </View>
            </View>
          ) : (
            <View style={styles.contactsList}>
              {filteredContacts.map((contact) => (
                <Pressable
                  key={contact.id}
                  onPress={() =>
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                  }
                  style={[
                    styles.contactCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: theme.colors.primary + "20" },
                    ]}
                  >
                    <ThemedText
                      variant="primary"
                      weight="semibold"
                      size="lg"
                    >
                      {contact.name.charAt(0).toUpperCase()}
                    </ThemedText>
                  </View>
                  <View style={styles.contactInfo}>
                    <ThemedText weight="medium">{contact.name}</ThemedText>
                    <ThemedText variant="secondary" size="sm">
                      {contact.relationship}
                    </ThemedText>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function FeatureItem({
  theme,
  title,
  description,
}: {
  theme: ReturnType<typeof useTheme>;
  title: string;
  description: string;
}) {
  return (
    <View
      style={[
        styles.featureItem,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.featureDot,
          { backgroundColor: theme.colors.primary },
        ]}
      />
      <View style={styles.featureContent}>
        <ThemedText weight="medium" size="sm">
          {title}
        </ThemedText>
        <ThemedText variant="secondary" size="sm">
          {description}
        </ThemedText>
      </View>
    </View>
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
  searchContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  searchIcon: {
    width: 20,
    height: 20,
    marginRight: spacing.sm,
    position: "relative",
  },
  searchCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  searchHandle: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 6,
    height: 2,
    transform: [{ rotate: "45deg" }],
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: "100%",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing["2xl"],
  },
  emptyState: {
    flex: 1,
  },
  emptyCard: {
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  emptyTitle: {
    marginBottom: spacing.sm,
  },
  emptyDescription: {
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  addButton: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.lg,
  },
  features: {
    gap: spacing.sm,
  },
  featuresTitle: {
    marginBottom: spacing.sm,
  },
  featureItem: {
    flexDirection: "row",
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  featureDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: spacing.sm,
  },
  featureContent: {
    flex: 1,
  },
  contactsList: {
    gap: spacing.sm,
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
});
