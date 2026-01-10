'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MobileNav } from '@/components/layout/MobileNav';
import { RightPanelContext } from '@/components/layout/RightPanelContext';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { useUIStore } from '@/stores/ui-store';
import { cn } from '@/lib/utils';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Use Zustand store for sidebar collapsed state (handles hydration safely via persist middleware)
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useUIStore((state) => state.setSidebarCollapsed);

  // Local state for mobile sidebar and right panel (no persistence needed)
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [rightPanel, setRightPanel] = React.useState<React.ReactNode | null>(null);

  // Track hydration to prevent flash of incorrect sidebar state
  const [isHydrated, setIsHydrated] = React.useState(false);
  React.useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Close mobile sidebar on route change
  React.useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Close sidebar on escape key
  React.useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Calculate sidebar width for responsive layout
  // Use default expanded width during SSR/hydration to prevent layout shift
  const sidebarWidth = isHydrated && sidebarCollapsed ? 64 : 260;

  const rightPanelContextValue = React.useMemo(
    () => ({ rightPanel, setRightPanel }),
    [rightPanel]
  );

  return (
    <RightPanelContext.Provider value={rightPanelContextValue}>
      <div className="flex min-h-screen bg-bg-base" data-theme="dark">
        {/* Skip navigation link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-accent-primary focus:text-white focus:rounded-lg focus:outline-none"
        >
          Skip to main content
        </a>

        {/* Mobile Header */}
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Mobile backdrop overlay */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-normal"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar - Desktop (fixed) and Mobile (overlay) */}
        <div
          id="mobile-sidebar"
          className={cn(
            'fixed inset-y-0 left-0 z-50 transition-transform duration-slow ease-smooth lg:translate-x-0',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <Sidebar
            collapsed={isHydrated ? sidebarCollapsed : false}
            onCollapsedChange={setSidebarCollapsed}
            className="h-full"
          />
        </div>

        {/* Main content area */}
        <div
          className={cn(
            'flex-1 min-h-screen transition-all duration-slow ease-smooth',
            // Add left margin for desktop sidebar
            'lg:ml-[var(--sidebar-width)]',
            // Add padding for mobile header and bottom nav
            'pt-14 pb-16 lg:pt-0 lg:pb-0'
          )}
          style={
            {
              '--sidebar-width': `${sidebarWidth}px`,
            } as React.CSSProperties
          }
        >
          <div className="flex min-h-full">
            {/* Main content zone */}
            <main
              id="main-content"
              className={cn(
                'flex-1 min-h-full',
                // Center content with max-width and generous margins
                'px-4 py-6 lg:px-8 lg:py-8',
                // Add right padding when right panel is present
                rightPanel && 'lg:pr-0'
              )}
              tabIndex={-1}
            >
              <div className="mx-auto max-w-lg w-full">
                <ErrorBoundary>
                  {children}
                </ErrorBoundary>
              </div>
            </main>

            {/* Optional right panel zone (320px) */}
            {rightPanel && (
              <aside
                className="hidden lg:block w-80 shrink-0 border-l border-border-subtle bg-bg-surface"
                role="complementary"
                aria-label="Details panel"
              >
                <div className="sticky top-0 h-screen overflow-y-auto p-6">
                  {rightPanel}
                </div>
              </aside>
            )}
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileNav />
      </div>
    </RightPanelContext.Provider>
  );
}
