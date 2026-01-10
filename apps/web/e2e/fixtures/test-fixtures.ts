import { test as base } from '@playwright/test';
import {
  TodayPage,
  GoalsPage,
  NewGoalPage,
  SettingsPage,
  TaskEditModal,
  SidebarNav,
} from './page-objects';

/**
 * Extended test fixtures with page objects
 * Use these fixtures in tests for cleaner, more maintainable code
 */
export const test = base.extend<{
  todayPage: TodayPage;
  goalsPage: GoalsPage;
  newGoalPage: NewGoalPage;
  settingsPage: SettingsPage;
  taskEditModal: TaskEditModal;
  sidebarNav: SidebarNav;
}>({
  todayPage: async ({ page }, use) => {
    const todayPage = new TodayPage(page);
    await use(todayPage);
  },

  goalsPage: async ({ page }, use) => {
    const goalsPage = new GoalsPage(page);
    await use(goalsPage);
  },

  newGoalPage: async ({ page }, use) => {
    const newGoalPage = new NewGoalPage(page);
    await use(newGoalPage);
  },

  settingsPage: async ({ page }, use) => {
    const settingsPage = new SettingsPage(page);
    await use(settingsPage);
  },

  taskEditModal: async ({ page }, use) => {
    const modal = new TaskEditModal(page);
    await use(modal);
  },

  sidebarNav: async ({ page }, use) => {
    const nav = new SidebarNav(page);
    await use(nav);
  },
});

export { expect } from '@playwright/test';

/**
 * Test data constants
 */
export const TEST_DATA = {
  task: {
    title: 'Test task for E2E',
    description: 'This is a test task created by E2E tests',
  },
  goal: {
    title: 'Test goal for E2E',
    description: 'This is a test goal created by E2E tests',
  },
  user: {
    email: 'test@example.com',
    password: 'testpassword123',
  },
};

/**
 * Helper to wait for network idle
 */
export async function waitForNetworkIdle(
  page: import('@playwright/test').Page,
  timeout = 5000
): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout });
}

/**
 * Helper to mock API responses
 * Useful for testing specific scenarios without real backend
 */
export async function mockApiResponse(
  page: import('@playwright/test').Page,
  urlPattern: string | RegExp,
  response: unknown
): Promise<void> {
  await page.route(urlPattern, (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(response),
    });
  });
}

/**
 * Helper to generate mock task data
 */
export function createMockTask(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: `test-task-${Date.now()}`,
    title: TEST_DATA.task.title,
    description: TEST_DATA.task.description,
    signal_classification: 'signal',
    dopamine_tag: null,
    scheduled_date: new Date().toISOString().split('T')[0],
    due_date: null,
    completed_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: 'test-user-id',
    ...overrides,
  };
}

/**
 * Helper to generate mock goal data
 */
export function createMockGoal(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: `test-goal-${Date.now()}`,
    title: TEST_DATA.goal.title,
    description: TEST_DATA.goal.description,
    horizon: 'yearly',
    target_date: null,
    completed_at: null,
    parent_goal_id: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: 'test-user-id',
    ...overrides,
  };
}
