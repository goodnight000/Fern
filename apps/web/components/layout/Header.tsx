'use client';

import * as React from 'react';
import { Menu, X } from 'lucide-react';
import { FernLogo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface HeaderProps {
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  className?: string;
}

export function Header({
  sidebarOpen = false,
  onToggleSidebar,
  className,
}: HeaderProps) {
  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-40 flex items-center justify-between h-14 px-4 bg-bg-elevated border-b border-border-subtle lg:hidden',
        className
      )}
      role="banner"
    >
      {/* Hamburger menu button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleSidebar}
        className="h-10 w-10 text-text-primary hover:bg-surface-interactive"
        aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={sidebarOpen}
        aria-controls="mobile-sidebar"
      >
        {sidebarOpen ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Menu className="h-6 w-6" aria-hidden="true" />
        )}
      </Button>

      {/* Center logo */}
      <div className="flex items-center gap-2">
        <FernLogo size={28} className="shrink-0" />
        <span className="text-lg font-semibold tracking-tight text-text-primary">
          Fern
        </span>
      </div>

      {/* Spacer for balance */}
      <div className="w-10" aria-hidden="true" />
    </header>
  );
}

export default Header;
