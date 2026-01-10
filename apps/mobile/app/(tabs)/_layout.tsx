import { Tabs } from "expo-router";
import { useColorScheme, View, StyleSheet } from "react-native";
import { colors } from "@/lib/theme";

// Simple icon components using Unicode symbols
function TabIcon({ name, color, size }: { name: string; color: string; size: number }) {
  const icons: Record<string, string> = {
    home: "\u2302", // House
    target: "\u25CE", // Bullseye
    message: "\u2709", // Envelope
    users: "\u263A", // Smiley (placeholder for users)
    cog: "\u2699", // Gear
  };

  return (
    <View style={[styles.iconContainer, { width: size, height: size }]}>
      <View style={styles.iconText}>
        {/* Using Text-based icons for simplicity - in production use @expo/vector-icons */}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const themeColors = isDark ? colors.dark : colors.light;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: themeColors.textTertiary,
        tabBarStyle: {
          backgroundColor: themeColors.background,
          borderTopColor: themeColors.border,
          borderTopWidth: 1,
          height: 85,
          paddingTop: 8,
          paddingBottom: 28,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Today",
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="calendar" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: "Goals",
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="target" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "Chat",
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="message" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="network"
        options={{
          title: "Network",
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="users" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="settings" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

// Simple SVG-like icons using View components
function TabBarIcon({ name, color }: { name: string; color: string }) {
  switch (name) {
    case "calendar":
      return (
        <View style={styles.iconWrapper}>
          <View style={[styles.calendarIcon, { borderColor: color }]}>
            <View style={[styles.calendarDot, { backgroundColor: color }]} />
          </View>
        </View>
      );
    case "target":
      return (
        <View style={styles.iconWrapper}>
          <View style={[styles.targetOuter, { borderColor: color }]}>
            <View style={[styles.targetInner, { borderColor: color }]}>
              <View style={[styles.targetCenter, { backgroundColor: color }]} />
            </View>
          </View>
        </View>
      );
    case "message":
      return (
        <View style={styles.iconWrapper}>
          <View style={[styles.messageIcon, { borderColor: color }]}>
            <View style={[styles.messageTail, { borderTopColor: color }]} />
          </View>
        </View>
      );
    case "users":
      return (
        <View style={styles.iconWrapper}>
          <View style={styles.usersContainer}>
            <View style={[styles.userCircle, { backgroundColor: color, left: 0 }]} />
            <View style={[styles.userCircle, { backgroundColor: color, left: 10 }]} />
          </View>
        </View>
      );
    case "settings":
      return (
        <View style={styles.iconWrapper}>
          <View style={[styles.settingsIcon, { borderColor: color }]}>
            <View style={[styles.settingsCenter, { backgroundColor: color }]} />
          </View>
        </View>
      );
    default:
      return <View style={styles.iconWrapper} />;
  }
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 20,
  },
  iconWrapper: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  // Calendar icon
  calendarIcon: {
    width: 20,
    height: 18,
    borderWidth: 2,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  // Target icon
  targetOuter: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  targetInner: {
    width: 14,
    height: 14,
    borderWidth: 2,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  targetCenter: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  // Message icon
  messageIcon: {
    width: 20,
    height: 16,
    borderWidth: 2,
    borderRadius: 8,
    position: "relative",
  },
  messageTail: {
    position: "absolute",
    bottom: -5,
    left: 4,
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 5,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  // Users icon
  usersContainer: {
    width: 24,
    height: 16,
    flexDirection: "row",
    position: "relative",
  },
  userCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    position: "absolute",
    top: 1,
  },
  // Settings icon
  settingsIcon: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsCenter: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
