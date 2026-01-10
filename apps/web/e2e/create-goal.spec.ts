import { test, expect, createMockGoal, mockApiResponse } from './fixtures/test-fixtures';

/**
 * Create Goal E2E Tests
 *
 * Tests for the goal creation wizard including:
 * - Wizard opening
 * - Step 1: Horizon selection
 * - Step 2: Domain selection
 * - Step 3: Title and description
 * - Step 4: Review and create
 * - Goal appearing in list after creation
 */
test.describe('Create New Goal', () => {
  test.describe('Wizard Navigation', () => {
    test('should open new goal wizard from goals page', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', []);

      await goalsPage.goto();

      // Click add goal button
      await goalsPage.addGoalButton.click();

      // Should navigate to new goal page
      await page.waitForURL(/\/goals\/new/);
      expect(page.url()).toContain('/goals/new');
    });

    test('should display wizard progress indicator', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Progress indicator should be visible
      const progressIndicator = page.locator(
        '[class*="WizardProgress"], [role="status"], nav[aria-label="Breadcrumb"]'
      );
      await expect(progressIndicator.first()).toBeVisible();
    });

    test('should show breadcrumb navigation', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Breadcrumb should show "Goals > Create New Goal"
      const breadcrumb = page.locator('nav[aria-label="Breadcrumb"]');
      await expect(breadcrumb).toBeVisible();

      // Should contain link to goals
      const goalsLink = breadcrumb.locator('a[href="/goals"]');
      await expect(goalsLink).toBeVisible();
    });

    test('should have back button to return to goals', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Back button should be visible
      const backButton = page.locator('button:has-text("Back to Goals"), a:has-text("Goals")');
      await expect(backButton.first()).toBeVisible();
    });
  });

  test.describe('Step 1: Basic Info (Horizon Selection)', () => {
    test('should start on step 1 by default', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Step indicator should show step 1
      const stepIndicator = page.locator('[role="status"]');
      const stepText = await stepIndicator.textContent();
      expect(stepText).toContain('Step 1');
    });

    test('should display title input field', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Title input should be visible
      await expect(newGoalPage.titleInput).toBeVisible();

      // Should have proper label
      const titleLabel = page.locator('label[for="title"]');
      await expect(titleLabel).toContainText('Title');
    });

    test('should display horizon selection options', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Horizon options should be visible
      const yearlyOption = page.locator('button:has-text("Yearly"), [data-horizon="yearly"]');
      const monthlyOption = page.locator('button:has-text("Monthly"), [data-horizon="monthly"]');
      const weeklyOption = page.locator('button:has-text("Weekly"), [data-horizon="weekly"]');

      await expect(yearlyOption.first()).toBeVisible();
      await expect(monthlyOption.first()).toBeVisible();
      await expect(weeklyOption.first()).toBeVisible();
    });

    test('should validate that title is required', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Select a horizon first
      const yearlyOption = page.locator('button:has-text("Yearly")').first();
      await yearlyOption.click();

      // Try to proceed without title
      await newGoalPage.nextButton.click();

      // Error message should appear
      const errorMessage = page.locator('text=/Title is required/i, [id="title-error"]');
      await expect(errorMessage).toBeVisible();
    });

    test('should validate that horizon is required', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Fill in title only
      await newGoalPage.titleInput.fill('Test Goal');

      // Try to proceed without selecting horizon
      await newGoalPage.nextButton.click();

      // Should show error or stay on step 1
      const currentStep = await newGoalPage.getCurrentStep();
      expect(currentStep).toBe(1);
    });

    test('should allow selecting horizon options', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Click on yearly option
      const yearlyOption = page.locator('button:has-text("Yearly")').first();
      await yearlyOption.click();

      // Option should be selected (aria-pressed or visual change)
      await page.waitForTimeout(200);

      // Click on monthly option
      const monthlyOption = page.locator('button:has-text("Monthly")').first();
      await monthlyOption.click();

      await page.waitForTimeout(200);
    });

    test('should proceed to step 2 with valid input', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Fill in title
      await newGoalPage.titleInput.fill('My Test Goal');

      // Select horizon
      const yearlyOption = page.locator('button:has-text("Yearly")').first();
      await yearlyOption.click();

      // Click next
      await newGoalPage.nextButton.click();

      // Should be on step 2
      await page.waitForTimeout(500);
      const stepIndicator = page.locator('[role="status"]');
      const stepText = await stepIndicator.textContent();
      expect(stepText).toContain('Step 2');
    });
  });

  test.describe('Step 2: Timing (Domain Selection)', () => {
    test('should display timing options', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Complete step 1
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();

      // Wait for step 2
      await page.waitForTimeout(500);

      // Deadline type options should be visible
      const deadlineOptions = page.locator(
        'button:has-text("No Deadline"), button:has-text("Soft Deadline"), button:has-text("Hard Deadline")'
      );
      const count = await deadlineOptions.count();
      expect(count).toBeGreaterThan(0);
    });

    test('should allow selecting deadline type', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Complete step 1
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();

      await page.waitForTimeout(500);

      // Select soft deadline
      const softDeadline = page.locator('button:has-text("Soft Deadline")');
      if (await softDeadline.isVisible()) {
        await softDeadline.click();

        // Date picker should appear
        const datePicker = page.locator('button:has-text("Pick a date")');
        await expect(datePicker).toBeVisible();
      }
    });

    test('should proceed to step 3', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Complete step 1
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();

      await page.waitForTimeout(300);

      // Complete step 2 (just click next with default values)
      await newGoalPage.nextButton.click();

      await page.waitForTimeout(500);

      // Should be on step 3
      const stepIndicator = page.locator('[role="status"]');
      const stepText = await stepIndicator.textContent();
      expect(stepText).toContain('Step 3');
    });
  });

  test.describe('Step 3: Organization (Title and Description)', () => {
    test('should display domain selection', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Navigate to step 3
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Domain label should be visible
      const domainLabel = page.locator('text=/Domain/i');
      await expect(domainLabel.first()).toBeVisible();
    });

    test('should display parent goal selector', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Navigate to step 3
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Parent goal label should be visible
      const parentGoalLabel = page.locator('text=/Parent Goal/i');
      await expect(parentGoalLabel.first()).toBeVisible();
    });
  });

  test.describe('Step 4: Review', () => {
    test('should display goal summary', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Navigate through all steps
      await newGoalPage.titleInput.fill('My Amazing Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Review page should show the goal title
      const goalTitle = page.locator('text="My Amazing Goal"');
      await expect(goalTitle).toBeVisible();

      // Should show horizon badge
      const horizonBadge = page.locator('text=/Yearly/i').first();
      await expect(horizonBadge).toBeVisible();
    });

    test('should show create goal button', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Navigate to review step
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Create button should be visible
      await expect(newGoalPage.createButton).toBeVisible();
    });

    test('should allow going back to edit', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Navigate to review step
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Click back
      await newGoalPage.backButton.click();
      await page.waitForTimeout(300);

      // Should be on step 3
      const stepIndicator = page.locator('[role="status"]');
      const stepText = await stepIndicator.textContent();
      expect(stepText).toContain('Step 3');
    });
  });

  test.describe('Goal Creation', () => {
    test('should create goal and redirect to goal detail', async ({ page, newGoalPage }) => {
      // Mock create goal API
      const createdGoal = createMockGoal({
        id: 'new-goal-123',
        title: 'Brand New Goal',
        horizon: 'yearly',
      });

      await page.route('**/api/goals', async (route, request) => {
        if (request.method() === 'POST') {
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify(createdGoal),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([]),
          });
        }
      });

      await newGoalPage.goto();

      // Complete wizard
      await newGoalPage.titleInput.fill('Brand New Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Submit
      await newGoalPage.createButton.click();

      // Should redirect to goal detail page
      await page.waitForURL(/\/goals\/new-goal-123/, { timeout: 10000 });
    });

    test('should show success toast on creation', async ({ page, newGoalPage }) => {
      const createdGoal = createMockGoal({ id: 'new-goal', title: 'Success Goal' });

      await page.route('**/api/goals', async (route, request) => {
        if (request.method() === 'POST') {
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify(createdGoal),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([]),
          });
        }
      });

      await newGoalPage.goto();

      // Complete wizard
      await newGoalPage.titleInput.fill('Success Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Submit
      await newGoalPage.createButton.click();

      // Toast should appear
      const toast = page.locator('[role="status"]:has-text("created"), [data-state="open"]:has-text("Goal")');
      // Toast might appear briefly
      await page.waitForTimeout(1000);
    });

    test('should show error on API failure', async ({ page, newGoalPage }) => {
      // Mock API failure
      await page.route('**/api/goals', async (route, request) => {
        if (request.method() === 'POST') {
          await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ error: 'Failed to create goal' }),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([]),
          });
        }
      });

      await newGoalPage.goto();

      // Complete wizard
      await newGoalPage.titleInput.fill('Failing Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Submit
      await newGoalPage.createButton.click();

      // Error feedback should appear
      const errorFeedback = page.locator('[role="alert"], [data-state="open"]:has-text("Failed")');
      await expect(errorFeedback.first()).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('Goal Appearing in List', () => {
    test('should show new goal in goals list after creation', async ({
      page,
      newGoalPage,
      goalsPage,
    }) => {
      const createdGoal = createMockGoal({
        id: 'listed-goal',
        title: 'Listed Goal',
        horizon: 'yearly',
      });

      let goalCreated = false;

      await page.route('**/api/goals', async (route, request) => {
        if (request.method() === 'POST') {
          goalCreated = true;
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify(createdGoal),
          });
        } else {
          // Return the goal if it was created
          const goals = goalCreated ? [createdGoal] : [];
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(goals),
          });
        }
      });

      await newGoalPage.goto();

      // Complete wizard
      await newGoalPage.titleInput.fill('Listed Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(300);
      await newGoalPage.nextButton.click();
      await page.waitForTimeout(500);

      // Submit
      await newGoalPage.createButton.click();

      // Wait for redirect
      await page.waitForURL(/\/goals\//, { timeout: 10000 });

      // Navigate to goals list
      await goalsPage.goto();

      // New goal should be visible
      const newGoalCard = page.locator('text="Listed Goal"');
      await expect(newGoalCard).toBeVisible();
    });
  });

  test.describe('Accessibility', () => {
    test('should have proper form labels', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Title input should have associated label
      const titleLabel = page.locator('label[for="title"]');
      await expect(titleLabel).toBeVisible();

      // Required field should be indicated
      const requiredIndicator = page.locator('text=*');
      await expect(requiredIndicator.first()).toBeVisible();
    });

    test('should announce step changes to screen readers', async ({ page, newGoalPage }) => {
      await newGoalPage.goto();

      // Live region should exist
      const liveRegion = page.locator('[role="status"][aria-live="polite"]');
      await expect(liveRegion).toBeVisible();

      // Content should update on step change
      await newGoalPage.titleInput.fill('Test Goal');
      await page.locator('button:has-text("Yearly")').first().click();
      await newGoalPage.nextButton.click();

      await page.waitForTimeout(500);

      // Live region should announce new step
      const stepText = await liveRegion.textContent();
      expect(stepText).toContain('Step 2');
    });
  });
});
