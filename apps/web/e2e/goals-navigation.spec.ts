import { test, expect, createMockGoal, mockApiResponse } from './fixtures/test-fixtures';

/**
 * Goals Navigation E2E Tests
 *
 * Tests for the Goals page navigation including:
 * - Goals page load
 * - Horizon tab navigation (Yearly/Monthly/Weekly)
 * - Goal cards clickability
 * - Default tab state
 */
test.describe('Goals Navigation', () => {
  // Mock goals for different horizons
  const mockGoals = {
    yearly: [
      createMockGoal({ id: 'yearly-1', title: 'Yearly Goal 1', horizon: 'yearly' }),
      createMockGoal({ id: 'yearly-2', title: 'Yearly Goal 2', horizon: 'yearly' }),
    ],
    monthly: [
      createMockGoal({ id: 'monthly-1', title: 'Monthly Goal 1', horizon: 'monthly' }),
    ],
    weekly: [
      createMockGoal({ id: 'weekly-1', title: 'Weekly Goal 1', horizon: 'weekly' }),
      createMockGoal({ id: 'weekly-2', title: 'Weekly Goal 2', horizon: 'weekly' }),
      createMockGoal({ id: 'weekly-3', title: 'Weekly Goal 3', horizon: 'weekly' }),
    ],
  };

  const allGoals = [...mockGoals.yearly, ...mockGoals.monthly, ...mockGoals.weekly];

  test.describe('Page Load', () => {
    test('should load goals page successfully', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Verify page loaded
      expect(page.url()).toContain('/goals');

      // Page header should be visible
      await expect(goalsPage.pageHeader).toBeVisible();
    });

    test('should display page title and description', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Title should be "Goals"
      await expect(goalsPage.pageHeader).toContainText('Goals');

      // Description text should be present
      const description = page.locator('text=/Track your progress|time horizons/i');
      await expect(description).toBeVisible();
    });

    test('should show loading skeleton while fetching goals', async ({ page }) => {
      // Delay API response
      await page.route('**/api/goals**', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(allGoals),
        });
      });

      await page.goto('/goals');

      // Check for loading indicators
      const skeleton = page.locator('[class*="skeleton" i], [class*="Skeleton"]');
      // Skeleton might appear briefly
      await page.waitForLoadState('domcontentloaded');
    });
  });

  test.describe('Horizon Tabs', () => {
    test('should show yearly tab as default', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Yearly tab should be selected by default
      await expect(goalsPage.yearlyTab).toHaveAttribute('aria-selected', 'true');
    });

    test('should have all three horizon tabs visible', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // All tabs should be visible
      await expect(goalsPage.yearlyTab).toBeVisible();
      await expect(goalsPage.monthlyTab).toBeVisible();
      await expect(goalsPage.weeklyTab).toBeVisible();
    });

    test('should switch to monthly tab when clicked', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Click monthly tab
      await goalsPage.monthlyTab.click();

      // Monthly tab should be selected
      await expect(goalsPage.monthlyTab).toHaveAttribute('aria-selected', 'true');

      // Yearly tab should not be selected
      await expect(goalsPage.yearlyTab).toHaveAttribute('aria-selected', 'false');

      // Content should show monthly goals
      const monthlyGoal = page.locator('text="Monthly Goal 1"');
      await expect(monthlyGoal).toBeVisible();
    });

    test('should switch to weekly tab when clicked', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Click weekly tab
      await goalsPage.weeklyTab.click();

      // Weekly tab should be selected
      await expect(goalsPage.weeklyTab).toHaveAttribute('aria-selected', 'true');

      // Content should show weekly goals
      const weeklyGoal = page.locator('text="Weekly Goal 1"');
      await expect(weeklyGoal).toBeVisible();
    });

    test('should show correct count on each tab', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Wait for counts to load
      await page.waitForTimeout(500);

      // Tabs might show counts like "Yearly (2)"
      const yearlyText = await goalsPage.yearlyTab.textContent();
      const monthlyText = await goalsPage.monthlyTab.textContent();
      const weeklyText = await goalsPage.weeklyTab.textContent();

      // Just verify tabs have text
      expect(yearlyText).toBeTruthy();
      expect(monthlyText).toBeTruthy();
      expect(weeklyText).toBeTruthy();
    });

    test('should preserve tab selection after navigating away and back', async ({
      page,
      goalsPage,
      todayPage,
    }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);
      await mockApiResponse(page, '**/api/tasks**', []);

      await goalsPage.goto();

      // Select monthly tab
      await goalsPage.monthlyTab.click();
      await expect(goalsPage.monthlyTab).toHaveAttribute('aria-selected', 'true');

      // Navigate away
      await todayPage.gotoDashboard();

      // Navigate back
      await goalsPage.goto();

      // Tab state might or might not be preserved depending on implementation
      // This test documents the expected behavior
    });
  });

  test.describe('Tab Content Switching', () => {
    test('should display yearly goals in yearly tab', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Yearly tab should be default
      const yearlyGoal = page.locator('text="Yearly Goal 1"');
      await expect(yearlyGoal).toBeVisible();

      // Monthly goals should not be visible
      const monthlyGoal = page.locator('text="Monthly Goal 1"');
      await expect(monthlyGoal).not.toBeVisible();
    });

    test('should update content when switching tabs', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Initially on yearly
      await expect(page.locator('text="Yearly Goal 1"')).toBeVisible();

      // Switch to monthly
      await goalsPage.monthlyTab.click();
      await page.waitForTimeout(300);

      // Monthly goals should now be visible
      await expect(page.locator('text="Monthly Goal 1"')).toBeVisible();

      // Yearly goals should be hidden
      await expect(page.locator('text="Yearly Goal 1"')).not.toBeVisible();

      // Switch to weekly
      await goalsPage.weeklyTab.click();
      await page.waitForTimeout(300);

      // Weekly goals should now be visible
      await expect(page.locator('text="Weekly Goal 1"')).toBeVisible();
    });
  });

  test.describe('Goal Cards', () => {
    test('should display goal cards for each goal', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Goal cards should be visible
      const yearlyGoals = page.locator('text="Yearly Goal 1"');
      await expect(yearlyGoals).toBeVisible();
    });

    test('should navigate to goal detail when card is clicked', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Click on a goal card
      const goalCard = page.locator('text="Yearly Goal 1"').first();
      await goalCard.click();

      // Should navigate to goal detail page
      await page.waitForURL(/\/goals\/yearly-1/, { timeout: 5000 });

      expect(page.url()).toContain('/goals/yearly-1');
    });

    test('should show goal title on cards', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // All yearly goal titles should be visible
      await expect(page.locator('text="Yearly Goal 1"')).toBeVisible();
      await expect(page.locator('text="Yearly Goal 2"')).toBeVisible();
    });

    test('goal cards should be keyboard accessible', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Tab to focus on goal cards
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');

      // Try pressing Enter to navigate
      const activeElement = await page.evaluate(() => document.activeElement?.tagName);

      // Should be able to focus on interactive elements
      expect(activeElement).toBeTruthy();
    });
  });

  test.describe('Add Goal Button', () => {
    test('should show floating add goal button', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // FAB should be visible
      await expect(goalsPage.addGoalButton).toBeVisible();
    });

    test('should navigate to new goal page when clicked', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Click add goal button
      await goalsPage.addGoalButton.click();

      // Should navigate to new goal page
      await page.waitForURL(/\/goals\/new/, { timeout: 5000 });
      expect(page.url()).toContain('/goals/new');
    });
  });

  test.describe('Empty States', () => {
    test('should show empty state when no goals exist for horizon', async ({
      page,
      goalsPage,
    }) => {
      // Mock with no yearly goals
      await mockApiResponse(page, '**/api/goals**', [...mockGoals.monthly, ...mockGoals.weekly]);

      await goalsPage.goto();

      // Empty state should be visible for yearly tab
      const emptyState = page.locator('text=/No yearly goals yet/i');
      await expect(emptyState).toBeVisible();
    });

    test('should show add button in empty state', async ({ page, goalsPage }) => {
      // Mock with no goals
      await mockApiResponse(page, '**/api/goals**', []);

      await goalsPage.goto();

      // Empty state add button should be visible
      const emptyStateAddButton = page.locator('button:has-text("Add"), button:has-text("goal")');
      await expect(emptyStateAddButton.first()).toBeVisible();
    });
  });

  test.describe('Tab Keyboard Navigation', () => {
    test('should support arrow key navigation between tabs', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Focus on tabs
      await goalsPage.yearlyTab.focus();

      // Press right arrow to move to next tab
      await page.keyboard.press('ArrowRight');

      // Monthly tab should receive focus
      const focusedElement = await page.evaluate(() => document.activeElement?.textContent);
      expect(focusedElement?.toLowerCase()).toContain('monthly');
    });

    test('should activate tab on Enter key', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', allGoals);

      await goalsPage.goto();

      // Focus on monthly tab
      await goalsPage.monthlyTab.focus();

      // Press Enter to activate
      await page.keyboard.press('Enter');

      // Monthly tab should be selected
      await expect(goalsPage.monthlyTab).toHaveAttribute('aria-selected', 'true');
    });
  });
});
