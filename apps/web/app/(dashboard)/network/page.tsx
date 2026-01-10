'use client';

import { cn } from '@/lib/utils';
import { Users } from 'lucide-react';

/**
 * Network Page Placeholder
 *
 * Phase 3 feature: Contacts list and relationship management.
 * This page will allow users to:
 * - View and manage their professional network
 * - Track relationship history and interactions
 * - Set follow-up reminders for contacts
 * - Integrate with external contact sources
 */
export default function NetworkPage() {
  return (
    <div className="min-h-screen">
      {/* Page header */}
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary tracking-tight">
          Network
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your professional relationships
        </p>
      </header>

      {/* Placeholder content */}
      <div className="flex flex-col items-center justify-center py-24">
        <div
          className={cn(
            'w-20 h-20 mb-6 rounded-full',
            'flex items-center justify-center',
            'bg-surface-secondary'
          )}
        >
          <Users
            className="w-10 h-10 text-text-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        <h2 className="text-xl font-medium text-text-primary mb-2">
          Coming Soon
        </h2>

        <p className="text-sm text-text-secondary text-center max-w-md mb-4">
          Your network hub is being built. Soon you will be able to manage contacts,
          track relationships, and set follow-up reminders all in one place.
        </p>

        <div className="flex flex-col items-center gap-2 text-xs text-text-muted">
          <span>Planned features:</span>
          <ul className="list-disc list-inside space-y-1">
            <li>Contact management and organization</li>
            <li>Relationship history tracking</li>
            <li>Follow-up reminders and scheduling</li>
            <li>Integration with external contact sources</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
