/**
 * Integration tests for Tasks API
 *
 * Tests cover:
 * - CRUD operations (Create, Read, Update, Delete)
 * - Filtering (by goal, signal classification, dopamine tag, date range)
 * - Today and overdue task endpoints
 * - Complete/uncomplete functionality
 * - Row-level security (RLS) isolation
 * - Validation and error handling
 * - Edge cases and boundary conditions
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GET as getTasks, POST as createTask } from '@/app/api/tasks/route';
import { GET as getTask, PATCH as updateTask, DELETE as deleteTask } from '@/app/api/tasks/[id]/route';
import { GET as getTodayTasks } from '@/app/api/tasks/today/route';
import { GET as getOverdueTasks } from '@/app/api/tasks/overdue/route';
import { NextResponse } from 'next/server';

// Mock modules
vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn(),
}));

vi.mock('@/lib/api/auth', () => ({
  requireAuth: vi.fn(),
}));

// Import mocked modules
import { createServerClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/api/auth';

// Test data
const mockUser = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  email: 'test@example.com',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: '2024-01-01T00:00:00.000Z',
};

const mockUserOther = {
  id: '223e4567-e89b-12d3-a456-426614174001',
  email: 'other@example.com',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: '2024-01-01T00:00:00.000Z',
};

const mockGoalId = '323e4567-e89b-12d3-a456-426614174002';
const mockGoal = {
  id: mockGoalId,
  user_id: mockUser.id,
  title: 'Test Goal',
  horizon: 'weekly',
  created_at: '2024-01-01T00:00:00.000Z',
};

const mockTaskId = '423e4567-e89b-12d3-a456-426614174003';
const mockTask = {
  id: mockTaskId,
  user_id: mockUser.id,
  title: 'Test Task',
  description: 'Test description',
  goal_id: mockGoalId,
  scheduled_date: '2024-01-15',
  scheduled_time: '14:00',
  scheduled_context: 'After lunch',
  due_date: '2024-01-20',
  estimated_minutes: 60,
  signal_classification: 'signal',
  dopamine_tag: 'deep_work',
  completed_at: null,
  archived_at: null,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
  goal: mockGoal,
};

const mockCompletedTaskId = '523e4567-e89b-12d3-a456-426614174004';
const mockCompletedTask = {
  ...mockTask,
  id: mockCompletedTaskId,
  completed_at: '2024-01-15T14:30:00.000Z',
};

// Helper to create mock Request
function createMockRequest(options: {
  method?: string;
  body?: unknown;
  searchParams?: Record<string, string>;
} = {}) {
  const url = new URL('http://localhost:3000/api/tasks');

  if (options.searchParams) {
    Object.entries(options.searchParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  return new Request(url.toString(), {
    method: options.method || 'GET',
    ...(options.body && {
      body: JSON.stringify(options.body),
      headers: { 'Content-Type': 'application/json' },
    }),
  });
}

// Helper to create route context
function createRouteContext(id: string) {
  return {
    params: Promise.resolve({ id }),
  };
}

describe('Tasks API - CRUD Operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });
  });

  describe('POST /api/tasks - Create Task', () => {
    it('should create a task successfully', async () => {
      const newTask = {
        title: 'New Task',
        description: 'New description',
        goal_id: mockGoalId,
        scheduled_date: '2024-01-15',
        scheduled_time: '14:00',
        signal_classification: 'signal',
        dopamine_tag: 'deep_work',
      };

      const mockSupabase = {
        from: vi.fn((table: string) => {
          if (table === 'goals') {
            return {
              select: vi.fn().mockReturnThis(),
              eq: vi.fn().mockReturnThis(),
              single: vi.fn().mockResolvedValue({ data: mockGoal, error: null }),
            };
          }
          if (table === 'tasks') {
            return {
              insert: vi.fn().mockReturnThis(),
              select: vi.fn().mockReturnThis(),
              single: vi.fn().mockResolvedValue({
                data: { ...mockTask, ...newTask },
                error: null,
              }),
            };
          }
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'POST',
        body: newTask,
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(201);
      expect(json.data).toMatchObject({
        title: 'New Task',
        description: 'New description',
      });
    });

    it('should create a task without optional fields', async () => {
      const newTask = {
        title: 'Minimal Task',
      };

      const mockSupabase = {
        from: vi.fn((table: string) => {
          if (table === 'tasks') {
            return {
              insert: vi.fn().mockReturnThis(),
              select: vi.fn().mockReturnThis(),
              single: vi.fn().mockResolvedValue({
                data: { ...mockTask, title: 'Minimal Task' },
                error: null,
              }),
            };
          }
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'POST',
        body: newTask,
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(201);
      expect(json.data.title).toBe('Minimal Task');
    });

    it('should reject task with invalid goal_id', async () => {
      const newTask = {
        title: 'New Task',
        goal_id: '623e4567-e89b-12d3-a456-426614174005',
      };

      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'POST',
        body: newTask,
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.message).toContain('Goal not found');
    });

    it('should reject task with missing required fields', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: { description: 'No title provided' },
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject task with invalid signal_classification', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Task',
          signal_classification: 'invalid_value',
        },
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject task with invalid dopamine_tag', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Task',
          dopamine_tag: 'invalid_tag',
        },
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject task with title too long', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'a'.repeat(501), // Max is 500
        },
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject task with invalid date format', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Task',
          scheduled_date: '01/15/2024', // Invalid format
        },
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject task with invalid time format', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Task',
          scheduled_time: '2:30 PM', // Invalid format
        },
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/tasks - List Tasks', () => {
    it('should list all non-archived tasks for user', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask],
            error: null,
            count: 1,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest();
      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toHaveLength(1);
      expect(json.meta).toMatchObject({
        limit: 50,
        offset: 0,
        total: 1,
      });
    });

    it('should filter tasks by goal_id', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask],
            error: null,
            count: 1,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        searchParams: { goal_id: mockGoalId },
      });

      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toHaveLength(1);
    });

    it('should filter tasks by scheduled_date', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask],
            error: null,
            count: 1,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        searchParams: { scheduled_date: '2024-01-15' },
      });

      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
    });

    it('should filter tasks by signal_classification', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask],
            error: null,
            count: 1,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        searchParams: { signal_classification: 'signal' },
      });

      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
    });

    it('should filter tasks by dopamine_tag', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask],
            error: null,
            count: 1,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        searchParams: { dopamine_tag: 'deep_work' },
      });

      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
    });

    it('should exclude completed tasks by default', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask],
            error: null,
            count: 1,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest();
      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data.every((task: any) => !task.completed_at)).toBe(true);
    });

    it('should include completed tasks when requested', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask, mockCompletedTask],
            error: null,
            count: 2,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        searchParams: { include_completed: 'true' },
      });

      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toHaveLength(2);
    });

    it('should handle pagination correctly', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          range: vi.fn().mockResolvedValue({
            data: [mockTask],
            error: null,
            count: 100,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        searchParams: { limit: '10', offset: '20' },
      });

      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.meta).toMatchObject({
        limit: 10,
        offset: 20,
        total: 100,
      });
    });

    it('should reject invalid pagination parameters', async () => {
      const request = createMockRequest({
        searchParams: { limit: '0' }, // Invalid, must be >= 1
      });

      const response = await getTasks(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/tasks/[id] - Get Single Task', () => {
    it('should get task by id', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: mockTask,
            error: null,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest();
      const context = createRouteContext(mockTaskId);
      const response = await getTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data.id).toBe(mockTaskId);
    });

    it('should return 404 for non-existent task', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest();
      const context = createRouteContext('723e4567-e89b-12d3-a456-426614174006');
      const response = await getTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(404);
      expect(json.error.code).toBe('NOT_FOUND');
    });

    it('should reject invalid UUID format', async () => {
      const request = createMockRequest();
      const context = createRouteContext('invalid-uuid');
      const response = await getTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('BAD_REQUEST'); // parseUUID returns BAD_REQUEST
      expect(json.error.message).toContain('Invalid ID format');
    });
  });

  describe('PATCH /api/tasks/[id] - Update Task', () => {
    it('should update task successfully', async () => {
      const updates = {
        title: 'Updated Task',
        description: 'Updated description',
      };

      const mockSupabase = {
        from: vi.fn(() => ({
          update: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { ...mockTask, ...updates },
            error: null,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'PATCH',
        body: updates,
      });

      const context = createRouteContext(mockTaskId);
      const response = await updateTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data.title).toBe('Updated Task');
    });

    it('should update task with new goal_id', async () => {
      const newGoalId = '823e4567-e89b-12d3-a456-426614174007';
      const updates = {
        goal_id: newGoalId,
      };

      const mockSupabase = {
        from: vi.fn((table: string) => {
          if (table === 'goals') {
            return {
              select: vi.fn().mockReturnThis(),
              eq: vi.fn().mockReturnThis(),
              single: vi.fn().mockResolvedValue({ data: { id: newGoalId }, error: null }),
            };
          }
          if (table === 'tasks') {
            return {
              update: vi.fn().mockReturnThis(),
              eq: vi.fn().mockReturnThis(),
              is: vi.fn().mockReturnThis(),
              select: vi.fn().mockReturnThis(),
              single: vi.fn().mockResolvedValue({
                data: { ...mockTask, goal_id: newGoalId },
                error: null,
              }),
            };
          }
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'PATCH',
        body: updates,
      });

      const context = createRouteContext(mockTaskId);
      const response = await updateTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data.goal_id).toBe(newGoalId);
    });

    it('should reject update with invalid goal_id', async () => {
      const updates = {
        goal_id: '923e4567-e89b-12d3-a456-426614174008',
      };

      const mockSupabase = {
        from: vi.fn(() => ({
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'PATCH',
        body: updates,
      });

      const context = createRouteContext(mockTaskId);
      const response = await updateTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.message).toContain('Goal not found');
    });

    it('should reject update with no fields provided', async () => {
      const request = createMockRequest({
        method: 'PATCH',
        body: {},
      });

      const context = createRouteContext(mockTaskId);
      const response = await updateTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 404 for non-existent task', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          update: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'PATCH',
        body: { title: 'Updated' },
      });

      const context = createRouteContext('a23e4567-e89b-12d3-a456-426614174009');
      const response = await updateTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(404);
      expect(json.error.code).toBe('NOT_FOUND');
    });
  });

  describe('DELETE /api/tasks/[id] - Delete Task', () => {
    it('should soft delete task successfully', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          update: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: mockTaskId },
            error: null,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({ method: 'DELETE' });
      const context = createRouteContext(mockTaskId);
      const response = await deleteTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data.deleted).toBe(true);
    });

    it('should return 404 for non-existent task', async () => {
      const mockSupabase = {
        from: vi.fn(() => ({
          update: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          is: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({ method: 'DELETE' });
      const context = createRouteContext('b23e4567-e89b-12d3-a456-42661417400a');
      const response = await deleteTask(request, context);
      const json = await response.json();

      expect(response.status).toBe(404);
      expect(json.error.code).toBe('NOT_FOUND');
    });
  });
});

describe('Tasks API - Complete/Uncomplete Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });
  });

  it('should mark task as complete using PATCH', async () => {
    const completedAt = new Date().toISOString();
    const updates = {
      completed_at: completedAt,
    };

    const mockSupabase = {
      from: vi.fn(() => ({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { ...mockTask, completed_at: completedAt },
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest({
      method: 'PATCH',
      body: updates,
    });

    const context = createRouteContext(mockTaskId);
    const response = await updateTask(request, context);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data.completed_at).toBe(completedAt);
  });

  it('should mark task as incomplete using PATCH with null completed_at', async () => {
    const updates = {
      completed_at: null,
    };

    const mockSupabase = {
      from: vi.fn(() => ({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { ...mockCompletedTask, completed_at: null },
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest({
      method: 'PATCH',
      body: updates,
    });

    const context = createRouteContext(mockCompletedTaskId);
    const response = await updateTask(request, context);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data.completed_at).toBeNull();
  });

  it('should reject invalid ISO datetime for completed_at', async () => {
    const request = createMockRequest({
      method: 'PATCH',
      body: {
        completed_at: '2024-01-15', // Not a datetime
      },
    });

    const context = createRouteContext(mockTaskId);
    const response = await updateTask(request, context);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('Tasks API - Today and Overdue Endpoints', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });
  });

  describe('GET /api/tasks/today', () => {
    it('should get tasks scheduled for today', async () => {
      const todayTasks = [
        { ...mockTask, signal_classification: 'signal' },
        { ...mockTask, id: 'c23e4567-e89b-12d3-a456-42661417400b', signal_classification: 'unclassified' },
        { ...mockTask, id: 'd23e4567-e89b-12d3-a456-42661417400c', signal_classification: 'noise' },
      ];

      const mockSupabase = {
        rpc: vi.fn().mockResolvedValue({
          data: todayTasks,
          error: null,
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const response = await getTodayTasks();
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toHaveLength(3);
      expect(mockSupabase.rpc).toHaveBeenCalledWith('get_today_tasks', {
        user_uuid: mockUser.id,
      });
    });

    it('should return empty array when no tasks today', async () => {
      const mockSupabase = {
        rpc: vi.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const response = await getTodayTasks();
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toEqual([]);
    });

    it('should handle RPC errors gracefully', async () => {
      const mockSupabase = {
        rpc: vi.fn().mockResolvedValue({
          data: null,
          error: { code: 'P0001', message: 'Database error' },
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const response = await getTodayTasks();
      const json = await response.json();

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(json.error).toBeDefined();
    });
  });

  describe('GET /api/tasks/overdue', () => {
    it('should get overdue tasks', async () => {
      const overdueTasks = [
        {
          ...mockTask,
          due_date: '2024-01-01',
          days_overdue: 10,
        },
        {
          ...mockTask,
          id: 'e23e4567-e89b-12d3-a456-42661417400d',
          due_date: '2024-01-05',
          days_overdue: 6,
        },
      ];

      const mockSupabase = {
        rpc: vi.fn().mockResolvedValue({
          data: overdueTasks,
          error: null,
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const response = await getOverdueTasks();
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toHaveLength(2);
      expect(mockSupabase.rpc).toHaveBeenCalledWith('get_overdue_tasks', {
        user_uuid: mockUser.id,
      });
    });

    it('should return empty array when no overdue tasks', async () => {
      const mockSupabase = {
        rpc: vi.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const response = await getOverdueTasks();
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toEqual([]);
    });

    it('should handle RPC errors gracefully', async () => {
      const mockSupabase = {
        rpc: vi.fn().mockResolvedValue({
          data: null,
          error: { code: 'P0001', message: 'Database error' },
        }),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const response = await getOverdueTasks();
      const json = await response.json();

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(json.error).toBeDefined();
    });
  });
});

describe('Tasks API - Row-Level Security (RLS)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should prevent unauthorized access to tasks', async () => {
    const errorResponse = NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
    vi.mocked(requireAuth).mockResolvedValue({ error: errorResponse } as any);

    const request = createMockRequest();
    const response = await getTasks(request);
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.error.code).toBe('UNAUTHORIZED');
  });

  it('should only return tasks belonging to authenticated user', async () => {
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });

    const mockSupabase = {
      from: vi.fn(() => ({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn((field: string, value: string) => {
          // Verify that user_id is being filtered
          if (field === 'user_id' && value === mockUser.id) {
            return {
              is: vi.fn().mockReturnThis(),
              order: vi.fn().mockReturnThis(),
              range: vi.fn().mockResolvedValue({
                data: [mockTask],
                error: null,
                count: 1,
              }),
            };
          }
          return {
            is: vi.fn().mockReturnThis(),
            order: vi.fn().mockReturnThis(),
            range: vi.fn().mockResolvedValue({
              data: [],
              error: null,
              count: 0,
            }),
          };
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest();
    const response = await getTasks(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data.every((task: any) => task.user_id === mockUser.id)).toBe(true);
  });

  it('should not allow user to access another user\'s task', async () => {
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });

    // Simulate RLS: returns null for tasks that don't belong to user
    const mockSupabase = {
      from: vi.fn(() => ({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest();
    const context = createRouteContext('f23e4567-e89b-12d3-a456-42661417400e');
    const response = await getTask(request, context);
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.error.code).toBe('NOT_FOUND');
  });

  it('should not allow user to update another user\'s task', async () => {
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });

    const mockSupabase = {
      from: vi.fn(() => ({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest({
      method: 'PATCH',
      body: { title: 'Hacked' },
    });

    const context = createRouteContext('023e4567-e89b-12d3-a456-42661417400f');
    const response = await updateTask(request, context);
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.error.code).toBe('NOT_FOUND');
  });

  it('should not allow user to delete another user\'s task', async () => {
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });

    const mockSupabase = {
      from: vi.fn(() => ({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest({ method: 'DELETE' });
    const context = createRouteContext('123e4567-e89b-12d3-a456-426614174010');
    const response = await deleteTask(request, context);
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.error.code).toBe('NOT_FOUND');
  });
});

describe('Tasks API - Edge Cases', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuth).mockResolvedValue({ user: mockUser });
  });

  it('should handle null optional fields correctly', async () => {
    const taskWithNulls = {
      title: 'Task',
    };

    const mockSupabase = {
      from: vi.fn(() => ({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { ...mockTask, ...taskWithNulls },
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest({
      method: 'POST',
      body: taskWithNulls,
    });

    const response = await createTask(request);
    const json = await response.json();

    expect(response.status).toBe(201);
  });

  it('should handle empty string conversion to undefined', async () => {
    const taskWithEmptyStrings = {
      title: 'Task',
      description: '',
      scheduled_context: '',
    };

    const mockSupabase = {
      from: vi.fn(() => ({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: mockTask,
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest({
      method: 'POST',
      body: taskWithEmptyStrings,
    });

    const response = await createTask(request);
    const json = await response.json();

    expect(response.status).toBe(201);
  });

  it('should handle boundary values for estimated_minutes', async () => {
    const tasks = [
      { title: 'Min', estimated_minutes: 1 }, // Minimum
      { title: 'Max', estimated_minutes: 480 }, // Maximum (8 hours)
    ];

    for (const taskData of tasks) {
      const mockSupabase = {
        from: vi.fn(() => ({
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { ...mockTask, ...taskData },
            error: null,
          }),
        })),
      };

      vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

      const request = createMockRequest({
        method: 'POST',
        body: taskData,
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(201);
      expect(json.data.estimated_minutes).toBe(taskData.estimated_minutes);
    }
  });

  it('should reject estimated_minutes outside valid range', async () => {
    const invalidTasks = [
      { title: 'Too Low', estimated_minutes: 0 },
      { title: 'Too High', estimated_minutes: 481 },
    ];

    for (const taskData of invalidTasks) {
      const request = createMockRequest({
        method: 'POST',
        body: taskData,
      });

      const response = await createTask(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    }
  });

  it('should handle whitespace trimming in title', async () => {
    const taskWithWhitespace = {
      title: '  Task with spaces  ',
    };

    const mockSupabase = {
      from: vi.fn(() => ({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { ...mockTask, title: 'Task with spaces' },
          error: null,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const request = createMockRequest({
      method: 'POST',
      body: taskWithWhitespace,
    });

    const response = await createTask(request);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.data.title).toBe('Task with spaces');
  });

  it('should handle maximum pagination limits', async () => {
    const request = createMockRequest({
      searchParams: { limit: '100' }, // Maximum allowed
    });

    const mockSupabase = {
      from: vi.fn(() => ({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: [],
          error: null,
          count: 0,
        }),
      })),
    };

    vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any);

    const response = await getTasks(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.meta.limit).toBe(100);
  });

  it('should reject pagination limit above maximum', async () => {
    const request = createMockRequest({
      searchParams: { limit: '101' }, // Above maximum
    });

    const response = await getTasks(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error.code).toBe('VALIDATION_ERROR');
  });
});
