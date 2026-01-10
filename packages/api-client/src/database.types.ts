/**
 * Supabase Database type definitions
 * Self-contained types for proper Supabase client typing
 */

// Re-define types locally to avoid project reference issues
export type GoalHorizon = 'yearly' | 'monthly' | 'weekly' | 'daily';
export type SignalClassification = 'signal' | 'noise' | 'unclassified';
export type DopamineTag = 'rewarding' | 'grind' | 'quick_win' | 'deep_work';

// Row types (what you get from select)
export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface GoalRow {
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

export interface TaskRow {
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

export interface ContactRow {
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

export interface ChatMessageRow {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface AgentActionRow {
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

export interface DailyPlanRow {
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

// Insert types
export interface GoalInsert {
  user_id: string;
  title: string;
  horizon: GoalHorizon;
  id?: string;
  parent_goal_id?: string | null;
  description?: string | null;
  signal_classification?: SignalClassification;
  signal_confidence?: number;
  signal_reasoning?: string | null;
  target_date?: string | null;
  completed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface TaskInsert {
  user_id: string;
  title: string;
  id?: string;
  goal_id?: string | null;
  description?: string | null;
  signal_classification?: SignalClassification;
  signal_confidence?: number;
  signal_reasoning?: string | null;
  dopamine_tag?: DopamineTag | null;
  dopamine_confidence?: number | null;
  scheduled_date?: string | null;
  scheduled_time?: string | null;
  scheduled_context?: string | null;
  due_date?: string | null;
  estimated_minutes?: number | null;
  completed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ContactInsert {
  user_id: string;
  name: string;
  id?: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  role?: string | null;
  notes?: string | null;
  how_met?: string | null;
  met_date?: string | null;
  tags?: string[];
  embedding?: number[] | null;
  relationship_strength?: number;
  last_interaction_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ChatMessageInsert {
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  id?: string;
  metadata?: Record<string, unknown> | null;
  created_at?: string;
}

export interface AgentActionInsert {
  user_id: string;
  action_type: string;
  entity_type: string;
  payload: Record<string, unknown>;
  confidence: number;
  id?: string;
  entity_id?: string | null;
  confirmed_by_user?: boolean;
  rolled_back?: boolean;
  created_at?: string;
}

export interface DailyPlanInsert {
  user_id: string;
  date: string;
  plan_data: {
    signal_tasks: string[];
    noise_tasks: string[];
    focus_block: string | null;
  };
  id?: string;
  accepted?: boolean;
  created_at?: string;
}

export interface ProfileInsert {
  id: string;
  email: string;
  full_name?: string | null;
  avatar_url?: string | null;
  timezone?: string;
  created_at?: string;
  updated_at?: string;
}

// Update types
export interface ProfileUpdate {
  email?: string;
  full_name?: string | null;
  avatar_url?: string | null;
  timezone?: string;
  updated_at?: string;
}

export interface GoalUpdate {
  parent_goal_id?: string | null;
  horizon?: GoalHorizon;
  title?: string;
  description?: string | null;
  signal_classification?: SignalClassification;
  signal_confidence?: number;
  signal_reasoning?: string | null;
  target_date?: string | null;
  completed_at?: string | null;
  updated_at?: string;
}

export interface TaskUpdate {
  goal_id?: string | null;
  title?: string;
  description?: string | null;
  signal_classification?: SignalClassification;
  signal_confidence?: number;
  signal_reasoning?: string | null;
  dopamine_tag?: DopamineTag | null;
  dopamine_confidence?: number | null;
  scheduled_date?: string | null;
  scheduled_time?: string | null;
  scheduled_context?: string | null;
  due_date?: string | null;
  estimated_minutes?: number | null;
  completed_at?: string | null;
  updated_at?: string;
}

export interface ContactUpdate {
  name?: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  role?: string | null;
  notes?: string | null;
  how_met?: string | null;
  met_date?: string | null;
  tags?: string[];
  embedding?: number[] | null;
  relationship_strength?: number;
  last_interaction_at?: string | null;
  updated_at?: string;
}

export interface AgentActionUpdate {
  confirmed_by_user?: boolean;
  rolled_back?: boolean;
}

export interface DailyPlanUpdate {
  plan_data?: {
    signal_tasks: string[];
    noise_tasks: string[];
    focus_block: string | null;
  };
  accepted?: boolean;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
        Relationships: [];
      };
      goals: {
        Row: GoalRow;
        Insert: GoalInsert;
        Update: GoalUpdate;
        Relationships: [
          {
            foreignKeyName: 'goals_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'goals_parent_goal_id_fkey';
            columns: ['parent_goal_id'];
            referencedRelation: 'goals';
            referencedColumns: ['id'];
          }
        ];
      };
      tasks: {
        Row: TaskRow;
        Insert: TaskInsert;
        Update: TaskUpdate;
        Relationships: [
          {
            foreignKeyName: 'tasks_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tasks_goal_id_fkey';
            columns: ['goal_id'];
            referencedRelation: 'goals';
            referencedColumns: ['id'];
          }
        ];
      };
      contacts: {
        Row: ContactRow;
        Insert: ContactInsert;
        Update: ContactUpdate;
        Relationships: [
          {
            foreignKeyName: 'contacts_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      chat_messages: {
        Row: ChatMessageRow;
        Insert: ChatMessageInsert;
        Update: object;
        Relationships: [
          {
            foreignKeyName: 'chat_messages_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      agent_actions: {
        Row: AgentActionRow;
        Insert: AgentActionInsert;
        Update: AgentActionUpdate;
        Relationships: [
          {
            foreignKeyName: 'agent_actions_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      daily_plans: {
        Row: DailyPlanRow;
        Insert: DailyPlanInsert;
        Update: DailyPlanUpdate;
        Relationships: [
          {
            foreignKeyName: 'daily_plans_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: object;
    Functions: object;
    Enums: {
      goal_horizon: GoalHorizon;
      signal_classification: SignalClassification;
      dopamine_tag: DopamineTag;
    };
    CompositeTypes: object;
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
