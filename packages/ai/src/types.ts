/**
 * AI-specific types for Fern
 */

// Re-define locally for build independence
export type GoalHorizon = 'yearly' | 'monthly' | 'weekly' | 'daily';
export type SignalClassification = 'signal' | 'noise' | 'unclassified';
export type DopamineTag = 'rewarding' | 'grind' | 'quick_win' | 'deep_work';

/**
 * Intent types that the AI can recognize
 */
export type IntentType =
  | 'create_task'
  | 'create_goal'
  | 'update_task'
  | 'update_goal'
  | 'delete_task'
  | 'delete_goal'
  | 'complete_task'
  | 'complete_goal'
  | 'schedule_task'
  | 'create_contact'
  | 'update_contact'
  | 'search_contacts'
  | 'get_daily_plan'
  | 'classify_signal_noise'
  | 'get_recommendations'
  | 'general_question'
  | 'unknown';

/**
 * Parsed intent from user message
 */
export interface ParsedIntent {
  type: IntentType;
  confidence: number;
  entities: ExtractedEntities;
  rawText: string;
}

/**
 * Entities extracted from user message
 */
export interface ExtractedEntities {
  title?: string;
  description?: string;
  dueDate?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  estimatedMinutes?: number;
  horizon?: GoalHorizon;
  signalClassification?: SignalClassification;
  dopamineTag?: DopamineTag;
  contactName?: string;
  contactEmail?: string;
  contactCompany?: string;
  taskId?: string;
  goalId?: string;
  contactId?: string;
  query?: string;
}

/**
 * AI classification result for signal/noise
 */
export interface SignalNoiseClassification {
  classification: SignalClassification;
  confidence: number;
  reasoning: string;
  suggestedHorizon?: GoalHorizon;
}

/**
 * AI classification result for dopamine tag
 */
export interface DopamineClassification {
  tag: DopamineTag;
  confidence: number;
  reasoning: string;
}

/**
 * Daily plan recommendation from AI
 */
export interface DailyPlanRecommendation {
  signalTasks: TaskRecommendation[];
  noiseTasks: TaskRecommendation[];
  focusBlock: FocusBlockRecommendation | null;
  insights: string[];
}

/**
 * Task recommendation within daily plan
 */
export interface TaskRecommendation {
  taskId: string;
  title: string;
  priority: number;
  suggestedTime?: string;
  reasoning: string;
}

/**
 * Focus block recommendation
 */
export interface FocusBlockRecommendation {
  startTime: string;
  endTime: string;
  focusTask: string;
  reasoning: string;
}

/**
 * Agent action to execute
 */
export interface AgentActionRequest {
  type: IntentType;
  payload: Record<string, unknown>;
  confidence: number;
  requiresConfirmation: boolean;
}

/**
 * Result of an agent action
 */
export interface AgentActionResult {
  success: boolean;
  message: string;
  data?: Record<string, unknown>;
  error?: string;
}

/**
 * Conversation context for multi-turn interactions
 */
export interface ConversationContext {
  recentMessages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  currentIntent?: ParsedIntent;
  pendingActions: AgentActionRequest[];
  clarificationNeeded?: string;
}

/**
 * Token usage tracking
 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCost: number;
}
