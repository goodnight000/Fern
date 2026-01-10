# Fern - AI Agent Context

## What Is This Project

Fern is a psychology-powered task intelligence system for overwhelmed high-performers. It uses AI to classify tasks as Signal (high-impact) or Noise (low-impact), applies behavioral science to daily planning, and maintains a relationship database with semantic search.

## Tech Stack

- **Monorepo**: Turborepo + pnpm workspaces
- **Web**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Mobile**: Expo (React Native), Expo Router, NativeWind
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **AI**: OpenRouter API (multi-model), vector embeddings (pgvector)
- **State**: Zustand, TanStack Query
- **Testing**: Vitest (web), Jest (mobile), Playwright (E2E)

## Project Structure

```
apps/
  web/          # Next.js web app
  mobile/       # Expo mobile app
packages/
  shared/       # Shared types, utils, validation schemas
  api-client/   # API client wrapper
  ai/           # AI agent pipeline, prompts, embeddings
supabase/       # Migrations, seed data, edge functions
```

## How To Work Here

### Commands
- `pnpm dev` - Start all apps in development
- `pnpm build` - Build all packages and apps
- `pnpm test` - Run all tests
- `pnpm lint` - Lint all code
- `pnpm typecheck` - TypeScript type checking

### Key Patterns
- API routes live in `apps/web/app/api/`
- Shared types go in `packages/shared/types/`
- Validation schemas use Zod in `packages/shared/src/utils/schemas.ts`
- Security utilities in `apps/web/lib/api/` (rate limiting, input sanitization)
- AI agent logic in `packages/ai/agent/`

### When Modifying
- Always run `pnpm typecheck` before committing
- New API routes need Zod validation and RLS policy updates
- AI prompts should be tested against the evaluation dataset
- Security-sensitive code requires review with `/security-sast` skill

## Key Documentation

Review these when relevant to your task:
- `IMPLEMENTATION_ROADMAP.md` - Phase-by-phase development plan with exit criteria
- `PRODUCT_BLUEPRINT.md` - Product requirements and user psychology
- `TECHNICAL_SPEC.md` - Detailed technical specifications
- `DESIGN_SYSTEM.md` - UI/UX design tokens and patterns
- `SECURITY_IMPLEMENTATION_SUMMARY.md` - Security architecture and patterns

## Current Development Phase

**Phase**: Web App Core UI (Phase 3) ✅ COMPLETE
**Focus**: Dashboard layout, Today View, Goals Navigator, Task Management
**Last Updated**: January 10, 2026

---

## Phase 3 Component Patterns

### State Management
- **Server State**: TanStack Query with React Query hooks in `apps/web/hooks/`
  - `use-tasks.ts` - Task CRUD with optimistic updates
  - `use-goals.ts` - Goals with hierarchy queries
  - `use-daily-plan.ts` - Daily plan management
  - `use-domains.ts` - Domain CRUD
- **Client State**: Zustand stores in `apps/web/stores/`
  - `ui-store.ts` - Sidebar, modals, UI preferences
  - `theme-store.ts` - Dark/light/system theme
  - `chat-store.ts` - Chat message state

### Layout Components (`apps/web/components/layout/`)
- `Sidebar.tsx` - Collapsible navigation (64px/260px)
- `Header.tsx` - Mobile header with hamburger
- `MobileNav.tsx` - Bottom navigation for mobile
- `UserMenu.tsx` - Profile dropdown with logout

### Task Components (`apps/web/components/tasks/`)
- `SignalTaskCard.tsx` - High-impact task display with shimmer
- `NoiseTaskCard.tsx` - Low-impact/deferred tasks
- `NoiseDrawer.tsx` - Collapsible noise section
- `QuickCapture.tsx` - Task input with shortcuts (!r, !g, !q, !d)
- `TaskEditModal.tsx` - Full task editor modal
- `DailyProgress.tsx` - Circular/linear progress
- `CompletionAnimation.tsx` - Task completion animation
- `TaskCheckbox.tsx` - Animated checkbox

### Goal Components (`apps/web/components/goals/`)
- `GoalCard.tsx` - Goal display with progress
- `GoalProgress.tsx` - Progress bar
- `HorizonTabs.tsx` - Yearly/Monthly/Weekly tabs
- `GoalHeader.tsx` - Editable goal header
- `ChildGoalsList.tsx` - Nested goals
- `LinkedTasksList.tsx` - Tasks linked to goal
- `WizardProgress.tsx` - Multi-step indicator
- `HorizonSelector.tsx` / `DomainSelector.tsx` / `ParentGoalSelector.tsx` - Form selectors

### Pages (`apps/web/app/(dashboard)/`)
- `today/page.tsx` - Today View with Signal/Noise separation, J/K navigation
- `goals/page.tsx` - Goals list with horizon tabs
- `goals/[id]/page.tsx` - Goal detail with linked tasks
- `goals/new/page.tsx` - 4-step goal creation wizard
- `settings/page.tsx` - User preferences
- `network/page.tsx` - Contacts placeholder
- `chat/page.tsx` - Chat placeholder

### UI Conventions

**Keyboard Shortcuts**
- `N` - Open quick capture
- `J/K` - Navigate tasks
- `Enter` - Expand selected task
- `Escape` - Close modals/drawers

**Dopamine Tag Shortcuts** (in quick capture)
- `!r` - Rewarding
- `!g` - Grind
- `!q` - Quick Win
- `!d` - Deep Work

**CSS Design Tokens** (use these instead of hardcoded colors)
- `--accent-primary` / `--accent-signal` / `--accent-noise`
- `--text-primary` / `--text-secondary` / `--text-muted`
- `--bg-base` / `--surface-primary` / `--surface-secondary`
- `--error-text` / `--error-bg` / `--success-text` / `--success-bg`

**Accessibility Patterns**
- All interactive elements have `focus-visible` ring styles
- Forms use `aria-describedby` for error messages
- Dynamic content uses `aria-live` regions
- Skip links on long pages
- `prefers-reduced-motion` respected

### Testing
- **Unit Tests**: `apps/web/__tests__/components/` - 248 tests
- **Integration Tests**: `apps/web/__tests__/integration/` - 81 tests
- **E2E Tests**: `apps/web/e2e/` - 175 tests (Playwright)
- **Total**: 668+ tests passing

---
*This file is updated after each implementation phase. See IMPLEMENTATION_ROADMAP.md for update requirements.*
