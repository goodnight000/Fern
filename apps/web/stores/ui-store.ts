import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

/**
 * Theme options for the application
 */
export type Theme = 'light' | 'dark' | 'system';

/**
 * Modal identifiers for tracking open modals
 * Add new modal IDs here as the application grows
 */
export type ModalId =
  | 'create-task'
  | 'edit-task'
  | 'create-goal'
  | 'edit-goal'
  | 'create-contact'
  | 'edit-contact'
  | 'settings'
  | 'keyboard-shortcuts'
  | 'quick-add'
  | 'confirm-delete';

/**
 * Modal state with optional context data
 */
export interface ModalState {
  isOpen: boolean;
  data?: Record<string, unknown>;
}

/**
 * UI Store State Interface
 */
export interface UIState {
  // Sidebar state
  sidebarCollapsed: boolean;
  sidebarWidth: number;

  // Theme
  theme: Theme;

  // Mobile navigation
  mobileNavOpen: boolean;

  // Modals - using a Map-like structure for flexibility
  modals: Record<ModalId, ModalState>;

  // Command palette / Quick actions
  commandPaletteOpen: boolean;

  // Focus mode (hides distractions)
  focusModeEnabled: boolean;

  // Notification panel
  notificationPanelOpen: boolean;
}

/**
 * UI Store Actions Interface
 */
export interface UIActions {
  // Sidebar actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarWidth: (width: number) => void;

  // Theme actions
  setTheme: (theme: Theme) => void;

  // Mobile navigation actions
  toggleMobileNav: () => void;
  setMobileNavOpen: (open: boolean) => void;

  // Modal actions
  openModal: (modalId: ModalId, data?: Record<string, unknown>) => void;
  closeModal: (modalId: ModalId) => void;
  toggleModal: (modalId: ModalId) => void;
  closeAllModals: () => void;
  getModalData: (modalId: ModalId) => Record<string, unknown> | undefined;

  // Command palette actions
  toggleCommandPalette: () => void;
  setCommandPaletteOpen: (open: boolean) => void;

  // Focus mode actions
  toggleFocusMode: () => void;
  setFocusModeEnabled: (enabled: boolean) => void;

  // Notification panel actions
  toggleNotificationPanel: () => void;
  setNotificationPanelOpen: (open: boolean) => void;

  // Reset to defaults
  resetUIState: () => void;
}

/**
 * Combined UI Store Type
 */
export type UIStore = UIState & UIActions;

/**
 * Default modal state factory
 */
const createDefaultModalState = (): Record<ModalId, ModalState> => ({
  'create-task': { isOpen: false },
  'edit-task': { isOpen: false },
  'create-goal': { isOpen: false },
  'edit-goal': { isOpen: false },
  'create-contact': { isOpen: false },
  'edit-contact': { isOpen: false },
  'settings': { isOpen: false },
  'keyboard-shortcuts': { isOpen: false },
  'quick-add': { isOpen: false },
  'confirm-delete': { isOpen: false },
});

/**
 * Default UI state
 */
const defaultUIState: UIState = {
  sidebarCollapsed: false,
  sidebarWidth: 256,
  theme: 'system',
  mobileNavOpen: false,
  modals: createDefaultModalState(),
  commandPaletteOpen: false,
  focusModeEnabled: false,
  notificationPanelOpen: false,
};

/**
 * UI Store
 *
 * Manages all client-side UI state including:
 * - Sidebar collapse state and width
 * - Theme preferences (light/dark/system)
 * - Modal open/close states with data
 * - Command palette visibility
 * - Focus mode for distraction-free work
 * - Mobile navigation state
 *
 * Uses persist middleware to save preferences to localStorage
 * Uses devtools middleware for Redux DevTools integration
 */
export const useUIStore = create<UIStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        ...defaultUIState,

        // Sidebar actions
        toggleSidebar: () =>
          set(
            (state) => ({ sidebarCollapsed: !state.sidebarCollapsed }),
            false,
            'ui/toggleSidebar'
          ),

        setSidebarCollapsed: (collapsed) =>
          set({ sidebarCollapsed: collapsed }, false, 'ui/setSidebarCollapsed'),

        setSidebarWidth: (width) =>
          set({ sidebarWidth: width }, false, 'ui/setSidebarWidth'),

        // Theme actions
        setTheme: (theme) =>
          set({ theme }, false, 'ui/setTheme'),

        // Mobile navigation actions
        toggleMobileNav: () =>
          set(
            (state) => ({ mobileNavOpen: !state.mobileNavOpen }),
            false,
            'ui/toggleMobileNav'
          ),

        setMobileNavOpen: (open) =>
          set({ mobileNavOpen: open }, false, 'ui/setMobileNavOpen'),

        // Modal actions
        openModal: (modalId, data) =>
          set(
            (state) => ({
              modals: {
                ...state.modals,
                [modalId]: { isOpen: true, data },
              },
            }),
            false,
            `ui/openModal/${modalId}`
          ),

        closeModal: (modalId) =>
          set(
            (state) => ({
              modals: {
                ...state.modals,
                [modalId]: { isOpen: false, data: undefined },
              },
            }),
            false,
            `ui/closeModal/${modalId}`
          ),

        toggleModal: (modalId) =>
          set(
            (state) => ({
              modals: {
                ...state.modals,
                [modalId]: {
                  isOpen: !state.modals[modalId]?.isOpen,
                  data: state.modals[modalId]?.data,
                },
              },
            }),
            false,
            `ui/toggleModal/${modalId}`
          ),

        closeAllModals: () =>
          set(
            { modals: createDefaultModalState() },
            false,
            'ui/closeAllModals'
          ),

        getModalData: (modalId) => get().modals[modalId]?.data,

        // Command palette actions
        toggleCommandPalette: () =>
          set(
            (state) => ({ commandPaletteOpen: !state.commandPaletteOpen }),
            false,
            'ui/toggleCommandPalette'
          ),

        setCommandPaletteOpen: (open) =>
          set({ commandPaletteOpen: open }, false, 'ui/setCommandPaletteOpen'),

        // Focus mode actions
        toggleFocusMode: () =>
          set(
            (state) => ({ focusModeEnabled: !state.focusModeEnabled }),
            false,
            'ui/toggleFocusMode'
          ),

        setFocusModeEnabled: (enabled) =>
          set({ focusModeEnabled: enabled }, false, 'ui/setFocusModeEnabled'),

        // Notification panel actions
        toggleNotificationPanel: () =>
          set(
            (state) => ({ notificationPanelOpen: !state.notificationPanelOpen }),
            false,
            'ui/toggleNotificationPanel'
          ),

        setNotificationPanelOpen: (open) =>
          set({ notificationPanelOpen: open }, false, 'ui/setNotificationPanelOpen'),

        // Reset to defaults
        resetUIState: () =>
          set(defaultUIState, false, 'ui/resetUIState'),
      }),
      {
        name: 'fern-ui-store',
        // Only persist certain fields to localStorage
        partialize: (state) => ({
          sidebarCollapsed: state.sidebarCollapsed,
          sidebarWidth: state.sidebarWidth,
          theme: state.theme,
          focusModeEnabled: state.focusModeEnabled,
        }),
      }
    ),
    { name: 'UIStore' }
  )
);

/**
 * Selector hooks for better performance
 * Use these instead of selecting from the full store when possible
 */

// Sidebar selectors
export const useSidebarCollapsed = () => useUIStore((state) => state.sidebarCollapsed);
export const useSidebarWidth = () => useUIStore((state) => state.sidebarWidth);

// Theme selectors
export const useTheme = () => useUIStore((state) => state.theme);

// Modal selectors
export const useModal = (modalId: ModalId) =>
  useUIStore((state) => state.modals[modalId]);
export const useIsModalOpen = (modalId: ModalId) =>
  useUIStore((state) => state.modals[modalId]?.isOpen ?? false);

// Focus mode selector
export const useFocusMode = () => useUIStore((state) => state.focusModeEnabled);

// Command palette selector
export const useCommandPaletteOpen = () =>
  useUIStore((state) => state.commandPaletteOpen);
