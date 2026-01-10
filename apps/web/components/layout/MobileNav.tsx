'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Target, Users, MessageSquare, Settings, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItemConfig {
  href: string;
  label: string;
  icon: LucideIcon;
}

const mobileNavItems: NavItemConfig[] = [
  { href: '/dashboard', label: 'Today', icon: Home },
  { href: '/dashboard/goals', label: 'Goals', icon: Target },
  { href: '/dashboard/chat', label: 'Chat', icon: MessageSquare },
  { href: '/dashboard/network', label: 'Network', icon: Users },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export interface MobileNavProps {
  className?: string;
}

export function MobileNav({ className }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 bg-bg-elevated border-t border-border-subtle lg:hidden safe-area-inset-bottom',
        className
      )}
      role="navigation"
      aria-label="Mobile navigation"
    >
      <ul className="flex items-center justify-around h-16 px-2">
        {mobileNavItems.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);

          return (
            <li key={item.href} className="flex-1">
              <MobileNavItem {...item} active={isActive} />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

interface MobileNavItemProps extends NavItemConfig {
  active?: boolean;
}

function MobileNavItem({
  href,
  label,
  icon: Icon,
  active = false,
}: MobileNavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        'flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg transition-colors duration-normal ease-default',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated',
        'min-h-[44px]', // Touch target minimum
        active
          ? 'text-accent-primary'
          : 'text-text-muted hover:text-text-primary'
      )}
      aria-current={active ? 'page' : undefined}
    >
      <Icon
        className={cn(
          'h-5 w-5 shrink-0 transition-transform duration-fast',
          active && 'scale-110'
        )}
        aria-hidden="true"
      />
      <span
        className={cn(
          'text-[10px] font-medium leading-none',
          active ? 'text-accent-primary' : 'text-text-muted'
        )}
      >
        {label}
      </span>
    </Link>
  );
}

export default MobileNav;
