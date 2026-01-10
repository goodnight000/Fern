/**
 * Zustand stores for client-side state management
 *
 * @fern/web stores
 */

// UI Store - Sidebar, theme, modals, focus mode
export {
  useUIStore,
  useSidebarCollapsed,
  useSidebarWidth,
  useTheme,
  useModal,
  useIsModalOpen,
  useFocusMode,
  useCommandPaletteOpen,
  type UIState,
  type UIActions,
  type UIStore,
  type Theme,
  type ModalId,
  type ModalState,
} from './ui-store';

// Theme Store - Enhanced theme management with system preference support
export {
  useThemeStore,
  useTheme as useThemeEnhanced,
  getSystemTheme,
  resolveTheme,
  type Theme as ThemeMode,
  type ResolvedTheme,
} from './theme-store';

// Chat Store - Messages, input, streaming, loading states
export {
  useChatStore,
  useChatMessages,
  useLastMessage,
  useChatInput,
  useChatLoading,
  useIsChatBusy,
  useChatStreaming,
  useChatError,
  useIsChatMinimized,
  useHasUnreadMessages,
  type ChatState,
  type ChatActions,
  type ChatStore,
  type LocalChatMessage,
  type ChatInputMode,
  type ChatLoadingState,
} from './chat-store';
