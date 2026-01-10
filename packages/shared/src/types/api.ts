/**
 * API request/response types for Fern
 */

import type { GoalHorizon, SignalClassification, DopamineTag } from './database';

// Generic API Response
export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown> | undefined;
}

/**
 * Helper type for optional filter properties
 */
export interface TaskFiltersInput {
  goal_id?: string | undefined;
  signal_classification?: SignalClassification | undefined;
  dopamine_tag?: DopamineTag | undefined;
  scheduled_date?: string | undefined;
  completed?: boolean | undefined;
  due_before?: string | undefined;
  due_after?: string | undefined;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Goal API
export interface CreateGoalRequest {
  title: string;
  description?: string;
  horizon: GoalHorizon;
  parent_goal_id?: string;
  target_date?: string;
}

export interface UpdateGoalRequest {
  title?: string;
  description?: string;
  target_date?: string;
  signal_classification?: SignalClassification;
}

// Task API
export interface CreateTaskRequest {
  title: string;
  description?: string;
  goal_id?: string;
  due_date?: string;
  scheduled_date?: string;
  estimated_minutes?: number;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  goal_id?: string;
  due_date?: string;
  scheduled_date?: string;
  scheduled_time?: string;
  scheduled_context?: string;
  estimated_minutes?: number;
  signal_classification?: SignalClassification;
  dopamine_tag?: DopamineTag;
}

export interface TaskFilters {
  goal_id?: string | undefined;
  signal_classification?: SignalClassification | undefined;
  dopamine_tag?: DopamineTag | undefined;
  scheduled_date?: string | undefined;
  completed?: boolean | undefined;
  due_before?: string | undefined;
  due_after?: string | undefined;
}

// Contact API
export interface CreateContactRequest {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  role?: string;
  notes?: string;
  how_met?: string;
  met_date?: string;
  tags?: string[];
}

export interface UpdateContactRequest {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  role?: string;
  notes?: string;
  how_met?: string;
  met_date?: string;
  tags?: string[];
  relationship_strength?: number;
}

// Agent API
export interface AgentMessageRequest {
  content: string;
  voice_transcription?: boolean;
}

export interface AgentMessageResponse {
  message: string;
  actions_taken: AgentActionSummary[];
  clarifying_questions?: string[];
}

export interface AgentActionSummary {
  action: string;
  entity: string;
  description: string;
}
