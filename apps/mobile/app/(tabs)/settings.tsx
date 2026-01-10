import { StyleSheet, View, ScrollView, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useAuth } from "@/lib/hooks/useAuth";
import { useTheme, spacing, borderRadius } from "@/lib/theme";

interface SettingsItem {
  id: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  destructive?: boolean;
}

interface SettingsSection {
  title: string;
  items: SettingsItem[];
}

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const theme = useTheme();

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const sections: SettingsSection[] = [
    {
      title: "Account",
      items: [
        {
          id: "profile",
          title: "Profile",
          subtitle: user?.email || "Not signed in",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Navigate to profile
          },
        },
        {
          id: "notifications",
          title: "Notifications",
          subtitle: "Manage push notifications",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Navigate to notifications settings
          },
        },
      ],
    },
    {
      title: "Integrations",
      items: [
        {
          id: "calendar",
          title: "Calendar",
          subtitle: "Connect Google or Apple Calendar",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Navigate to calendar integration
          },
        },
        {
          id: "reminders",
          title: "Reminders",
          subtitle: "Sync with system reminders",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Navigate to reminders integration
          },
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          id: "appearance",
          title: "Appearance",
          subtitle: "Theme and display settings",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Navigate to appearance settings
          },
        },
        {
          id: "voice",
          title: "Voice Settings",
          subtitle: "Configure voice input and output",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Navigate to voice settings
          },
        },
      ],
    },
    {
      title: "Support",
      items: [
        {
          id: "help",
          title: "Help Center",
          subtitle: "FAQs and tutorials",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Open help center
          },
        },
        {
          id: "feedback",
          title: "Send Feedback",
          subtitle: "Help us improve Fern",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Open feedback form
          },
        },
        {
          id: "privacy",
          title: "Privacy Policy",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Open privacy policy
          },
        },
        {
          id: "terms",
          title: "Terms of Service",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // TODO: Open terms of service
          },
        },
      ],
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText size="3xl" weight="bold">
            Settings
          </ThemedText>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* User Card */}
          <View
            style={[
              styles.userCard,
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
              <ThemedText variant="primary" weight="bold" size="xl">
                {user?.email?.charAt(0).toUpperCase() || "?"}
              </ThemedText>
            </View>
            <View style={styles.userInfo}>
              <ThemedText weight="semibold">
                {user?.user_metadata?.name || "Fern User"}
              </ThemedText>
              <ThemedText variant="secondary" size="sm">
                {user?.email || "Not signed in"}
              </ThemedText>
            </View>
          </View>

          {/* Settings Sections */}
          {sections.map((section) => (
            <View key={section.title} style={styles.section}>
              <ThemedText
                size="sm"
                variant="secondary"
                weight="medium"
                style={styles.sectionTitle}
              >
                {section.title.toUpperCase()}
              </ThemedText>
              <View
                style={[
                  styles.sectionContent,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                {section.items.map((item, index) => (
                  <Pressable
                    key={item.id}
                    onPress={item.onPress}
                    style={[
                      styles.settingsItem,
                      index < section.items.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: theme.colors.border,
                      },
                    ]}
                  >
                    <View style={styles.settingsItemContent}>
                      <ThemedText
                        style={
                          item.destructive ? { color: theme.colors.error } : undefined
                        }
                      >
                        {item.title}
                      </ThemedText>
                      {item.subtitle && (
                        <ThemedText variant="tertiary" size="sm">
                          {item.subtitle}
                        </ThemedText>
                      )}
                    </View>
                    <View
                      style={[
                        styles.chevron,
                        { borderColor: theme.colors.textTertiary },
                      ]}
                    />
                  </Pressable>
                ))}
              </View>
            </View>
          ))}

          {/* Logout Button */}
          <View style={styles.logoutContainer}>
            <Button
              title="Sign Out"
              variant="outline"
              onPress={handleLogout}
              style={styles.logoutButton}
              textStyle={{ color: theme.colors.error }}
            />
          </View>

          {/* Version */}
          <ThemedText
            variant="tertiary"
            size="sm"
            style={styles.version}
          >
            Fern v1.0.0
          </ThemedText>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing["3xl"],
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  sectionContent: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
  },
  settingsItemContent: {
    flex: 1,
  },
  chevron: {
    width: 8,
    height: 8,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: "-45deg" }],
    marginLeft: spacing.sm,
  },
  logoutContainer: {
    marginTop: spacing.md,
  },
  logoutButton: {
    borderColor: "#EF4444",
  },
  version: {
    textAlign: "center",
    marginTop: spacing.xl,
  },
});
