/**
 * Type exports for @fern/shared
 */

// Database types
export type {
  Profile,
  GoalHorizon,
  SignalClassification,
  DopamineTag,
  Goal,
  Task,
  Contact,
  ChatMessage,
  AgentAction,
  DailyPlan,
} from './database';

// API types
export type {
  ApiResponse,
  ApiError,
  PaginatedResponse,
  CreateGoalRequest,
  UpdateGoalRequest,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskFilters,
  TaskFiltersInput,
  CreateContactRequest,
  UpdateContactRequest,
  AgentMessageRequest,
  AgentMessageResponse,
  AgentActionSummary,
} from './api';
