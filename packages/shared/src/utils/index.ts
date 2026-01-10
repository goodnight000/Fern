/**
 * Utility exports for @fern/shared
 */

export {
  formatDate,
  formatTime,
  isToday,
  isFuture,
  isPast,
  getStartOfDay,
  getEndOfDay,
  getStartOfWeek,
  getStartOfMonth,
  toISODateString,
  daysBetween,
} from './date';

export {
  isValidEmail,
  isValidUUID,
  sanitizeString,
  isNonEmptyString,
  isValidPhone,
  isValidUrl,
  isValidConfidence,
  isValidEstimatedMinutes,
} from './validation';

export {
  stripHtmlTags,
  removeNullBytes,
  removeControlCharacters,
  normalizeUnicode,
  sanitizeUserInput,
  sanitizeLightweight,
  sanitizeArray,
} from './sanitize';

// Zod validation schemas
export {
  // Base schemas
  UUIDSchema,
  ISODateStringSchema,
  TimeStringSchema,

  // Enum schemas
  GoalHorizonSchema,
  SignalClassificationSchema,
  DopamineTagSchema,

  // Common schemas
  UUIDParamSchema,
  PaginationSchema,

  // Goals schemas
  CreateGoalSchema,
  UpdateGoalSchema,
  GoalQuerySchema,

  // Tasks schemas
  CreateTaskSchema,
  UpdateTaskSchema,
  TaskQuerySchema,

  // Contacts schemas
  EmailSchema,
  TagsArraySchema,
  CreateContactSchema,
  UpdateContactSchema,
  ContactQuerySchema,
  SemanticSearchSchema,

  // Daily plans schemas
  GenerateDailyPlanSchema,
  AcceptDailyPlanSchema,

  // Utility functions
  validateSchema,
  safeValidateSchema,
  formatZodErrors,
} from './schemas';

// Export types
export type {
  GoalHorizonType,
  SignalClassificationType,
  DopamineTagType,
  UUIDParam,
  Pagination,
  CreateGoal,
  UpdateGoal,
  GoalQuery,
  CreateTask,
  UpdateTask,
  TaskQuery,
  CreateContact,
  UpdateContact,
  ContactQuery,
  SemanticSearch,
  GenerateDailyPlan,
  AcceptDailyPlan,
} from './schemas';
