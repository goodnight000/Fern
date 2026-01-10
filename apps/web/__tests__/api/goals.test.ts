/**
 * Integration tests for Goals API
 * Tests all endpoints: GET/POST /api/goals, GET/PATCH/DELETE /api/goals/[id],
 * GET /api/goals/[id]/hierarchy, POST /api/goals/[id]/complete
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GET as getGoals, POST as createGoal } from '@/app/api/goals/route';
import {
  GET as getGoal,
  PATCH as updateGoal,
  DELETE as deleteGoal,
} from '@/app/api/goals/[id]/route';
import { GET as getGoalHierarchy } from '@/app/api/goals/[id]/hierarchy/route';
import { POST as completeGoal } from '@/app/api/goals/[id]/complete/route';
import {
  createMockRequest,
  createMockParams,
  createMockUser,
  createMockGoal,
  createMockGoals,
  getResponseJson,
  expectSuccessResponse,
  expectErrorResponse,
  expectPaginatedResponse,
  generateUUID,
  today,
  tomorrow,
} from '../helpers/test-utils';

// =============================================================================
// TEST SETUP
// =============================================================================

describe('Goals API Integration Tests', () => {
  let mockSupabaseClient: any;
  let mockQueryBuilder: any;
  let mockUser: any;

  beforeEach(async () => {
    vi.clearAllMocks();

    // Create mock user
    mockUser = createMockUser({ id: 'test-user-123' });

    // Create mock query builder with chainable methods
    mockQueryBuilder = {
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockReturnThis(),
      single: vi.fn(),
    };

    // Create mock Supabase client
    mockSupabaseClient = {
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
      from: vi.fn(() => mockQueryBuilder),
    };

    // Import and configure the mocked createServerClient
    const { createServerClient } = await import('@/lib/supabase/server');
    vi.mocked(createServerClient).mockResolvedValue(mockSupabaseClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ===========================================================================
  // TEST 1: GOALS CRUD OPERATIONS
  // ===========================================================================

  describe('test_goals_crud_operations', () => {
    it('should create a new goal with valid data', async () => {
      const mockGoal = createMockGoal({
        title: 'Launch new product',
        description: 'Complete product launch by Q2',
        horizon: 'yearly',
        target_date: '2026-06-30',
        signal_classification: 'signal',
      });

      mockQueryBuilder.single.mockResolvedValue({
        data: mockGoal,
        error: null,
      });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Launch new product',
          description: 'Complete product launch by Q2',
          horizon: 'yearly',
          target_date: '2026-06-30',
          signal_classification: 'signal',
        },
      });

      const response = await createGoal(request);
      expectSuccessResponse(response);
      expect(response.status).toBe(201);

      const json = await getResponseJson(response);
      expect(json.data).toHaveProperty('id');
      expect(json.data.title).toBe('Launch new product');
      expect(json.data.horizon).toBe('yearly');

      // Verify Supabase was called correctly
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('goals');
      expect(mockQueryBuilder.insert).toHaveBeenCalledWith({
        user_id: mockUser.id,
        title: 'Launch new product',
        description: 'Complete product launch by Q2',
        horizon: 'yearly',
        target_date: '2026-06-30',
        signal_classification: 'signal',
      });
    });

    it('should reject goal creation with missing required fields', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          description: 'Missing title',
        },
      });

      const response = await createGoal(request);
      expect(response.status).toBe(400);

      const json = await getResponseJson(response);
      expect(json.error).toBeDefined();
      expect(json.error.message).toBe('Validation failed');
      expect(json.error.code).toBe('VALIDATION_ERROR');
      expect(json.error.details).toBeDefined();
    });

    it('should reject goal creation with invalid horizon value', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Test Goal',
          horizon: 'invalid-horizon',
        },
      });

      const response = await createGoal(request);
      expect(response.status).toBe(400);

      const json = await getResponseJson(response);
      expect(json.error).toBeDefined();
      expect(json.error.message).toBe('Validation failed');
      expect(json.error.code).toBe('VALIDATION_ERROR');
      expect(json.error.details).toBeDefined();
    });

    it('should retrieve a goal by ID', async () => {
      const goalId = generateUUID();
      const mockGoal = createMockGoal({
        id: goalId,
        user_id: mockUser.id,
        title: 'Test Goal',
      });

      mockQueryBuilder.single.mockResolvedValue({
        data: mockGoal,
        error: null,
      });

      const request = createMockRequest();
      const params = createMockParams({ id: goalId });

      const response = await getGoal(request, params);
      expectSuccessResponse(response);

      const json = await getResponseJson(response);
      expect(json.data.id).toBe(goalId);
      expect(json.data.title).toBe('Test Goal');

      // Verify RLS - check that user_id was filtered
      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('id', goalId);
      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should return 404 for non-existent goal', async () => {
      const goalId = generateUUID();

      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });

      const request = createMockRequest();
      const params = createMockParams({ id: goalId });

      const response = await getGoal(request, params);
      expect(response.status).toBe(404);

      const json = await getResponseJson(response);
      expect(json.error.code).toBe('NOT_FOUND');
      // Note: The actual message from notFound() helper is "Goal not found"
      // but Supabase error handler might return "Resource not found"
    });

    it('should return 400 for invalid UUID', async () => {
      const request = createMockRequest();
      const params = createMockParams({ id: 'not-a-uuid' });

      const response = await getGoal(request, params);
      expect(response.status).toBe(400);

      const json = await getResponseJson(response);
      expect(json.error).toBeDefined();
      // parseUUID returns BAD_REQUEST for invalid UUIDs
      expect(json.error.code).toBe('BAD_REQUEST');
    });

    it('should update a goal with valid data', async () => {
      const goalId = generateUUID();
      const existingGoal = createMockGoal({ id: goalId, user_id: mockUser.id });
      const updatedGoal = {
        ...existingGoal,
        title: 'Updated Title',
        description: 'Updated Description',
      };

      // Mock the existence check
      mockQueryBuilder.single
        .mockResolvedValueOnce({
          data: existingGoal,
          error: null,
        })
        // Mock the update result
        .mockResolvedValueOnce({
          data: updatedGoal,
          error: null,
        });

      const request = createMockRequest({
        method: 'PATCH',
        body: {
          title: 'Updated Title',
          description: 'Updated Description',
        },
      });
      const params = createMockParams({ id: goalId });

      const response = await updateGoal(request, params);
      expectSuccessResponse(response);

      const json = await getResponseJson(response);
      expect(json.data.title).toBe('Updated Title');
      expect(json.data.description).toBe('Updated Description');

      // Verify update was called
      expect(mockQueryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Updated Title',
          description: 'Updated Description',
        })
      );
    });

    it('should reject update with no fields provided', async () => {
      const goalId = generateUUID();
      const request = createMockRequest({
        method: 'PATCH',
        body: {},
      });
      const params = createMockParams({ id: goalId });

      const response = await updateGoal(request, params);
      expect(response.status).toBe(400);

      const json = await getResponseJson(response);
      expect(json.error.message).toBe('Validation failed');
      expect(json.error.code).toBe('VALIDATION_ERROR');
      expect(json.error.details).toBeDefined();
    });

    it('should reject goal being its own parent', async () => {
      const goalId = generateUUID();
      const existingGoal = createMockGoal({ id: goalId, user_id: mockUser.id });

      mockQueryBuilder.single.mockResolvedValue({
        data: existingGoal,
        error: null,
      });

      const request = createMockRequest({
        method: 'PATCH',
        body: {
          parent_goal_id: goalId,
        },
      });
      const params = createMockParams({ id: goalId });

      const response = await updateGoal(request, params);
      expectErrorResponse(response, 400);

      const json = await getResponseJson(response);
      expect(json.error.message).toContain('cannot be its own parent');
    });

    it('should soft delete a goal by setting archived_at', async () => {
      const goalId = generateUUID();
      const existingGoal = createMockGoal({ id: goalId, user_id: mockUser.id });

      mockQueryBuilder.single.mockResolvedValue({
        data: existingGoal,
        error: null,
      });

      const request = createMockRequest({ method: 'DELETE' });
      const params = createMockParams({ id: goalId });

      const response = await deleteGoal(request, params);
      expectSuccessResponse(response);

      const json = await getResponseJson(response);
      expect(json.data.deleted).toBe(true);

      // Verify update was called with archived_at
      expect(mockQueryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          archived_at: expect.any(String),
        })
      );
    });

    it('should return 404 when deleting non-existent goal', async () => {
      const goalId = generateUUID();

      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });

      const request = createMockRequest({ method: 'DELETE' });
      const params = createMockParams({ id: goalId });

      const response = await deleteGoal(request, params);
      expectErrorResponse(response, 404);
    });
  });

  // ===========================================================================
  // TEST 2: GOAL HIERARCHY
  // ===========================================================================

  describe('test_goal_hierarchy', () => {
    it('should create a child goal with valid parent', async () => {
      const parentId = generateUUID();
      const parentGoal = createMockGoal({
        id: parentId,
        user_id: mockUser.id,
        title: 'Parent Goal',
      });

      const childGoal = createMockGoal({
        title: 'Child Goal',
        parent_goal_id: parentId,
        user_id: mockUser.id,
      });

      // Mock parent validation
      mockQueryBuilder.single
        .mockResolvedValueOnce({
          data: parentGoal,
          error: null,
        })
        // Mock child creation
        .mockResolvedValueOnce({
          data: childGoal,
          error: null,
        });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Child Goal',
          horizon: 'weekly',
          parent_goal_id: parentId,
        },
      });

      const response = await createGoal(request);
      expectSuccessResponse(response);
      expect(response.status).toBe(201);

      const json = await getResponseJson(response);
      expect(json.data.parent_goal_id).toBe(parentId);
    });

    it('should reject child goal creation with invalid parent_goal_id', async () => {
      const invalidParentId = generateUUID();

      // Mock parent validation failure
      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Child Goal',
          horizon: 'weekly',
          parent_goal_id: invalidParentId,
        },
      });

      const response = await createGoal(request);
      expectErrorResponse(response, 400);

      const json = await getResponseJson(response);
      expect(json.error.message).toContain('Parent goal not found');
    });

    it('should retrieve goal hierarchy with parent and children', async () => {
      const parentId = generateUUID();
      const goalId = generateUUID();
      const childId1 = generateUUID();
      const childId2 = generateUUID();

      const parentGoal = createMockGoal({
        id: parentId,
        title: 'Parent Goal',
        user_id: mockUser.id,
      });

      const currentGoal = createMockGoal({
        id: goalId,
        title: 'Current Goal',
        parent_goal_id: parentId,
        user_id: mockUser.id,
      });

      const children = [
        createMockGoal({
          id: childId1,
          title: 'Child 1',
          parent_goal_id: goalId,
          user_id: mockUser.id,
        }),
        createMockGoal({
          id: childId2,
          title: 'Child 2',
          parent_goal_id: goalId,
          user_id: mockUser.id,
        }),
      ];

      // Mock the current goal fetch
      mockQueryBuilder.single
        .mockResolvedValueOnce({
          data: currentGoal,
          error: null,
        })
        // Mock the parent goal fetch
        .mockResolvedValueOnce({
          data: parentGoal,
          error: null,
        });

      // Mock children query (not using single())
      mockQueryBuilder.order = vi.fn().mockResolvedValue({
        data: children,
        error: null,
      });

      const request = createMockRequest();
      const params = createMockParams({ id: goalId });

      const response = await getGoalHierarchy(request, params);
      expectSuccessResponse(response);

      const json = await getResponseJson(response);
      expect(json.data).toHaveProperty('goal');
      expect(json.data).toHaveProperty('parent');
      expect(json.data).toHaveProperty('children');
      expect(json.data.goal.id).toBe(goalId);
      expect(json.data.parent.id).toBe(parentId);
      expect(json.data.children).toHaveLength(2);
    });

    it('should return null parent for top-level goal', async () => {
      const goalId = generateUUID();
      const topLevelGoal = createMockGoal({
        id: goalId,
        title: 'Top Level Goal',
        parent_goal_id: null,
        user_id: mockUser.id,
      });

      mockQueryBuilder.single.mockResolvedValue({
        data: topLevelGoal,
        error: null,
      });

      mockQueryBuilder.order = vi.fn().mockResolvedValue({
        data: [],
        error: null,
      });

      const request = createMockRequest();
      const params = createMockParams({ id: goalId });

      const response = await getGoalHierarchy(request, params);
      expectSuccessResponse(response);

      const json = await getResponseJson(response);
      expect(json.data.parent).toBeNull();
      expect(json.data.children).toEqual([]);
    });

    it('should only return non-completed children in hierarchy', async () => {
      const goalId = generateUUID();
      const currentGoal = createMockGoal({
        id: goalId,
        user_id: mockUser.id,
      });

      const activeChildren = [
        createMockGoal({
          id: generateUUID(),
          parent_goal_id: goalId,
          completed_at: null,
        }),
      ];

      mockQueryBuilder.single.mockResolvedValue({
        data: currentGoal,
        error: null,
      });

      mockQueryBuilder.order = vi.fn().mockResolvedValue({
        data: activeChildren,
        error: null,
      });

      const request = createMockRequest();
      const params = createMockParams({ id: goalId });

      const response = await getGoalHierarchy(request, params);
      expectSuccessResponse(response);

      // Verify completed_at filter was applied
      expect(mockQueryBuilder.is).toHaveBeenCalledWith('completed_at', null);
    });
  });

  // ===========================================================================
  // TEST 3: GOAL PROGRESS & COMPLETION
  // ===========================================================================

  describe('test_goal_progress_calculation', () => {
    it('should mark a goal as completed', async () => {
      const goalId = generateUUID();
      const existingGoal = createMockGoal({
        id: goalId,
        user_id: mockUser.id,
        completed_at: null,
      });

      const completedGoal = {
        ...existingGoal,
        completed_at: new Date().toISOString(),
      };

      // Mock existence check
      mockQueryBuilder.single
        .mockResolvedValueOnce({
          data: existingGoal,
          error: null,
        })
        // Mock completion update
        .mockResolvedValueOnce({
          data: completedGoal,
          error: null,
        });

      const request = createMockRequest({ method: 'POST' });
      const params = createMockParams({ id: goalId });

      const response = await completeGoal(request, params);
      expectSuccessResponse(response);

      const json = await getResponseJson(response);
      expect(json.data.completed_at).toBeTruthy();

      // Verify update was called with completed_at
      expect(mockQueryBuilder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          completed_at: expect.any(String),
        })
      );
    });

    it('should allow marking an already completed goal as complete (idempotent)', async () => {
      const goalId = generateUUID();
      const completedGoal = createMockGoal({
        id: goalId,
        user_id: mockUser.id,
        completed_at: '2026-01-01T00:00:00Z',
      });

      mockQueryBuilder.single
        .mockResolvedValueOnce({
          data: completedGoal,
          error: null,
        })
        .mockResolvedValueOnce({
          data: completedGoal,
          error: null,
        });

      const request = createMockRequest({ method: 'POST' });
      const params = createMockParams({ id: goalId });

      const response = await completeGoal(request, params);
      expectSuccessResponse(response);

      const json = await getResponseJson(response);
      expect(json.data.completed_at).toBeTruthy();
    });

    it('should return 404 when completing non-existent goal', async () => {
      const goalId = generateUUID();

      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });

      const request = createMockRequest({ method: 'POST' });
      const params = createMockParams({ id: goalId });

      const response = await completeGoal(request, params);
      expectErrorResponse(response, 404);
    });
  });

  // ===========================================================================
  // TEST 4: PAGINATION
  // ===========================================================================

  describe('test_pagination', () => {
    it('should return paginated goals with default limit and offset', async () => {
      const goals = createMockGoals(5, { user_id: mockUser.id });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: goals,
        error: null,
        count: 25,
      });

      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals',
      });

      const response = await getGoals(request);
      expect(response.status).toBe(200);

      const json = await getResponseJson(response);
      expect(json).toHaveProperty('data');
      expect(json).toHaveProperty('meta');
      expect(Array.isArray(json.data)).toBe(true);
      expect(json.data).toHaveLength(5);
      expect(json.meta.limit).toBe(50);
      expect(json.meta.offset).toBe(0);
      expect(json.meta.total).toBe(25);

      // Verify range was called with default values
      expect(mockQueryBuilder.range).toHaveBeenCalledWith(0, 49);
    });

    it('should respect custom limit and offset parameters', async () => {
      const goals = createMockGoals(10, { user_id: mockUser.id });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: goals,
        error: null,
        count: 100,
      });

      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals?limit=10&offset=20',
      });

      const response = await getGoals(request);
      expect(response.status).toBe(200);

      const json = await getResponseJson(response);
      expect(json.meta.limit).toBe(10);
      expect(json.meta.offset).toBe(20);

      // Verify range was called with custom values
      expect(mockQueryBuilder.range).toHaveBeenCalledWith(20, 29);
    });

    it('should enforce maximum limit of 100', async () => {
      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals?limit=200',
      });

      const response = await getGoals(request);
      expect(response.status).toBe(400);

      const json = await getResponseJson(response);
      expect(json.error.message).toBe('Validation failed');
      expect(json.error.code).toBe('VALIDATION_ERROR');
      expect(json.error.details).toBeDefined();
    });

    it('should reject negative offset', async () => {
      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals?offset=-5',
      });

      const response = await getGoals(request);
      expect(response.status).toBe(400);

      const json = await getResponseJson(response);
      expect(json.error.message).toBe('Validation failed');
      expect(json.error.code).toBe('VALIDATION_ERROR');
      expect(json.error.details).toBeDefined();
    });

    it('should return empty array when offset exceeds total count', async () => {
      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: [],
        error: null,
        count: 10,
      });

      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals?offset=100',
      });

      const response = await getGoals(request);
      expect(response.status).toBe(200);

      const json = await getResponseJson(response);
      expect(json.data).toHaveLength(0);
      expect(json.meta.total).toBe(10);
    });
  });

  // ===========================================================================
  // TEST 5: ROW LEVEL SECURITY (RLS)
  // ===========================================================================

  describe('test_rls_goals', () => {
    it('should only return goals belonging to authenticated user', async () => {
      const userGoals = createMockGoals(3, { user_id: mockUser.id });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: userGoals,
        error: null,
        count: 3,
      });

      const request = createMockRequest();
      const response = await getGoals(request);

      expectSuccessResponse(response);

      // Verify user_id filter was applied
      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);

      const json = await getResponseJson(response);
      json.data.forEach((goal: any) => {
        expect(goal.user_id).toBe(mockUser.id);
      });
    });

    it('should prevent accessing another user\'s goal', async () => {
      const otherUserId = 'other-user-id';
      const goalId = generateUUID();

      // Simulate RLS: query returns null because user_id doesn't match
      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });

      const request = createMockRequest();
      const params = createMockParams({ id: goalId });

      const response = await getGoal(request, params);
      expectErrorResponse(response, 404);

      // Verify user_id filter was applied
      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should prevent updating another user\'s goal', async () => {
      const goalId = generateUUID();

      // Simulate RLS: existence check fails because user_id doesn't match
      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });

      const request = createMockRequest({
        method: 'PATCH',
        body: { title: 'Hacked Title' },
      });
      const params = createMockParams({ id: goalId });

      const response = await updateGoal(request, params);
      expectErrorResponse(response, 404);

      // Verify user_id filter was applied
      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should prevent deleting another user\'s goal', async () => {
      const goalId = generateUUID();

      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });

      const request = createMockRequest({ method: 'DELETE' });
      const params = createMockParams({ id: goalId });

      const response = await deleteGoal(request, params);
      expectErrorResponse(response, 404);

      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should return 401 when user is not authenticated', async () => {
      // Mock unauthenticated state
      mockSupabaseClient.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'Not authenticated' },
      });

      const request = createMockRequest();
      const response = await getGoals(request);

      expectErrorResponse(response, 401);

      const json = await getResponseJson(response);
      expect(json.error.message).toBe('Authentication required');
      expect(json.error.code).toBe('UNAUTHORIZED');
    });
  });

  // ===========================================================================
  // TEST 6: FILTERING & QUERYING
  // ===========================================================================

  describe('test_filtering_and_querying', () => {
    it('should filter goals by horizon', async () => {
      const weeklyGoals = createMockGoals(3, {
        user_id: mockUser.id,
        horizon: 'weekly',
      });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: weeklyGoals,
        error: null,
        count: 3,
      });

      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals?horizon=weekly',
      });

      const response = await getGoals(request);
      expectSuccessResponse(response);

      // Verify horizon filter was applied
      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('horizon', 'weekly');
    });

    it('should filter goals by signal_classification', async () => {
      const signalGoals = createMockGoals(2, {
        user_id: mockUser.id,
        signal_classification: 'signal',
      });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: signalGoals,
        error: null,
        count: 2,
      });

      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals?signal_classification=signal',
      });

      const response = await getGoals(request);
      expectSuccessResponse(response);

      expect(mockQueryBuilder.eq).toHaveBeenCalledWith(
        'signal_classification',
        'signal'
      );
    });

    it('should filter goals by parent_goal_id', async () => {
      const parentId = generateUUID();
      const childGoals = createMockGoals(4, {
        user_id: mockUser.id,
        parent_goal_id: parentId,
      });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: childGoals,
        error: null,
        count: 4,
      });

      const request = createMockRequest({
        url: `http://localhost:3000/api/goals?parent_goal_id=${parentId}`,
      });

      const response = await getGoals(request);
      expectSuccessResponse(response);

      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('parent_goal_id', parentId);
    });

    it('should exclude completed goals by default', async () => {
      const activeGoals = createMockGoals(5, {
        user_id: mockUser.id,
        completed_at: null,
      });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: activeGoals,
        error: null,
        count: 5,
      });

      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals',
      });

      const response = await getGoals(request);
      expectSuccessResponse(response);

      // Verify completed_at is null filter was applied
      expect(mockQueryBuilder.is).toHaveBeenCalledWith('completed_at', null);
    });

    it('should include completed goals when include_completed=true', async () => {
      const allGoals = [
        ...createMockGoals(3, { user_id: mockUser.id, completed_at: null }),
        ...createMockGoals(2, {
          user_id: mockUser.id,
          completed_at: new Date().toISOString(),
        }),
      ];

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: allGoals,
        error: null,
        count: 5,
      });

      const request = createMockRequest({
        url: 'http://localhost:3000/api/goals?include_completed=true',
      });

      const response = await getGoals(request);
      expectSuccessResponse(response);

      // Verify completed_at filter was NOT applied
      expect(mockQueryBuilder.is).not.toHaveBeenCalledWith('completed_at', null);
    });

    it('should order goals by created_at descending', async () => {
      const goals = createMockGoals(3, { user_id: mockUser.id });

      mockQueryBuilder.range = vi.fn().mockResolvedValue({
        data: goals,
        error: null,
        count: 3,
      });

      const request = createMockRequest();
      const response = await getGoals(request);

      expectSuccessResponse(response);

      // Verify ordering
      expect(mockQueryBuilder.order).toHaveBeenCalledWith('created_at', {
        ascending: false,
      });
    });
  });

  // ===========================================================================
  // TEST 7: EDGE CASES
  // ===========================================================================

  describe('test_edge_cases', () => {
    it('should handle very long goal titles (max 500 chars)', async () => {
      const longTitle = 'A'.repeat(500);
      const mockGoal = createMockGoal({ title: longTitle });

      mockQueryBuilder.single.mockResolvedValue({
        data: mockGoal,
        error: null,
      });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: longTitle,
          horizon: 'monthly',
        },
      });

      const response = await createGoal(request);
      expectSuccessResponse(response);
      expect(response.status).toBe(201);
    });

    it('should reject goal titles exceeding 500 chars', async () => {
      const tooLongTitle = 'A'.repeat(501);

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: tooLongTitle,
          horizon: 'monthly',
        },
      });

      const response = await createGoal(request);
      expectErrorResponse(response, 400);

      const json = await getResponseJson(response);
      expect(json.error.message).toBe('Validation failed');
      expect(json.error.details).toBeDefined();
      // The validation error details should contain information about the title field
    });

    it('should trim whitespace from goal titles', async () => {
      const mockGoal = createMockGoal({ title: 'Trimmed Title' });

      mockQueryBuilder.single.mockResolvedValue({
        data: mockGoal,
        error: null,
      });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: '  Trimmed Title  ',
          horizon: 'monthly',
        },
      });

      const response = await createGoal(request);
      expectSuccessResponse(response);

      // Verify trimmed title was inserted
      expect(mockQueryBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Trimmed Title',
        })
      );
    });

    it('should handle optional fields as null when not provided', async () => {
      const mockGoal = createMockGoal({
        description: null,
        parent_goal_id: null,
        target_date: null,
      });

      mockQueryBuilder.single.mockResolvedValue({
        data: mockGoal,
        error: null,
      });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Minimal Goal',
          horizon: 'daily',
        },
      });

      const response = await createGoal(request);
      expectSuccessResponse(response);
      expect(response.status).toBe(201);
    });

    it('should handle database errors gracefully', async () => {
      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: {
          code: 'PGRST500',
          message: 'Database connection error',
        },
      });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Test Goal',
          horizon: 'monthly',
        },
      });

      const response = await createGoal(request);
      expect(response.status).toBeGreaterThanOrEqual(500);
    });

    it('should handle missing request body', async () => {
      const request = new Request('http://localhost:3000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await createGoal(request);
      expectErrorResponse(response, 400);
    });

    it('should validate ISO date format for target_date', async () => {
      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Test Goal',
          horizon: 'yearly',
          target_date: 'invalid-date',
        },
      });

      const response = await createGoal(request);
      expectErrorResponse(response, 400);

      const json = await getResponseJson(response);
      expect(json.error.message).toBe('Validation failed');
      expect(json.error.details).toBeDefined();
      // The validation error details should contain information about invalid date format
    });

    it('should accept valid ISO date format for target_date', async () => {
      const targetDate = tomorrow();
      const mockGoal = createMockGoal({ target_date: targetDate });

      mockQueryBuilder.single.mockResolvedValue({
        data: mockGoal,
        error: null,
      });

      const request = createMockRequest({
        method: 'POST',
        body: {
          title: 'Future Goal',
          horizon: 'yearly',
          target_date: targetDate,
        },
      });

      const response = await createGoal(request);
      expectSuccessResponse(response);
      expect(response.status).toBe(201);
    });
  });
});
