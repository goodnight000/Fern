'use client';

import { cn } from '@/lib/utils';
import { MessageSquare } from 'lucide-react';

/**
 * Chat Interface Page Placeholder
 *
 * Phase 3 feature: AI-powered conversational interface.
 * This page will allow users to:
 * - Have natural conversations with Fern AI
 * - Get intelligent task and goal suggestions
 * - Process voice input for hands-free interaction
 * - Receive proactive insights and recommendations
 */
export default function ChatPage() {
  return (
    <div className="min-h-screen">
      {/* Page header */}
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary tracking-tight">
          Chat
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Talk with Fern AI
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
          <MessageSquare
            className="w-10 h-10 text-text-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        <h2 className="text-xl font-medium text-text-primary mb-2">
          Coming Soon
        </h2>

        <p className="text-sm text-text-secondary text-center max-w-md mb-4">
          Your personal AI assistant is being refined. Soon you will be able to
          have natural conversations, get intelligent suggestions, and manage
          your tasks through voice or text.
        </p>

        <div className="flex flex-col items-center gap-2 text-xs text-text-muted">
          <span>Planned features:</span>
          <ul className="list-disc list-inside space-y-1">
            <li>Natural language task creation</li>
            <li>Intelligent scheduling suggestions</li>
            <li>Voice input and processing</li>
            <li>Proactive insights and recommendations</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
