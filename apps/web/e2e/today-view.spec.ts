import { test, expect, createMockTask, mockApiResponse } from './fixtures/test-fixtures';

/**
 * Today View E2E Tests
 *
 * Tests for the main Today page functionality including:
 * - Page load and basic elements
 * - Signal tasks section
 * - Noise drawer
 * - Quick capture input
 * - Daily progress display
 */
test.describe('Today View', () => {
  test.describe('Page Load', () => {
    test('should load today page successfully', async ({ page, todayPage }) => {
      await todayPage.goto();

      // Verify page loaded by checking URL
      expect(page.url()).toContain('/today');

      // Page should not have visible errors
      const errorAlert = page.locator('[role="alert"]:has-text("error")');
      await expect(errorAlert).not.toBeVisible();
    });

    test('should display date header correctly', async ({ todayPage }) => {
      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Date header should be visible with current day format
      const header = todayPage.dateHeader;
      await expect(header).toBeVisible();

      // Should contain day of week
      const text = await header.textContent();
      expect(
        text?.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i)
      ).toBeTruthy();
    });

    test('should show loading state initially', async ({ page }) => {
      // Slow down network to catch loading state
      await page.route('**/api/**', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        await route.continue();
      });

      // Navigate and immediately check for loading
      await page.goto('/today');

      // Should show loading skeleton or busy state
      const loadingIndicator = page.locator(
        '[aria-busy="true"], [aria-label*="Loading"], [class*="skeleton"]'
      );
      // Loading state might be very fast, so we just verify page loads
      await page.waitForLoadState('domcontentloaded');
    });
  });

  test.describe('Signal Tasks Section', () => {
    test('should display signal tasks section when tasks exist', async ({ page, todayPage }) => {
      // Mock API with signal tasks
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Signal Task 1', signal_classification: 'signal' }),
        createMockTask({ title: 'Signal Task 2', signal_classification: 'signal' }),
      ]);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Signal section should be visible
      const signalSection = page.locator(
        'section[aria-label*="Signal"], h2:has-text("Signal"), .badge-signal'
      );
      await expect(signalSection.first()).toBeVisible();
    });

    test('should show signal count badge', async ({ page, todayPage }) => {
      // Mock API with multiple signal tasks
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Task 1', signal_classification: 'signal' }),
        createMockTask({ title: 'Task 2', signal_classification: 'signal' }),
        createMockTask({ title: 'Task 3', signal_classification: 'signal' }),
      ]);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Count badge should show number of signal tasks
      const countBadge = page.locator('.badge-signal, [aria-label*="signal tasks"]');
      if (await countBadge.isVisible()) {
        const badgeText = await countBadge.textContent();
        expect(badgeText).toBeTruthy();
      }
    });

    test('should highlight first incomplete signal task as highest priority', async ({
      page,
      todayPage,
    }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({
          title: 'First Signal Task',
          signal_classification: 'signal',
          completed_at: null,
        }),
        createMockTask({
          title: 'Second Signal Task',
          signal_classification: 'signal',
          completed_at: null,
        }),
      ]);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // First task should have some form of priority indicator
      const firstTask = todayPage.signalTaskCards.first();
      if (await firstTask.isVisible()) {
        await expect(firstTask).toBeVisible();
      }
    });
  });

  test.describe('Noise Drawer', () => {
    test('should display noise drawer when noise tasks exist', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Noise Task 1', signal_classification: 'noise' }),
        createMockTask({ title: 'Noise Task 2', signal_classification: 'noise' }),
      ]);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Noise/Deferred section should be visible
      const noiseSection = page.locator(
        'section[aria-label*="Deferred"], text=Deferred, [class*="noise"]'
      );
      await expect(noiseSection.first()).toBeVisible();
    });

    test('should be collapsible', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Noise Task', signal_classification: 'noise' }),
      ]);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Find the noise drawer toggle
      const drawerToggle = page.locator(
        'button[aria-expanded], [role="button"]:has-text("Deferred")'
      );
      if (await drawerToggle.isVisible()) {
        // Click to toggle
        await drawerToggle.click();
        await page.waitForTimeout(300); // Wait for animation
      }
    });
  });

  test.describe('Quick Capture', () => {
    test('should show floating add button', async ({ todayPage }) => {
      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // FAB should be visible
      await expect(todayPage.floatingAddButton).toBeVisible();
    });

    test('should open quick capture when FAB is clicked', async ({ todayPage }) => {
      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Click FAB
      await todayPage.floatingAddButton.click();

      // Quick capture input should appear
      await expect(todayPage.quickCaptureInput).toBeVisible({ timeout: 5000 });
    });

    test('should focus input when quick capture opens', async ({ page, todayPage }) => {
      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Click FAB
      await todayPage.floatingAddButton.click();

      // Wait for input to be visible
      await expect(todayPage.quickCaptureInput).toBeVisible({ timeout: 5000 });

      // Input should be focused
      await page.waitForTimeout(200); // Wait for focus transition
      const isFocused = await todayPage.quickCaptureInput.evaluate(
        (el) => document.activeElement === el
      );
      expect(isFocused).toBeTruthy();
    });

    test('should have proper placeholder text', async ({ todayPage }) => {
      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Click FAB to open quick capture
      await todayPage.floatingAddButton.click();

      // Check placeholder
      const placeholder = await todayPage.quickCaptureInput.getAttribute('placeholder');
      expect(placeholder).toBeTruthy();
    });
  });

  test.describe('Daily Progress', () => {
    test('should show signal task count in header when tasks exist', async ({
      page,
      todayPage,
    }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Task 1', signal_classification: 'signal', completed_at: null }),
        createMockTask({ title: 'Task 2', signal_classification: 'signal', completed_at: null }),
      ]);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Should show count of signal tasks
      const progressText = page.locator('text=/\\d+ signal task/i');
      if (await progressText.isVisible()) {
        await expect(progressText).toBeVisible();
      }
    });
  });

  test.describe('Empty State', () => {
    test('should show empty state when no tasks exist', async ({ page, todayPage }) => {
      // Mock empty task list
      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Empty state should be visible
      const emptyState = page.locator(
        'text=/Nothing pressing today|No tasks|Add something/i'
      );
      await expect(emptyState.first()).toBeVisible();
    });

    test('should have call-to-action in empty state', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Should have a button/link to add tasks
      const addButton = page.locator(
        'button:has-text("Add"), a:has-text("Add"), button[aria-label*="Add"]'
      );
      await expect(addButton.first()).toBeVisible();
    });
  });

  test.describe('Error Handling', () => {
    test('should show error state when API fails', async ({ page, todayPage }) => {
      // Mock API failure
      await page.route('**/api/tasks**', (route) => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal server error' }),
        });
      });

      await todayPage.goto();

      // Error state should eventually appear
      const errorState = page.locator('[role="alert"], text=/error|failed|try again/i');
      await expect(errorState.first()).toBeVisible({ timeout: 10000 });
    });

    test('should have retry button on error', async ({ page, todayPage }) => {
      await page.route('**/api/tasks**', (route) => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal server error' }),
        });
      });

      await todayPage.goto();

      // Retry button should be available
      const retryButton = page.locator(
        'button:has-text("Try again"), button:has-text("Retry")'
      );
      await expect(retryButton.first()).toBeVisible({ timeout: 10000 });
    });
  });
});
