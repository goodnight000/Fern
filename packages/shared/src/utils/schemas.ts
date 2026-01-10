/**
 * Zod validation schemas for Fern API endpoints
 *
 * This module provides comprehensive validation schemas for all API endpoints
 * using Zod v3.23+. All schemas include proper TypeScript type inference.
 *
 * Security: All user input fields are sanitized to prevent XSS attacks using
 * the sanitization utilities from ./sanitize.ts
 */

import { z } from 'zod';
import { sanitizeUserInput, sanitizeArray } from './sanitize';

// =============================================================================
// COMMON BASE SCHEMAS
// =============================================================================

/**
 * UUID validation schema
 * Validates standard UUID v4 format
 */
export const UUIDSchema = z
  .string()
  .uuid({ message: 'Invalid UUID format' });

/**
 * ISO date string validation schema
 * Validates dates in YYYY-MM-DD format
 */
export const ISODateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Date must be in YYYY-MM-DD format' });

/**
 * Time string validation schema
 * Validates time in HH:mm format (24-hour)
 */
export const TimeStringSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'Time must be in HH:mm format (24-hour)' });

/**
 * Non-empty trimmed string helper
 * Sanitizes input to prevent XSS, trims whitespace, and ensures string is not empty
 *
 * Security: Applies comprehensive sanitization including:
 * - Removal of null bytes
 * - Removal of control characters
 * - Stripping of HTML tags
 * - Unicode normalization
 */
const nonEmptyTrimmedString = (minLength = 1, maxLength: number) =>
  z
    .string()
    .transform((val) => sanitizeUserInput(val))
    .pipe(
      z
        .string()
        .min(minLength, { message: `Must be at least ${minLength} character(s)` })
        .max(maxLength, { message: `Must be at most ${maxLength} characters` })
    );

/**
 * Optional trimmed string helper
 * Sanitizes input to prevent XSS, trims whitespace, allows empty string to become undefined
 *
 * Security: Applies comprehensive sanitization including:
 * - Removal of null bytes
 * - Removal of control characters
 * - Stripping of HTML tags
 * - Unicode normalization
 */
const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .transform((val) => {
      const sanitized = sanitizeUserInput(val);
      return sanitized === '' ? undefined : sanitized;
    })
    .pipe(
      z
        .string()
        .max(maxLength, { message: `Must be at most ${maxLength} characters` })
        .optional()
    );

// =============================================================================
// ENUM SCHEMAS
// =============================================================================

/**
 * Goal horizon enum schema
 * Defines the time horizon for goals
 */
export const GoalHorizonSchema = z.enum(['yearly', 'monthly', 'weekly', 'daily'], {
  errorMap: () => ({ message: "Horizon must be 'yearly', 'monthly', 'weekly', or 'daily'" }),
});
export type GoalHorizonType = z.infer<typeof GoalHorizonSchema>;

/**
 * Signal classification enum schema
 * Classifies tasks/goals as signal (important), noise, or unclassified
 */
export const SignalClassificationSchema = z.enum(['signal', 'noise', 'unclassified'], {
  errorMap: () => ({ message: "Signal classification must be 'signal', 'noise', or 'unclassified'" }),
});
export type SignalClassificationType = z.infer<typeof SignalClassificationSchema>;

/**
 * Dopamine tag enum schema
 * Psychology-based task categorization for motivation optimization
 */
export const DopamineTagSchema = z.enum(['rewarding', 'grind', 'quick_win', 'deep_work'], {
  errorMap: () => ({ message: "Dopamine tag must be 'rewarding', 'grind', 'quick_win', or 'deep_work'" }),
});
export type DopamineTagType = z.infer<typeof DopamineTagSchema>;

// =============================================================================
// COMMON SCHEMAS
// =============================================================================

/**
 * UUID parameter schema for route params
 * Used for validating :id route parameters
 */
export const UUIDParamSchema = z.object({
  id: UUIDSchema,
});
export type UUIDParam = z.infer<typeof UUIDParamSchema>;

/**
 * Pagination schema for list endpoints
 * Provides standard pagination controls
 */
export const PaginationSchema = z.object({
  /** Maximum number of items to return (1-100) */
  limit: z
    .coerce
    .number()
    .int()
    .min(1, { message: 'Limit must be at least 1' })
    .max(100, { message: 'Limit must be at most 100' })
    .default(50),
  /** Number of items to skip */
  offset: z
    .coerce
    .number()
    .int()
    .min(0, { message: 'Offset must be non-negative' })
    .default(0),
});
export type Pagination = z.infer<typeof PaginationSchema>;

// =============================================================================
// GOALS SCHEMAS
// =============================================================================

/**
 * Schema for creating a new goal
 * Validates all fields required to create a goal in the system
 */
export const CreateGoalSchema = z.object({
  /** Goal title (1-500 characters, trimmed) */
  title: nonEmptyTrimmedString(1, 500),
  /** Optional description (max 5000 characters) */
  description: optionalTrimmedString(5000),
  /** Time horizon for the goal */
  horizon: GoalHorizonSchema,
  /** Optional parent goal UUID for hierarchical goals */
  parent_goal_id: UUIDSchema.optional(),
  /** Optional target completion date (YYYY-MM-DD) */
  target_date: ISODateStringSchema.optional(),
  /** Signal/noise classification (defaults to 'unclassified') */
  signal_classification: SignalClassificationSchema.optional().default('unclassified'),
});
export type CreateGoal = z.infer<typeof CreateGoalSchema>;

/**
 * Schema for updating an existing goal
 * All fields are optional (partial update)
 */
export const UpdateGoalSchema = z.object({
  /** Updated goal title (1-500 characters, trimmed) */
  title: nonEmptyTrimmedString(1, 500).optional(),
  /** Updated description (max 5000 characters) */
  description: optionalTrimmedString(5000),
  /** Updated time horizon */
  horizon: GoalHorizonSchema.optional(),
  /** Updated parent goal UUID */
  parent_goal_id: UUIDSchema.nullable().optional(),
  /** Updated target date (YYYY-MM-DD) */
  target_date: ISODateStringSchema.nullable().optional(),
  /** Updated signal classification */
  signal_classification: SignalClassificationSchema.optional(),
}).refine(
  (data) => Object.values(data).some((v) => v !== undefined),
  { message: 'At least one field must be provided for update' }
);
export type UpdateGoal = z.infer<typeof UpdateGoalSchema>;

/**
 * Schema for querying/filtering goals
 * Used for list endpoints with filtering and pagination
 */
export const GoalQuerySchema = z.object({
  /** Filter by time horizon */
  horizon: GoalHorizonSchema.optional(),
  /** Filter by signal classification */
  signal_classification: SignalClassificationSchema.optional(),
  /** Filter by parent goal UUID */
  parent_goal_id: UUIDSchema.optional(),
  /** Include completed goals (default: false) */
  include_completed: z
    .union([z.boolean(), z.string().transform((val) => val === 'true')])
    .optional()
    .default(false),
  /** Maximum number of goals to return (1-100, default: 50) */
  limit: z
    .coerce
    .number()
    .int()
    .min(1, { message: 'Limit must be at least 1' })
    .max(100, { message: 'Limit must be at most 100' })
    .optional()
    .default(50),
  /** Number of goals to skip (default: 0) */
  offset: z
    .coerce
    .number()
    .int()
    .min(0, { message: 'Offset must be non-negative' })
    .optional()
    .default(0),
});
export type GoalQuery = z.infer<typeof GoalQuerySchema>;

// =============================================================================
// TASKS SCHEMAS
// =============================================================================

/**
 * Schema for creating a new task
 * Validates all fields required to create a task in the system
 */
export const CreateTaskSchema = z.object({
  /** Task title (1-500 characters, trimmed) */
  title: nonEmptyTrimmedString(1, 500),
  /** Optional task description (max 5000 characters) */
  description: optionalTrimmedString(5000),
  /** Optional associated goal UUID */
  goal_id: UUIDSchema.optional(),
  /** Optional scheduled date (YYYY-MM-DD) */
  scheduled_date: ISODateStringSchema.optional(),
  /** Optional scheduled time (HH:mm format) */
  scheduled_time: TimeStringSchema.optional(),
  /** Optional context for when task is scheduled (max 255 chars) */
  scheduled_context: optionalTrimmedString(255),
  /** Optional due date (YYYY-MM-DD) */
  due_date: ISODateStringSchema.optional(),
  /** Estimated time to complete in minutes (1-480, i.e., up to 8 hours) */
  estimated_minutes: z
    .coerce
    .number()
    .int()
    .min(1, { message: 'Estimated minutes must be at least 1' })
    .max(480, { message: 'Estimated minutes must be at most 480 (8 hours)' })
    .optional(),
  /** Signal/noise classification */
  signal_classification: SignalClassificationSchema.optional(),
  /** Dopamine-based task categorization */
  dopamine_tag: DopamineTagSchema.optional(),
});
export type CreateTask = z.infer<typeof CreateTaskSchema>;

/**
 * Schema for updating an existing task
 * All fields are optional (partial update), includes completed_at
 */
export const UpdateTaskSchema = z.object({
  /** Updated task title (1-500 characters, trimmed) */
  title: nonEmptyTrimmedString(1, 500).optional(),
  /** Updated description (max 5000 characters) */
  description: optionalTrimmedString(5000),
  /** Updated associated goal UUID (null to remove) */
  goal_id: UUIDSchema.nullable().optional(),
  /** Updated scheduled date (YYYY-MM-DD) */
  scheduled_date: ISODateStringSchema.nullable().optional(),
  /** Updated scheduled time (HH:mm format) */
  scheduled_time: TimeStringSchema.nullable().optional(),
  /** Updated scheduled context */
  scheduled_context: optionalTrimmedString(255),
  /** Updated due date (YYYY-MM-DD) */
  due_date: ISODateStringSchema.nullable().optional(),
  /** Updated estimated minutes (1-480) */
  estimated_minutes: z
    .coerce
    .number()
    .int()
    .min(1, { message: 'Estimated minutes must be at least 1' })
    .max(480, { message: 'Estimated minutes must be at most 480 (8 hours)' })
    .nullable()
    .optional(),
  /** Updated signal classification */
  signal_classification: SignalClassificationSchema.optional(),
  /** Updated dopamine tag */
  dopamine_tag: DopamineTagSchema.nullable().optional(),
  /** Completion timestamp (ISO 8601 datetime or null to mark incomplete) */
  completed_at: z
    .string()
    .datetime({ message: 'completed_at must be a valid ISO 8601 datetime' })
    .nullable()
    .optional(),
}).refine(
  (data) => Object.values(data).some((v) => v !== undefined),
  { message: 'At least one field must be provided for update' }
);
export type UpdateTask = z.infer<typeof UpdateTaskSchema>;

/**
 * Schema for querying/filtering tasks
 * Used for list endpoints with filtering and pagination
 */
export const TaskQuerySchema = z.object({
  /** Filter by associated goal UUID */
  goal_id: UUIDSchema.optional(),
  /** Filter by scheduled date (YYYY-MM-DD) */
  scheduled_date: ISODateStringSchema.optional(),
  /** Filter by signal classification */
  signal_classification: SignalClassificationSchema.optional(),
  /** Filter by dopamine tag */
  dopamine_tag: DopamineTagSchema.optional(),
  /** Include completed tasks (default: false) */
  include_completed: z
    .union([z.boolean(), z.string().transform((val) => val === 'true')])
    .optional()
    .default(false),
  /** Maximum number of tasks to return (1-100, default: 50) */
  limit: z
    .coerce
    .number()
    .int()
    .min(1, { message: 'Limit must be at least 1' })
    .max(100, { message: 'Limit must be at most 100' })
    .optional()
    .default(50),
  /** Number of tasks to skip (default: 0) */
  offset: z
    .coerce
    .number()
    .int()
    .min(0, { message: 'Offset must be non-negative' })
    .optional()
    .default(0),
});
export type TaskQuery = z.infer<typeof TaskQuerySchema>;

// =============================================================================
// CONTACTS SCHEMAS
// =============================================================================

/**
 * Email validation schema
 * Validates standard email format
 */
export const EmailSchema = z
  .string()
  .email({ message: 'Invalid email format' })
  .max(255, { message: 'Email must be at most 255 characters' });

/**
 * Tags array schema
 * Validates and sanitizes array of non-empty tag strings
 *
 * Security: Each tag is sanitized to prevent XSS attacks
 */
export const TagsArraySchema = z
  .array(z.string())
  .transform((arr) => sanitizeArray(arr))
  .pipe(
    z
      .array(
        z
          .string()
          .min(1, { message: 'Tag cannot be empty' })
          .max(100, { message: 'Tag must be at most 100 characters' })
      )
      .max(50, { message: 'Maximum 50 tags allowed' })
  )
  .optional()
  .default([]);

/**
 * Schema for creating a new contact
 * Validates all fields required to create a contact in the relationship database
 */
export const CreateContactSchema = z.object({
  /** Contact name (1-255 characters, trimmed) */
  name: nonEmptyTrimmedString(1, 255),
  /** Optional email address */
  email: EmailSchema.optional(),
  /** Optional phone number (max 50 characters) */
  phone: optionalTrimmedString(50),
  /** Optional company name (max 255 characters) */
  company: optionalTrimmedString(255),
  /** Optional role/title (max 255 characters) */
  role: optionalTrimmedString(255),
  /** Optional notes about the contact (max 5000 characters) */
  notes: optionalTrimmedString(5000),
  /** Optional description of how you met (max 1000 characters) */
  how_met: optionalTrimmedString(1000),
  /** Optional date when you met (YYYY-MM-DD) */
  met_date: ISODateStringSchema.optional(),
  /** Optional tags for categorization */
  tags: TagsArraySchema,
});
export type CreateContact = z.infer<typeof CreateContactSchema>;

/**
 * Schema for updating an existing contact
 * All fields are optional (partial update)
 */
export const UpdateContactSchema = z.object({
  /** Updated contact name (1-255 characters, trimmed) */
  name: nonEmptyTrimmedString(1, 255).optional(),
  /** Updated email address */
  email: EmailSchema.nullable().optional(),
  /** Updated phone number (max 50 characters) */
  phone: optionalTrimmedString(50),
  /** Updated company name (max 255 characters) */
  company: optionalTrimmedString(255),
  /** Updated role/title (max 255 characters) */
  role: optionalTrimmedString(255),
  /** Updated notes (max 5000 characters) */
  notes: optionalTrimmedString(5000),
  /** Updated how you met description (max 1000 characters) */
  how_met: optionalTrimmedString(1000),
  /** Updated met date (YYYY-MM-DD) */
  met_date: ISODateStringSchema.nullable().optional(),
  /** Updated tags */
  tags: TagsArraySchema.optional(),
}).refine(
  (data) => Object.values(data).some((v) => v !== undefined),
  { message: 'At least one field must be provided for update' }
);
export type UpdateContact = z.infer<typeof UpdateContactSchema>;

/**
 * Schema for querying/filtering contacts
 * Used for list endpoints with filtering, search, and pagination
 */
export const ContactQuerySchema = z.object({
  /** Filter by tags (contacts must have all specified tags) */
  tags: z
    .union([
      z.array(z.string().trim().min(1)),
      z.string().transform((val) => val.split(',').map((t) => t.trim()).filter((t) => t.length > 0)),
    ])
    .optional(),
  /** Include archived contacts (default: false) */
  include_archived: z
    .union([z.boolean(), z.string().transform((val) => val === 'true')])
    .optional()
    .default(false),
  /** Search string for name matching */
  search: z
    .string()
    .transform((val) => {
      const sanitized = sanitizeUserInput(val);
      return sanitized === '' ? undefined : sanitized;
    })
    .pipe(
      z
        .string()
        .max(255, { message: 'Search query must be at most 255 characters' })
        .optional()
    ),
  /** Maximum number of contacts to return (1-100, default: 50) */
  limit: z
    .coerce
    .number()
    .int()
    .min(1, { message: 'Limit must be at least 1' })
    .max(100, { message: 'Limit must be at most 100' })
    .optional()
    .default(50),
  /** Number of contacts to skip (default: 0) */
  offset: z
    .coerce
    .number()
    .int()
    .min(0, { message: 'Offset must be non-negative' })
    .optional()
    .default(0),
});
export type ContactQuery = z.infer<typeof ContactQuerySchema>;

/**
 * Schema for semantic search queries
 * Used for AI-powered contact search using embeddings
 */
export const SemanticSearchSchema = z.object({
  /** Search query (1-1000 characters) */
  query: nonEmptyTrimmedString(1, 1000),
  /** Maximum number of results to return (1-20, default: 10) */
  limit: z
    .coerce
    .number()
    .int()
    .min(1, { message: 'Limit must be at least 1' })
    .max(20, { message: 'Limit must be at most 20' })
    .optional()
    .default(10),
  /** Similarity threshold (0-1, default: 0.7) */
  threshold: z
    .coerce
    .number()
    .min(0, { message: 'Threshold must be at least 0' })
    .max(1, { message: 'Threshold must be at most 1' })
    .optional()
    .default(0.7),
});
export type SemanticSearch = z.infer<typeof SemanticSearchSchema>;

// =============================================================================
// DAILY PLANS SCHEMAS
// =============================================================================

/**
 * Schema for generating a daily plan
 * Used to request AI-generated task prioritization for a specific day
 */
export const GenerateDailyPlanSchema = z.object({
  /** Date for the plan (YYYY-MM-DD, defaults to today) */
  date: ISODateStringSchema.optional(),
  /** Force regeneration of existing plan (default: false) */
  regenerate: z
    .union([z.boolean(), z.string().transform((val) => val === 'true')])
    .optional()
    .default(false),
});
export type GenerateDailyPlan = z.infer<typeof GenerateDailyPlanSchema>;

/**
 * Schema for accepting/rejecting a daily plan
 * Used when user reviews and accepts or rejects the generated plan
 */
export const AcceptDailyPlanSchema = z.object({
  /** Whether the user accepts the plan */
  accepted: z.boolean({
    required_error: 'accepted field is required',
    invalid_type_error: 'accepted must be a boolean',
  }),
});
export type AcceptDailyPlan = z.infer<typeof AcceptDailyPlanSchema>;

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Validates data against a schema and returns typed result
 * Throws ZodError if validation fails
 *
 * @param schema - Zod schema to validate against
 * @param data - Data to validate
 * @returns Validated and typed data
 * @throws {z.ZodError} If validation fails
 */
export function validateSchema<T extends z.ZodSchema>(
  schema: T,
  data: unknown
): z.infer<T> {
  return schema.parse(data);
}

/**
 * Safely validates data against a schema
 * Returns a discriminated union result instead of throwing
 *
 * @param schema - Zod schema to validate against
 * @param data - Data to validate
 * @returns SafeParseReturnType with success flag and data or error
 */
export function safeValidateSchema<T extends z.ZodSchema>(
  schema: T,
  data: unknown
): z.SafeParseReturnType<z.input<T>, z.output<T>> {
  return schema.safeParse(data);
}

/**
 * Formats Zod errors into a user-friendly object
 * Maps field paths to error messages
 *
 * @param error - ZodError to format
 * @returns Object mapping field paths to error messages
 */
export function formatZodErrors(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.length > 0 ? issue.path.join('.') : '_root';
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  }

  return formatted;
}
