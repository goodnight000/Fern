'use client';

import * as React from 'react';

// Context for managing the right panel in dashboard layout
interface RightPanelContextValue {
  rightPanel: React.ReactNode | null;
  setRightPanel: (panel: React.ReactNode | null) => void;
}

export const RightPanelContext = React.createContext<RightPanelContextValue | null>(null);

/**
 * Hook to access and control the right panel in the dashboard layout.
 * Use this to show a detail panel when a task or item is selected.
 *
 * @example
 * ```tsx
 * const { setRightPanel } = useRightPanel();
 *
 * // Show a panel
 * setRightPanel(<TaskDetails task={selectedTask} />);
 *
 * // Hide the panel
 * setRightPanel(null);
 * ```
 */
export function useRightPanel() {
  const context = React.useContext(RightPanelContext);
  if (!context) {
    throw new Error('useRightPanel must be used within DashboardLayout');
  }
  return context;
}

interface RightPanelProviderProps {
  children: React.ReactNode;
}

export function RightPanelProvider({ children }: RightPanelProviderProps) {
  const [rightPanel, setRightPanel] = React.useState<React.ReactNode | null>(null);

  const value = React.useMemo(
    () => ({ rightPanel, setRightPanel }),
    [rightPanel]
  );

  return (
    <RightPanelContext.Provider value={value}>
      {children}
    </RightPanelContext.Provider>
  );
}
