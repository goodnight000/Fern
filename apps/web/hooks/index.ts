/**
 * React hooks for data fetching and state management
 *
 * @fern/web hooks
 */

// Task hooks - CRUD operations with optimistic updates
export {
  useTasks,
  useTask,
  useTodayTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useCompleteTask,
  useUncompleteTask,
  useTaskOperations,
} from './use-tasks';

// Goal hooks - CRUD operations with hierarchy support
export {
  useGoals,
  useGoal,
  useGoalsByHorizon,
  useChildGoals,
  useGoalHierarchy,
  useCreateGoal,
  useUpdateGoal,
  useDeleteGoal,
  useCompleteGoal,
  useUncompleteGoal,
  useGoalOperations,
  useGoalsByHorizonGroups,
  type GoalFilters,
  type GoalHierarchy,
} from './use-goals';

// Daily plan hooks - Plan management with task integration
export {
  useDailyPlans,
  useDailyPlan,
  useDailyPlanByDate,
  useTodayPlan,
  useCreateDailyPlan,
  useUpdateDailyPlan,
  useDeleteDailyPlan,
  useAcceptDailyPlan,
  useAddTaskToPlan,
  useRemoveTaskFromPlan,
  useSetFocusBlock,
  useDailyPlanOperations,
  useHasTodayPlan,
  type DailyPlanFilters,
  type CreateDailyPlanRequest,
  type UpdateDailyPlanRequest,
} from './use-daily-plan';

// UI hooks
export { useToast, toast } from './use-toast';

// Auth hooks - Session management and logout
export {
  useAuth,
  useRequireAuth,
  authQueryKey,
  type AuthUser,
} from './use-auth';
