# Fern API Integration Tests

Comprehensive integration test suite for the Fern application's API endpoints.

## Test Structure

```
__tests__/
├── api/
│   ├── goals.test.ts         # Goals API integration tests
│   └── [future tests]
├── helpers/
│   └── test-utils.ts         # Shared test utilities and mocks
└── README.md
```

## Goals API Tests (`goals.test.ts`)

Comprehensive test coverage for all Goals API endpoints:

### Endpoints Tested

- `GET /api/goals` - List goals with filtering and pagination
- `POST /api/goals` - Create new goals
- `GET /api/goals/[id]` - Get single goal
- `PATCH /api/goals/[id]` - Update goal
- `DELETE /api/goals/[id]` - Soft delete goal
- `GET /api/goals/[id]/hierarchy` - Get goal with parent/children
- `POST /api/goals/[id]/complete` - Mark goal as completed

### Test Categories

#### 1. CRUD Operations (`test_goals_crud_operations`)

- ✅ Create goal with valid data
- ✅ Reject creation with missing required fields
- ✅ Reject creation with invalid enum values
- ✅ Retrieve goal by ID
- ✅ Handle non-existent goals (404)
- ✅ Handle invalid UUIDs (400)
- ✅ Update goal with valid data
- ✅ Reject updates with no fields provided
- ✅ Prevent goal from being its own parent
- ✅ Soft delete goals
- ✅ Handle delete of non-existent goal

#### 2. Goal Hierarchy (`test_goal_hierarchy`)

- ✅ Create child goals with valid parent
- ✅ Reject child creation with invalid parent
- ✅ Retrieve goal hierarchy (parent + children)
- ✅ Handle top-level goals (no parent)
- ✅ Filter out completed children

#### 3. Progress & Completion (`test_goal_progress_calculation`)

- ✅ Mark goal as completed
- ✅ Handle idempotent completion
- ✅ Handle completion of non-existent goal

#### 4. Pagination (`test_pagination`)

- ✅ Default limit and offset
- ✅ Custom limit and offset
- ✅ Enforce maximum limit (100)
- ✅ Reject negative offset
- ✅ Handle offset exceeding total count

#### 5. Row Level Security (`test_rls_goals`)

- ✅ Only return user's own goals
- ✅ Prevent accessing other user's goals
- ✅ Prevent updating other user's goals
- ✅ Prevent deleting other user's goals
- ✅ Handle unauthenticated requests (401)

#### 6. Filtering & Querying (`test_filtering_and_querying`)

- ✅ Filter by horizon
- ✅ Filter by signal_classification
- ✅ Filter by parent_goal_id
- ✅ Exclude completed goals by default
- ✅ Include completed goals when requested
- ✅ Order by created_at descending

#### 7. Edge Cases (`test_edge_cases`)

- ✅ Handle maximum title length (500 chars)
- ✅ Reject titles exceeding max length
- ✅ Trim whitespace from titles
- ✅ Handle optional fields as null
- ✅ Graceful database error handling
- ✅ Handle missing request body
- ✅ Validate ISO date format
- ✅ Accept valid ISO dates

## Test Utilities (`helpers/test-utils.ts`)

Reusable helpers for testing:

### Mock Factories

- `createMockUser()` - Generate mock user objects
- `createMockGoal()` - Generate mock goal objects
- `createMockGoals()` - Generate multiple mock goals
- `createMockQueryBuilder()` - Mock Supabase query builder
- `createMockSupabaseClient()` - Mock Supabase client

### Authentication Mocking

- `mockAuthenticatedUser()` - Set up authenticated user state
- `mockUnauthenticatedUser()` - Set up unauthenticated state

### Request/Response Helpers

- `createMockRequest()` - Create Next.js Request objects
- `createMockParams()` - Create route params for dynamic routes
- `getResponseJson()` - Extract JSON from NextResponse
- `expectSuccessResponse()` - Validate successful responses
- `expectErrorResponse()` - Validate error responses
- `expectPaginatedResponse()` - Validate paginated responses

### Utility Functions

- `generateUUID()` - Generate valid test UUIDs
- `isValidUUID()` - Validate UUID format
- `formatDate()` - Format dates as YYYY-MM-DD
- `today()`, `tomorrow()`, `yesterday()` - Date helpers

## Running Tests

### Run all tests

```bash
npm test
```

### Run Goals API tests only

```bash
npm test goals
```

### Run tests in watch mode

```bash
npm test -- --watch
```

### Run tests with coverage

```bash
npm test -- --coverage
```

## Test Configuration

Tests are configured in `vitest.config.ts`:

- **Environment**: `jsdom` (for DOM APIs)
- **Globals**: Enabled (no need to import `describe`, `it`, etc.)
- **Setup**: `test/setup.ts` (global mocks and configuration)
- **Include**: All `**/*.test.ts` and `**/*.test.tsx` files
- **Exclude**: `node_modules` and `e2e` tests

## Writing New Tests

### Basic Test Structure

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMockRequest, createMockUser, getResponseJson } from '../helpers/test-utils';

describe('My API Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Set up mocks
  });

  it('should do something', async () => {
    // Arrange
    const request = createMockRequest({
      method: 'POST',
      body: { test: 'data' },
    });

    // Act
    const response = await myApiHandler(request);

    // Assert
    expect(response.status).toBe(200);
    const json = await getResponseJson(response);
    expect(json.data).toBeDefined();
  });
});
```

### Mocking Supabase

```typescript
import { createMockQueryBuilder } from '../helpers/test-utils';

beforeEach(() => {
  const mockQueryBuilder = createMockQueryBuilder();

  // Set up mock responses
  mockQueryBuilder.single.mockResolvedValue({
    data: { id: '123', title: 'Test' },
    error: null,
  });

  // Mock Supabase client
  const mockSupabaseClient = {
    from: vi.fn(() => mockQueryBuilder),
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: createMockUser() },
        error: null,
      }),
    },
  };

  vi.doMock('@/lib/supabase/server', () => ({
    createServerClient: vi.fn(async () => mockSupabaseClient),
  }));
});
```

## Best Practices

1. **Isolation**: Each test should be independent and not rely on others
2. **Clear Naming**: Use descriptive test names that explain what is being tested
3. **AAA Pattern**: Arrange, Act, Assert structure for clarity
4. **Mock External Dependencies**: Always mock Supabase, external APIs, etc.
5. **Test Both Happy and Error Paths**: Cover success cases and failure scenarios
6. **Verify Security**: Always test RLS and authentication
7. **Clean Up**: Use `beforeEach` and `afterEach` to reset state

## Coverage Goals

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

## Continuous Integration

Tests run automatically on:

- Every pull request
- Every push to main branch
- Pre-commit hooks (optional)

## Troubleshooting

### Tests fail with "Module not found"

Ensure path aliases are correctly configured in `vitest.config.ts`:

```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, './'),
  },
}
```

### Supabase mocks not working

Make sure to use `vi.doMock()` instead of `vi.mock()` and call it in `beforeEach`:

```typescript
beforeEach(() => {
  vi.doMock('@/lib/supabase/server', () => ({
    createServerClient: vi.fn(async () => mockClient),
  }));
});
```

### Tests timeout

Increase timeout in test config or specific tests:

```typescript
it('slow test', async () => {
  // test code
}, { timeout: 10000 }); // 10 seconds
```

## Future Enhancements

- [ ] Add integration tests for Tasks API
- [ ] Add integration tests for Contacts API
- [ ] Add integration tests for Daily Plans API
- [ ] Add load/performance tests
- [ ] Add contract tests for API schemas
- [ ] Set up mutation testing
- [ ] Add visual regression tests for UI components
