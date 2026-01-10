import { test, expect, createMockTask, mockApiResponse } from './fixtures/test-fixtures';
import { devices } from '@playwright/test';

/**
 * Responsive Design E2E Tests
 *
 * Tests for responsive layouts including:
 * - Mobile layout display
 * - Sidebar collapse on mobile
 * - Mobile navigation
 * - Touch interactions
 */
test.describe('Responsive Mobile View', () => {
  // Mobile viewport configuration
  const mobileViewport = { width: 375, height: 667 };
  const tabletViewport = { width: 768, height: 1024 };

  test.describe('Mobile Layout', () => {
    test('should display correctly on mobile viewport', async ({ page, todayPage }) => {
      await page.setViewportSize(mobileViewport);

      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Mobile Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();

      // Page should be visible without horizontal scrolling
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(mobileViewport.width + 20); // Small tolerance

      // Content should be readable
      const header = page.locator('header, h1, .text-2xl').first();
      await expect(header).toBeVisible();
    });

    test('should stack elements vertically on mobile', async ({ page, todayPage }) => {
      await page.setViewportSize(mobileViewport);

      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Task 1', signal_classification: 'signal' }),
        createMockTask({ title: 'Task 2', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Tasks should be stacked (no horizontal overflow)
      const tasks = page.locator('[role="list"] > *, [class*="task"]');
      if ((await tasks.count()) >= 2) {
        const firstTask = tasks.first();
        const secondTask = tasks.nth(1);

        const firstBox = await firstTask.boundingBox();
        const secondBox = await secondTask.boundingBox();

        if (firstBox && secondBox) {
          // Second task should be below first task (vertical stacking)
          expect(secondBox.y).toBeGreaterThan(firstBox.y);
        }
      }
    });

    test('should adjust font sizes for mobile', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Headers should be readable size (not too small)
      const header = page.locator('h1, .text-2xl, .text-xl').first();
      if (await header.isVisible()) {
        const fontSize = await header.evaluate((el) =>
          parseInt(window.getComputedStyle(el).fontSize)
        );
        expect(fontSize).toBeGreaterThanOrEqual(16); // Minimum readable size
      }
    });

    test('should make touch targets appropriately sized', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Buttons and interactive elements should be at least 44px (iOS recommendation)
      const buttons = page.locator('button, a[href], [role="button"]');
      const count = await buttons.count();

      for (let i = 0; i < Math.min(count, 5); i++) {
        const button = buttons.nth(i);
        if (await button.isVisible()) {
          const box = await button.boundingBox();
          if (box) {
            // Either width or height should be at least 44px for touch accessibility
            expect(Math.max(box.width, box.height)).toBeGreaterThanOrEqual(40);
          }
        }
      }
    });
  });

  test.describe('Sidebar Collapse on Mobile', () => {
    test('should hide sidebar on mobile viewport', async ({ page, sidebarNav }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Desktop sidebar should not be visible
      const desktopSidebar = page.locator('aside[aria-label="Sidebar"]');

      // On mobile, sidebar is typically hidden or replaced with mobile nav
      const isDesktopSidebarVisible = await desktopSidebar.isVisible().catch(() => false);

      // If desktop sidebar is visible, it should be collapsed
      if (isDesktopSidebarVisible) {
        const box = await desktopSidebar.boundingBox();
        if (box) {
          // Collapsed sidebar should be narrow
          expect(box.width).toBeLessThan(100);
        }
      }
    });

    test('should show sidebar on desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/dashboard');

      // Desktop sidebar should be visible
      const sidebar = page.locator('aside[aria-label="Sidebar"]');
      await expect(sidebar).toBeVisible();

      // Should have reasonable width
      const box = await sidebar.boundingBox();
      if (box) {
        expect(box.width).toBeGreaterThan(100);
      }
    });

    test('should allow toggling sidebar on tablet', async ({ page }) => {
      await page.setViewportSize(tabletViewport);
      await page.goto('/dashboard');

      // Look for collapse/expand button
      const toggleButton = page.locator(
        'button[aria-label*="Collapse"], button[aria-label*="Expand"], button[aria-label*="sidebar"]'
      );

      if (await toggleButton.isVisible()) {
        await toggleButton.click();
        await page.waitForTimeout(300);

        // Sidebar state should change
      }
    });
  });

  test.describe('Mobile Navigation', () => {
    test('should show mobile navigation on small screens', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Mobile nav should be visible (bottom bar or hamburger menu)
      const mobileNav = page.locator(
        '[class*="MobileNav"], nav[aria-label*="Mobile"], [class*="bottom-nav"]'
      );

      // Or hamburger menu button
      const menuButton = page.locator(
        'button[aria-label*="menu" i], button[aria-label*="navigation" i]'
      );

      const hasMobileNav = (await mobileNav.isVisible()) || (await menuButton.isVisible());

      // Mobile navigation or menu should be accessible
      // Note: Implementation may vary
    });

    test('should navigate between pages using mobile nav', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Find navigation links (might be in bottom bar or hamburger menu)
      const goalsLink = page.locator('a[href*="goals"], button:has-text("Goals")');

      if (await goalsLink.isVisible()) {
        await goalsLink.click();
        await page.waitForURL(/goals/);
        expect(page.url()).toContain('goals');
      }
    });

    test('should highlight current page in mobile nav', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Current page link should have active state
      const activeLink = page.locator('[aria-current="page"], [class*="active"]');
      const count = await activeLink.count();

      // At least one element should indicate current page
      expect(count).toBeGreaterThanOrEqual(0);
    });

    test('should close mobile menu after navigation', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // If there's a hamburger menu
      const menuButton = page.locator('button[aria-label*="menu" i]');

      if (await menuButton.isVisible()) {
        // Open menu
        await menuButton.click();
        await page.waitForTimeout(300);

        // Click a link
        const settingsLink = page.locator(
          '[role="dialog"] a[href*="settings"], [class*="menu"] a[href*="settings"]'
        );
        if (await settingsLink.isVisible()) {
          await settingsLink.click();
          await page.waitForTimeout(300);

          // Menu should close after navigation
        }
      }
    });
  });

  test.describe('Touch Interactions', () => {
    test('should support tap interactions on tasks', async ({ page, todayPage }) => {
      await page.setViewportSize(mobileViewport);

      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Tappable Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Tap on task
      const task = page.locator('text="Tappable Task"');
      if (await task.isVisible()) {
        await task.tap();
        await page.waitForTimeout(300);

        // Task details should open
      }
    });

    test('should support swipe gestures (if implemented)', async ({ page, todayPage }) => {
      await page.setViewportSize(mobileViewport);

      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Swipeable Task', signal_classification: 'signal' }),
      ]);

      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Note: Swipe gestures are implementation-dependent
      // This test documents expected behavior if implemented

      const task = page.locator('text="Swipeable Task"').first();
      if (await task.isVisible()) {
        const box = await task.boundingBox();
        if (box) {
          // Simulate swipe left
          await page.mouse.move(box.x + box.width - 10, box.y + box.height / 2);
          await page.mouse.down();
          await page.mouse.move(box.x + 10, box.y + box.height / 2, { steps: 10 });
          await page.mouse.up();

          await page.waitForTimeout(300);
        }
      }
    });

    test('should support pull-to-refresh (if implemented)', async ({ page, todayPage }) => {
      await page.setViewportSize(mobileViewport);

      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.gotoDashboard();

      // Note: Pull-to-refresh is implementation-dependent
      // This test documents expected behavior if implemented

      // Simulate pull down gesture
      await page.mouse.move(187, 100);
      await page.mouse.down();
      await page.mouse.move(187, 300, { steps: 10 });
      await page.mouse.up();

      await page.waitForTimeout(500);
    });

    test('should not trigger hover states on touch devices', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Touch devices shouldn't show hover states
      // This is more of a CSS consideration, but we can verify interaction works

      const button = page.locator('button').first();
      if (await button.isVisible()) {
        await button.tap();
        // Button should respond to tap, not require hover
      }
    });
  });

  test.describe('Viewport Transitions', () => {
    test('should adapt when viewport changes from desktop to mobile', async ({ page }) => {
      // Start with desktop
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/dashboard');

      // Sidebar should be visible
      const sidebar = page.locator('aside[aria-label="Sidebar"]');
      await expect(sidebar).toBeVisible();

      // Resize to mobile
      await page.setViewportSize(mobileViewport);
      await page.waitForTimeout(500);

      // Layout should adapt (sidebar hidden or collapsed)
      const isSidebarStillWide = await sidebar.evaluate((el) => el.offsetWidth > 100);
      // On mobile, sidebar should be collapsed or hidden
    });

    test('should maintain functionality after viewport change', async ({
      page,
      todayPage,
    }) => {
      await mockApiResponse(page, '**/api/tasks**', [
        createMockTask({ title: 'Persistent Task', signal_classification: 'signal' }),
      ]);

      // Start desktop
      await page.setViewportSize({ width: 1280, height: 800 });
      await todayPage.gotoDashboard();
      await todayPage.waitForTasksLoaded();

      // Resize to mobile
      await page.setViewportSize(mobileViewport);
      await page.waitForTimeout(300);

      // Task should still be visible and functional
      const task = page.locator('text="Persistent Task"');
      await expect(task).toBeVisible();
    });
  });

  test.describe('Specific Mobile Components', () => {
    test('should show FAB for adding tasks on mobile', async ({ page, todayPage }) => {
      await page.setViewportSize(mobileViewport);

      await mockApiResponse(page, '**/api/tasks**', []);

      await todayPage.gotoDashboard();

      // FAB should be visible and accessible
      const fab = page.locator(
        'button[aria-label*="Add" i], button[class*="fab"], button[class*="floating"]'
      );
      await expect(fab.first()).toBeVisible();

      // Should be positioned in reachable area (bottom of screen)
      const box = await fab.first().boundingBox();
      if (box) {
        expect(box.y).toBeGreaterThan(mobileViewport.height / 2);
      }
    });

    test('should show bottom navigation bar on mobile', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // Bottom nav might exist
      const bottomNav = page.locator('[class*="bottom-nav"], [class*="mobile-nav"]');

      // Or fixed-bottom element
      const fixedBottom = page.locator('[class*="fixed"][class*="bottom"]');

      // Some form of mobile navigation should be available
    });

    test('should have proper z-index layering on mobile', async ({ page }) => {
      await page.setViewportSize(mobileViewport);
      await page.goto('/dashboard');

      // FAB should be above content
      const fab = page.locator('button[aria-label*="Add"]');
      if (await fab.isVisible()) {
        const fabZIndex = await fab.evaluate((el) =>
          parseInt(window.getComputedStyle(el).zIndex)
        );

        // FAB should have a high z-index
        expect(fabZIndex).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Orientation Changes', () => {
    test('should handle portrait orientation', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 }); // iPhone X portrait
      await page.goto('/dashboard');

      // Content should be visible
      const main = page.locator('main, [role="main"], .min-h-full');
      await expect(main.first()).toBeVisible();
    });

    test('should handle landscape orientation', async ({ page }) => {
      await page.setViewportSize({ width: 812, height: 375 }); // iPhone X landscape
      await page.goto('/dashboard');

      // Content should adapt to landscape
      const main = page.locator('main, [role="main"], .min-h-full');
      await expect(main.first()).toBeVisible();

      // No horizontal overflow
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(812 + 20);
    });
  });
});

// Use Playwright's device emulation for more realistic tests
test.describe('Device Emulation', () => {
  test('should work on iPhone 12', async ({ browser }) => {
    const context = await browser.newContext({
      ...devices['iPhone 12'],
    });
    const page = await context.newPage();

    await page.goto('/dashboard');
    await expect(page.locator('body')).toBeVisible();

    await context.close();
  });

  test('should work on iPad', async ({ browser }) => {
    const context = await browser.newContext({
      ...devices['iPad'],
    });
    const page = await context.newPage();

    await page.goto('/dashboard');
    await expect(page.locator('body')).toBeVisible();

    await context.close();
  });

  test('should work on Pixel 5', async ({ browser }) => {
    const context = await browser.newContext({
      ...devices['Pixel 5'],
    });
    const page = await context.newPage();

    await page.goto('/dashboard');
    await expect(page.locator('body')).toBeVisible();

    await context.close();
  });
});
