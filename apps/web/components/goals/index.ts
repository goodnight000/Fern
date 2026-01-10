/**
 * Goals Components
 *
 * This module exports all goal-related components for the Fern app.
 */

// GoalCard - Main goal display component
export { GoalCard, GoalCardSkeleton } from './GoalCard';
export type { GoalCardProps, GoalStatus, GoalDomain } from './GoalCard';

// GoalProgress - Progress bar component
export { GoalProgress, GoalProgressSkeleton } from './GoalProgress';
export type { GoalProgressProps } from './GoalProgress';

// HorizonTabs - Tab navigation for goal horizons
export {
  HorizonTabs,
  HorizonTabPanel,
  HorizonTabContent,
  HorizonTabsSkeleton,
} from './HorizonTabs';
export type {
  HorizonTabsProps,
  HorizonTabConfig,
  HorizonTabPanelProps,
} from './HorizonTabs';

// GoalSelector - Dropdown for linking tasks to goals
export { GoalSelector } from './GoalSelector';
export type { GoalSelectorProps } from './GoalSelector';

// GoalBreadcrumb - Hierarchical breadcrumb navigation
export { GoalBreadcrumb } from './GoalBreadcrumb';
export type { GoalBreadcrumbProps } from './GoalBreadcrumb';

// GoalHeader - Goal detail page header with actions
export { GoalHeader } from './GoalHeader';
export type { GoalHeaderProps } from './GoalHeader';

// ChildGoalsList - List of child/sub-goals
export { ChildGoalsList } from './ChildGoalsList';
export type { ChildGoalsListProps } from './ChildGoalsList';

// LinkedTasksList - List of tasks linked to a goal
export { LinkedTasksList } from './LinkedTasksList';
export type { LinkedTasksListProps } from './LinkedTasksList';

// WizardProgress - Multi-step wizard progress indicator
export { WizardProgress, WizardProgressCompact } from './WizardProgress';
export type {
  WizardProgressProps,
  WizardProgressCompactProps,
  WizardStep,
} from './WizardProgress';

// HorizonSelector - Visual card selector for goal horizons
export { HorizonSelector } from './HorizonSelector';
export type { HorizonSelectorProps } from './HorizonSelector';

// DomainSelector - Grid selector for goal domains
export { DomainSelector } from './DomainSelector';
export type { DomainSelectorProps } from './DomainSelector';

// ParentGoalSelector - Searchable dropdown for parent goal selection
export { ParentGoalSelector } from './ParentGoalSelector';
export type { ParentGoalSelectorProps } from './ParentGoalSelector';
