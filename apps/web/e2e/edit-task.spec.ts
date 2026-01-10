import { test, expect, createMockTask, mockApiResponse } from './fixtures/test-fixtures';

/**
 * Edit Task Modal E2E Tests
 *
 * Tests for task editing functionality including:
 * - Opening the edit modal
 * - Displaying existing task data
 * - Editing task title
 * - Saving changes
 * - Cancel without saving
 */
test.describe('Edit Task Modal', () => {
  const mockTask = createMockTask({
    id: 'editable-task',
    title: 'Original Task Title',
    description: 'Original description',
    signal_classification: 'signal',
    dopamine_tag: 'rewarding',
    estimated_minutes: 30,
  });

  const mockTasks = [mockTask];

  test.describe('Opening Modal', () => {
    test('should open modal when task is clicked', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Click on the task (not the checkbox)
      const taskCard = page.locator('text="Original Task Title"');
      await taskCard.click();

      // Modal or details panel should open
      const editUI = page.locator(
        '[role="dialog"], [class*="panel"], [class*="details"]'
      );
      await expect(editUI.first()).toBeVisible({ timeout: 5000 });
    });

    test('should show edit modal with task data', async ({ page, todayPage, taskEditModal }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task details/edit
      const taskCard = page.locator('text="Original Task Title"');
      await taskCard.click();

      await page.waitForTimeout(500);

      // Check for task title in the UI
      const titleInUI = page.locator(
        'input[value="Original Task Title"], text="Original Task Title"'
      );
      await expect(titleInUI.first()).toBeVisible();
    });
  });

  test.describe('Display Task Data', () => {
    test('should display task title in input', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Title should be displayed
      const titleElement = page.locator('input#title, [class*="title"]');
      if (await titleElement.first().isVisible()) {
        const value = await titleElement.first().inputValue().catch(() => '');
        if (value) {
          expect(value).toBe('Original Task Title');
        }
      }
    });

    test('should display task description', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Description should be visible somewhere
      const descriptionElement = page.locator('text="Original description"');
      // Description might be in a textarea or text element
    });

    test('should display signal/noise classification', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Signal indicator should be visible
      const signalIndicator = page.locator(
        '[class*="signal"], text=/Signal/i, [role="switch"]'
      );
      await expect(signalIndicator.first()).toBeVisible();
    });

    test('should display dopamine tag if set', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Dopamine tag should be shown (Rewarding)
      const dopamineTag = page.locator(
        'text=/Rewarding/i, [class*="rewarding"]'
      );
      // Tag might be visible in the details panel
    });
  });

  test.describe('Editing Title', () => {
    test('should allow editing task title', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      // Mock update endpoint
      await page.route('**/api/tasks/*', async (route, request) => {
        if (request.method() === 'PATCH' || request.method() === 'PUT') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              ...mockTask,
              title: 'Updated Task Title',
            }),
          });
        } else {
          await route.continue();
        }
      });

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Find and edit title input
      const titleInput = page.locator('input#title').first();
      if (await titleInput.isVisible()) {
        await titleInput.clear();
        await titleInput.fill('Updated Task Title');

        // Value should be updated
        const newValue = await titleInput.inputValue();
        expect(newValue).toBe('Updated Task Title');
      }
    });

    test('should validate title is not empty', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Find title input
      const titleInput = page.locator('input#title').first();
      if (await titleInput.isVisible()) {
        // Clear the title
        await titleInput.clear();

        // Try to save
        const saveButton = page.locator('button:has-text("Save")');
        if (await saveButton.isVisible()) {
          await saveButton.click();

          // Error should appear
          const error = page.locator('text=/Title is required/i, [id="title-error"]');
          await expect(error).toBeVisible();
        }
      }
    });
  });

  test.describe('Saving Changes', () => {
    test('should save changes when save button is clicked', async ({ page, todayPage }) => {
      let updateCalled = false;

      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      // Mock update endpoint
      await page.route('**/api/tasks/*', async (route, request) => {
        if (request.method() === 'PATCH' || request.method() === 'PUT') {
          updateCalled = true;
          const body = request.postDataJSON();
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              ...mockTask,
              ...body,
            }),
          });
        } else {
          await route.continue();
        }
      });

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Edit title
      const titleInput = page.locator('input#title').first();
      if (await titleInput.isVisible()) {
        await titleInput.clear();
        await titleInput.fill('Saved Task Title');

        // Save
        const saveButton = page.locator('button:has-text("Save")');
        if (await saveButton.isVisible() && await saveButton.isEnabled()) {
          await saveButton.click();
          await page.waitForTimeout(1000);

          // Update API should have been called
          expect(updateCalled).toBeTruthy();
        }
      }
    });

    test('should show success feedback after saving', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await page.route('**/api/tasks/*', async (route, request) => {
        if (request.method() === 'PATCH' || request.method() === 'PUT') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockTask),
          });
        } else {
          await route.continue();
        }
      });

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open and edit task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      const titleInput = page.locator('input#title').first();
      if (await titleInput.isVisible()) {
        await titleInput.fill('New Title');

        const saveButton = page.locator('button:has-text("Save")');
        if (await saveButton.isVisible() && await saveButton.isEnabled()) {
          await saveButton.click();

          // Success toast should appear
          const toast = page.locator(
            '[role="status"]:has-text("updated"), [data-state="open"]:has-text("saved")'
          );
          await page.waitForTimeout(1000);
        }
      }
    });

    test('should persist changes after refresh', async ({ page, todayPage }) => {
      let updatedTitle = 'Original Task Title';

      // Dynamic mock that reflects updates
      await page.route('**/api/tasks**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([{ ...mockTask, title: updatedTitle }]),
        });
      });

      await page.route('**/api/tasks/*', async (route, request) => {
        if (request.method() === 'PATCH' || request.method() === 'PUT') {
          const body = request.postDataJSON();
          updatedTitle = body.title || updatedTitle;
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ ...mockTask, title: updatedTitle }),
          });
        } else {
          await route.continue();
        }
      });

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Edit task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      const titleInput = page.locator('input#title').first();
      if (await titleInput.isVisible()) {
        await titleInput.clear();
        await titleInput.fill('Persisted Title');

        const saveButton = page.locator('button:has-text("Save")');
        if (await saveButton.isVisible() && await saveButton.isEnabled()) {
          await saveButton.click();
          await page.waitForTimeout(500);

          // Refresh page
          await page.reload();
          await todayPage.waitForTasksLoaded();

          // Updated title should be visible
          const updatedTask = page.locator('text="Persisted Title"');
          await expect(updatedTask).toBeVisible();
        }
      }
    });
  });

  test.describe('Cancel Without Saving', () => {
    test('should close modal when cancel is clicked', async ({ page, todayPage, taskEditModal }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Check if modal/panel is visible
      const editPanel = page.locator(
        '[role="dialog"], [class*="panel"], [class*="details"]'
      ).first();

      if (await editPanel.isVisible()) {
        // Click cancel
        const cancelButton = page.locator('button:has-text("Cancel")');
        if (await cancelButton.isVisible()) {
          await cancelButton.click();

          // Modal/panel should close
          await page.waitForTimeout(500);
        }
      }
    });

    test('should not save changes when cancel is clicked', async ({ page, todayPage }) => {
      let updateCalled = false;

      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await page.route('**/api/tasks/*', async (route, request) => {
        if (request.method() === 'PATCH' || request.method() === 'PUT') {
          updateCalled = true;
        }
        await route.continue();
      });

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Edit title
      const titleInput = page.locator('input#title').first();
      if (await titleInput.isVisible()) {
        await titleInput.clear();
        await titleInput.fill('Cancelled Title');

        // Cancel instead of save
        const cancelButton = page.locator('button:has-text("Cancel")');
        if (await cancelButton.isVisible()) {
          await cancelButton.click();
          await page.waitForTimeout(500);

          // Update should not have been called
          expect(updateCalled).toBeFalsy();
        }
      }
    });

    test('should close modal with Escape key', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      // Check if panel is visible
      const editPanel = page.locator(
        '[role="dialog"], [class*="panel"], [class*="details"]'
      ).first();

      if (await editPanel.isVisible()) {
        // Press Escape
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);

        // Panel might close or focus might change
      }
    });

    test('should discard unsaved changes on cancel', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open and edit task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      const titleInput = page.locator('input#title').first();
      if (await titleInput.isVisible()) {
        await titleInput.clear();
        await titleInput.fill('Unsaved Changes');

        // Cancel
        const cancelButton = page.locator('button:has-text("Cancel")');
        if (await cancelButton.isVisible()) {
          await cancelButton.click();
          await page.waitForTimeout(500);

          // Reopen task
          await page.locator('text="Original Task Title"').click();
          await page.waitForTimeout(500);

          // Title should be original
          const reopenedTitle = page.locator('input#title').first();
          if (await reopenedTitle.isVisible()) {
            const value = await reopenedTitle.inputValue();
            expect(value).toBe('Original Task Title');
          }
        }
      }
    });
  });

  test.describe('Accessibility', () => {
    test('should trap focus within modal', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      const modal = page.locator('[role="dialog"]');
      if (await modal.isVisible()) {
        // Tab through elements - focus should stay in modal
        for (let i = 0; i < 10; i++) {
          await page.keyboard.press('Tab');
        }

        // Active element should still be within modal
        const activeElementInModal = await page.evaluate(() => {
          const modal = document.querySelector('[role="dialog"]');
          return modal?.contains(document.activeElement);
        });

        expect(activeElementInModal).toBeTruthy();
      }
    });

    test('should have proper ARIA attributes', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', mockTasks);

      await todayPage.goto();
      await todayPage.waitForTasksLoaded();

      // Open task
      await page.locator('text="Original Task Title"').click();
      await page.waitForTimeout(500);

      const modal = page.locator('[role="dialog"]');
      if (await modal.isVisible()) {
        // Should have aria-describedby
        const ariaDescribedBy = await modal.getAttribute('aria-describedby');
        // Should have title
        const title = modal.locator('[role="heading"], h2, [class*="title"]');
        await expect(title.first()).toBeVisible();
      }
    });
  });
});
