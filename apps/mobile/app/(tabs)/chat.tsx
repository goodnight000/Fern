import { useState, useRef } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme, spacing, borderRadius } from "@/lib/theme";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const theme = useTheme();

  const handleSend = () => {
    if (!inputText.trim()) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const newMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");

    // Scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // TODO: Send to API and handle response
  };

  const handleVoicePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRecording(!isRecording);
    // TODO: Implement voice recording with expo-av
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText size="3xl" weight="bold">
            Chat
          </ThemedText>
          <ThemedText variant="secondary" size="sm">
            Talk to Fern about your goals and tasks
          </ThemedText>
        </View>

        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={100}
        >
          {/* Messages */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.length === 0 ? (
              <View style={styles.emptyChat}>
                <View
                  style={[
                    styles.welcomeCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <ThemedText size="lg" weight="semibold" style={styles.welcomeTitle}>
                    Welcome to Fern
                  </ThemedText>
                  <ThemedText variant="secondary" style={styles.welcomeText}>
                    I can help you manage your goals and tasks. Try asking me to:
                  </ThemedText>
                  <View style={styles.suggestions}>
                    <SuggestionChip
                      text="Add a task for today"
                      theme={theme}
                      onPress={() => setInputText("Add a task for today: ")}
                    />
                    <SuggestionChip
                      text="What should I focus on?"
                      theme={theme}
                      onPress={() => setInputText("What should I focus on today?")}
                    />
                    <SuggestionChip
                      text="Review my weekly goals"
                      theme={theme}
                      onPress={() => setInputText("Review my weekly goals")}
                    />
                  </View>
                </View>
              </View>
            ) : (
              messages.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.messageBubble,
                    message.role === "user"
                      ? styles.userMessage
                      : styles.assistantMessage,
                    {
                      backgroundColor:
                        message.role === "user"
                          ? theme.colors.primary
                          : theme.colors.surface,
                    },
                  ]}
                >
                  <ThemedText
                    style={
                      message.role === "user" ? { color: "#FFFFFF" } : undefined
                    }
                  >
                    {message.content}
                  </ThemedText>
                </View>
              ))
            )}
          </ScrollView>

          {/* Input Area */}
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: theme.colors.background,
                borderTopColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.colors.text }]}
                placeholder="Message Fern..."
                placeholderTextColor={theme.colors.textTertiary}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={1000}
              />
              {inputText.trim() ? (
                <Pressable onPress={handleSend} style={styles.sendButton}>
                  <View
                    style={[
                      styles.sendIcon,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  >
                    <View style={styles.sendArrow} />
                  </View>
                </Pressable>
              ) : (
                <Pressable
                  onPress={handleVoicePress}
                  style={[
                    styles.voiceButton,
                    isRecording && {
                      backgroundColor: theme.colors.error + "20",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.micIcon,
                      {
                        backgroundColor: isRecording
                          ? theme.colors.error
                          : theme.colors.primary,
                      },
                    ]}
                  />
                </Pressable>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

function SuggestionChip({
  text,
  theme,
  onPress,
}: {
  text: string;
  theme: ReturnType<typeof useTheme>;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={[
        styles.suggestionChip,
        {
          borderColor: theme.colors.border,
        },
      ]}
    >
      <ThemedText size="sm" variant="secondary">
        {text}
      </ThemedText>
    </Pressable>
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
  keyboardView: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  emptyChat: {
    flex: 1,
    justifyContent: "center",
    paddingTop: spacing.xl,
  },
  welcomeCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
  },
  welcomeTitle: {
    marginBottom: spacing.sm,
  },
  welcomeText: {
    marginBottom: spacing.md,
  },
  suggestions: {
    gap: spacing.sm,
  },
  suggestionChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  messageBubble: {
    maxWidth: "80%",
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  userMessage: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  assistantMessage: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  inputContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingTop: 4,
    paddingBottom: 4,
  },
  sendButton: {
    marginLeft: spacing.sm,
    padding: 4,
  },
  sendIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  sendArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 10,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#FFFFFF",
    transform: [{ rotate: "90deg" }],
  },
  voiceButton: {
    marginLeft: spacing.sm,
    padding: 8,
    borderRadius: 20,
  },
  micIcon: {
    width: 16,
    height: 24,
    borderRadius: 8,
  },
});
