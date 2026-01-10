import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { ChatMessage, AgentActionSummary } from '@fern/shared';

/**
 * Chat message with local-only fields for optimistic updates
 */
export interface LocalChatMessage extends Omit<ChatMessage, 'id' | 'user_id' | 'created_at'> {
  id: string;
  user_id?: string;
  created_at: string;
  // Local-only fields
  isOptimistic?: boolean;
  isError?: boolean;
  errorMessage?: string;
}

/**
 * Input mode for the chat
 */
export type ChatInputMode = 'text' | 'voice';

/**
 * Chat loading states
 */
export interface ChatLoadingState {
  // True while fetching message history
  isLoadingHistory: boolean;
  // True while sending a message and waiting for response
  isSendingMessage: boolean;
  // True while the AI is generating a response (streaming)
  isGenerating: boolean;
  // True while processing voice input
  isRecording: boolean;
  isTranscribing: boolean;
}

/**
 * Chat Store State Interface
 */
export interface ChatState {
  // Messages
  messages: LocalChatMessage[];

  // Current input
  inputValue: string;
  inputMode: ChatInputMode;

  // Loading states
  loading: ChatLoadingState;

  // Error state
  error: string | null;

  // Streaming state for AI responses
  streamingMessageId: string | null;
  streamingContent: string;

  // Context for the AI (actions it can take)
  pendingActions: AgentActionSummary[];

  // Session state
  sessionId: string | null;

  // UI state
  isMinimized: boolean;
  hasUnreadMessages: boolean;
}

/**
 * Chat Store Actions Interface
 */
export interface ChatActions {
  // Message management
  setMessages: (messages: LocalChatMessage[]) => void;
  addMessage: (message: LocalChatMessage) => void;
  addOptimisticMessage: (content: string) => string;
  confirmMessage: (optimisticId: string, confirmedMessage: LocalChatMessage) => void;
  markMessageAsError: (messageId: string, errorMessage: string) => void;
  removeMessage: (messageId: string) => void;
  clearMessages: () => void;

  // Input management
  setInputValue: (value: string) => void;
  setInputMode: (mode: ChatInputMode) => void;
  clearInput: () => void;

  // Loading state management
  setLoadingHistory: (loading: boolean) => void;
  setSendingMessage: (sending: boolean) => void;
  setIsGenerating: (generating: boolean) => void;
  setIsRecording: (recording: boolean) => void;
  setIsTranscribing: (transcribing: boolean) => void;

  // Error management
  setError: (error: string | null) => void;
  clearError: () => void;

  // Streaming management
  startStreaming: (messageId: string) => void;
  appendStreamingContent: (content: string) => void;
  finalizeStreaming: () => void;

  // Actions management
  setPendingActions: (actions: AgentActionSummary[]) => void;
  clearPendingActions: () => void;

  // Session management
  setSessionId: (sessionId: string | null) => void;

  // UI state management
  setMinimized: (minimized: boolean) => void;
  toggleMinimized: () => void;
  markAsRead: () => void;

  // Reset
  resetChat: () => void;
}

/**
 * Combined Chat Store Type
 */
export type ChatStore = ChatState & ChatActions;

/**
 * Default loading state
 */
const defaultLoadingState: ChatLoadingState = {
  isLoadingHistory: false,
  isSendingMessage: false,
  isGenerating: false,
  isRecording: false,
  isTranscribing: false,
};

/**
 * Default chat state
 */
const defaultChatState: ChatState = {
  messages: [],
  inputValue: '',
  inputMode: 'text',
  loading: defaultLoadingState,
  error: null,
  streamingMessageId: null,
  streamingContent: '',
  pendingActions: [],
  sessionId: null,
  isMinimized: false,
  hasUnreadMessages: false,
};

/**
 * Generate a temporary ID for optimistic updates
 */
const generateTempId = () => `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

/**
 * Chat Store
 *
 * Manages all chat-related state including:
 * - Message history
 * - Input state (text and voice modes)
 * - Loading and streaming states
 * - Optimistic updates for messages
 * - AI agent actions
 *
 * This store is intentionally NOT persisted as chat history
 * should be loaded from the server on each session.
 */
export const useChatStore = create<ChatStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      ...defaultChatState,

      // Message management
      setMessages: (messages) =>
        set({ messages }, false, 'chat/setMessages'),

      addMessage: (message) =>
        set(
          (state) => ({
            messages: [...state.messages, message],
            hasUnreadMessages: state.isMinimized,
          }),
          false,
          'chat/addMessage'
        ),

      addOptimisticMessage: (content) => {
        const tempId = generateTempId();
        const optimisticMessage: LocalChatMessage = {
          id: tempId,
          role: 'user',
          content,
          metadata: null,
          created_at: new Date().toISOString(),
          isOptimistic: true,
        };
        set(
          (state) => ({
            messages: [...state.messages, optimisticMessage],
          }),
          false,
          'chat/addOptimisticMessage'
        );
        return tempId;
      },

      confirmMessage: (optimisticId, confirmedMessage) =>
        set(
          (state) => ({
            messages: state.messages.map((msg) =>
              msg.id === optimisticId
                ? { ...confirmedMessage, isOptimistic: false }
                : msg
            ),
          }),
          false,
          'chat/confirmMessage'
        ),

      markMessageAsError: (messageId, errorMessage) =>
        set(
          (state) => ({
            messages: state.messages.map((msg) =>
              msg.id === messageId
                ? { ...msg, isError: true, errorMessage }
                : msg
            ),
          }),
          false,
          'chat/markMessageAsError'
        ),

      removeMessage: (messageId) =>
        set(
          (state) => ({
            messages: state.messages.filter((msg) => msg.id !== messageId),
          }),
          false,
          'chat/removeMessage'
        ),

      clearMessages: () =>
        set({ messages: [] }, false, 'chat/clearMessages'),

      // Input management
      setInputValue: (value) =>
        set({ inputValue: value }, false, 'chat/setInputValue'),

      setInputMode: (mode) =>
        set({ inputMode: mode }, false, 'chat/setInputMode'),

      clearInput: () =>
        set({ inputValue: '' }, false, 'chat/clearInput'),

      // Loading state management
      setLoadingHistory: (loading) =>
        set(
          (state) => ({
            loading: { ...state.loading, isLoadingHistory: loading },
          }),
          false,
          'chat/setLoadingHistory'
        ),

      setSendingMessage: (sending) =>
        set(
          (state) => ({
            loading: { ...state.loading, isSendingMessage: sending },
          }),
          false,
          'chat/setSendingMessage'
        ),

      setIsGenerating: (generating) =>
        set(
          (state) => ({
            loading: { ...state.loading, isGenerating: generating },
          }),
          false,
          'chat/setIsGenerating'
        ),

      setIsRecording: (recording) =>
        set(
          (state) => ({
            loading: { ...state.loading, isRecording: recording },
          }),
          false,
          'chat/setIsRecording'
        ),

      setIsTranscribing: (transcribing) =>
        set(
          (state) => ({
            loading: { ...state.loading, isTranscribing: transcribing },
          }),
          false,
          'chat/setIsTranscribing'
        ),

      // Error management
      setError: (error) =>
        set({ error }, false, 'chat/setError'),

      clearError: () =>
        set({ error: null }, false, 'chat/clearError'),

      // Streaming management
      startStreaming: (messageId) =>
        set(
          {
            streamingMessageId: messageId,
            streamingContent: '',
          },
          false,
          'chat/startStreaming'
        ),

      appendStreamingContent: (content) =>
        set(
          (state) => ({
            streamingContent: state.streamingContent + content,
          }),
          false,
          'chat/appendStreamingContent'
        ),

      finalizeStreaming: () => {
        const { streamingMessageId, streamingContent, messages } = get();
        if (streamingMessageId) {
          const updatedMessages = messages.map((msg) =>
            msg.id === streamingMessageId
              ? { ...msg, content: streamingContent }
              : msg
          );
          set(
            {
              messages: updatedMessages,
              streamingMessageId: null,
              streamingContent: '',
            },
            false,
            'chat/finalizeStreaming'
          );
        }
      },

      // Actions management
      setPendingActions: (actions) =>
        set({ pendingActions: actions }, false, 'chat/setPendingActions'),

      clearPendingActions: () =>
        set({ pendingActions: [] }, false, 'chat/clearPendingActions'),

      // Session management
      setSessionId: (sessionId) =>
        set({ sessionId }, false, 'chat/setSessionId'),

      // UI state management
      setMinimized: (minimized) =>
        set({ isMinimized: minimized }, false, 'chat/setMinimized'),

      toggleMinimized: () =>
        set(
          (state) => ({
            isMinimized: !state.isMinimized,
            hasUnreadMessages: state.isMinimized ? false : state.hasUnreadMessages,
          }),
          false,
          'chat/toggleMinimized'
        ),

      markAsRead: () =>
        set({ hasUnreadMessages: false }, false, 'chat/markAsRead'),

      // Reset
      resetChat: () =>
        set(defaultChatState, false, 'chat/resetChat'),
    }),
    { name: 'ChatStore' }
  )
);

/**
 * Selector hooks for better performance
 */

// Messages selectors
export const useChatMessages = () => useChatStore((state) => state.messages);
export const useLastMessage = () =>
  useChatStore((state) => state.messages[state.messages.length - 1]);

// Input selectors
export const useChatInput = () =>
  useChatStore((state) => ({
    value: state.inputValue,
    mode: state.inputMode,
  }));

// Loading selectors
export const useChatLoading = () => useChatStore((state) => state.loading);
export const useIsChatBusy = () =>
  useChatStore(
    (state) =>
      state.loading.isSendingMessage ||
      state.loading.isGenerating ||
      state.loading.isTranscribing
  );

// Streaming selectors
export const useChatStreaming = () =>
  useChatStore((state) => ({
    messageId: state.streamingMessageId,
    content: state.streamingContent,
    isStreaming: state.streamingMessageId !== null,
  }));

// Error selector
export const useChatError = () => useChatStore((state) => state.error);

// UI state selectors
export const useIsChatMinimized = () => useChatStore((state) => state.isMinimized);
export const useHasUnreadMessages = () => useChatStore((state) => state.hasUnreadMessages);
