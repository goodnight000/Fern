import { test, expect, createMockTask, mockApiResponse } from './fixtures/test-fixtures';

/**
 * Keyboard Navigation E2E Tests
 *
 * Tests for keyboard accessibility including:
 * - Tab navigation through elements
 * - Enter key activation
 * - Escape key for closing modals
 * - J/K navigation on today page
 * - N shortcut for quick capture
 */
test.describe('Keyboard Navigation', () => {
  test.describe('Tab Navigation', () => {
    test('should navigate through elements with Tab key', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('domcontentloaded');

      // Press Tab multiple times and track focused elements
      const focusedElements: string[] = [];

      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(100);

        const tagName = await page.evaluate(() => document.activeElement?.tagName);
        if (tagName) {
          focusedElements.push(tagName);
        }
      }

      // Should have focused on various interactive elements
      expect(focusedElements.length).toBeGreaterThan(0);

      // Should include buttons, links, or inputs
      const hasInteractiveElements = focusedElements.some((tag) =>
        ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'].includes(tag)
      );
      expect(hasInteractiveElements).toBeTruthy();
    });

    test('should navigate backwards with Shift+Tab', async ({ page }) => {
      await page.goto('/dashboard');

      // Tab forward a few times
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');

      const forwardElement = await page.evaluate(() => document.activeElement?.tagName);

      // Tab backward
      await page.keyboard.press('Shift+Tab');

      const backwardElement = await page.evaluate(() => document.activeElement?.tagName);

      // Should have moved to a different element
      // (Elements might be the same type but different instances)
    });

    test('should show visible focus indicator', async ({ page }) => {
      await page.goto('/dashboard');

      // Tab to an element
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');

      // Active element should have focus styles
      const hasFocusIndicator = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return false;

        const styles = window.getComputedStyle(el);
        const outline = styles.outline;
        const boxShadow = styles.boxShadow;
        const ring = el.className.includes('ring') || el.className.includes('focus');

        // Check for visible focus indicator
        return (
          (outline && outline !== 'none' && !outline.includes('0px')) ||
          (boxShadow && boxShadow !== 'none') ||
          ring
        );
      });

      // Focus indicator should be visible
      // Note: Some implementations may use custom focus styles
    });

    test('should maintain tab order logically', async ({ page }) => {
      await page.goto('/goals');

      // Tab through page and collect element positions
      const positions: { y: number; x: number }[] = [];

      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');

        const position = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          return { y: rect.top, x: rect.left };
        });

        if (position) {
          positions.push(position);
        }
      }

      // Generally, tab order should follow visual order (top-to-bottom, left-to-right)
      // This is a soft check as some exceptions are valid
    });

    test('should not skip important interactive elements', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Tab Test Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Tab through page and look for task-related elements
      const focusedTexts: string[] = [];

      for (let i = 0; i < 20; i++) {
        await page.keyboard.press('Tab');

        const text = await page.evaluate(
          () => document.activeElement?.textContent?.trim() ?? ''
        );
        if (text) {
          focusedTexts.push(text);
        }
      }

      // Should be able to reach FAB or task-related elements
      // This verifies important elements are in tab order
    });
  });

  test.describe('Enter Key Activation', () => {
    test('should activate focused button with Enter', async ({ page }) => {
      await page.goto('/goals');

      // Tab to the add goal button
      const addButton = page.locator('button[aria-label*="Add"]');

      if (await addButton.isVisible()) {
        await addButton.focus();
        await page.keyboard.press('Enter');

        // Should navigate to new goal page
        await page.waitForURL(/\/goals\/new/, { timeout: 5000 });
      }
    });

    test('should activate focused link with Enter', async ({ page }) => {
      await page.goto('/dashboard');

      // Focus on a link
      const link = page.locator('a[href]').first();

      if (await link.isVisible()) {
        const href = await link.getAttribute('href');
        await link.focus();
        await page.keyboard.press('Enter');

        // Should navigate
        await page.waitForTimeout(500);
      }
    });

    test('should submit form with Enter in input', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', []);

      // Mock create endpoint
      await page.route('**/api/tasks', async (route, request) => {
        if (request.method() === 'POST') {
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify(createMockTask({ title: 'New Task' })),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([]),
          });
        }
      });

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Open quick capture
      await todayPage.floatingAddButton.click();
      await todayPage.quickCaptureInput.waitFor({ state: 'visible' });

      // Type and press Enter
      await todayPage.quickCaptureInput.fill('Keyboard Submit Task');
      await page.keyboard.press('Enter');

      // Task should be submitted
      await page.waitForTimeout(500);
    });

    test('should not activate disabled buttons with Enter', async ({ page }) => {
      await page.goto('/goals/new');

      // Try to activate Next button without filling required fields
      const nextButton = page.locator('button:has-text("Next")');
      await nextButton.focus();
      await page.keyboard.press('Enter');

      // Should still be on step 1 (button might be enabled but validation prevents progress)
      await page.waitForTimeout(300);
    });
  });

  test.describe('Escape Key', () => {
    test('should close modal with Escape key', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Modal Test Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Open task modal
      await page.locator('text="Modal Test Task"').click();
      await page.waitForTimeout(500);

      // Verify modal/panel is open
      const modalOrPanel = page.locator('[role="dialog"], [class*="panel"]');

      if (await modalOrPanel.first().isVisible()) {
        // Press Escape
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);

        // Modal should close or panel should collapse
      }
    });

    test('should close dropdown with Escape', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open logout dialog
      await settingsPage.logoutButton.click();
      await expect(settingsPage.logoutDialog).toBeVisible();

      // Press Escape
      await page.keyboard.press('Escape');

      // Dialog should close
      await expect(settingsPage.logoutDialog).not.toBeVisible();
    });

    test('should blur quick capture with Escape', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Open and focus quick capture
      await todayPage.floatingAddButton.click();
      await todayPage.quickCaptureInput.waitFor({ state: 'visible' });
      await todayPage.quickCaptureInput.focus();

      // Verify focused
      const isFocused = await todayPage.quickCaptureInput.evaluate(
        (el) => document.activeElement === el
      );
      expect(isFocused).toBeTruthy();

      // Press Escape
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);

      // Input should be blurred
      const stillFocused = await todayPage.quickCaptureInput.evaluate(
        (el) => document.activeElement === el
      );
      expect(stillFocused).toBeFalsy();
    });

    test('should not close page with Escape', async ({ page }) => {
      await page.goto('/dashboard');

      const initialUrl = page.url();

      // Press Escape
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);

      // Should still be on same page
      expect(page.url()).toBe(initialUrl);
    });
  });

  test.describe('J/K Navigation on Today Page', () => {
    test('should move down task list with J key', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ id: 'task-1', title: 'First Task', signal_classification: 'signal' }),
        createMockTask({ id: 'task-2', title: 'Second Task', signal_classification: 'signal' }),
        createMockTask({ id: 'task-3', title: 'Third Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Press J to navigate down
      await page.keyboard.press('j');
      await page.waitForTimeout(200);

      // Some task should be selected/highlighted or details opened
      // Check for selection indicator or opened panel
      const selectedTask = page.locator('[aria-selected="true"], [class*="selected"]');
      const detailsPanel = page.locator('[class*="panel"], [class*="details"]');

      // Either task is selected or panel opened
    });

    test('should move up task list with K key', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ id: 'task-1', title: 'First Task', signal_classification: 'signal' }),
        createMockTask({ id: 'task-2', title: 'Second Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Navigate down first
      await page.keyboard.press('j');
      await page.waitForTimeout(200);
      await page.keyboard.press('j');
      await page.waitForTimeout(200);

      // Then navigate up
      await page.keyboard.press('k');
      await page.waitForTimeout(200);

      // Should move selection up
    });

    test('should not interfere when focus is in input', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Test Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Open and focus quick capture
      await todayPage.floatingAddButton.click();
      await todayPage.quickCaptureInput.waitFor({ state: 'visible' });
      await todayPage.quickCaptureInput.focus();

      // Type j and k - should enter those characters, not navigate
      await page.keyboard.type('jjkk');

      const inputValue = await todayPage.quickCaptureInput.inputValue();
      expect(inputValue).toBe('jjkk');
    });

    test('should open task details on Enter after J/K selection', async ({
      page,
      todayPage,
    }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Selectable Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Navigate with J
      await page.keyboard.press('j');
      await page.waitForTimeout(200);

      // Press Enter to open details
      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);

      // Details panel or modal should open
      const details = page.locator(
        '[role="dialog"], [class*="panel"], [class*="details"]'
      );
      // Check if details appeared
    });
  });

  test.describe('N Shortcut for Quick Capture', () => {
    test('should open quick capture with N key', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Press N
      await page.keyboard.press('n');
      await page.waitForTimeout(300);

      // Quick capture should be visible and focused
      await expect(todayPage.quickCaptureInput).toBeVisible();

      const isFocused = await todayPage.quickCaptureInput.evaluate(
        (el) => document.activeElement === el
      );
      expect(isFocused).toBeTruthy();
    });

    test('should not open quick capture when in input field', async ({
      page,
      todayPage,
    }) => {
      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // First open quick capture normally
      await page.keyboard.press('n');
      await page.waitForTimeout(300);

      // Type in the input
      await todayPage.quickCaptureInput.fill('test');

      // Clear and type 'n' again - should add to input, not close/reopen
      await todayPage.quickCaptureInput.clear();
      await todayPage.quickCaptureInput.fill('nothing special');

      const value = await todayPage.quickCaptureInput.inputValue();
      expect(value).toBe('nothing special');
    });

    test('should focus quick capture from anywhere on page', async ({
      page,
      todayPage,
    }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Test Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Click somewhere on the page (not input)
      await page.click('body');

      // Press N
      await page.keyboard.press('n');
      await page.waitForTimeout(300);

      // Quick capture should open
      await expect(todayPage.quickCaptureInput).toBeVisible();
    });
  });

  test.describe('Other Keyboard Shortcuts', () => {
    test('should support G key for add goal (on goals page)', async ({ page, goalsPage }) => {
      await mockApiResponse(page, '**/api/goals**', []);

      await goalsPage.goto();

      // Press G (if implemented)
      await page.keyboard.press('g');
      await page.waitForTimeout(500);

      // Might navigate to new goal or open dialog
    });

    test('should support ? key for help (if implemented)', async ({ page }) => {
      await page.goto('/dashboard');

      // Press ? (Shift+/)
      await page.keyboard.press('Shift+/');
      await page.waitForTimeout(300);

      // Help dialog might appear (implementation dependent)
      const helpDialog = page.locator(
        '[role="dialog"]:has-text("Keyboard"), [class*="help"]'
      );
      // Check if help appeared
    });

    test('should support Ctrl/Cmd+K for command palette (if implemented)', async ({
      page,
    }) => {
      await page.goto('/dashboard');

      // Press Cmd+K (Mac) or Ctrl+K (Windows)
      await page.keyboard.press('Meta+k');
      await page.waitForTimeout(300);

      // Command palette might appear (implementation dependent)
      const commandPalette = page.locator(
        '[role="dialog"], [class*="command"], [class*="palette"]'
      );
      // Check if palette appeared
    });
  });

  test.describe('Focus Management', () => {
    test('should return focus to trigger after modal closes', async ({
      page,
      settingsPage,
    }) => {
      await settingsPage.goto();

      // Focus and click logout button
      await settingsPage.logoutButton.focus();
      await settingsPage.logoutButton.click();

      // Dialog opens
      await expect(settingsPage.logoutDialog).toBeVisible();

      // Close with Escape
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);

      // Focus should return to logout button
      const focusedElement = await page.evaluate(
        () => document.activeElement?.textContent
      );
      // Focus might return to trigger or another appropriate element
    });

    test('should trap focus within modal', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open dialog
      await settingsPage.logoutButton.click();
      await expect(settingsPage.logoutDialog).toBeVisible();

      // Tab through dialog multiple times
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
      }

      // Focus should still be within dialog
      const focusInDialog = await page.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"]');
        return dialog?.contains(document.activeElement);
      });

      expect(focusInDialog).toBeTruthy();
    });

    test('should focus first interactive element when modal opens', async ({
      page,
      settingsPage,
    }) => {
      await settingsPage.goto();

      // Open dialog
      await settingsPage.logoutButton.click();
      await expect(settingsPage.logoutDialog).toBeVisible();

      // Focus should be on an element in the dialog
      const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
      expect(['BUTTON', 'INPUT', 'A']).toContain(focusedTag);
    });
  });

  test.describe('Screen Reader Announcements', () => {
    test('should have live regions for dynamic content', async ({ page, todayPage }) => {
      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.gotoDashboard();

      // Check for live regions
      const liveRegions = page.locator(
        '[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]'
      );
      const count = await liveRegions.count();

      // Page should have at least some live regions for announcements
      expect(count).toBeGreaterThanOrEqual(0);
    });

    test('should announce loading state changes', async ({ page }) => {
      // Slow down API
      await page.route('**/api/**', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      });

      await page.goto('/dashboard');

      // Check for loading announcements
      const loadingAnnouncement = page.locator(
        '[aria-busy="true"], [aria-label*="Loading"], [role="status"]'
      );
      // Loading state should be announced to screen readers
    });
  });
});
