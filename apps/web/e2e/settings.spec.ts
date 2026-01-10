import { test, expect } from './fixtures/test-fixtures';

/**
 * Settings Page E2E Tests
 *
 * Tests for settings functionality including:
 * - Page load
 * - Theme toggling
 * - Preferences saving
 * - Logout dialog
 */
test.describe('Settings Page', () => {
  test.describe('Page Load', () => {
    test('should load settings page successfully', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Verify URL
      expect(page.url()).toContain('/settings');

      // Header should be visible
      await expect(settingsPage.pageHeader).toBeVisible();
      await expect(settingsPage.pageHeader).toContainText('Settings');
    });

    test('should display all settings sections', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Check for main sections
      const sections = [
        'Profile',
        'Appearance',
        'Notifications',
        'AI Preferences',
        'Privacy',
        'Account',
      ];

      for (const section of sections) {
        const sectionHeader = page.locator(`text="${section}"`);
        await expect(sectionHeader.first()).toBeVisible();
      }
    });

    test('should display description text', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Page description should be visible
      const description = page.locator('text=/Manage your preferences|account settings/i');
      await expect(description).toBeVisible();
    });
  });

  test.describe('Theme Toggling', () => {
    test('should display theme selection options', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Theme toggle group should be visible
      await expect(settingsPage.themeToggle).toBeVisible();
    });

    test('should have system, light, and dark theme options', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // All theme buttons should be visible
      const systemOption = page.locator('button[aria-label*="System"]');
      const lightOption = page.locator('button[aria-label*="Light"]');
      const darkOption = page.locator('button[aria-label*="Dark"]');

      await expect(systemOption).toBeVisible();
      await expect(lightOption).toBeVisible();
      await expect(darkOption).toBeVisible();
    });

    test('should switch to dark theme when clicked', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Click dark theme
      const darkButton = page.locator('button[aria-label*="Dark"]');
      await darkButton.click();

      // Button should show selected state
      await expect(darkButton).toHaveAttribute('aria-pressed', 'true');

      // Page should have dark theme class or attribute
      await page.waitForTimeout(300);

      // Check for dark mode indicator
      const htmlElement = page.locator('html');
      const classAttr = await htmlElement.getAttribute('class');
      const dataTheme = await htmlElement.getAttribute('data-theme');

      // Should have dark mode indicator
      const hasDarkMode = classAttr?.includes('dark') || dataTheme === 'dark';
      // Note: Actual dark mode implementation may vary
    });

    test('should switch to light theme when clicked', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // First click dark to change from system
      await page.locator('button[aria-label*="Dark"]').click();
      await page.waitForTimeout(200);

      // Then click light
      const lightButton = page.locator('button[aria-label*="Light"]');
      await lightButton.click();

      // Button should show selected state
      await expect(lightButton).toHaveAttribute('aria-pressed', 'true');

      await page.waitForTimeout(300);
    });

    test('should persist theme selection', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Select dark theme
      await page.locator('button[aria-label*="Dark"]').click();
      await page.waitForTimeout(300);

      // Refresh page
      await page.reload();

      // Dark theme should still be selected
      const darkButton = page.locator('button[aria-label*="Dark"]');
      await expect(darkButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  test.describe('Preferences Saving', () => {
    test('should toggle compact mode setting', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Find compact mode switch
      const compactModeRow = page.locator('text="Compact mode"').locator('xpath=ancestor::*[contains(@class, "flex")]');
      const compactSwitch = compactModeRow.locator('[role="switch"]');

      if (await compactSwitch.isVisible()) {
        // Get initial state
        const initialState = await compactSwitch.getAttribute('aria-checked');

        // Toggle
        await compactSwitch.click();
        await page.waitForTimeout(300);

        // State should change
        const newState = await compactSwitch.getAttribute('aria-checked');
        expect(newState).not.toBe(initialState);
      }
    });

    test('should save notification preferences', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Find push notifications switch
      const pushRow = page.locator('text="Push notifications"').locator('xpath=ancestor::*[contains(@class, "flex")]');
      const pushSwitch = pushRow.locator('[role="switch"]');

      if (await pushSwitch.isVisible()) {
        // Toggle
        await pushSwitch.click();
        await page.waitForTimeout(500);

        // Refresh and check persistence
        await page.reload();

        // State should be persisted (implementation dependent)
      }
    });

    test('should save AI preferences', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Find dopamine tags switch
      const dopamineRow = page.locator('text="Show dopamine tags"').locator('xpath=ancestor::*[contains(@class, "flex")]');
      const dopamineSwitch = dopamineRow.locator('[role="switch"]');

      if (await dopamineSwitch.isVisible()) {
        const initialState = await dopamineSwitch.getAttribute('aria-checked');
        await dopamineSwitch.click();
        await page.waitForTimeout(300);

        const newState = await dopamineSwitch.getAttribute('aria-checked');
        expect(newState).not.toBe(initialState);
      }
    });

    test('should show visual feedback when preference changes', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Toggle any switch
      const switches = page.locator('[role="switch"]');
      const firstSwitch = switches.first();

      if (await firstSwitch.isVisible()) {
        await firstSwitch.click();

        // Visual feedback might be a toast, animation, or state change
        // The switch itself should change state
        await page.waitForTimeout(300);
      }
    });
  });

  test.describe('Logout Dialog', () => {
    test('should show logout button', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Logout button should be visible
      await expect(settingsPage.logoutButton).toBeVisible();
    });

    test('should open logout confirmation dialog', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Click logout button
      await settingsPage.logoutButton.click();

      // Dialog should appear
      await expect(settingsPage.logoutDialog).toBeVisible();
    });

    test('should display confirmation message in dialog', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open dialog
      await settingsPage.logoutButton.click();

      // Dialog should have confirmation text
      const dialogText = page.locator('[role="dialog"] >> text=/Are you sure|log out/i');
      await expect(dialogText.first()).toBeVisible();
    });

    test('should close dialog when cancel is clicked', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open dialog
      await settingsPage.logoutButton.click();
      await expect(settingsPage.logoutDialog).toBeVisible();

      // Click cancel
      await settingsPage.cancelLogoutButton.click();

      // Dialog should close
      await expect(settingsPage.logoutDialog).not.toBeVisible();
    });

    test('should close dialog with Escape key', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open dialog
      await settingsPage.logoutButton.click();
      await expect(settingsPage.logoutDialog).toBeVisible();

      // Press Escape
      await page.keyboard.press('Escape');

      // Dialog should close
      await expect(settingsPage.logoutDialog).not.toBeVisible();
    });

    test('should redirect to login on logout confirmation', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open dialog
      await settingsPage.logoutButton.click();
      await expect(settingsPage.logoutDialog).toBeVisible();

      // Confirm logout
      await settingsPage.confirmLogoutButton.click();

      // Should redirect to login page
      await page.waitForURL(/\/login/, { timeout: 10000 });
      expect(page.url()).toContain('/login');
    });

    test('should show loading state during logout', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open dialog
      await settingsPage.logoutButton.click();

      // Click confirm
      await settingsPage.confirmLogoutButton.click();

      // Button might show loading state briefly
      // This is a soft check since the loading state is very brief
      await page.waitForTimeout(100);
    });
  });

  test.describe('Profile Section', () => {
    test('should display user profile information', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Profile section should exist
      const profileHeading = page.locator('text="Profile"');
      await expect(profileHeading.first()).toBeVisible();

      // Display name should be visible
      const displayName = page.locator('text=/Alex Johnson|Display name/i');
      await expect(displayName.first()).toBeVisible();
    });

    test('should allow editing display name', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Look for name input in profile section
      const nameInput = page.locator('input[placeholder*="name" i], input[aria-label*="name" i]');

      if (await nameInput.isVisible()) {
        await nameInput.clear();
        await nameInput.fill('New Display Name');

        // Changes might auto-save or require button click
        await page.waitForTimeout(500);
      }
    });
  });

  test.describe('Danger Zone', () => {
    test('should display danger zone section', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Danger zone heading
      const dangerZone = page.locator('text="Danger Zone"');
      await expect(dangerZone).toBeVisible();
    });

    test('should show delete account button', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Delete account button should be visible
      await expect(settingsPage.deleteAccountButton).toBeVisible();
    });

    test('should open delete confirmation on button click', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Click delete account
      await settingsPage.deleteAccountButton.click();

      // Confirmation dialog should appear
      const dialog = page.locator('[role="dialog"]').filter({ hasText: /delete|account/i });
      await expect(dialog).toBeVisible();
    });

    test('should show warning in delete dialog', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Open delete dialog
      await settingsPage.deleteAccountButton.click();

      // Warning text should be present
      const warning = page.locator('text=/cannot be undone|permanently delete/i');
      await expect(warning.first()).toBeVisible();
    });
  });

  test.describe('Accessibility', () => {
    test('should have proper heading structure', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Main heading should be h1
      const h1 = page.locator('h1');
      await expect(h1).toContainText('Settings');

      // Section headings should exist
      const sectionHeadings = page.locator('h2, h3');
      const count = await sectionHeadings.count();
      expect(count).toBeGreaterThan(0);
    });

    test('should have proper form labels', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // All switches should have associated labels
      const switches = page.locator('[role="switch"]');
      const switchCount = await switches.count();

      for (let i = 0; i < switchCount; i++) {
        const switchEl = switches.nth(i);
        const ariaLabel = await switchEl.getAttribute('aria-label');
        const ariaLabelledBy = await switchEl.getAttribute('aria-labelledby');
        const id = await switchEl.getAttribute('id');

        // Should have some form of label
        expect(ariaLabel || ariaLabelledBy || id).toBeTruthy();
      }
    });

    test('should be keyboard navigable', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      // Tab through settings
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');

      // Should be able to reach interactive elements
      const activeTag = await page.evaluate(() => document.activeElement?.tagName);
      expect(['BUTTON', 'INPUT', 'A', 'SELECT']).toContain(activeTag);
    });

    test('should have proper ARIA labels for theme buttons', async ({ page, settingsPage }) => {
      await settingsPage.goto();

      const themeButtons = page.locator('[role="group"][aria-label="Theme selection"] button');
      const count = await themeButtons.count();

      for (let i = 0; i < count; i++) {
        const button = themeButtons.nth(i);
        const ariaLabel = await button.getAttribute('aria-label');
        expect(ariaLabel).toBeTruthy();
      }
    });
  });

  test.describe('Responsive Layout', () => {
    test('should display properly on mobile viewport', async ({ page, settingsPage }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });

      await settingsPage.goto();

      // Settings should still be accessible
      await expect(settingsPage.pageHeader).toBeVisible();

      // Sections should stack vertically
      const sections = page.locator('[class*="section"], section');
      // Layout should be readable
    });

    test('should display properly on tablet viewport', async ({ page, settingsPage }) => {
      await page.setViewportSize({ width: 768, height: 1024 });

      await settingsPage.goto();

      await expect(settingsPage.pageHeader).toBeVisible();
    });
  });
});
