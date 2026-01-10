/**
 * @fern/api-client - Supabase API client for Fern
 */

// Client
export { getSupabaseClient, createSupabaseClient, resetSupabaseClient } from './client';

// Helpers
export { toApiError } from './helpers';

// API types
export type {
  ApiResponse,
  ApiError,
  CreateGoalRequest,
  UpdateGoalRequest,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskFilters,
  CreateContactRequest,
  UpdateContactRequest,
} from './api.types';

// Database types
export type {
  Database,
  Tables,
  InsertTables,
  UpdateTables,
  GoalHorizon,
  SignalClassification,
  DopamineTag,
  GoalRow,
  TaskRow,
  ContactRow,
  ChatMessageRow,
  AgentActionRow,
  DailyPlanRow,
  ProfileRow,
  GoalInsert,
  TaskInsert,
  ContactInsert,
  ChatMessageInsert,
  AgentActionInsert,
  DailyPlanInsert,
  ProfileInsert,
  GoalUpdate,
  TaskUpdate,
  ContactUpdate,
  AgentActionUpdate,
  DailyPlanUpdate,
  ProfileUpdate,
} from './database.types';

// Goals API
export {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  deleteGoal,
  getGoalHierarchy,
  completeGoal,
  type Goal,
} from './goals';

// Tasks API
export {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
  uncompleteTask,
  getTodaysTasks,
  getOverdueTasks,
  type Task,
} from './tasks';

// Contacts API
export {
  getContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
  searchContacts,
  getContactsByTag,
  recordInteraction,
  getStaleContacts,
  type Contact,
} from './contacts';
