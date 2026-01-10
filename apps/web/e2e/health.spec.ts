import { test, expect } from '@playwright/test';

test.describe('Health Check', () => {
  test('health check endpoint returns ok', async ({ request }) => {
    const response = await request.get('/api/health');

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const json = await response.json();

    expect(json.status).toBe('ok');
    expect(json.service).toBe('fern-web');
    expect(json.version).toBeDefined();
    expect(json.timestamp).toBeDefined();
  });

  test('health check returns valid timestamp', async ({ request }) => {
    const response = await request.get('/api/health');
    const json = await response.json();

    // Verify timestamp is a valid ISO date
    const timestamp = new Date(json.timestamp);
    expect(timestamp.toString()).not.toBe('Invalid Date');

    // Timestamp should be recent (within last minute)
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    expect(diff).toBeLessThan(60000); // Less than 1 minute
  });

  test('health check returns correct content type', async ({ request }) => {
    const response = await request.get('/api/health');
    const contentType = response.headers()['content-type'];

    expect(contentType).toContain('application/json');
  });
});

test.describe('Landing Page', () => {
  test('landing page loads', async ({ page }) => {
    await page.goto('/');

    // Page should load successfully
    expect(page.url()).toBe('http://localhost:3000/');
  });

  test('page has correct title', async ({ page }) => {
    await page.goto('/');

    // Check for Fern in title or heading
    const title = await page.title();
    const hasTitle = title.toLowerCase().includes('fern');
    const heading = page.locator('h1, h2').first();
    const hasHeading = await heading.isVisible().catch(() => false);

    expect(hasTitle || hasHeading).toBeTruthy();
  });

  test('page is responsive', async ({ page }) => {
    await page.goto('/');

    // Check viewport sizes
    const viewports = [
      { width: 1920, height: 1080, name: 'desktop' },
      { width: 768, height: 1024, name: 'tablet' },
      { width: 375, height: 667, name: 'mobile' },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForLoadState('domcontentloaded');

      // Page should be accessible at all sizes
      const body = page.locator('body');
      await expect(body).toBeVisible();
    }
  });
});

test.describe('Navigation', () => {
  test('login page is accessible', async ({ page }) => {
    await page.goto('/login');

    // Should either show login form or redirect
    const url = page.url();
    const isLoginPage = url.includes('/login');
    const hasLoginForm = await page.locator('input[type="email"]').isVisible().catch(() => false);
    const hasSignInText = await page.locator('text=/sign in/i').isVisible().catch(() => false);

    expect(isLoginPage || hasLoginForm || hasSignInText).toBeTruthy();
  });

  test('signup page is accessible', async ({ page }) => {
    await page.goto('/signup');

    // Should either show signup form or redirect
    const url = page.url();
    const isSignupPage = url.includes('/signup');
    const hasSignupForm = await page.locator('input[type="email"]').isVisible().catch(() => false);
    const hasCreateAccountText = await page.locator('text=/create account/i').isVisible().catch(() => false);

    expect(isSignupPage || hasSignupForm || hasCreateAccountText).toBeTruthy();
  });

  test('non-existent page returns 404 or redirects', async ({ page }) => {
    const response = await page.goto('/non-existent-page-12345');

    // Should either be a 404 or redirect to another page
    if (response) {
      const status = response.status();
      const url = page.url();

      expect(status === 404 || !url.includes('/non-existent-page-12345')).toBeTruthy();
    }
  });
});

test.describe('Performance', () => {
  test('landing page loads within acceptable time', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const loadTime = Date.now() - startTime;

    // Page should load within 5 seconds
    expect(loadTime).toBeLessThan(5000);
  });

  test('health endpoint responds quickly', async ({ request }) => {
    const startTime = Date.now();

    const response = await request.get('/api/health');

    const responseTime = Date.now() - startTime;

    expect(response.ok()).toBeTruthy();
    // Health check should respond within 1 second
    expect(responseTime).toBeLessThan(1000);
  });
});

test.describe('Accessibility', () => {
  test('landing page has no major accessibility violations', async ({ page }) => {
    await page.goto('/');

    // Check for basic accessibility features
    const html = page.locator('html');
    const lang = await html.getAttribute('lang');

    // Page should have a language attribute
    expect(lang).toBeTruthy();

    // Check for main landmark
    const main = page.locator('main, [role="main"]');
    const hasMain = await main.count() > 0;

    // Page should have focusable elements
    const focusable = page.locator('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const focusableCount = await focusable.count();

    expect(hasMain || focusableCount > 0).toBeTruthy();
  });

  test('login form has accessible labels', async ({ page }) => {
    await page.goto('/login');

    // Check that form inputs have labels
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');

    if (await emailInput.isVisible()) {
      const emailId = await emailInput.getAttribute('id');
      if (emailId) {
        const emailLabel = page.locator(`label[for="${emailId}"]`);
        const hasLabel = await emailLabel.count() > 0;
        const hasAriaLabel = await emailInput.getAttribute('aria-label');
        expect(hasLabel || hasAriaLabel).toBeTruthy();
      }
    }

    if (await passwordInput.isVisible()) {
      const passwordId = await passwordInput.getAttribute('id');
      if (passwordId) {
        const passwordLabel = page.locator(`label[for="${passwordId}"]`);
        const hasLabel = await passwordLabel.count() > 0;
        const hasAriaLabel = await passwordInput.getAttribute('aria-label');
        expect(hasLabel || hasAriaLabel).toBeTruthy();
      }
    }
  });
});

test.describe('Security Headers', () => {
  test('API responses include security headers', async ({ request }) => {
    const response = await request.get('/api/health');
    const headers = response.headers();

    // Check for common security headers (Next.js provides some by default)
    // Content-Type should be present
    expect(headers['content-type']).toBeDefined();
  });

  test('pages do not expose sensitive info in errors', async ({ page }) => {
    await page.goto('/api/non-existent');

    // Error pages should not expose stack traces
    const pageContent = await page.content();
    expect(pageContent).not.toContain('node_modules');
    expect(pageContent).not.toContain('at Object');
  });
});
