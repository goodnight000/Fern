import { type Page, type Locator } from '@playwright/test';

/**
 * Base page object with common functionality
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Wait for the page to be fully loaded
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Check if an element is visible
   */
  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  /**
   * Press a keyboard shortcut
   */
  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  /**
   * Get the current URL
   */
  getUrl(): string {
    return this.page.url();
  }
}

/**
 * Today View Page Object
 * Represents the main today/dashboard page
 */
export class TodayPage extends BasePage {
  // Locators
  readonly signalSection: Locator;
  readonly noiseDrawer: Locator;
  readonly quickCaptureInput: Locator;
  readonly quickCaptureForm: Locator;
  readonly floatingAddButton: Locator;
  readonly dateHeader: Locator;
  readonly signalCount: Locator;
  readonly loadingSkeleton: Locator;
  readonly emptyState: Locator;
  readonly taskCards: Locator;
  readonly signalTaskCards: Locator;
  readonly noiseTaskCards: Locator;

  constructor(page: Page) {
    super(page);
    this.signalSection = page.locator('section[aria-label="Signal tasks"]');
    this.noiseDrawer = page.locator('section[aria-label="Deferred tasks"]');
    this.quickCaptureInput = page.locator('#quick-capture-input');
    this.quickCaptureForm = page.locator('form').filter({ has: page.locator('#quick-capture-input') });
    this.floatingAddButton = page.locator('button[aria-label="Add new task"]');
    this.dateHeader = page.locator('header p.uppercase');
    this.signalCount = page.locator('.badge-signal');
    this.loadingSkeleton = page.locator('[aria-busy="true"]');
    this.emptyState = page.locator('text=Nothing pressing today');
    this.taskCards = page.locator('[role="list"] [role="listitem"], [role="list"] > div');
    this.signalTaskCards = page.locator('section[aria-label="Signal tasks"] [role="list"] > *');
    this.noiseTaskCards = page.locator('section[aria-label="Deferred tasks"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/today');
    await this.waitForLoad();
  }

  async gotoDashboard(): Promise<void> {
    await this.page.goto('/dashboard');
    await this.waitForLoad();
  }

  /**
   * Wait for tasks to load (skeleton to disappear)
   */
  async waitForTasksLoaded(): Promise<void> {
    // Wait for skeleton to disappear or for content to appear
    await this.page
      .locator('[aria-busy="true"], [aria-label="Loading today\'s tasks"]')
      .waitFor({ state: 'hidden', timeout: 10000 })
      .catch(() => {
        // If no loading state found, tasks might already be loaded
      });
  }

  /**
   * Check if signal section is visible
   */
  async hasSignalSection(): Promise<boolean> {
    return this.signalSection.isVisible();
  }

  /**
   * Check if noise drawer is visible
   */
  async hasNoiseDrawer(): Promise<boolean> {
    return this.noiseDrawer.isVisible();
  }

  /**
   * Check if quick capture input is present
   */
  async hasQuickCapture(): Promise<boolean> {
    // Quick capture might be hidden until FAB is clicked
    const fabVisible = await this.floatingAddButton.isVisible();
    return fabVisible || (await this.quickCaptureInput.isVisible());
  }

  /**
   * Open quick capture via FAB
   */
  async openQuickCapture(): Promise<void> {
    await this.floatingAddButton.click();
    await this.quickCaptureInput.waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Create a new task via quick capture
   */
  async createTask(title: string): Promise<void> {
    await this.openQuickCapture();
    await this.quickCaptureInput.fill(title);
    await this.page.keyboard.press('Enter');
  }

  /**
   * Get the first task card
   */
  getFirstTaskCard(): Locator {
    return this.signalTaskCards.first();
  }

  /**
   * Get task checkbox by task title
   */
  getTaskCheckbox(taskTitle: string): Locator {
    return this.page
      .locator(`text="${taskTitle}"`)
      .locator('xpath=ancestor::*[contains(@class, "rounded-lg")]')
      .locator('button[role="checkbox"], input[type="checkbox"]')
      .first();
  }

  /**
   * Click on a task to open details
   */
  async clickTask(taskTitle: string): Promise<void> {
    await this.page.locator(`text="${taskTitle}"`).first().click();
  }
}

/**
 * Goals Page Object
 */
export class GoalsPage extends BasePage {
  readonly pageHeader: Locator;
  readonly yearlyTab: Locator;
  readonly monthlyTab: Locator;
  readonly weeklyTab: Locator;
  readonly goalCards: Locator;
  readonly addGoalButton: Locator;
  readonly emptyState: Locator;
  readonly loadingSkeleton: Locator;
  readonly horizonTabs: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeader = page.locator('h1:has-text("Goals")');
    this.yearlyTab = page.locator('button[role="tab"]:has-text("Yearly")');
    this.monthlyTab = page.locator('button[role="tab"]:has-text("Monthly")');
    this.weeklyTab = page.locator('button[role="tab"]:has-text("Weekly")');
    this.goalCards = page.locator('[class*="GoalCard"], [data-testid="goal-card"]');
    this.addGoalButton = page.locator('button[aria-label="Add new goal"]');
    this.emptyState = page.locator('text=/No .+ goals yet/');
    this.loadingSkeleton = page.locator('[class*="skeleton"], [class*="Skeleton"]');
    this.horizonTabs = page.locator('[role="tablist"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/goals');
    await this.waitForLoad();
  }

  /**
   * Click on a horizon tab
   */
  async selectHorizon(horizon: 'yearly' | 'monthly' | 'weekly'): Promise<void> {
    const tab =
      horizon === 'yearly'
        ? this.yearlyTab
        : horizon === 'monthly'
          ? this.monthlyTab
          : this.weeklyTab;
    await tab.click();
    await this.page.waitForTimeout(300); // Wait for tab transition
  }

  /**
   * Check which tab is active
   */
  async getActiveHorizon(): Promise<string | null> {
    const activeTab = this.page.locator('button[role="tab"][aria-selected="true"]');
    const text = await activeTab.textContent();
    return text?.toLowerCase() ?? null;
  }

  /**
   * Click the add goal button
   */
  async clickAddGoal(): Promise<void> {
    await this.addGoalButton.click();
  }

  /**
   * Click on a goal card
   */
  async clickGoal(index: number = 0): Promise<void> {
    await this.goalCards.nth(index).click();
  }

  /**
   * Get goal card count
   */
  async getGoalCount(): Promise<number> {
    return this.goalCards.count();
  }
}

/**
 * New Goal Wizard Page Object
 */
export class NewGoalPage extends BasePage {
  readonly wizardProgress: Locator;
  readonly titleInput: Locator;
  readonly descriptionTextarea: Locator;
  readonly nextButton: Locator;
  readonly backButton: Locator;
  readonly createButton: Locator;
  readonly horizonOptions: Locator;
  readonly domainOptions: Locator;
  readonly reviewCard: Locator;
  readonly breadcrumb: Locator;

  constructor(page: Page) {
    super(page);
    this.wizardProgress = page.locator('[class*="WizardProgress"]');
    this.titleInput = page.locator('#title');
    this.descriptionTextarea = page.locator('#description');
    this.nextButton = page.locator('button:has-text("Next")');
    this.backButton = page.locator('button:has-text("Back")');
    this.createButton = page.locator('button:has-text("Create Goal")');
    this.horizonOptions = page.locator('button[data-horizon]');
    this.domainOptions = page.locator('button[data-domain]');
    this.reviewCard = page.locator('[class*="rounded-xl"]').filter({ hasText: 'Untitled Goal' });
    this.breadcrumb = page.locator('nav[aria-label="Breadcrumb"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/goals/new');
    await this.waitForLoad();
  }

  /**
   * Get current step number (1-indexed)
   */
  async getCurrentStep(): Promise<number> {
    const stepText = await this.page.locator('[role="status"]').textContent();
    const match = stepText?.match(/Step (\d+)/);
    const stepNumber = match?.[1];
    return stepNumber ? parseInt(stepNumber, 10) : 1;
  }

  /**
   * Select a horizon option
   */
  async selectHorizon(horizon: 'yearly' | 'monthly' | 'weekly' | 'daily'): Promise<void> {
    await this.page.locator(`button:has-text("${horizon}")`).first().click();
  }

  /**
   * Fill in basic info (Step 1)
   */
  async fillBasicInfo(title: string, description?: string): Promise<void> {
    await this.titleInput.fill(title);
    if (description) {
      await this.descriptionTextarea.fill(description);
    }
  }

  /**
   * Go to next step
   */
  async goNext(): Promise<void> {
    await this.nextButton.click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Go back to previous step
   */
  async goBack(): Promise<void> {
    await this.backButton.click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Submit the goal
   */
  async submit(): Promise<void> {
    await this.createButton.click();
  }
}

/**
 * Settings Page Object
 */
export class SettingsPage extends BasePage {
  readonly pageHeader: Locator;
  readonly themeToggle: Locator;
  readonly systemThemeButton: Locator;
  readonly lightThemeButton: Locator;
  readonly darkThemeButton: Locator;
  readonly logoutButton: Locator;
  readonly logoutDialog: Locator;
  readonly confirmLogoutButton: Locator;
  readonly cancelLogoutButton: Locator;
  readonly profileSection: Locator;
  readonly appearanceSection: Locator;
  readonly notificationsSection: Locator;
  readonly deleteAccountButton: Locator;
  readonly settingsSwitches: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeader = page.locator('h1:has-text("Settings")');
    this.themeToggle = page.locator('[role="group"][aria-label="Theme selection"]');
    this.systemThemeButton = page.locator('button[aria-label*="System theme"]');
    this.lightThemeButton = page.locator('button[aria-label*="Light theme"]');
    this.darkThemeButton = page.locator('button[aria-label*="Dark theme"]');
    this.logoutButton = page.locator('button:has-text("Log out")').first();
    this.logoutDialog = page.locator('[role="dialog"]').filter({ hasText: 'Log out' });
    this.confirmLogoutButton = page.locator('button[aria-label="Confirm log out"]');
    this.cancelLogoutButton = page.locator('[data-logout-cancel]');
    this.profileSection = page.locator('text=Profile').locator('xpath=ancestor::section');
    this.appearanceSection = page.locator('text=Appearance').locator('xpath=ancestor::section');
    this.notificationsSection = page
      .locator('text=Notifications')
      .locator('xpath=ancestor::section');
    this.deleteAccountButton = page.locator('button:has-text("Delete account")');
    this.settingsSwitches = page.locator('[role="switch"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/settings');
    await this.waitForLoad();
  }

  /**
   * Select a theme
   */
  async selectTheme(theme: 'system' | 'light' | 'dark'): Promise<void> {
    const button =
      theme === 'system'
        ? this.systemThemeButton
        : theme === 'light'
          ? this.lightThemeButton
          : this.darkThemeButton;
    await button.click();
  }

  /**
   * Open logout dialog
   */
  async openLogoutDialog(): Promise<void> {
    await this.logoutButton.click();
    await this.logoutDialog.waitFor({ state: 'visible' });
  }

  /**
   * Confirm logout
   */
  async confirmLogout(): Promise<void> {
    await this.confirmLogoutButton.click();
  }

  /**
   * Cancel logout
   */
  async cancelLogout(): Promise<void> {
    await this.cancelLogoutButton.click();
  }

  /**
   * Toggle a setting switch by its label
   */
  async toggleSwitch(label: string): Promise<void> {
    const row = this.page.locator(`text="${label}"`).locator('xpath=ancestor::*[contains(@class, "flex")]');
    const switchEl = row.locator('[role="switch"]');
    await switchEl.click();
  }
}

/**
 * Task Edit Modal Page Object
 */
export class TaskEditModal extends BasePage {
  readonly modal: Locator;
  readonly titleInput: Locator;
  readonly descriptionTextarea: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly deleteButton: Locator;
  readonly confirmDeleteButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.modal = page.locator('[role="dialog"]').filter({ hasText: 'Edit Task' });
    this.titleInput = this.modal.locator('#title');
    this.descriptionTextarea = this.modal.locator('#description');
    this.saveButton = this.modal.locator('button:has-text("Save Changes")');
    this.cancelButton = this.modal.locator('button:has-text("Cancel")');
    this.deleteButton = this.modal.locator('button:has-text("Delete")');
    this.confirmDeleteButton = this.modal.locator('button:has-text("Yes, delete")');
    this.closeButton = this.modal.locator('button[aria-label="Close"]');
  }

  /**
   * Check if modal is open
   */
  async isOpen(): Promise<boolean> {
    return this.modal.isVisible();
  }

  /**
   * Wait for modal to open
   */
  async waitForOpen(): Promise<void> {
    await this.modal.waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Wait for modal to close
   */
  async waitForClose(): Promise<void> {
    await this.modal.waitFor({ state: 'hidden', timeout: 5000 });
  }

  /**
   * Edit the task title
   */
  async editTitle(newTitle: string): Promise<void> {
    await this.titleInput.clear();
    await this.titleInput.fill(newTitle);
  }

  /**
   * Edit the task description
   */
  async editDescription(newDescription: string): Promise<void> {
    await this.descriptionTextarea.clear();
    await this.descriptionTextarea.fill(newDescription);
  }

  /**
   * Save changes
   */
  async save(): Promise<void> {
    await this.saveButton.click();
  }

  /**
   * Cancel editing
   */
  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  /**
   * Close via escape key
   */
  async closeWithEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}

/**
 * Sidebar/Navigation Page Object
 */
export class SidebarNav extends BasePage {
  readonly sidebar: Locator;
  readonly todayLink: Locator;
  readonly goalsLink: Locator;
  readonly networkLink: Locator;
  readonly chatLink: Locator;
  readonly settingsLink: Locator;
  readonly collapseButton: Locator;
  readonly expandButton: Locator;
  readonly mobileNav: Locator;
  readonly mobileMenuButton: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.locator('aside[aria-label="Sidebar"]');
    this.todayLink = page.locator('a[href="/dashboard"]');
    this.goalsLink = page.locator('a[href="/dashboard/goals"]');
    this.networkLink = page.locator('a[href="/dashboard/network"]');
    this.chatLink = page.locator('a[href="/dashboard/chat"]');
    this.settingsLink = page.locator('a[href="/dashboard/settings"]');
    this.collapseButton = page.locator('button[aria-label="Collapse sidebar"]');
    this.expandButton = page.locator('button[aria-label="Expand sidebar"]');
    this.mobileNav = page.locator('[class*="MobileNav"], nav[aria-label="Mobile navigation"]');
    this.mobileMenuButton = page.locator('button[aria-label*="menu" i]');
  }

  /**
   * Navigate to a page via sidebar
   */
  async navigateTo(page: 'today' | 'goals' | 'network' | 'chat' | 'settings'): Promise<void> {
    const link =
      page === 'today'
        ? this.todayLink
        : page === 'goals'
          ? this.goalsLink
          : page === 'network'
            ? this.networkLink
            : page === 'chat'
              ? this.chatLink
              : this.settingsLink;
    await link.click();
  }

  /**
   * Collapse the sidebar
   */
  async collapse(): Promise<void> {
    if (await this.collapseButton.isVisible()) {
      await this.collapseButton.click();
    }
  }

  /**
   * Expand the sidebar
   */
  async expand(): Promise<void> {
    if (await this.expandButton.isVisible()) {
      await this.expandButton.click();
    }
  }

  /**
   * Check if sidebar is collapsed
   */
  async isCollapsed(): Promise<boolean> {
    return this.expandButton.isVisible();
  }
}
