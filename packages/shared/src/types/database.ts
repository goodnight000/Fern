/**
 * Database types matching the Fern schema
 */

// User and Profile
export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

// Goal Horizons
export type GoalHorizon = 'yearly' | 'monthly' | 'weekly' | 'daily';

// Signal/Noise Classification
export type SignalClassification = 'signal' | 'noise' | 'unclassified';

// Dopamine Tags
export type DopamineTag = 'rewarding' | 'grind' | 'quick_win' | 'deep_work';

// Goal
export interface Goal {
  id: string;
  user_id: string;
  parent_goal_id: string | null;
  horizon: GoalHorizon;
  title: string;
  description: string | null;
  signal_classification: SignalClassification;
  signal_confidence: number;
  signal_reasoning: string | null;
  target_date: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// Task
export interface Task {
  id: string;
  user_id: string;
  goal_id: string | null;
  title: string;
  description: string | null;
  signal_classification: SignalClassification;
  signal_confidence: number;
  signal_reasoning: string | null;
  dopamine_tag: DopamineTag | null;
  dopamine_confidence: number | null;
  scheduled_date: string | null;
  scheduled_time: string | null;
  scheduled_context: string | null;
  due_date: string | null;
  estimated_minutes: number | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// Contact (Relationship Database)
export interface Contact {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  role: string | null;
  notes: string | null;
  how_met: string | null;
  met_date: string | null;
  tags: string[];
  embedding: number[] | null;
  relationship_strength: number;
  last_interaction_at: string | null;
  created_at: string;
  updated_at: string;
}

// Chat Message
export interface ChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

// Agent Action (Audit Log)
export interface AgentAction {
  id: string;
  user_id: string;
  action_type: string;
  entity_type: string;
  entity_id: string | null;
  payload: Record<string, unknown>;
  confidence: number;
  confirmed_by_user: boolean;
  rolled_back: boolean;
  created_at: string;
}

// Daily Plan
export interface DailyPlan {
  id: string;
  user_id: string;
  date: string;
  plan_data: {
    signal_tasks: string[];
    noise_tasks: string[];
    focus_block: string | null;
  };
  accepted: boolean;
  created_at: string;
}
