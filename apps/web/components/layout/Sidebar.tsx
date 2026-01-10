'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Target,
  Users,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { FernLogo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/layout/UserMenu';
import { cn } from '@/lib/utils';

export interface SidebarProps {
  /**
   * Whether the sidebar is in collapsed state
   * @default false
   */
  collapsed?: boolean;
  /**
   * Callback when collapsed state changes
   */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * Additional CSS classes
   */
  className?: string;
}

interface NavItemConfig {
  href: string;
  label: string;
  icon: LucideIcon;
}

const navItems: NavItemConfig[] = [
  { href: '/today', label: 'Today', icon: Home },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/network', label: 'Network', icon: Users },
  { href: '/chat', label: 'Chat', icon: MessageSquare },
];

const bottomNavItems: NavItemConfig[] = [
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  collapsed = false,
  onCollapsedChange,
  className,
}: SidebarProps) {
  const pathname = usePathname();

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && !collapsed) {
        onCollapsedChange?.(true);
      } else if (e.key === 'ArrowRight' && collapsed) {
        onCollapsedChange?.(false);
      }
    },
    [collapsed, onCollapsedChange]
  );

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-bg-elevated border-r border-border-subtle transition-all duration-slow ease-smooth',
        collapsed ? 'w-[64px]' : 'w-[260px]',
        className
      )}
      onKeyDown={handleKeyDown}
      aria-label="Sidebar"
    >
      {/* Logo Section */}
      <div
        className={cn(
          'flex items-center h-16 border-b border-border-subtle shrink-0',
          collapsed ? 'justify-center px-3' : 'justify-between px-4'
        )}
      >
        <Link
          href="/today"
          className={cn(
            'flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated rounded-lg',
            collapsed ? 'p-1' : 'p-1'
          )}
          aria-label="Fern - Go to dashboard"
        >
          <FernLogo size={32} className="shrink-0" />
          {!collapsed && (
            <span className="text-xl font-semibold tracking-tight text-text-primary">
              Fern
            </span>
          )}
        </Link>

        {!collapsed && onCollapsedChange && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onCollapsedChange(true)}
            className="h-8 w-8 text-text-muted hover:text-text-primary hover:bg-surface-interactive"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto" aria-label="Primary navigation">
        <ul className={cn('space-y-1', collapsed ? 'px-2' : 'px-3')}>
          {navItems.map((item) => (
            <li key={item.href}>
              <NavItem
                {...item}
                active={
                  item.href === '/today'
                    ? pathname === '/today' || pathname === '/'
                    : pathname.startsWith(item.href)
                }
                collapsed={collapsed}
              />
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className={cn('border-t border-border-subtle py-4', collapsed ? 'px-2' : 'px-3')}>
        <nav aria-label="Secondary navigation">
          <ul className="space-y-1">
            {bottomNavItems.map((item) => (
              <li key={item.href}>
                <NavItem
                  {...item}
                  active={pathname.startsWith(item.href)}
                  collapsed={collapsed}
                />
              </li>
            ))}
          </ul>
        </nav>

        {/* User Menu */}
        <UserMenu collapsed={collapsed} className="mt-4" />

        {/* Expand button when collapsed */}
        {collapsed && onCollapsedChange && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onCollapsedChange(false)}
            className="w-full h-10 mt-2 text-text-muted hover:text-text-primary hover:bg-surface-interactive"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </aside>
  );
}

interface NavItemProps extends NavItemConfig {
  active?: boolean;
  collapsed?: boolean;
}

function NavItem({ href, label, icon: Icon, active = false, collapsed = false }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-normal ease-default',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated',
        collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
        active
          ? 'bg-accent-primary-muted text-accent-primary'
          : 'text-text-secondary hover:text-text-primary hover:bg-bg-subtle'
      )}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? label : undefined}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}

export default Sidebar;
