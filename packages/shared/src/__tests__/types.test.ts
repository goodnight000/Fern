import { describe, it, expect } from 'vitest';
import type {
  Profile,
  Goal,
  Task,
  Contact,
  ChatMessage,
  AgentAction,
  DailyPlan,
  GoalHorizon,
  SignalClassification,
  DopamineTag,
} from '../types/database';

describe('Type Definitions', () => {
  describe('GoalHorizon', () => {
    it('should allow valid GoalHorizon values', () => {
      const horizons: GoalHorizon[] = ['yearly', 'monthly', 'weekly', 'daily'];
      expect(horizons).toHaveLength(4);
    });

    it('should include yearly horizon', () => {
      const horizon: GoalHorizon = 'yearly';
      expect(horizon).toBe('yearly');
    });

    it('should include monthly horizon', () => {
      const horizon: GoalHorizon = 'monthly';
      expect(horizon).toBe('monthly');
    });

    it('should include weekly horizon', () => {
      const horizon: GoalHorizon = 'weekly';
      expect(horizon).toBe('weekly');
    });

    it('should include daily horizon', () => {
      const horizon: GoalHorizon = 'daily';
      expect(horizon).toBe('daily');
    });
  });

  describe('SignalClassification', () => {
    it('should allow valid SignalClassification values', () => {
      const classifications: SignalClassification[] = ['signal', 'noise', 'unclassified'];
      expect(classifications).toHaveLength(3);
    });

    it('should include signal classification', () => {
      const classification: SignalClassification = 'signal';
      expect(classification).toBe('signal');
    });

    it('should include noise classification', () => {
      const classification: SignalClassification = 'noise';
      expect(classification).toBe('noise');
    });

    it('should include unclassified classification', () => {
      const classification: SignalClassification = 'unclassified';
      expect(classification).toBe('unclassified');
    });
  });

  describe('DopamineTag', () => {
    it('should allow valid DopamineTag values', () => {
      const tags: DopamineTag[] = ['rewarding', 'grind', 'quick_win', 'deep_work'];
      expect(tags).toHaveLength(4);
    });

    it('should include rewarding tag', () => {
      const tag: DopamineTag = 'rewarding';
      expect(tag).toBe('rewarding');
    });

    it('should include grind tag', () => {
      const tag: DopamineTag = 'grind';
      expect(tag).toBe('grind');
    });

    it('should include quick_win tag', () => {
      const tag: DopamineTag = 'quick_win';
      expect(tag).toBe('quick_win');
    });

    it('should include deep_work tag', () => {
      const tag: DopamineTag = 'deep_work';
      expect(tag).toBe('deep_work');
    });
  });

  describe('Profile Interface', () => {
    it('should create a valid Profile object', () => {
      const profile: Profile = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'user@example.com',
        full_name: 'John Doe',
        avatar_url: 'https://example.com/avatar.jpg',
        timezone: 'America/New_York',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(profile.id).toBeDefined();
      expect(profile.email).toBe('user@example.com');
      expect(profile.full_name).toBe('John Doe');
    });

    it('should allow null values for optional fields', () => {
      const profile: Profile = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'user@example.com',
        full_name: null,
        avatar_url: null,
        timezone: 'UTC',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(profile.full_name).toBeNull();
      expect(profile.avatar_url).toBeNull();
    });
  });

  describe('Goal Interface', () => {
    it('should create a valid Goal object', () => {
      const goal: Goal = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        parent_goal_id: null,
        horizon: 'yearly',
        title: 'Learn TypeScript',
        description: 'Master TypeScript for better code quality',
        signal_classification: 'signal',
        signal_confidence: 0.95,
        signal_reasoning: 'Directly contributes to career growth',
        target_date: '2024-12-31',
        completed_at: null,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(goal.horizon).toBe('yearly');
      expect(goal.signal_classification).toBe('signal');
      expect(goal.signal_confidence).toBe(0.95);
    });

    it('should support nested goals via parent_goal_id', () => {
      const parentGoal: Goal = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        parent_goal_id: null,
        horizon: 'yearly',
        title: 'Career Growth',
        description: null,
        signal_classification: 'signal',
        signal_confidence: 1.0,
        signal_reasoning: null,
        target_date: null,
        completed_at: null,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      const childGoal: Goal = {
        id: '550e8400-e29b-41d4-a716-446655440002',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        parent_goal_id: parentGoal.id,
        horizon: 'monthly',
        title: 'Complete TypeScript Course',
        description: null,
        signal_classification: 'signal',
        signal_confidence: 0.9,
        signal_reasoning: null,
        target_date: null,
        completed_at: null,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(childGoal.parent_goal_id).toBe(parentGoal.id);
    });
  });

  describe('Task Interface', () => {
    it('should create a valid Task object', () => {
      const task: Task = {
        id: '550e8400-e29b-41d4-a716-446655440003',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        goal_id: '550e8400-e29b-41d4-a716-446655440001',
        title: 'Review TypeScript docs',
        description: 'Read the official TypeScript handbook',
        signal_classification: 'signal',
        signal_confidence: 0.85,
        signal_reasoning: 'Supports learning goal',
        dopamine_tag: 'deep_work',
        dopamine_confidence: 0.8,
        scheduled_date: '2024-01-16',
        scheduled_time: '09:00:00',
        scheduled_context: 'morning focus time',
        due_date: '2024-01-20',
        estimated_minutes: 60,
        completed_at: null,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(task.dopamine_tag).toBe('deep_work');
      expect(task.estimated_minutes).toBe(60);
      expect(task.scheduled_date).toBe('2024-01-16');
    });

    it('should allow null for optional scheduling fields', () => {
      const task: Task = {
        id: '550e8400-e29b-41d4-a716-446655440003',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        goal_id: null,
        title: 'Quick task',
        description: null,
        signal_classification: 'unclassified',
        signal_confidence: 0.5,
        signal_reasoning: null,
        dopamine_tag: null,
        dopamine_confidence: null,
        scheduled_date: null,
        scheduled_time: null,
        scheduled_context: null,
        due_date: null,
        estimated_minutes: null,
        completed_at: null,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(task.goal_id).toBeNull();
      expect(task.dopamine_tag).toBeNull();
      expect(task.scheduled_date).toBeNull();
    });
  });

  describe('Contact Interface', () => {
    it('should create a valid Contact object', () => {
      const contact: Contact = {
        id: '550e8400-e29b-41d4-a716-446655440004',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '+1 555-123-4567',
        company: 'Acme Corp',
        role: 'Engineering Manager',
        notes: 'Met at conference',
        how_met: 'Tech conference 2024',
        met_date: '2024-01-10',
        tags: ['tech', 'networking', 'mentor'],
        embedding: null,
        relationship_strength: 0.8,
        last_interaction_at: '2024-01-15T10:00:00Z',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(contact.name).toBe('Jane Smith');
      expect(contact.tags).toContain('networking');
      expect(contact.relationship_strength).toBe(0.8);
    });

    it('should support tags as string array', () => {
      const contact: Contact = {
        id: '550e8400-e29b-41d4-a716-446655440004',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Contact Name',
        email: null,
        phone: null,
        company: null,
        role: null,
        notes: null,
        how_met: null,
        met_date: null,
        tags: [],
        embedding: null,
        relationship_strength: 0.5,
        last_interaction_at: null,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
      };

      expect(Array.isArray(contact.tags)).toBe(true);
      expect(contact.tags).toHaveLength(0);
    });
  });

  describe('ChatMessage Interface', () => {
    it('should create a valid ChatMessage object', () => {
      const message: ChatMessage = {
        id: '550e8400-e29b-41d4-a716-446655440005',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        role: 'user',
        content: 'What should I work on today?',
        metadata: { intent: 'daily_planning' },
        created_at: '2024-01-15T10:00:00Z',
      };

      expect(message.role).toBe('user');
      expect(message.content).toBeDefined();
    });

    it('should support assistant role', () => {
      const message: ChatMessage = {
        id: '550e8400-e29b-41d4-a716-446655440006',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        role: 'assistant',
        content: 'Based on your goals, I recommend...',
        metadata: null,
        created_at: '2024-01-15T10:00:01Z',
      };

      expect(message.role).toBe('assistant');
    });
  });

  describe('AgentAction Interface', () => {
    it('should create a valid AgentAction object', () => {
      const action: AgentAction = {
        id: '550e8400-e29b-41d4-a716-446655440007',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        action_type: 'create_task',
        entity_type: 'task',
        entity_id: '550e8400-e29b-41d4-a716-446655440003',
        payload: {
          title: 'New task',
          signal_classification: 'signal',
        },
        confidence: 0.9,
        confirmed_by_user: false,
        rolled_back: false,
        created_at: '2024-01-15T10:00:00Z',
      };

      expect(action.action_type).toBe('create_task');
      expect(action.confidence).toBe(0.9);
      expect(action.confirmed_by_user).toBe(false);
    });

    it('should support rollback tracking', () => {
      const action: AgentAction = {
        id: '550e8400-e29b-41d4-a716-446655440007',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        action_type: 'delete_task',
        entity_type: 'task',
        entity_id: '550e8400-e29b-41d4-a716-446655440003',
        payload: {},
        confidence: 0.7,
        confirmed_by_user: true,
        rolled_back: true,
        created_at: '2024-01-15T10:00:00Z',
      };

      expect(action.rolled_back).toBe(true);
    });
  });

  describe('DailyPlan Interface', () => {
    it('should create a valid DailyPlan object', () => {
      const plan: DailyPlan = {
        id: '550e8400-e29b-41d4-a716-446655440008',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        date: '2024-01-16',
        plan_data: {
          signal_tasks: ['task-1', 'task-2'],
          noise_tasks: ['task-3'],
          focus_block: '09:00-12:00',
        },
        accepted: true,
        created_at: '2024-01-15T22:00:00Z',
      };

      expect(plan.date).toBe('2024-01-16');
      expect(plan.plan_data.signal_tasks).toHaveLength(2);
      expect(plan.plan_data.focus_block).toBe('09:00-12:00');
      expect(plan.accepted).toBe(true);
    });

    it('should support null focus_block', () => {
      const plan: DailyPlan = {
        id: '550e8400-e29b-41d4-a716-446655440008',
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        date: '2024-01-16',
        plan_data: {
          signal_tasks: [],
          noise_tasks: [],
          focus_block: null,
        },
        accepted: false,
        created_at: '2024-01-15T22:00:00Z',
      };

      expect(plan.plan_data.focus_block).toBeNull();
      expect(plan.accepted).toBe(false);
    });
  });

  describe('Type Consistency', () => {
    it('should ensure Goal horizon is a valid GoalHorizon type', () => {
      const horizons: GoalHorizon[] = ['yearly', 'monthly', 'weekly', 'daily'];
      const goal: Goal = {
        id: 'test',
        user_id: 'test',
        parent_goal_id: null,
        horizon: horizons[0]!,
        title: 'Test',
        description: null,
        signal_classification: 'signal',
        signal_confidence: 1,
        signal_reasoning: null,
        target_date: null,
        completed_at: null,
        created_at: 'test',
        updated_at: 'test',
      };

      expect(horizons).toContain(goal.horizon);
    });

    it('should ensure Task signal_classification is a valid SignalClassification type', () => {
      const classifications: SignalClassification[] = ['signal', 'noise', 'unclassified'];
      const task: Task = {
        id: 'test',
        user_id: 'test',
        goal_id: null,
        title: 'Test',
        description: null,
        signal_classification: 'signal',
        signal_confidence: 1,
        signal_reasoning: null,
        dopamine_tag: null,
        dopamine_confidence: null,
        scheduled_date: null,
        scheduled_time: null,
        scheduled_context: null,
        due_date: null,
        estimated_minutes: null,
        completed_at: null,
        created_at: 'test',
        updated_at: 'test',
      };

      expect(classifications).toContain(task.signal_classification);
    });
  });
});
