'use client';

import { cn } from '@/lib/utils';
import { UserCircle } from 'lucide-react';

/**
 * Contact Detail Page Placeholder
 *
 * Phase 3 feature: Individual contact view and management.
 * This page will allow users to:
 * - View detailed contact information
 * - See relationship history and past interactions
 * - Add notes and set follow-up reminders
 * - Link contacts to tasks and goals
 */
export default function ContactDetailPage() {
  return (
    <div className="min-h-screen">
      {/* Page header */}
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary tracking-tight">
          Contact Details
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          View and manage contact information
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
          <UserCircle
            className="w-10 h-10 text-text-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        <h2 className="text-xl font-medium text-text-primary mb-2">
          Coming Soon
        </h2>

        <p className="text-sm text-text-secondary text-center max-w-md mb-4">
          Contact profiles are being developed. Soon you will be able to view
          detailed information, track interactions, and manage relationships
          with individual contacts.
        </p>

        <div className="flex flex-col items-center gap-2 text-xs text-text-muted">
          <span>Planned features:</span>
          <ul className="list-disc list-inside space-y-1">
            <li>Contact profile and details</li>
            <li>Interaction history timeline</li>
            <li>Notes and follow-up reminders</li>
            <li>Linked tasks and goals</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
