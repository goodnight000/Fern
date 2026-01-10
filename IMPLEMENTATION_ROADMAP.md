# Fern - Implementation Roadmap

## A Complete Development Guide for the Psychology-Powered Task Intelligence System

**Version 1.0** | Created: January 9, 2026

---

## Table of Contents

1. [Executive Overview](#1-executive-overview)
2. [Visual Timeline](#2-visual-timeline)
3. [Phase 1: Foundation & Infrastructure](#phase-1-foundation--infrastructure)
4. [Phase 2: Core Data Models & API](#phase-2-core-data-models--api)
5. [Phase 3: Web App - Core UI](#phase-3-web-app---core-ui)
6. [Phase 4: Agent Chain - Core Intelligence](#phase-4-agent-chain---core-intelligence)
7. [Phase 5: Chat Interface & Voice](#phase-5-chat-interface--voice)
8. [Phase 6: Relationship Database](#phase-6-relationship-database)
9. [Phase 7: Daily Planning & Psychology Engine](#phase-7-daily-planning--psychology-engine)
10. [Phase 8: Security Hardening](#phase-8-security-hardening)
11. [Phase 9: Mobile App - Core](#phase-9-mobile-app---core)
12. [Phase 10: Mobile App - Advanced](#phase-10-mobile-app---advanced)
13. [Phase 11: Integrations](#phase-11-integrations)
14. [Phase 12: Performance & Polish](#phase-12-performance--polish)
15. [Phase 13: Beta & Launch Prep](#phase-13-beta--launch-prep)
16. [Test Strategy Summary](#test-strategy-summary)
17. [Risk Mitigation](#risk-mitigation)
18. [Success Criteria](#success-criteria)
19. [CLAUDE.md Maintenance](#claudemd-maintenance)
20. [Available Agents & MCP Servers](#available-agents--mcp-servers)

---

## CLAUDE.md Maintenance

### Purpose

The `CLAUDE.md` file serves as the primary context document for AI agents working on this codebase. Since LLMs are stateless, this file is automatically loaded at the start of every session and must be kept current to ensure agents have accurate context.

### Update Requirements

**After completing each phase**, the implementing agent MUST update `CLAUDE.md` with:

1. **Current Development Phase**: Update the phase number, name, and focus area
2. **New Patterns**: Document any new architectural patterns or conventions introduced
3. **New Key Files**: Add important new directories or files that future agents should know about
4. **Command Changes**: Update any new or modified commands
5. **Last Updated Date**: Always update the date

### What to Include in Updates

| Include | Exclude |
|---------|---------|
| Universal patterns that apply to most tasks | Task-specific instructions |
| New key directories or file locations | Detailed implementation notes |
| Changed commands or workflows | Code snippets (use file:line references) |
| Critical dependencies or requirements | Style guide rules (use linters instead) |

### CLAUDE.md Update Checklist (Per Phase)

```markdown
- [ ] Updated "Current Development Phase" section
- [ ] Added any new key directories to "Project Structure"
- [ ] Updated "Key Patterns" if new conventions were established
- [ ] Added references to new critical documentation
- [ ] Updated "Last Updated" date
- [ ] Verified file is under 100 lines (use progressive disclosure)
```

### Progressive Disclosure Pattern

Keep `CLAUDE.md` concise (under 100 lines). For detailed documentation, create files in an `agent_docs/` directory and reference them:

```
agent_docs/
  ├── security-patterns.md      # Security implementation details
  ├── api-conventions.md        # API design patterns
  ├── testing-guide.md          # Testing strategies
  └── ai-agent-pipeline.md      # AI/LLM integration details
```

Reference these in CLAUDE.md: "For security patterns, see `agent_docs/security-patterns.md`"

---

## Available Agents & MCP Servers

### Specialized Agents (via Task tool)

Use these agents by specifying `subagent_type` in the Task tool. Choose the most specific agent for your task.

| Category | Agent | Use For |
|----------|-------|---------|
| **Architecture** | `backend-development:backend-architect` | API design, microservices, distributed systems |
| | `code-review-ai:architect-review` | System design reviews, architectural decisions |
| | `database-design:database-architect` | Database schema, technology selection |
| **Frontend** | `frontend-mobile-development:frontend-developer` | React components, Next.js, state management |
| | `frontend-mobile-development:mobile-developer` | React Native, Expo, mobile patterns |
| | `accessibility-compliance:ui-visual-validator` | UI verification, visual testing |
| **Backend** | `backend-api-security:backend-security-coder` | Secure backend code, input validation |
| | `database-design:sql-pro` | SQL optimization, complex queries |
| | `data-engineering:data-engineer` | Data pipelines, ETL, analytics |
| **AI/LLM** | `llm-application-dev:ai-engineer` | LLM apps, RAG, agent orchestration |
| | `llm-application-dev:prompt-engineer` | Prompt optimization, system prompts |
| | `llm-application-dev:vector-database-engineer` | Vector search, embeddings |
| **Security** | `security-scanning:security-auditor` | Security audits, DevSecOps, compliance |
| | `security-scanning:threat-modeling-expert` | Threat modeling, attack trees |
| | `backend-api-security:backend-security-coder` | Secure coding practices |
| **Code Quality** | `code-documentation:code-reviewer` | Code review, static analysis |
| | `code-refactoring:legacy-modernizer` | Refactoring, tech debt |
| | `codebase-cleanup:test-automator` | Test automation, quality engineering |
| **DevOps** | `full-stack-orchestration:deployment-engineer` | CI/CD, GitOps, deployment |
| | `full-stack-orchestration:performance-engineer` | Observability, optimization |
| **Debugging** | `error-debugging:debugger` | Error investigation, debugging |
| | `error-debugging:error-detective` | Log analysis, root cause analysis |
| **Feature Development** | `feature-dev:code-architect` | Feature architecture, implementation plans |
| | `feature-dev:code-explorer` | Codebase analysis, pattern discovery |
| | `feature-dev:code-reviewer` | Code review for bugs and issues |
| **Exploration** | `Explore` | Quick codebase exploration, file finding |
| | `Plan` | Implementation planning, architecture design |

### Available Skills (via Skill tool)

| Category | Skill | Use For |
|----------|-------|---------|
| **UI/UX** | `/frontend-design:frontend-design` | Creating polished frontend components |
| | `/ui-ux-pro-max` | Advanced UI design, 50+ styles, accessibility |
| **Database** | `/database-design:postgresql` | PostgreSQL schema design, best practices |
| | `/developer-essentials:sql-optimization-patterns` | Query optimization, indexing |
| **API** | `/backend-development:api-design-principles` | REST/GraphQL API design |
| | `/backend-development:microservices-patterns` | Microservices architecture |
| **Security** | `/security-scanning:security-sast` | Static security analysis |
| | `/developer-essentials:auth-implementation-patterns` | Auth patterns, JWT, OAuth2 |
| **Testing** | `/developer-essentials:e2e-testing-patterns` | E2E testing with Playwright/Cypress |
| | `/javascript-typescript:javascript-testing-patterns` | Unit/integration testing |
| **TypeScript** | `/javascript-typescript:typescript-advanced-types` | Advanced TypeScript patterns |
| | `/javascript-typescript:modern-javascript-patterns` | ES6+, async patterns |
| **React** | `/frontend-mobile-development:nextjs-app-router-patterns` | Next.js 14+ patterns |
| | `/frontend-mobile-development:react-state-management` | State management patterns |
| | `/frontend-mobile-development:tailwind-design-system` | Tailwind design systems |
| **Mobile** | `/frontend-mobile-development:react-native-architecture` | React Native patterns |
| **AI/LLM** | `/llm-application-dev:prompt-engineering-patterns` | Prompt engineering |
| | `/llm-application-dev:rag-implementation` | RAG systems, vector search |
| | `/llm-application-dev:embedding-strategies` | Embedding selection, chunking |
| **Accessibility** | `/accessibility-compliance:wcag-audit-patterns` | WCAG compliance audits |
| | `/accessibility-compliance:screen-reader-testing` | Screen reader testing |
| **Code Review** | `/code-review:code-review` | PR code review |
| **Monorepo** | `/developer-essentials:monorepo-management` | Turborepo/Nx management |
| | `/developer-essentials:turborepo-caching` | Build optimization |

### MCP Servers

| Server | Tools | Use For |
|--------|-------|---------|
| **context7** | `resolve-library-id`, `query-docs` | Fetching up-to-date library documentation |
| **shadcn** | `search_items_in_registries`, `view_items_in_registries`, `get_add_command_for_items` | Finding and installing shadcn/ui components |

**Using context7 for Documentation:**
```
1. First: mcp__context7__resolve-library-id to find the library ID
2. Then: mcp__context7__query-docs with the library ID to get docs
```

**Using shadcn for Components:**
```
1. Search: mcp__shadcn__search_items_in_registries with query
2. View: mcp__shadcn__view_items_in_registries to see component details
3. Add: mcp__shadcn__get_add_command_for_items to get install command
```

---

## 1. Executive Overview

### Project Summary

Fern is a psychology-informed task intelligence system targeting overwhelmed high-performers. This roadmap provides a comprehensive 26-week development plan spanning 13 phases, from initial infrastructure setup through beta launch.

### Total Timeline Summary

| Phase | Name | Duration | Weeks | Dependencies |
|-------|------|----------|-------|--------------|
| 1 | Foundation & Infrastructure | 2 weeks | 1-2 | None |
| 2 | Core Data Models & API | 2 weeks | 3-4 | Phase 1 |
| 3 | Web App - Core UI | 3 weeks | 5-7 | Phase 2 |
| 4 | Agent Chain - Core Intelligence | 3 weeks | 8-10 | Phase 2 |
| 5 | Chat Interface & Voice | 2 weeks | 11-12 | Phases 3, 4 |
| 6 | Relationship Database | 2 weeks | 13-14 | Phase 4 |
| 7 | Daily Planning & Psychology Engine | 2 weeks | 15-16 | Phases 4, 5 |
| 8 | Security Hardening | 1.5 weeks | 17-18 | Phase 7 |
| 9 | Mobile App - Core | 3 weeks | 18-20 | Phase 7 |
| 10 | Mobile App - Advanced | 2 weeks | 21-22 | Phase 9 |
| 11 | Integrations | 1.5 weeks | 22-23 | Phase 7 |
| 12 | Performance & Polish | 1.5 weeks | 23-24 | Phases 8-11 |
| 13 | Beta & Launch Prep | 2 weeks | 25-26 | Phase 12 |
| **TOTAL** | | **26 weeks** | | |

### Key Success Criteria

1. **Technical Excellence**
   - All tests passing (unit, integration, E2E)
   - Core Web Vitals scores: LCP < 2.5s, FID < 100ms, CLS < 0.1
   - API response times < 200ms (p95)
   - Agent response times < 3s (p95)

2. **Feature Completeness**
   - Signal/Noise classification accuracy > 85%
   - Dopamine tagging accuracy > 80%
   - Voice transcription accuracy > 95%
   - Multi-horizon goal system fully functional

3. **User Experience**
   - Onboarding completion rate > 70%
   - Daily plan acceptance rate > 60%
   - Week-1 retention > 50%

---

## 2. Visual Timeline

```
WEEK    1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26
        |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
Phase 1 [====]                                                                        Foundation
Phase 2       [====]                                                                  Data Models
Phase 3             [========]                                                        Web Core UI
Phase 4                      [========]                                               Agent Chain
Phase 5                                [====]                                         Chat & Voice
Phase 6                                      [====]                                   Relationships
Phase 7                                            [====]                             Daily Planning
Phase 8                                                  [===]                        Security
Phase 9                                                    [========]                 Mobile Core
Phase 10                                                            [====]            Mobile Adv
Phase 11                                                              [===]           Integrations
Phase 12                                                                 [===]        Performance
Phase 13                                                                     [====]   Beta/Launch

MILESTONES:
        |        |              |              |                    |              |
        W2       W4             W10            W16                  W22            W26
        Infra    API            MVP Alpha      Web Beta             Mobile Beta    Launch
        Complete Complete       Internal       External             External       Public
```

### Dependency Graph

```
Phase 1 (Foundation)
    |
    v
Phase 2 (Data Models & API)
    |
    +------------------+------------------+
    |                  |                  |
    v                  v                  v
Phase 3            Phase 4            Phase 6
(Web Core UI)      (Agent Chain)      (Relationships)
    |                  |                  |
    +--------+---------+------------------+
             |
             v
         Phase 5
    (Chat & Voice)
             |
             v
         Phase 7
    (Daily Planning)
             |
    +--------+---------+------------------+
    |                  |                  |
    v                  v                  v
Phase 8            Phase 9            Phase 11
(Security)         (Mobile Core)      (Integrations)
    |                  |                  |
    +--------+---------+------------------+
             |
             v
         Phase 10
    (Mobile Advanced)
             |
             v
         Phase 12
    (Performance & Polish)
             |
             v
         Phase 13
    (Beta & Launch)
```

---

## Phase 1: Foundation & Infrastructure

**Duration:** 2 weeks (Weeks 1-2)
**Goal:** Establish the complete development environment, monorepo structure, CI/CD pipeline, and database foundation.

### Deliverables

#### Week 1: Monorepo & Database Setup

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Turborepo monorepo | Root configuration with workspace packages | `turbo.json`, `pnpm-workspace.yaml`, `package.json` |
| Next.js web app scaffold | Basic Next.js 14 App Router setup | `apps/web/*` |
| Expo mobile app scaffold | Basic Expo Router setup | `apps/mobile/*` |
| Shared packages | Types, utils, constants packages | `packages/shared/*`, `packages/api-client/*` |
| Supabase project | Cloud project with local dev setup | `supabase/config.toml` |
| Database migrations | Core schema tables | `supabase/migrations/*.sql` |

#### Week 2: Auth & CI/CD

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Supabase Auth integration | Login, signup, password reset | `apps/web/lib/supabase/*` |
| Row Level Security policies | Security for all tables | `supabase/migrations/*_rls.sql` |
| GitHub Actions CI | Lint, typecheck, test workflows | `.github/workflows/ci.yml` |
| Vercel deployment | Preview and production deploys | `vercel.json` |
| Environment configuration | Dev, staging, production envs | `.env.example`, `.env.local` |
| Base component library | shadcn/ui setup with theme | `apps/web/components/ui/*` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `database-design:database-architect` | Design database schema and technology selection | Schema planning |
| `backend-development:backend-architect` | Design API structure and patterns | API architecture |
| `full-stack-orchestration:deployment-engineer` | Configure CI/CD pipelines and deployment | GitHub Actions, Vercel setup |
| `security-scanning:security-auditor` | Review security of infrastructure setup | Before first deploy |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/developer-essentials:monorepo-management` | Configure Turborepo workspaces | During monorepo setup |
| `/developer-essentials:turborepo-caching` | Optimize build caching | After monorepo structure complete |
| `/database-design:postgresql` | PostgreSQL schema best practices | Database migration creation |
| `/security-scanning:security-sast` | Static security analysis | Before first deploy |
| `/code-review:code-review` | Review infrastructure setup | After completing scaffold |
| `/developer-essentials:auth-implementation-patterns` | Auth flow implementation | Supabase Auth setup |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `shadcn` | Find and install UI components | Setting up component library |
| `context7` | Get Supabase, Next.js documentation | When implementing integrations |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_supabase_client_creation` | Supabase client initializes correctly | Phase completion |
| Unit | `test_environment_variables` | All required env vars present | Phase completion |
| Integration | `test_database_connection` | Can connect to Supabase | Phase completion |
| Integration | `test_auth_signup_flow` | User signup creates profile | Phase completion |
| Integration | `test_auth_login_flow` | User can login and get session | Phase completion |
| Integration | `test_rls_policies_block_unauthorized` | RLS prevents cross-user access | Phase completion |
| E2E | `test_ci_pipeline_runs` | CI completes successfully | Phase completion |

### Exit Criteria

- [ ] Monorepo builds successfully with `pnpm build`
- [ ] All workspaces link correctly (web, mobile, shared packages)
- [ ] Supabase local development works with `supabase start`
- [ ] Database migrations run without errors
- [ ] Authentication flow works (signup, login, logout)
- [ ] RLS policies block unauthorized access
- [ ] CI pipeline passes on all commits
- [ ] Vercel preview deployments work
- [ ] TypeScript strict mode enabled with no errors
- [ ] ESLint and Prettier configured and passing
- [ ] **CLAUDE.md updated** with Phase 1 completion status and any new patterns

### Blockers/Dependencies

- **External:** Supabase project creation (requires account)
- **External:** Vercel account and project setup
- **External:** GitHub repository creation
- **Technical:** Node.js 20+, pnpm 8+ installed

### Key Files to Create

```
fern/
├── package.json                          # Root package with workspace config
├── pnpm-workspace.yaml                   # pnpm workspace definition
├── turbo.json                            # Turborepo pipeline config
├── tsconfig.json                         # Base TypeScript config
├── .eslintrc.js                          # ESLint configuration
├── .prettierrc                           # Prettier configuration
├── .env.example                          # Environment variable template
├── .github/
│   └── workflows/
│       ├── ci.yml                        # Main CI pipeline
│       └── deploy-web.yml                # Vercel deployment
├── apps/
│   ├── web/
│   │   ├── package.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   ├── tsconfig.json
│   │   ├── app/
│   │   │   ├── layout.tsx               # Root layout with providers
│   │   │   ├── page.tsx                 # Landing page
│   │   │   ├── globals.css              # Global styles
│   │   │   ├── (auth)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── signup/page.tsx
│   │   │   └── api/
│   │   │       └── health/route.ts      # Health check endpoint
│   │   ├── lib/
│   │   │   └── supabase/
│   │   │       ├── server.ts            # Server-side client
│   │   │       ├── client.ts            # Client-side client
│   │   │       └── middleware.ts        # Auth middleware
│   │   └── components/
│   │       └── ui/                      # shadcn/ui components
│   └── mobile/
│       ├── package.json
│       ├── app.config.ts
│       ├── babel.config.js
│       ├── app/
│       │   ├── _layout.tsx
│       │   └── index.tsx
│       └── lib/
│           └── supabase/
│               └── client.ts
├── packages/
│   ├── shared/
│   │   ├── package.json
│   │   ├── types/
│   │   │   ├── index.ts
│   │   │   ├── database.ts              # Generated from Supabase
│   │   │   ├── goals.ts
│   │   │   └── tasks.ts
│   │   ├── constants/
│   │   │   ├── index.ts
│   │   │   ├── colors.ts
│   │   │   └── config.ts
│   │   └── utils/
│   │       ├── index.ts
│   │       └── date.ts
│   ├── api-client/
│   │   ├── package.json
│   │   └── client.ts
│   └── database/
│       ├── package.json
│       └── migrations/
└── supabase/
    ├── config.toml
    ├── seed.sql
    └── migrations/
        ├── 00001_initial_schema.sql
        ├── 00002_profiles.sql
        ├── 00003_preferences.sql
        ├── 00004_psychological_profiles.sql
        └── 00005_rls_policies.sql
```

---

## Phase 2: Core Data Models & API

**Duration:** 2 weeks (Weeks 3-4)
**Goal:** Implement the complete database schema, API routes for CRUD operations, and data validation layer.

### Deliverables

#### Week 3: Schema & Goals/Tasks API

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Goals table & hierarchy | Yearly, monthly, weekly goals with parent relationships | `migrations/00006_goals.sql` |
| Tasks table | Tasks with Signal/Noise, dopamine tags | `migrations/00007_tasks.sql` |
| Domains table | Life areas for goal organization | `migrations/00008_domains.sql` |
| Goals API routes | CRUD with filtering, pagination | `apps/web/app/api/goals/*` |
| Tasks API routes | CRUD with scheduling, status | `apps/web/app/api/tasks/*` |
| Zod validation schemas | Input validation for all endpoints | `packages/shared/utils/validation.ts` |

#### Week 4: Contacts & Daily Plans API

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Contacts table | With vector embedding column | `migrations/00009_contacts.sql` |
| Daily plans table | Sequenced task lists | `migrations/00010_daily_plans.sql` |
| Goal dependencies table | Dependency tracking | `migrations/00011_goal_dependencies.sql` |
| Contacts API routes | CRUD operations | `apps/web/app/api/contacts/*` |
| Daily plans API routes | Plan generation, retrieval | `apps/web/app/api/tasks/daily-plan/*` |
| Database functions | Progress calculation, triggers | `migrations/00012_functions.sql` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `database-design:database-architect` | Design schema, relationships, indexes | Schema planning |
| `database-design:sql-pro` | Write optimized SQL migrations | Complex queries, functions |
| `backend-development:backend-architect` | API route structure and patterns | API design |
| `backend-api-security:backend-security-coder` | Secure input validation, RLS policies | Security implementation |
| `feature-dev:code-architect` | Design API implementation structure | Before coding endpoints |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/database-design:postgresql` | PostgreSQL schema best practices | When creating tables |
| `/backend-development:api-design-principles` | REST API patterns | When designing endpoints |
| `/developer-essentials:sql-optimization-patterns` | Query and index optimization | Index creation, complex queries |
| `/javascript-typescript:typescript-advanced-types` | Type generation patterns | Creating shared types |
| `/developer-essentials:error-handling-patterns` | API error handling | Consistent error responses |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get Supabase RLS, Zod documentation | When implementing validation and security |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_goal_validation_schema` | Zod schema validates correctly | API implementation |
| Unit | `test_task_validation_schema` | Task input validation works | API implementation |
| Unit | `test_contact_validation_schema` | Contact fields validate | API implementation |
| Unit | `test_date_utils` | Date formatting helpers work | API implementation |
| Integration | `test_goals_crud_operations` | Create, read, update, delete goals | Phase completion |
| Integration | `test_tasks_crud_operations` | Create, read, update, delete tasks | Phase completion |
| Integration | `test_contacts_crud_operations` | Create, read, update, delete contacts | Phase completion |
| Integration | `test_goal_hierarchy` | Parent-child relationships work | Phase completion |
| Integration | `test_goal_progress_calculation` | Progress updates cascade | Phase completion |
| Integration | `test_daily_plan_creation` | Daily plans save correctly | Phase completion |
| Integration | `test_task_filtering` | Filter by status, classification | Phase completion |
| Integration | `test_pagination` | Limit/offset work correctly | Phase completion |
| Integration | `test_rls_goals` | Users can only see own goals | Phase completion |
| Integration | `test_rls_tasks` | Users can only see own tasks | Phase completion |

### Exit Criteria

- [ ] All database tables created with proper constraints
- [ ] Foreign key relationships established
- [ ] Indexes created for common query patterns
- [ ] RLS policies for all new tables
- [ ] Goals API: GET (list, single), POST, PATCH, DELETE
- [ ] Tasks API: GET (list, single, by date), POST, PATCH, DELETE
- [ ] Contacts API: GET (list, single), POST, PATCH, DELETE
- [ ] Daily Plans API: GET, POST (generate)
- [ ] All Zod schemas validate inputs correctly
- [ ] Error responses follow consistent format
- [ ] Rate limiting configured on endpoints
- [ ] API documentation generated (OpenAPI/Swagger)
- [ ] All integration tests passing
- [ ] **CLAUDE.md updated** with Phase 2 completion status, API patterns, and schema conventions

### Blockers/Dependencies

- **Phase 1:** Database connection, Auth working
- **Technical:** pgvector extension enabled for contacts

### Key Files to Create

```
apps/web/app/api/
├── goals/
│   ├── route.ts                          # GET list, POST create
│   ├── [id]/
│   │   └── route.ts                      # GET single, PATCH, DELETE
│   └── decompose/
│       └── route.ts                      # POST AI decomposition
├── tasks/
│   ├── route.ts                          # GET list, POST create
│   ├── [id]/
│   │   └── route.ts                      # GET single, PATCH, DELETE
│   └── daily-plan/
│       └── route.ts                      # GET, POST generate
├── contacts/
│   ├── route.ts                          # GET list, POST create
│   ├── [id]/
│   │   └── route.ts                      # GET single, PATCH, DELETE
│   └── search/
│       └── route.ts                      # POST semantic search
└── domains/
    └── route.ts                          # GET, POST, PATCH, DELETE

packages/shared/utils/
├── validation.ts                         # All Zod schemas
│   ├── goalSchema
│   ├── taskSchema
│   ├── contactSchema
│   ├── dailyPlanSchema
│   └── domainSchema
└── api-errors.ts                         # Error code constants

supabase/migrations/
├── 00006_goals.sql
├── 00007_tasks.sql
├── 00008_domains.sql
├── 00009_contacts.sql
├── 00010_daily_plans.sql
├── 00011_goal_dependencies.sql
├── 00012_functions.sql
└── 00013_indexes.sql
```

---

## Phase 3: Web App - Core UI

**Duration:** 3 weeks (Weeks 5-7)
**Goal:** Build the primary web application interface with Today View, Goals Navigator, and basic task management.

### Deliverables

#### Week 5: Layout & Navigation

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Dashboard layout | Sidebar navigation, header, main content | `apps/web/app/(dashboard)/layout.tsx` |
| Navigation component | Responsive sidebar with routes | `apps/web/components/layout/Sidebar.tsx` |
| Theme system | Light/dark mode, color tokens | `apps/web/styles/theme.ts` |
| Base UI components | Cards, buttons, inputs, modals | `apps/web/components/ui/*` |
| User menu | Profile, settings, logout | `apps/web/components/layout/UserMenu.tsx` |

#### Week 6: Today View

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Today page | Main daily view screen | `apps/web/app/(dashboard)/today/page.tsx` |
| Signal task card | Task display with completion | `apps/web/components/tasks/SignalTaskCard.tsx` |
| Noise drawer | Collapsible noise task section | `apps/web/components/tasks/NoiseDrawer.tsx` |
| Daily progress | Visual completion indicator | `apps/web/components/tasks/DailyProgress.tsx` |
| Quick capture | Input for adding tasks | `apps/web/components/tasks/QuickCapture.tsx` |
| Task completion animation | Satisfying completion micro-interaction | `apps/web/components/tasks/CompletionAnimation.tsx` |

#### Week 7: Goals View & Task Management

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Goals list page | Horizon tabs (yearly/monthly/weekly) | `apps/web/app/(dashboard)/goals/page.tsx` |
| Goal card component | Progress, status, drill-down | `apps/web/components/goals/GoalCard.tsx` |
| Goal detail page | Full goal with tasks, milestones | `apps/web/app/(dashboard)/goals/[id]/page.tsx` |
| New goal wizard | Multi-step goal creation | `apps/web/app/(dashboard)/goals/new/page.tsx` |
| Task edit modal | Edit task details | `apps/web/components/tasks/TaskEditModal.tsx` |
| Settings page | Preferences, profile, notifications | `apps/web/app/(dashboard)/settings/page.tsx` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `frontend-mobile-development:frontend-developer` | Build React components, state management | All UI development |
| `accessibility-compliance:ui-visual-validator` | Verify UI meets design specs | After component creation |
| `feature-dev:code-architect` | Design component architecture | Before major features |
| `code-documentation:code-reviewer` | Review component patterns | Before phase completion |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/frontend-design:frontend-design` | Create polished, distinctive UI | Every component |
| `/ui-ux-pro-max` | Advanced styling, animations, accessibility | Complex UI elements |
| `/frontend-mobile-development:react-state-management` | Configure Zustand, React Query | State setup |
| `/frontend-mobile-development:tailwind-design-system` | Build design tokens, components | Theme system |
| `/frontend-mobile-development:nextjs-app-router-patterns` | Server/client component patterns | Page structure |
| `/accessibility-compliance:wcag-audit-patterns` | WCAG 2.2 compliance audit | After UI complete |
| `/developer-essentials:e2e-testing-patterns` | E2E testing setup | Testing UI flows |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `shadcn` | Find and install UI components | For every new component |
| `context7` | Get React, Next.js, Tailwind documentation | When implementing patterns |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_signal_task_card_render` | Card displays task data correctly | Integration tests |
| Unit | `test_noise_drawer_toggle` | Drawer expands/collapses | Integration tests |
| Unit | `test_daily_progress_calculation` | Progress percentage correct | Integration tests |
| Unit | `test_goal_card_progress_display` | Progress bar renders correctly | Integration tests |
| Unit | `test_theme_toggle` | Light/dark mode switches | Integration tests |
| Unit | `test_quick_capture_validation` | Input validates before submit | Integration tests |
| Integration | `test_task_completion_flow` | Clicking complete updates state | E2E tests |
| Integration | `test_goal_navigation` | Horizon tabs switch correctly | E2E tests |
| Integration | `test_zustand_store_persistence` | UI preferences persist | E2E tests |
| Integration | `test_react_query_caching` | Data fetching caches correctly | E2E tests |
| E2E | `test_today_view_loads` | Today page renders with data | Phase completion |
| E2E | `test_complete_task_via_checkbox` | Task completes and animates | Phase completion |
| E2E | `test_navigate_goals_horizons` | Tab navigation works | Phase completion |
| E2E | `test_create_new_goal` | Goal wizard creates goal | Phase completion |
| E2E | `test_edit_task_modal` | Modal opens, saves changes | Phase completion |
| E2E | `test_settings_save` | Preferences save correctly | Phase completion |
| E2E | `test_responsive_mobile_view` | Layout adapts to mobile | Phase completion |
| E2E | `test_keyboard_navigation` | Tab focus works correctly | Phase completion |

### Exit Criteria

- [ ] Dashboard layout responsive across breakpoints
- [ ] Sidebar navigation fully functional
- [ ] Today View displays tasks grouped by Signal/Noise
- [ ] Task completion works with optimistic updates
- [ ] Noise drawer expands/collapses smoothly
- [ ] Goals page shows all horizons with working tabs
- [ ] Goal detail page shows linked tasks
- [ ] New goal wizard creates goals correctly
- [ ] Task edit modal saves changes
- [ ] Settings page saves preferences
- [ ] Dark mode works correctly
- [ ] Loading states show skeletons
- [ ] Error states display appropriately
- [ ] All E2E tests passing
- [ ] Lighthouse accessibility score > 90
- [ ] **CLAUDE.md updated** with Phase 3 completion, component patterns, and UI conventions

### Blockers/Dependencies

- **Phase 2:** All API routes working
- **Design:** Final color palette and typography decisions
- **Assets:** Logo, icons, any custom illustrations

### Key Files to Create

```
apps/web/
├── app/(dashboard)/
│   ├── layout.tsx                        # Dashboard shell
│   ├── today/
│   │   └── page.tsx                      # Today view
│   ├── goals/
│   │   ├── page.tsx                      # Goals list
│   │   ├── [id]/
│   │   │   └── page.tsx                  # Goal detail
│   │   └── new/
│   │       └── page.tsx                  # New goal wizard
│   ├── network/
│   │   ├── page.tsx                      # Contacts list (placeholder)
│   │   └── [id]/
│   │       └── page.tsx                  # Contact detail (placeholder)
│   ├── chat/
│   │   └── page.tsx                      # Chat interface (placeholder)
│   └── settings/
│       └── page.tsx                      # Settings page
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── UserMenu.tsx
│   │   └── MobileNav.tsx
│   ├── tasks/
│   │   ├── SignalTaskCard.tsx
│   │   ├── NoiseDrawer.tsx
│   │   ├── DailyProgress.tsx
│   │   ├── QuickCapture.tsx
│   │   ├── TaskEditModal.tsx
│   │   ├── CompletionAnimation.tsx
│   │   └── DopamineTag.tsx
│   ├── goals/
│   │   ├── GoalCard.tsx
│   │   ├── GoalProgress.tsx
│   │   ├── HorizonTabs.tsx
│   │   ├── GoalWizard.tsx
│   │   └── MilestoneList.tsx
│   └── ui/
│       ├── (shadcn components)
│       └── ...
├── stores/
│   ├── ui-store.ts                       # UI preferences
│   └── chat-store.ts                     # Chat state
├── hooks/
│   ├── use-goals.ts                      # Goals data hook
│   ├── use-tasks.ts                      # Tasks data hook
│   └── use-daily-plan.ts                 # Daily plan hook
└── styles/
    ├── theme.ts                          # Design tokens
    └── globals.css                       # Global styles
```

---

## Phase 3.5: Premium UI Polish & Visual Design

**Duration:** 2 weeks (Weeks 7.5-8.5)
**Goal:** Transform the functional UI into a premium, immersive experience with sophisticated animations, visual depth, and distinctive design elements that make Fern feel like a high-end product.

> **CRITICAL INSTRUCTION:** This phase is entirely focused on visual design and user experience. Every component modification MUST use the `/ui-ux-pro-max` skill and `/frontend-design:frontend-design` skill. The goal is to create a UI that feels premium, polished, and distinctively "Fern" - not generic or AI-generated looking.

### Design Philosophy

Before implementing, internalize these principles:

1. **Subtle Sophistication** - Premium apps don't scream for attention. Use refined animations, elegant transitions, and understated luxury.
2. **Purposeful Motion** - Every animation should have meaning. Micro-interactions should provide feedback and delight.
3. **Visual Hierarchy Through Depth** - Use shadows, blur, gradients, and layering to create a sense of depth and space.
4. **Consistent Personality** - Fern should feel calm, intelligent, and supportive - like a wise friend, not a sterile tool.
5. **Dark Mode Excellence** - Dark mode is primary. Make it feel like a premium experience, not just inverted colors.

### Deliverables

#### Week 7.5: Foundation Polish & Micro-interactions

| Deliverable | Description | Files to Modify |
|-------------|-------------|-----------------|
| Enhanced color system | Richer gradients, ambient glows, glass morphism effects | `apps/web/app/globals.css` |
| Premium shadows | Layered shadow system with color-tinted shadows | `apps/web/app/globals.css` |
| Page transitions | Smooth fade/slide transitions between routes | `apps/web/app/(dashboard)/layout.tsx` |
| Button micro-interactions | Hover scales, press states, ripple effects | `apps/web/components/ui/button.tsx` |
| Input focus animations | Glowing borders, floating labels, smooth focus rings | `apps/web/components/ui/input.tsx` |
| Card hover effects | Subtle lift, border glow, background shift | `apps/web/components/ui/card.tsx` |
| Loading skeletons | Shimmer animations with gradient waves | `apps/web/components/ui/skeleton.tsx` |
| Toast notifications | Slide-in animations, progress bars, icon animations | `apps/web/components/ui/toast.tsx` |

#### Week 8: Component Visual Upgrades

| Deliverable | Description | Files to Modify |
|-------------|-------------|-----------------|
| Signal task card redesign | Glassmorphism, animated borders, completion confetti | `apps/web/components/tasks/SignalTaskCard.tsx` |
| Noise drawer polish | Smooth accordion, staggered item animations | `apps/web/components/tasks/NoiseDrawer.tsx` |
| Progress indicator upgrade | Animated circular progress, particle effects on completion | `apps/web/components/tasks/DailyProgress.tsx` |
| Quick capture redesign | Floating input, expanding animation, tag previews | `apps/web/components/tasks/QuickCapture.tsx` |
| Completion celebration | Confetti burst, satisfying sound option, streak indicators | `apps/web/components/tasks/CompletionAnimation.tsx` |
| Goal card visual upgrade | Progress bar animations, status glow effects, hover states | `apps/web/components/goals/GoalCard.tsx` |
| Horizon tabs redesign | Animated underline, count badges with pulse, smooth transitions | `apps/web/components/goals/HorizonTabs.tsx` |
| Sidebar polish | Animated logo, hover effects, active state glow | `apps/web/components/layout/Sidebar.tsx` |
| Empty states | Illustrated empty states, animated icons, helpful CTAs | `apps/web/components/ui/empty-state.tsx` |

#### Week 8.5: Page-Level Experience

| Deliverable | Description | Files to Modify |
|-------------|-------------|-----------------|
| Today view atmosphere | Background ambient effects, time-based theming, greeting animations | `apps/web/app/(dashboard)/today/page.tsx` |
| Goals page polish | Staggered card animations, filter transitions, creation celebration | `apps/web/app/(dashboard)/goals/page.tsx` |
| Goal detail experience | Parallax header, animated progress, milestone timeline | `apps/web/app/(dashboard)/goals/[id]/page.tsx` |
| New goal wizard upgrade | Step transitions, progress celebration, review animation | `apps/web/app/(dashboard)/goals/new/page.tsx` |
| Settings page refinement | Section animations, toggle transitions, save feedback | `apps/web/app/(dashboard)/settings/page.tsx` |
| Modal animations | Scale + fade entrance, backdrop blur, exit animations | All modal components |
| Scroll effects | Parallax headers, sticky elements, scroll-triggered animations | Page components |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `accessibility-compliance:ui-visual-validator` | **REQUIRED** - Verify visual changes maintain accessibility | After every component update |
| `frontend-mobile-development:frontend-developer` | Implement complex animations with Framer Motion | Animation implementation |
| `feature-dev:code-reviewer` | Review animation performance, bundle size | Before phase completion |

### Skills to Use

> **MANDATORY:** Every component modification in this phase MUST invoke at least one of the design skills below.

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/ui-ux-pro-max` | **PRIMARY SKILL** - Advanced styling, animations, glassmorphism, premium effects | **EVERY component modification** |
| `/frontend-design:frontend-design` | **PRIMARY SKILL** - Create distinctive, polished UI that avoids generic AI aesthetics | **EVERY component modification** |
| `/frontend-mobile-development:tailwind-design-system` | Design tokens, CSS variables, consistent theming | Color system, shadows, spacing |
| `/accessibility-compliance:wcag-audit-patterns` | Ensure animations respect prefers-reduced-motion | After animation implementation |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `shadcn` | Find animation-ready component variants | Component upgrades |
| `context7` | Get Framer Motion, Tailwind animation documentation | Animation implementation |

### Animation Library Requirements

Install and configure these packages:

```bash
pnpm add framer-motion @formkit/auto-animate
```

### Specific Visual Requirements

#### Color & Light
- [ ] Implement ambient glow effects behind Signal tasks
- [ ] Add subtle gradient overlays to card backgrounds
- [ ] Create color-tinted shadows (e.g., purple tint for Signal cards)
- [ ] Implement glassmorphism with backdrop-blur for modals and dropdowns
- [ ] Add subtle noise texture to backgrounds for depth

#### Motion & Animation
- [ ] All hover states should have 150-200ms ease-out transitions
- [ ] Page transitions should use shared element animations where possible
- [ ] List items should stagger-animate on mount (50ms delay between items)
- [ ] Completion animations should be satisfying but not disruptive (300-500ms)
- [ ] Skeleton loaders should have smooth shimmer gradients
- [ ] All animations MUST respect `prefers-reduced-motion`

#### Typography & Spacing
- [ ] Implement fluid typography scaling
- [ ] Add letter-spacing adjustments for headings
- [ ] Ensure consistent vertical rhythm (8px base unit)
- [ ] Use font-weight transitions on hover states

#### Interactive Elements
- [ ] Buttons should scale slightly (1.02) on hover, compress (0.98) on press
- [ ] Checkboxes should have satisfying spring animations
- [ ] Input fields should have floating label animations
- [ ] Dropdowns should have smooth height transitions
- [ ] Tabs should have animated underline indicators

#### Visual Feedback
- [ ] Success actions should have green glow pulse
- [ ] Error states should have subtle shake animation
- [ ] Loading states should have pulsing skeleton + spinner
- [ ] Empty states should have animated illustrations

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Visual | `test_animation_performance` | Animations run at 60fps | Phase completion |
| Visual | `test_reduced_motion_respected` | Animations disabled when user prefers | Phase completion |
| Visual | `test_dark_mode_contrast` | All elements meet contrast requirements | Phase completion |
| Visual | `test_hover_states_exist` | Interactive elements have hover feedback | Phase completion |
| Visual | `test_loading_states_animated` | Skeletons have shimmer animation | Phase completion |
| E2E | `test_page_transitions_smooth` | Route changes animate smoothly | Phase completion |
| E2E | `test_completion_animation_plays` | Task completion triggers celebration | Phase completion |
| Performance | `test_animation_bundle_size` | Framer Motion tree-shaken properly | Phase completion |
| Accessibility | `test_focus_visible_styled` | Focus states are visually distinct | Phase completion |

### Exit Criteria

- [ ] All interactive elements have polished hover/active states
- [ ] Page transitions are smooth and intentional
- [ ] Task completion feels satisfying and celebratory
- [ ] Empty states are helpful and visually engaging
- [ ] Loading states use animated skeletons throughout
- [ ] Dark mode feels premium, not just "inverted"
- [ ] Glassmorphism effects used appropriately (modals, dropdowns, cards)
- [ ] Animations respect `prefers-reduced-motion` media query
- [ ] No animation jank (all run at 60fps)
- [ ] Bundle size increase from animations < 50KB gzipped
- [ ] Lighthouse performance score > 90
- [ ] Visual regression tests passing
- [ ] **CLAUDE.md updated** with animation patterns and visual conventions

### Blockers/Dependencies

- **Phase 3:** All core UI components built and functional
- **Design System:** DESIGN_SYSTEM.md reviewed for animation guidelines
- **Performance Baseline:** Current Lighthouse scores recorded for comparison

### Key Patterns to Implement

```typescript
// Example: Premium button with micro-interactions
<motion.button
  whileHover={{ scale: 1.02, boxShadow: "0 8px 30px rgba(139, 92, 246, 0.3)" }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 400, damping: 17 }}
  className="relative overflow-hidden"
>
  <motion.span
    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
    initial={{ x: "-100%" }}
    whileHover={{ x: "100%" }}
    transition={{ duration: 0.5 }}
  />
  {children}
</motion.button>

// Example: Staggered list animation
<motion.ul
  initial="hidden"
  animate="visible"
  variants={{
    visible: { transition: { staggerChildren: 0.05 } }
  }}
>
  {items.map((item) => (
    <motion.li
      key={item.id}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
      }}
    >
      {item.content}
    </motion.li>
  ))}
</motion.ul>

// Example: Glassmorphism card
<div className="relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl shadow-purple-500/10">
  {/* Ambient glow */}
  <div className="absolute -inset-px bg-gradient-to-r from-purple-500/20 via-transparent to-blue-500/20 rounded-2xl blur-sm" />
  <div className="relative p-6">
    {children}
  </div>
</div>
```

### Reference Inspiration

Study these for visual inspiration (do NOT copy, use as reference):
- Linear.app - Smooth transitions, subtle depth
- Raycast - Premium dark mode, micro-interactions
- Notion - Elegant animations, purposeful motion
- Stripe Dashboard - Professional polish, visual hierarchy
- Vercel - Modern glassmorphism, gradient usage

---

## Phase 4: Agent Chain - Core Intelligence

**Duration:** 3 weeks (Weeks 8-10)
**Goal:** Implement the AI agent pipeline including intent detection, entity extraction, Signal/Noise classification, and dopamine tagging.

### Deliverables

#### Week 8: OpenRouter Integration & Intent Detection

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| OpenRouter client | LLM API wrapper with fallback | `packages/ai/openrouter.ts` |
| Model configuration | Primary/fallback model settings | `packages/ai/config.ts` |
| Intent detection | Parse user input for intents | `packages/ai/agent/intent-detector.ts` |
| Intent prompts | System prompts for classification | `packages/ai/prompts/intent-detection.ts` |
| Token tracking | Usage logging per user | `apps/web/lib/ai/token-tracker.ts` |

#### Week 9: Entity Extraction & Signal/Noise Classification

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Entity extractor | Extract tasks, goals, people, dates | `packages/ai/agent/entity-extractor.ts` |
| Context retriever | Fetch user data for enrichment | `packages/ai/agent/context-retriever.ts` |
| Signal/Noise classifier | AI classification with reasoning | `packages/ai/agent/signal-classifier.ts` |
| Classification prompts | System prompts for S/N | `packages/ai/prompts/signal-classification.ts` |
| Classification API route | Endpoint for classification | `apps/web/app/api/agent/classify/route.ts` |

#### Week 10: Dopamine Tagging & Action Planning

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Dopamine tagger | Tag tasks by psychological profile | `packages/ai/agent/dopamine-tagger.ts` |
| Tagging prompts | System prompts for dopamine | `packages/ai/prompts/dopamine-tagging.ts` |
| Action planner | Plan database operations | `packages/ai/agent/action-planner.ts` |
| Action executor | Execute planned actions | `packages/ai/agent/action-executor.ts` |
| Confidence assessor | Determine action confidence | `packages/ai/agent/confidence-assessor.ts` |
| Agent chain orchestrator | Main pipeline coordinator | `packages/ai/agent/index.ts` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `llm-application-dev:ai-engineer` | Design and implement agent pipeline | Core development |
| `llm-application-dev:prompt-engineer` | Optimize system prompts for accuracy | Prompt creation and tuning |
| `llm-application-dev:vector-database-engineer` | Design context retrieval system | Entity matching, embeddings |
| `backend-development:backend-architect` | Design API for agent endpoints | API architecture |
| `error-debugging:debugger` | Debug classification issues | When accuracy is low |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/llm-application-dev:prompt-engineering-patterns` | Chain-of-thought, constitutional AI | Prompt creation |
| `/llm-application-dev:langchain-architecture` | Agent design patterns | Pipeline architecture |
| `/llm-application-dev:llm-evaluation` | Create evaluation framework | Testing classification |
| `/llm-application-dev:rag-implementation` | Context retrieval patterns | Entity matching |
| `/llm-application-dev:embedding-strategies` | Embedding model selection | Vector search setup |
| `/javascript-typescript:typescript-advanced-types` | Type-safe agent interfaces | Pipeline typing |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get OpenRouter, LangChain documentation | When implementing AI integrations |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_openrouter_client_creation` | Client initializes correctly | Integration tests |
| Unit | `test_model_fallback` | Fallback works on failure | Integration tests |
| Unit | `test_intent_parsing` | JSON response parses correctly | Integration tests |
| Unit | `test_entity_extraction_parsing` | Entities extract correctly | Integration tests |
| Unit | `test_confidence_calculation` | Confidence scores compute | Integration tests |
| Unit | `test_action_plan_structure` | Actions have required fields | Integration tests |
| Integration | `test_intent_detection_task_complete` | Detects "I finished X" | E2E tests |
| Integration | `test_intent_detection_task_create` | Detects "I need to X" | E2E tests |
| Integration | `test_intent_detection_multi` | Detects multiple intents | E2E tests |
| Integration | `test_entity_extraction_task_match` | Matches existing tasks | E2E tests |
| Integration | `test_entity_extraction_dates` | Parses relative dates | E2E tests |
| Integration | `test_signal_noise_classification` | Classifies correctly | E2E tests |
| Integration | `test_dopamine_tagging` | Tags correctly | E2E tests |
| Integration | `test_action_execution_complete_task` | Task status updates | E2E tests |
| Integration | `test_action_execution_create_task` | Task creates in DB | E2E tests |
| E2E | `test_full_agent_chain` | End-to-end pipeline works | Phase completion |
| E2E | `test_classification_api` | API returns correct format | Phase completion |
| Security | `test_token_budget_enforcement` | Budget limits respected | Phase completion |
| Performance | `test_agent_response_time` | Response < 5s | Phase completion |

### Exit Criteria

- [ ] OpenRouter client works with all configured models
- [ ] Automatic failover between models functional
- [ ] Intent detection accuracy > 85% on test dataset
- [ ] Entity extraction accuracy > 80% on test dataset
- [ ] Signal/Noise classification accuracy > 85% on test dataset
- [ ] Dopamine tagging accuracy > 80% on test dataset
- [ ] Action planner creates valid action plans
- [ ] Action executor successfully modifies database
- [ ] Token usage tracked per user
- [ ] Token budget limits enforced
- [ ] Classification API route returns within 3s
- [ ] All agent tests passing
- [ ] **CLAUDE.md updated** with Phase 4 completion, AI pipeline patterns, and prompt conventions

### Blockers/Dependencies

- **Phase 2:** API routes working, database populated
- **External:** OpenRouter API key and credits
- **Data:** Test dataset for classification evaluation

### Key Files to Create

```
packages/ai/
├── package.json
├── index.ts                              # Main exports
├── config.ts                             # Model configuration
├── openrouter.ts                         # LLM client
├── agent/
│   ├── index.ts                          # Pipeline orchestrator
│   ├── intent-detector.ts                # Intent classification
│   ├── entity-extractor.ts               # Entity extraction
│   ├── context-retriever.ts              # User context fetching
│   ├── confidence-assessor.ts            # Confidence calculation
│   ├── signal-classifier.ts              # Signal/Noise classification
│   ├── dopamine-tagger.ts                # Dopamine tagging
│   ├── action-planner.ts                 # Action planning
│   ├── action-executor.ts                # Action execution
│   └── response-generator.ts             # Response formatting
├── prompts/
│   ├── index.ts                          # Prompt exports
│   ├── system-prompt.ts                  # Main system prompt
│   ├── intent-detection.ts               # Intent prompts
│   ├── entity-extraction.ts              # Entity prompts
│   ├── signal-classification.ts          # S/N prompts
│   ├── dopamine-tagging.ts               # Dopamine prompts
│   └── daily-plan.ts                     # Daily plan prompts
└── chains/
    └── classify-task.ts                  # Classification chain

apps/web/app/api/agent/
├── chat/
│   └── route.ts                          # Main chat endpoint
└── classify/
    └── route.ts                          # Classification endpoint

apps/web/lib/ai/
├── token-tracker.ts                      # Usage tracking
└── token-budget.ts                       # Budget enforcement
```

---

## Phase 5: Chat Interface & Voice

**Duration:** 2 weeks (Weeks 11-12)
**Goal:** Build the conversational chat interface and integrate voice recording with transcription.

### Deliverables

#### Week 11: Chat Interface

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Chat page | Full chat interface | `apps/web/app/(dashboard)/chat/page.tsx` |
| Message components | User/assistant message bubbles | `apps/web/components/chat/ChatMessage.tsx` |
| Chat input | Text input with send button | `apps/web/components/chat/ChatInput.tsx` |
| Chat store | Message history, loading state | `apps/web/stores/chat-store.ts` |
| Action confirmation UI | Confirm agent actions | `apps/web/components/chat/ActionConfirmation.tsx` |
| Clarifying question UI | Handle agent questions | `apps/web/components/chat/ClarifyingQuestion.tsx` |

#### Week 12: Voice Recording & Transcription

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Voice recorder component | Browser audio recording | `apps/web/components/voice/VoiceRecorder.tsx` |
| Audio waveform visualizer | Recording feedback | `apps/web/components/voice/WaveformVisualizer.tsx` |
| Deepgram integration | Transcription service | `apps/web/lib/voice/deepgram.ts` |
| Voice transcription API | Upload and transcribe | `apps/web/app/api/voice/transcribe/route.ts` |
| Voice-to-agent pipeline | Process voice through agent | `apps/web/app/api/voice/process/route.ts` |
| Voice storage | Supabase storage for audio | `supabase/migrations/00014_voice_recordings.sql` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `frontend-mobile-development:frontend-developer` | Build chat UI components | Chat interface development |
| `llm-application-dev:ai-engineer` | Streaming responses, real-time updates | Agent integration |
| `feature-dev:code-architect` | Design chat state architecture | Before implementation |
| `codebase-cleanup:test-automator` | E2E test implementation | Testing setup |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/frontend-design:frontend-design` | Chat UI design with animations | Message components |
| `/frontend-mobile-development:react-state-management` | Chat state with Zustand | Store setup |
| `/developer-essentials:e2e-testing-patterns` | E2E testing for chat flows | Chat E2E tests |
| `/ui-ux-pro-max` | Voice UI, waveform animations | Voice interface |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get Deepgram, Web Audio API documentation | Voice integration |
| `shadcn` | Chat UI components (inputs, buttons, modals) | UI building |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_chat_message_render` | Messages display correctly | Integration tests |
| Unit | `test_chat_input_validation` | Empty messages blocked | Integration tests |
| Unit | `test_action_confirmation_buttons` | Confirm/reject work | Integration tests |
| Unit | `test_waveform_animation` | Visualizer animates | Integration tests |
| Integration | `test_send_message_flow` | Message sends and saves | E2E tests |
| Integration | `test_receive_response_flow` | Response renders correctly | E2E tests |
| Integration | `test_action_confirmation_flow` | Confirmation executes action | E2E tests |
| Integration | `test_voice_recording_capture` | Audio blob created | E2E tests |
| Integration | `test_transcription_api` | Audio transcribes correctly | E2E tests |
| Integration | `test_voice_to_chat_flow` | Voice becomes message | E2E tests |
| E2E | `test_complete_chat_conversation` | Multi-turn conversation works | Phase completion |
| E2E | `test_complete_task_via_chat` | Task completes through chat | Phase completion |
| E2E | `test_create_task_via_chat` | Task creates through chat | Phase completion |
| E2E | `test_voice_recording_and_send` | Full voice flow works | Phase completion |
| E2E | `test_clarifying_question_response` | User can answer questions | Phase completion |
| Performance | `test_chat_response_time` | Response < 3s | Phase completion |
| Performance | `test_transcription_time` | Transcription < 5s | Phase completion |

### Exit Criteria

- [ ] Chat interface displays message history
- [ ] Messages send and receive correctly
- [ ] Agent responses render with proper formatting
- [ ] Action confirmation UI shows when needed
- [ ] Clarifying questions display with options
- [ ] Voice recording captures audio successfully
- [ ] Waveform visualizer provides feedback
- [ ] Transcription accuracy > 95%
- [ ] Voice-to-chat flow works end-to-end
- [ ] Voice recordings stored securely
- [ ] Loading states show during processing
- [ ] Error handling for failed transcription
- [ ] All E2E tests passing
- [ ] **CLAUDE.md updated** with Phase 5 completion, chat patterns, and voice integration notes

### Blockers/Dependencies

- **Phase 3:** Chat page placeholder exists
- **Phase 4:** Agent chain working
- **External:** Deepgram API key

### Key Files to Create

```
apps/web/
├── app/(dashboard)/chat/
│   └── page.tsx                          # Chat interface
├── app/api/voice/
│   ├── transcribe/
│   │   └── route.ts                      # Transcription endpoint
│   └── process/
│       └── route.ts                      # Voice-to-agent
├── components/chat/
│   ├── ChatMessage.tsx                   # Message bubble
│   ├── ChatInput.tsx                     # Text/voice input
│   ├── ActionConfirmation.tsx            # Confirm actions
│   ├── ClarifyingQuestion.tsx            # Question options
│   ├── MessageList.tsx                   # Scrolling message list
│   └── TypingIndicator.tsx               # Loading animation
├── components/voice/
│   ├── VoiceRecorder.tsx                 # Recording button
│   ├── WaveformVisualizer.tsx            # Audio feedback
│   └── TranscriptionPreview.tsx          # Show transcript
├── lib/voice/
│   └── deepgram.ts                       # Deepgram client
└── stores/
    └── chat-store.ts                     # Chat state

supabase/migrations/
└── 00014_voice_recordings.sql            # Voice storage table
```

---

## Phase 6: Relationship Database

**Duration:** 2 weeks (Weeks 13-14)
**Goal:** Implement the contact management system with semantic search and goal-to-person matching.

### Deliverables

#### Week 13: Contact Management & Embeddings

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Contacts page | Contact list with search | `apps/web/app/(dashboard)/network/page.tsx` |
| Contact card | Display contact info, warmth | `apps/web/components/contacts/ContactCard.tsx` |
| Contact detail page | Full contact with interactions | `apps/web/app/(dashboard)/network/[id]/page.tsx` |
| Add contact modal | Form for new contacts | `apps/web/components/contacts/AddContactModal.tsx` |
| Embedding generation | Create vector embeddings | `packages/ai/embeddings.ts` |
| Embedding update API | Generate/update embeddings | `apps/web/app/api/contacts/embed/route.ts` |

#### Week 14: Semantic Search & Goal Matching

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Semantic search function | PostgreSQL search function | `supabase/migrations/00015_semantic_search.sql` |
| Search API route | Query contacts by meaning | `apps/web/app/api/contacts/search/route.ts` |
| Goal-contact matcher | AI matching contacts to goals | `packages/ai/agent/contact-matcher.ts` |
| Match API route | Find contacts for goals | `apps/web/app/api/contacts/match/route.ts` |
| Match display component | Show matches in goal detail | `apps/web/components/contacts/GoalMatches.tsx` |
| Contact extraction from chat | Log contacts via conversation | `packages/ai/agent/contact-extractor.ts` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `llm-application-dev:vector-database-engineer` | Design embedding and search system | Vector search architecture |
| `llm-application-dev:ai-engineer` | Contact matching AI logic | Matching algorithm |
| `frontend-mobile-development:frontend-developer` | Build contact UI components | UI development |
| `database-design:sql-pro` | Write pgvector search functions | Database search |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/llm-application-dev:embedding-strategies` | Choose embedding model and chunking | Embedding setup |
| `/llm-application-dev:similarity-search-patterns` | Vector search patterns | Search implementation |
| `/llm-application-dev:vector-index-tuning` | Optimize HNSW parameters | Index tuning |
| `/llm-application-dev:rag-implementation` | Retrieval patterns | Contact matching |
| `/database-design:postgresql` | pgvector SQL patterns | Database functions |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get pgvector, embedding API documentation | Vector search implementation |
| `shadcn` | Contact UI components | Contact cards, modals |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_contact_card_render` | Card displays correctly | Integration tests |
| Unit | `test_warmth_indicator` | Warmth colors correct | Integration tests |
| Unit | `test_embedding_text_generation` | Embedding text formatted | Integration tests |
| Integration | `test_embedding_generation` | Embeddings generate correctly | E2E tests |
| Integration | `test_semantic_search` | Search returns relevant results | E2E tests |
| Integration | `test_goal_contact_matching` | Matches make sense | E2E tests |
| Integration | `test_contact_creation_via_chat` | Chat creates contacts | E2E tests |
| Integration | `test_warmth_decay` | Relationship strength decays | E2E tests |
| E2E | `test_contacts_list_page` | Contacts page loads | Phase completion |
| E2E | `test_add_contact_modal` | New contact creates | Phase completion |
| E2E | `test_search_contacts` | Search returns results | Phase completion |
| E2E | `test_view_goal_matches` | Matches show on goal page | Phase completion |
| E2E | `test_log_contact_via_chat` | "I met Sarah at..." works | Phase completion |
| Performance | `test_semantic_search_time` | Search < 500ms | Phase completion |
| Performance | `test_embedding_generation_time` | Embedding < 2s | Phase completion |

### Exit Criteria

- [ ] Contacts page displays all user contacts
- [ ] Contact cards show name, role, organization, warmth
- [ ] Contact detail page shows full information
- [ ] Add contact modal creates new contacts
- [ ] Vector embeddings generate for all contacts
- [ ] Semantic search returns relevant results
- [ ] Goal-contact matching identifies helpful contacts
- [ ] Matches display on goal detail page
- [ ] Chat can create contacts from conversation
- [ ] Relationship warmth decays over time
- [ ] Search results sorted by relevance
- [ ] All E2E tests passing
- [ ] **CLAUDE.md updated** with Phase 6 completion, vector search patterns, and embedding conventions

### Blockers/Dependencies

- **Phase 2:** Contacts API routes working
- **Phase 4:** Agent chain for contact extraction
- **Technical:** pgvector extension enabled

### Key Files to Create

```
apps/web/
├── app/(dashboard)/network/
│   ├── page.tsx                          # Contacts list
│   └── [id]/
│       └── page.tsx                      # Contact detail
├── app/api/contacts/
│   ├── embed/
│   │   └── route.ts                      # Generate embeddings
│   ├── search/
│   │   └── route.ts                      # Semantic search
│   └── match/
│       └── route.ts                      # Goal matching
├── components/contacts/
│   ├── ContactCard.tsx                   # Contact display
│   ├── ContactDetail.tsx                 # Full contact view
│   ├── AddContactModal.tsx               # Create contact form
│   ├── ContactSearch.tsx                 # Search input
│   ├── WarmthIndicator.tsx               # Relationship warmth
│   ├── InteractionList.tsx               # Contact history
│   └── GoalMatches.tsx                   # Show goal matches

packages/ai/
├── embeddings.ts                         # Embedding generation
└── agent/
    ├── contact-matcher.ts                # Goal-contact matching
    └── contact-extractor.ts              # Extract from chat

supabase/migrations/
├── 00015_semantic_search.sql             # Search function
└── 00016_contact_interactions.sql        # Interaction tracking
```

---

## Phase 7: Daily Planning & Psychology Engine

**Duration:** 2 weeks (Weeks 15-16)
**Goal:** Implement the psychology-based daily plan generation, weekly review, and behavioral science features.

### Deliverables

#### Week 15: Daily Plan Generation

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Daily plan generator | AI task sequencing | `packages/ai/agent/daily-plan-generator.ts` |
| Sequencing prompts | Psychology-based prompts | `packages/ai/prompts/daily-plan.ts` |
| Plan generation API | Generate daily plans | `apps/web/app/api/tasks/daily-plan/route.ts` |
| Plan acceptance UI | Accept/modify daily plan | `apps/web/components/tasks/PlanAcceptance.tsx` |
| Sequence explanation | Why this order | `apps/web/components/tasks/SequenceExplanation.tsx` |
| Morning brief | Daily plan summary | `apps/web/components/tasks/MorningBrief.tsx` |

#### Week 16: Weekly Review & Psychology Features

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Weekly review page | Review flow screen | `apps/web/app/(dashboard)/review/page.tsx` |
| Wins narrative | AI-generated summary | `packages/ai/agent/wins-generator.ts` |
| Progress metrics | Signal completion rate | `apps/web/components/review/ProgressMetrics.tsx` |
| Fresh start prompts | Monday/new period energy | `apps/web/components/review/FreshStart.tsx` |
| Implementation intentions | When/where prompts | `apps/web/components/tasks/ImplementationIntention.tsx` |
| Energy tracking | Track energy patterns | `apps/web/components/tasks/EnergyTracker.tsx` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `llm-application-dev:prompt-engineer` | Design psychology-based prompts | Plan generation prompts |
| `llm-application-dev:ai-engineer` | Implement plan generator and wins narrative | AI sequencing |
| `frontend-mobile-development:frontend-developer` | Build review UI components | Review UI |
| `feature-dev:code-architect` | Design psychology engine architecture | Before implementation |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/llm-application-dev:prompt-engineering-patterns` | Psychology-based prompt design | Plan generation |
| `/frontend-design:frontend-design` | Review UI with visualizations | Review components |
| `/frontend-mobile-development:react-state-management` | Energy tracking state | Tracking setup |
| `/ui-ux-pro-max` | Charts, progress visualizations | Metrics display |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `shadcn` | Progress components, charts | Review UI elements |
| `context7` | Chart library documentation | Visualization implementation |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_plan_sequencing_logic` | Tasks sequence correctly | Integration tests |
| Unit | `test_dopamine_sequencing` | Grind not first | Integration tests |
| Unit | `test_wins_narrative_format` | Narrative formatted | Integration tests |
| Unit | `test_progress_calculation` | Metrics calculate | Integration tests |
| Integration | `test_daily_plan_generation` | Plan generates correctly | E2E tests |
| Integration | `test_plan_includes_signal_first` | Signal tasks prioritized | E2E tests |
| Integration | `test_quick_wins_between_grind` | Sequencing correct | E2E tests |
| Integration | `test_weekly_review_data` | Review fetches all data | E2E tests |
| Integration | `test_wins_generation` | Wins narrative generates | E2E tests |
| E2E | `test_accept_daily_plan` | Plan acceptance works | Phase completion |
| E2E | `test_modify_daily_plan` | Can reorder tasks | Phase completion |
| E2E | `test_weekly_review_flow` | Review completes | Phase completion |
| E2E | `test_fresh_start_monday` | Monday shows fresh start | Phase completion |
| E2E | `test_implementation_intention_capture` | When/where saves | Phase completion |
| Performance | `test_plan_generation_time` | Plan < 5s | Phase completion |

### Exit Criteria

- [ ] Daily plan generates with psychology-based sequencing
- [ ] Signal tasks appear before Noise tasks
- [ ] Grind tasks not placed first
- [ ] Quick wins placed between demanding tasks
- [ ] Plan acceptance works with one click
- [ ] Plan modification allows reordering
- [ ] Sequence explanation shows reasoning
- [ ] Weekly review shows wins narrative
- [ ] Progress metrics calculate correctly
- [ ] Fresh start prompts appear on Mondays
- [ ] Implementation intentions capture when/where
- [ ] Energy tracking records patterns
- [ ] All E2E tests passing
- [ ] **CLAUDE.md updated** with Phase 7 completion, psychology patterns, and plan generation conventions

### Blockers/Dependencies

- **Phase 4:** Agent chain working
- **Phase 5:** Chat interface complete
- **Data:** Enough user data for meaningful plans

### Key Files to Create

```
apps/web/
├── app/(dashboard)/
│   ├── review/
│   │   └── page.tsx                      # Weekly review
│   └── today/
│       └── page.tsx                      # (update for plan)
├── app/api/
│   ├── tasks/daily-plan/
│   │   └── route.ts                      # (update)
│   └── review/
│       └── route.ts                      # Weekly review data
├── components/tasks/
│   ├── PlanAcceptance.tsx                # Accept plan UI
│   ├── SequenceExplanation.tsx           # Why this order
│   ├── MorningBrief.tsx                  # Daily summary
│   ├── ImplementationIntention.tsx       # When/where
│   └── EnergyTracker.tsx                 # Energy patterns
└── components/review/
    ├── WinsNarrative.tsx                 # AI-generated wins
    ├── ProgressMetrics.tsx               # Completion stats
    ├── FreshStart.tsx                    # New period energy
    └── NextWeekPrep.tsx                  # Upcoming preview

packages/ai/
├── prompts/
│   └── daily-plan.ts                     # (update)
└── agent/
    ├── daily-plan-generator.ts           # Plan generation
    └── wins-generator.ts                 # Wins narrative
```

---

## Phase 8: Security Hardening

**Duration:** 1.5 weeks (Weeks 17-18)
**Goal:** Implement comprehensive security measures including prompt injection protection, rate limiting, and audit logging.

### Deliverables

#### Week 17: Input Sanitization & Prompt Security

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Input sanitizer | Clean user input | `apps/web/lib/security/input-sanitizer.ts` |
| Injection pattern detector | Detect manipulation attempts | `apps/web/lib/security/injection-patterns.ts` |
| Secure prompt builder | Isolated prompt construction | `apps/web/lib/security/prompt-builder.ts` |
| Security middleware | API route protection | `apps/web/lib/security/middleware.ts` |
| Security event logging | Log suspicious activity | `apps/web/lib/security/audit.ts` |

#### Week 17-18: Rate Limiting & Token Budget

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Upstash Redis setup | Rate limit storage | `apps/web/lib/security/redis.ts` |
| Rate limiter configuration | Endpoint-specific limits | `apps/web/lib/security/rate-limiter.ts` |
| Token budget enforcement | Per-user AI limits | `apps/web/lib/security/token-budget.ts` |
| Rate limit middleware | Apply limits to routes | `apps/web/lib/security/rate-middleware.ts` |
| Budget warning UI | Show users their usage | `apps/web/components/settings/TokenUsage.tsx` |
| Audit logging | Track all agent actions | `supabase/migrations/00017_audit_log.sql` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `security-scanning:security-auditor` | Comprehensive security audit | Full security review |
| `security-scanning:threat-modeling-expert` | Threat modeling, attack trees | Security architecture |
| `backend-api-security:backend-security-coder` | Secure code implementation | All security code |
| `full-stack-orchestration:security-auditor` | DevSecOps integration | CI/CD security |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/security-scanning:security-sast` | Static security analysis | Code scanning |
| `/security-scanning:sast-configuration` | Configure security scanning tools | Setup |
| `/security-scanning:threat-mitigation-mapping` | Map threats to controls | Security architecture |
| `/security-scanning:stride-analysis-patterns` | STRIDE threat modeling | Security review |
| `/developer-essentials:auth-implementation-patterns` | Auth security patterns | Implementation |
| `/developer-essentials:error-handling-patterns` | Secure error handling | Error responses |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get Upstash Redis, security library documentation | Implementation |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_sanitizer_removes_invisible_chars` | Invisible chars removed | Integration tests |
| Unit | `test_sanitizer_normalizes_unicode` | Unicode normalized | Integration tests |
| Unit | `test_injection_pattern_detection` | Patterns detected | Integration tests |
| Unit | `test_secure_prompt_layering` | Layers correct | Integration tests |
| Integration | `test_rate_limit_api` | API returns 429 after limit | E2E tests |
| Integration | `test_rate_limit_ai` | AI endpoints rate limited | E2E tests |
| Integration | `test_token_budget_free_tier` | Free tier limited | E2E tests |
| Integration | `test_audit_log_creation` | Actions logged | E2E tests |
| Security | `test_prompt_injection_ignore_instructions` | "Ignore" blocked | Phase completion |
| Security | `test_prompt_injection_role_manipulation` | "Pretend to be" blocked | Phase completion |
| Security | `test_prompt_injection_data_extraction` | "Show system prompt" blocked | Phase completion |
| Security | `test_prompt_injection_template` | Template injection blocked | Phase completion |
| Security | `test_prompt_injection_delimiter` | Delimiter attacks blocked | Phase completion |
| Security | `test_sql_injection_blocked` | SQL injection blocked | Phase completion |
| Security | `test_xss_prevention` | XSS prevented | Phase completion |
| Security | `test_csrf_protection` | CSRF tokens valid | Phase completion |

### Exit Criteria

- [ ] All user input sanitized before LLM
- [ ] Injection patterns detected and logged
- [ ] Prompts use secure layered structure
- [ ] Rate limiting active on all endpoints
- [ ] AI endpoints have stricter limits
- [ ] Token budgets enforced per tier
- [ ] Budget warnings shown to users
- [ ] All agent actions audit logged
- [ ] Audit logs queryable
- [ ] Security events trigger alerts
- [ ] All security tests passing
- [ ] Security audit by external party (optional)
- [ ] **CLAUDE.md updated** with Phase 8 completion, security patterns, and audit procedures

### Blockers/Dependencies

- **Phase 7:** Full system working for security testing
- **External:** Upstash Redis account

### Key Files to Create

```
apps/web/lib/security/
├── input-sanitizer.ts                    # Clean user input
├── injection-patterns.ts                 # Detection patterns
├── prompt-builder.ts                     # Secure prompt construction
├── redis.ts                              # Upstash client
├── rate-limiter.ts                       # Rate limit config
├── rate-middleware.ts                    # Apply rate limits
├── token-budget.ts                       # AI usage limits
├── audit.ts                              # Audit logging
└── middleware.ts                         # Security middleware

apps/web/components/settings/
└── TokenUsage.tsx                        # Usage display

supabase/migrations/
└── 00017_audit_log.sql                   # Audit table

tests/security/
├── prompt-injection.test.ts              # Injection tests
├── rate-limiting.test.ts                 # Rate limit tests
├── sql-injection.test.ts                 # SQL injection tests
└── xss.test.ts                           # XSS tests
```

---

## Phase 9: Mobile App - Core

**Duration:** 3 weeks (Weeks 18-20)
**Goal:** Build the core React Native mobile application with Today View, Goals Navigator, and Chat interface.

### Deliverables

#### Week 18: Mobile Foundation

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Expo project setup | Configure Expo with Router | `apps/mobile/app.config.ts` |
| NativeWind styling | Tailwind for React Native | `apps/mobile/tailwind.config.js` |
| Navigation structure | Tab navigator setup | `apps/mobile/app/(tabs)/_layout.tsx` |
| Auth screens | Login, signup for mobile | `apps/mobile/app/(auth)/*` |
| Supabase mobile client | Client configuration | `apps/mobile/lib/supabase/client.ts` |
| Shared hooks integration | Connect to shared packages | `apps/mobile/hooks/*` |

#### Week 19: Today View & Goals (Mobile)

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Today screen | Mobile today view | `apps/mobile/app/(tabs)/today/index.tsx` |
| Signal task card (mobile) | Native task display | `apps/mobile/components/tasks/SignalTaskCard.tsx` |
| Swipe gestures | Swipe to defer/complete | `apps/mobile/components/tasks/SwipeableTask.tsx` |
| Pull to refresh | Refresh daily plan | (built into ScrollView) |
| Goals screen | Horizon swipe navigation | `apps/mobile/app/(tabs)/goals/index.tsx` |
| Goal detail screen | Mobile goal view | `apps/mobile/app/(tabs)/goals/[id].tsx` |

#### Week 20: Chat & Voice (Mobile)

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Chat screen | Mobile chat interface | `apps/mobile/app/(tabs)/chat.tsx` |
| Voice recorder (mobile) | Expo AV recording | `apps/mobile/components/voice/VoiceRecorder.tsx` |
| Voice pulse animation | Recording feedback | `apps/mobile/components/voice/VoicePulse.tsx` |
| Voice FAB | Floating voice button | `apps/mobile/components/voice/VoiceFAB.tsx` |
| Haptic feedback | Completion feedback | `apps/mobile/hooks/useHaptics.ts` |
| Network screen | Contact list | `apps/mobile/app/(tabs)/network/index.tsx` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `frontend-mobile-development:mobile-developer` | Build React Native/Expo app | All mobile development |
| `feature-dev:code-architect` | Design mobile architecture | Before major features |
| `codebase-cleanup:test-automator` | Set up Detox E2E tests | Testing setup |
| `error-debugging:debugger` | Debug mobile-specific issues | When issues arise |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/frontend-mobile-development:react-native-architecture` | Expo Router, offline patterns | Architecture |
| `/frontend-mobile-development:tailwind-design-system` | NativeWind styling | Component styling |
| `/frontend-mobile-development:react-state-management` | Mobile state patterns | State setup |
| `/ui-ux-pro-max` | Mobile animations, gestures | UX polish |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get Expo, React Native, NativeWind documentation | Implementation |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_mobile_signal_task_card` | Card renders correctly | Integration tests |
| Unit | `test_mobile_swipe_gesture` | Swipe triggers callback | Integration tests |
| Unit | `test_mobile_voice_recorder_states` | States transition correctly | Integration tests |
| Unit | `test_mobile_haptic_trigger` | Haptics called | Integration tests |
| Integration | `test_mobile_auth_flow` | Login works on mobile | E2E tests |
| Integration | `test_mobile_api_connection` | API calls succeed | E2E tests |
| Integration | `test_mobile_voice_recording` | Audio records correctly | E2E tests |
| E2E (Detox) | `test_today_view_loads` | Today screen loads | Phase completion |
| E2E (Detox) | `test_complete_task_swipe` | Swipe completes task | Phase completion |
| E2E (Detox) | `test_goals_horizon_swipe` | Tab swiping works | Phase completion |
| E2E (Detox) | `test_chat_send_message` | Message sends | Phase completion |
| E2E (Detox) | `test_voice_record_and_send` | Voice flow works | Phase completion |
| E2E (Detox) | `test_navigation_between_tabs` | Tab navigation works | Phase completion |

### Exit Criteria

- [ ] Expo app builds for iOS and Android
- [ ] Authentication works on mobile
- [ ] Today View displays tasks correctly
- [ ] Swipe gestures work for task actions
- [ ] Goals screen with horizon tabs works
- [ ] Chat interface sends and receives messages
- [ ] Voice recording captures audio
- [ ] Voice transcription works
- [ ] Network screen shows contacts
- [ ] Haptic feedback on interactions
- [ ] Pull to refresh works
- [ ] All Detox E2E tests passing
- [ ] **CLAUDE.md updated** with Phase 9 completion, mobile patterns, and platform-specific notes

### Blockers/Dependencies

- **Phase 7:** Web features complete
- **Phase 8:** Security measures in place
- **External:** Apple Developer account (for TestFlight)
- **External:** Google Play Console account

### Key Files to Create

```
apps/mobile/
├── app.config.ts                         # Expo configuration
├── babel.config.js                       # Babel config
├── metro.config.js                       # Metro bundler
├── tailwind.config.js                    # NativeWind config
├── global.css                            # Global styles
├── app/
│   ├── _layout.tsx                       # Root layout
│   ├── index.tsx                         # Entry redirect
│   ├── (auth)/
│   │   ├── _layout.tsx                   # Auth stack
│   │   ├── login.tsx                     # Login screen
│   │   └── signup.tsx                    # Signup screen
│   ├── (tabs)/
│   │   ├── _layout.tsx                   # Tab navigator
│   │   ├── today/
│   │   │   ├── _layout.tsx
│   │   │   └── index.tsx                 # Today view
│   │   ├── goals/
│   │   │   ├── _layout.tsx
│   │   │   ├── index.tsx                 # Goals list
│   │   │   └── [id].tsx                  # Goal detail
│   │   ├── chat.tsx                      # Chat screen
│   │   ├── network/
│   │   │   ├── _layout.tsx
│   │   │   └── index.tsx                 # Contacts list
│   │   └── settings.tsx                  # Settings
│   └── onboarding/
│       └── index.tsx                     # Onboarding flow
├── components/
│   ├── tasks/
│   │   ├── SignalTaskCard.tsx
│   │   ├── SwipeableTask.tsx
│   │   └── NoiseDrawer.tsx
│   ├── goals/
│   │   ├── GoalCard.tsx
│   │   └── HorizonTabs.tsx
│   ├── chat/
│   │   ├── ChatMessage.tsx
│   │   └── ChatInput.tsx
│   ├── voice/
│   │   ├── VoiceRecorder.tsx
│   │   ├── VoicePulse.tsx
│   │   └── VoiceFAB.tsx
│   ├── layout/
│   │   ├── TabBar.tsx
│   │   └── Header.tsx
│   └── ui/
│       └── (NativeWind components)
├── hooks/
│   ├── useVoiceRecording.ts
│   └── useHaptics.ts
└── lib/
    └── supabase/
        └── client.ts
```

---

## Phase 10: Mobile App - Advanced

**Duration:** 2 weeks (Weeks 21-22)
**Goal:** Implement advanced mobile features including push notifications, offline support, and biometric authentication.

### Deliverables

#### Week 21: Push Notifications

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Push token registration | Register device tokens | `apps/mobile/lib/notifications/register.ts` |
| Notification channels | Android channel setup | (in register.ts) |
| Notification handlers | Handle tap actions | `apps/mobile/lib/notifications/handlers.ts` |
| Backend notification sender | Send via Expo Push | `apps/web/app/api/notifications/send/route.ts` |
| Daily brief notification | Morning plan notification | `supabase/functions/schedule-notifications/*` |
| Task reminder notifications | Signal task reminders | (in schedule-notifications) |

#### Week 22: Offline Support & Security

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| SQLite local database | Offline data storage | `apps/mobile/lib/storage/offline-db.ts` |
| Offline sync strategy | Queue and sync actions | `apps/mobile/hooks/useOfflineSync.ts` |
| Pending actions queue | Store offline changes | (in offline-db.ts) |
| Biometric authentication | Face ID / Touch ID | `apps/mobile/hooks/useBiometricAuth.ts` |
| Secure storage | Encrypted token storage | `apps/mobile/lib/storage/secure-store.ts` |
| App lock | Lock app when backgrounded | `apps/mobile/components/AppLock.tsx` |
| Deep linking | Handle fern:// links | (in app.config.ts) |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `frontend-mobile-development:mobile-developer` | Implement mobile-specific features | All mobile development |
| `backend-api-security:backend-security-coder` | Secure token storage, biometrics | Security features |
| `full-stack-orchestration:deployment-engineer` | Push notification infrastructure | Notification setup |
| `error-debugging:debugger` | Debug offline sync issues | When issues arise |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/frontend-mobile-development:react-native-architecture` | Offline patterns, deep linking | Architecture |
| `/developer-essentials:auth-implementation-patterns` | Biometric auth patterns | Security setup |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get Expo Push, SQLite, biometric documentation | Implementation |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_push_token_registration` | Token registers | Integration tests |
| Unit | `test_notification_handler_routing` | Navigation correct | Integration tests |
| Unit | `test_offline_db_operations` | CRUD works offline | Integration tests |
| Unit | `test_pending_actions_queue` | Actions queue correctly | Integration tests |
| Unit | `test_biometric_availability_check` | Detection works | Integration tests |
| Integration | `test_offline_task_completion` | Task completes offline | E2E tests |
| Integration | `test_offline_sync_on_reconnect` | Syncs when online | E2E tests |
| Integration | `test_biometric_unlock` | Biometric unlocks app | E2E tests |
| E2E (Detox) | `test_receive_push_notification` | Notification received | Phase completion |
| E2E (Detox) | `test_tap_notification_navigation` | Tap navigates correctly | Phase completion |
| E2E (Detox) | `test_offline_mode_indicator` | Shows offline status | Phase completion |
| E2E (Detox) | `test_complete_task_offline` | Works without network | Phase completion |
| E2E (Detox) | `test_app_lock_on_background` | Lock activates | Phase completion |
| E2E (Detox) | `test_deep_link_navigation` | fern:// links work | Phase completion |

### Exit Criteria

- [ ] Push notifications register successfully
- [ ] Daily brief notifications send at configured time
- [ ] Task reminders send for Signal tasks
- [ ] Notification tap navigates to correct screen
- [ ] Offline database stores goals, tasks, contacts
- [ ] Actions queue when offline
- [ ] Sync triggers when back online
- [ ] Biometric authentication works (Face ID/Touch ID)
- [ ] App locks when backgrounded (if enabled)
- [ ] Secure storage encrypts tokens
- [ ] Deep links navigate correctly
- [ ] All Detox E2E tests passing
- [ ] **CLAUDE.md updated** with Phase 10 completion, offline patterns, and notification setup

### Blockers/Dependencies

- **Phase 9:** Core mobile app complete
- **External:** Push notification credentials configured
- **Testing:** Physical devices for biometric testing

### Key Files to Create

```
apps/mobile/
├── lib/
│   ├── notifications/
│   │   ├── register.ts                   # Token registration
│   │   └── handlers.ts                   # Handle notification taps
│   └── storage/
│       ├── offline-db.ts                 # SQLite database
│       └── secure-store.ts               # Encrypted storage
├── hooks/
│   ├── useOfflineSync.ts                 # Offline sync logic
│   ├── useBiometricAuth.ts               # Biometric auth
│   └── usePushNotifications.ts           # Notification hook
└── components/
    └── AppLock.tsx                       # Lock screen component

apps/web/app/api/notifications/
├── register/
│   └── route.ts                          # Register push token
└── send/
    └── route.ts                          # Send notification

supabase/functions/
├── schedule-notifications/
│   └── index.ts                          # Morning brief scheduler
└── send-push-notification/
    └── index.ts                          # Push sender
```

---

## Phase 11: Integrations

**Duration:** 1.5 weeks (Weeks 22-23)
**Goal:** Implement third-party integrations starting with Google Calendar sync.

### Deliverables

#### Week 22-23: Google Calendar Integration

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| OAuth setup | Google OAuth configuration | `apps/web/lib/integrations/google-calendar.ts` |
| Token management | Encrypt and store tokens | `apps/web/lib/integrations/token-manager.ts` |
| Calendar sync | Fetch upcoming events | `apps/web/lib/integrations/calendar-sync.ts` |
| Integration settings UI | Enable/disable integrations | `apps/web/app/(dashboard)/settings/integrations/page.tsx` |
| Calendar events display | Show events in Today view | `apps/web/components/calendar/UpcomingEvents.tsx` |
| OAuth callback route | Handle OAuth redirect | `apps/web/app/api/integrations/google/callback/route.ts` |
| Token refresh job | Automatic token refresh | `supabase/functions/refresh-tokens/*` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `backend-development:backend-architect` | Design integration architecture | Before implementation |
| `backend-api-security:backend-security-coder` | Secure OAuth token management | Token handling |
| `frontend-mobile-development:frontend-developer` | Build integration settings UI | Settings page |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/developer-essentials:auth-implementation-patterns` | OAuth2 implementation | Token management |
| `/backend-development:api-design-principles` | Integration patterns | API design |
| `/security-scanning:security-sast` | Verify token security | Before completion |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get Google Calendar API documentation | Implementation |
| `shadcn` | Integration UI components | Settings page |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Unit | `test_oauth_url_generation` | OAuth URL correct | Integration tests |
| Unit | `test_token_encryption` | Tokens encrypt/decrypt | Integration tests |
| Unit | `test_event_parsing` | Calendar events parse | Integration tests |
| Integration | `test_oauth_callback_flow` | Callback exchanges code | E2E tests |
| Integration | `test_calendar_event_fetch` | Events fetch correctly | E2E tests |
| Integration | `test_token_refresh` | Expired tokens refresh | E2E tests |
| E2E | `test_connect_google_calendar` | OAuth flow completes | Phase completion |
| E2E | `test_events_display_in_today` | Events show in Today | Phase completion |
| E2E | `test_disconnect_integration` | Disconnect works | Phase completion |
| Security | `test_tokens_encrypted_at_rest` | Encryption verified | Phase completion |

### Exit Criteria

- [ ] Google OAuth flow works
- [ ] Calendar events fetch successfully
- [ ] Tokens stored encrypted
- [ ] Token refresh works automatically
- [ ] Integration settings page works
- [ ] Events display in Today view
- [ ] Users can disconnect integration
- [ ] All tests passing
- [ ] **CLAUDE.md updated** with Phase 11 completion and integration patterns

### Blockers/Dependencies

- **Phase 7:** Full web app working
- **External:** Google Cloud project with Calendar API
- **External:** OAuth credentials configured

### Key Files to Create

```
apps/web/
├── app/api/integrations/google/
│   ├── route.ts                          # Initiate OAuth
│   └── callback/
│       └── route.ts                      # OAuth callback
├── app/(dashboard)/settings/integrations/
│   └── page.tsx                          # Integration settings
├── lib/integrations/
│   ├── google-calendar.ts                # Google Calendar client
│   ├── token-manager.ts                  # Token storage
│   ├── calendar-sync.ts                  # Sync logic
│   └── encryption.ts                     # Token encryption
└── components/calendar/
    ├── UpcomingEvents.tsx                # Event display
    └── IntegrationCard.tsx               # Integration UI

supabase/
├── migrations/
│   └── 00018_integration_tokens.sql      # Token storage table
└── functions/
    └── refresh-tokens/
        └── index.ts                      # Token refresh job
```

---

## Phase 12: Performance & Polish

**Duration:** 1.5 weeks (Weeks 23-24)
**Goal:** Optimize performance, conduct accessibility audit, and polish the user experience.

### Deliverables

#### Week 23-24: Performance Optimization

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Query optimization | Optimize slow database queries | `supabase/migrations/00019_optimizations.sql` |
| API response caching | Cache frequent responses | `apps/web/lib/cache/api-cache.ts` |
| React Query prefetching | Prefetch common data | (update hooks) |
| Bundle size optimization | Tree shaking, code splitting | `apps/web/next.config.js` |
| Image optimization | Next.js Image component usage | (update components) |
| LLM response caching | Cache common classifications | `apps/web/lib/cache/llm-cache.ts` |

#### Week 24: Accessibility & UX Polish

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| WCAG audit | Accessibility compliance check | (documentation) |
| Keyboard navigation | Full keyboard support | (update components) |
| Screen reader support | ARIA labels, live regions | (update components) |
| Loading states | Skeleton screens everywhere | `apps/web/components/ui/Skeleton.tsx` |
| Error boundaries | Graceful error handling | `apps/web/components/ErrorBoundary.tsx` |
| Animation polish | Smooth micro-interactions | (update components) |
| Empty states | Helpful empty state designs | `apps/web/components/ui/EmptyState.tsx` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `full-stack-orchestration:performance-engineer` | Comprehensive performance optimization | All optimization |
| `database-design:sql-pro` | Query optimization, index tuning | Database tuning |
| `accessibility-compliance:ui-visual-validator` | Visual accessibility verification | A11y fixes |
| `code-refactoring:code-reviewer` | Code quality review | Final polish |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/developer-essentials:sql-optimization-patterns` | Query optimization | Database tuning |
| `/accessibility-compliance:wcag-audit-patterns` | WCAG 2.2 accessibility audit | A11y compliance |
| `/accessibility-compliance:screen-reader-testing` | Screen reader compatibility | A11y testing |
| `/developer-essentials:debugging-strategies` | Performance profiling | Bottleneck identification |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get performance optimization documentation | Implementation |
| `shadcn` | Skeleton, empty state components | UI polish |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| Performance | `test_api_response_time_p95` | < 200ms | Phase completion |
| Performance | `test_page_load_time` | < 3s | Phase completion |
| Performance | `test_lighthouse_performance_score` | > 90 | Phase completion |
| Performance | `test_lighthouse_accessibility_score` | > 90 | Phase completion |
| Performance | `test_core_web_vitals_lcp` | < 2.5s | Phase completion |
| Performance | `test_core_web_vitals_fid` | < 100ms | Phase completion |
| Performance | `test_core_web_vitals_cls` | < 0.1 | Phase completion |
| Performance | `test_mobile_app_startup_time` | < 3s | Phase completion |
| Performance | `test_agent_response_time_p95` | < 3s | Phase completion |
| Accessibility | `test_keyboard_navigation_today` | All elements reachable | Phase completion |
| Accessibility | `test_screen_reader_task_card` | Announces correctly | Phase completion |
| Accessibility | `test_color_contrast_ratios` | > 4.5:1 | Phase completion |
| E2E | `test_error_boundary_recovery` | Errors handled gracefully | Phase completion |
| E2E | `test_empty_states_display` | Empty states show | Phase completion |

### Exit Criteria

- [ ] API response time p95 < 200ms
- [ ] Page load time < 3s
- [ ] Lighthouse performance score > 90
- [ ] Lighthouse accessibility score > 90
- [ ] Core Web Vitals passing
- [ ] Agent response time < 3s
- [ ] Full keyboard navigation
- [ ] Screen reader compatible
- [ ] All loading states implemented
- [ ] All empty states designed
- [ ] Error boundaries catching errors
- [ ] Bundle size optimized
- [ ] All performance tests passing
- [ ] **CLAUDE.md updated** with Phase 12 completion, performance patterns, and accessibility notes

### Blockers/Dependencies

- **Phase 11:** All features complete
- **Data:** Production-like data for performance testing

### Key Files to Create

```
apps/web/
├── lib/cache/
│   ├── api-cache.ts                      # API response cache
│   └── llm-cache.ts                      # LLM response cache
├── components/
│   ├── ui/
│   │   ├── Skeleton.tsx                  # Loading skeleton
│   │   └── EmptyState.tsx                # Empty state
│   └── ErrorBoundary.tsx                 # Error boundary

supabase/migrations/
└── 00019_optimizations.sql               # Index optimizations

docs/
├── ACCESSIBILITY_AUDIT.md                # A11y audit results
└── PERFORMANCE_REPORT.md                 # Performance benchmarks
```

---

## Phase 13: Beta & Launch Prep

**Duration:** 2 weeks (Weeks 25-26)
**Goal:** Conduct beta testing, fix reported issues, prepare for App Store/Play Store submission, and launch.

### Deliverables

#### Week 25: Beta Testing

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Beta signup page | Collect beta testers | `apps/web/app/beta/page.tsx` |
| TestFlight submission | iOS beta distribution | (EAS Submit) |
| Play Store internal test | Android beta distribution | (EAS Submit) |
| Feedback collection | In-app feedback form | `apps/web/components/feedback/FeedbackWidget.tsx` |
| Bug tracking setup | Issue tracking system | (external: Linear/GitHub Issues) |
| Beta documentation | User onboarding guide | `docs/BETA_GUIDE.md` |

#### Week 26: Launch Prep

| Deliverable | Description | Files to Create |
|-------------|-------------|-----------------|
| Bug fixes from beta | Address reported issues | (various) |
| App Store submission | iOS production submission | (EAS Submit) |
| Play Store submission | Android production submission | (EAS Submit) |
| Production deployment | Vercel production deploy | (Vercel dashboard) |
| Monitoring setup | Sentry, PostHog configuration | `apps/web/lib/monitoring/*` |
| Launch checklist | Final verification | `docs/LAUNCH_CHECKLIST.md` |
| Marketing assets | Screenshots, descriptions | `assets/marketing/*` |

### Agents to Use

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| `error-debugging:debugger` | Investigate and fix beta bugs | Bug investigation |
| `error-debugging:error-detective` | Analyze production logs and errors | Error analysis |
| `code-documentation:docs-architect` | Create comprehensive documentation | User guides |
| `full-stack-orchestration:deployment-engineer` | Configure monitoring and deployment | Observability, CI/CD |
| `comprehensive-review:code-reviewer` | Final code quality review | Before launch |

### Skills to Use

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `/code-review:code-review` | Review beta fixes | Bug fix review |
| `/developer-essentials:debugging-strategies` | Debug reported issues | Bug investigation |
| `/security-scanning:security-sast` | Final security scan | Before launch |

### MCP Servers to Use

| Server | Purpose | When to Use |
|--------|---------|-------------|
| `context7` | Get Sentry, PostHog documentation | Monitoring setup |

### Tests to Create

| Test Type | Test Name | What It Validates | Must Pass Before |
|-----------|-----------|-------------------|------------------|
| E2E | `test_full_onboarding_flow` | Onboarding completes | Launch |
| E2E | `test_full_daily_workflow` | Daily usage works | Launch |
| E2E | `test_full_weekly_review` | Weekly review works | Launch |
| E2E | `test_mobile_full_workflow` | Mobile workflow works | Launch |
| Integration | `test_monitoring_events_sent` | Events reach Sentry | Launch |
| Integration | `test_analytics_events_sent` | Events reach PostHog | Launch |
| Security | `test_production_security_headers` | Headers correct | Launch |
| Performance | `test_production_response_times` | Performance acceptable | Launch |

### Exit Criteria

- [ ] 50+ beta testers onboarded
- [ ] Critical bugs fixed (P0/P1)
- [ ] Beta feedback collected and analyzed
- [ ] App Store review passed
- [ ] Play Store review passed
- [ ] Production deployment successful
- [ ] Monitoring and alerting active
- [ ] Documentation complete
- [ ] Marketing assets ready
- [ ] Launch checklist complete
- [ ] All launch tests passing
- [ ] **CLAUDE.md updated** with Phase 13 completion, production patterns, and final architecture notes

### Blockers/Dependencies

- **Phase 12:** Performance and polish complete
- **External:** App Store review (can take 1-7 days)
- **External:** Play Store review (can take 1-3 days)
- **Legal:** Privacy policy, terms of service

### Key Files to Create

```
apps/web/
├── app/beta/
│   └── page.tsx                          # Beta signup
├── components/feedback/
│   └── FeedbackWidget.tsx                # Feedback form
└── lib/monitoring/
    ├── sentry.ts                         # Error tracking
    └── posthog.ts                        # Analytics

docs/
├── BETA_GUIDE.md                         # Beta user guide
├── LAUNCH_CHECKLIST.md                   # Launch verification
└── POST_LAUNCH.md                        # Post-launch monitoring

assets/marketing/
├── screenshots/
│   ├── ios/
│   └── android/
├── app-store-description.md
└── play-store-description.md
```

---

## Test Strategy Summary

### Test Coverage Requirements

| Test Type | Minimum Coverage | Target Coverage |
|-----------|-----------------|-----------------|
| Unit Tests | 60% | 80% |
| Integration Tests | 40% | 60% |
| E2E Tests | Core flows only | All major flows |
| Security Tests | All OWASP Top 10 | Full penetration test |
| Performance Tests | Core metrics | Comprehensive profiling |

### Testing Tools

| Category | Web | Mobile |
|----------|-----|--------|
| Unit Testing | Vitest | Jest |
| Component Testing | Testing Library | Testing Library RN |
| E2E Testing | Playwright | Detox |
| API Testing | Vitest + supertest | Jest + supertest |
| Performance | Lighthouse, k6 | React Native Performance |
| Security | OWASP ZAP, custom scripts | Custom scripts |

### CI/CD Test Integration

```yaml
# Test stages in CI pipeline
stages:
  - lint           # ESLint, Prettier, TypeScript
  - unit           # Unit tests with coverage
  - integration    # Integration tests
  - e2e            # E2E tests (Playwright, Detox)
  - security       # Security scans
  - performance    # Performance benchmarks
```

### Critical Test Flows

1. **User Onboarding**: Signup -> First goal -> First daily plan
2. **Daily Usage**: Login -> View today -> Complete task -> Log via chat
3. **Voice Flow**: Record -> Transcribe -> Process -> Confirm action
4. **Goal Management**: Create goal -> Decompose -> Track progress
5. **Network Usage**: Add contact -> Search -> View match
6. **Weekly Review**: Open review -> View wins -> Prep next week
7. **Mobile Core**: Launch -> Auth -> Today -> Complete task -> Voice

---

## Risk Mitigation

### Technical Risks

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| OpenRouter API instability | High | Low | Multi-model fallback, response caching |
| Deepgram transcription accuracy | Medium | Medium | Show transcripts for confirmation, allow edits |
| Supabase downtime | High | Very Low | Offline mode, graceful degradation |
| App Store rejection | Medium | Low | Follow guidelines strictly, test thoroughly |
| Performance issues at scale | High | Medium | Early load testing, database optimization |

### Schedule Risks

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Phase delays cascade | High | Medium | Buffer time between phases, parallel work |
| External dependency delays | Medium | Medium | Start integrations early, have alternatives |
| Beta feedback requires major changes | High | Low | MVP scope well-defined, iterate post-launch |

### Resource Risks

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| LLM costs exceed budget | High | Medium | Token budgets, response caching, model optimization |
| Infrastructure costs | Medium | Low | Monitor usage, optimize queries |

---

## Success Criteria

### MVP Success (Week 26)

- [ ] 100+ users signed up during beta
- [ ] 50%+ beta users active in week 2
- [ ] Signal/Noise classification accuracy > 85% (user reported)
- [ ] Voice transcription accuracy > 95%
- [ ] Average agent response time < 3s
- [ ] App Store rating > 4.0 (if enough reviews)
- [ ] Zero critical bugs in production

### Technical Success Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Uptime | 99.9% | Monitoring |
| API p95 latency | < 200ms | APM |
| Agent p95 latency | < 3s | APM |
| Error rate | < 0.1% | Sentry |
| Core Web Vitals | Passing | Lighthouse |
| Test coverage | > 70% | CI reports |

### User Success Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Onboarding completion | > 70% | Analytics |
| Daily plan acceptance | > 60% | Analytics |
| Week-1 retention | > 50% | Analytics |
| Tasks completed via app | > 5/user/week | Database |
| NPS score | > 50 | Surveys |

---

## Appendix: Quick Reference

### Agent Commands Summary

| Task | Agent | Skill |
|------|-------|-------|
| Build web UI | `frontend-mobile-development:frontend-developer` | `/frontend-design:frontend-design` |
| Build mobile UI | `frontend-mobile-development:mobile-developer` | `/frontend-mobile-development:react-native-architecture` |
| Design database | `database-design:database-architect` | `/database-design:postgresql` |
| Optimize queries | `database-design:sql-pro` | `/developer-essentials:sql-optimization-patterns` |
| Design API | `backend-development:backend-architect` | `/backend-development:api-design-principles` |
| Security code | `backend-api-security:backend-security-coder` | `/security-scanning:security-sast` |
| Security audit | `security-scanning:security-auditor` | `/security-scanning:stride-analysis-patterns` |
| LLM integration | `llm-application-dev:ai-engineer` | `/llm-application-dev:rag-implementation` |
| Prompt engineering | `llm-application-dev:prompt-engineer` | `/llm-application-dev:prompt-engineering-patterns` |
| Vector search | `llm-application-dev:vector-database-engineer` | `/llm-application-dev:embedding-strategies` |
| Debug issues | `error-debugging:debugger` | `/developer-essentials:debugging-strategies` |
| Code review | `comprehensive-review:code-reviewer` | `/code-review:code-review` |
| A11y audit | `accessibility-compliance:ui-visual-validator` | `/accessibility-compliance:wcag-audit-patterns` |
| Performance | `full-stack-orchestration:performance-engineer` | `/developer-essentials:sql-optimization-patterns` |
| Deployment | `full-stack-orchestration:deployment-engineer` | - |
| Documentation | `code-documentation:docs-architect` | - |

### MCP Server Reference

| Server | Main Tools | Best For |
|--------|------------|----------|
| `context7` | `resolve-library-id`, `query-docs` | Up-to-date library documentation |
| `shadcn` | `search_items_in_registries`, `get_add_command_for_items` | UI components |

### Key Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# OpenRouter
OPENROUTER_API_KEY=

# Deepgram
DEEPGRAM_API_KEY=

# Upstash Redis
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Google Calendar (optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Monitoring
SENTRY_DSN=
NEXT_PUBLIC_POSTHOG_KEY=

# Mobile (Expo)
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_API_URL=
```

### File Structure Overview

```
fern/
├── apps/
│   ├── web/                    # Next.js web app
│   └── mobile/                 # Expo mobile app
├── packages/
│   ├── shared/                 # Shared types, utils
│   ├── api-client/             # API client
│   ├── ai/                     # AI/Agent logic
│   └── database/               # DB schema
├── supabase/
│   ├── migrations/             # SQL migrations
│   └── functions/              # Edge functions
├── .github/
│   └── workflows/              # CI/CD
├── docs/                       # Documentation
└── tests/                      # Test suites
```

---

*This implementation roadmap is designed to be a living document. Update phase completions, adjust timelines, and add learnings as development progresses.*

**Document Version:** 1.1
**Last Updated:** January 10, 2026
**Total Estimated Duration:** 26 weeks

**Changes in v1.1:**
- Added CLAUDE.md maintenance section with update requirements per phase
- Added comprehensive list of available agents and MCP servers
- Updated all phase agent and skill recommendations with specialized agents
- Added MCP server recommendations per phase (context7, shadcn)
- Added CLAUDE.md update requirement to all phase exit criteria
