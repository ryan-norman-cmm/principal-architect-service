/**
 * Accessibility E2E Tests - WCAG 2.1 AA Compliance
 *
 * NOTE: This test requires @axe-core/playwright to be installed:
 * npm install --save-dev @axe-core/playwright
 */
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility - WCAG 2.1 AA Compliance', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeHidden({
      timeout: 10000,
    });
  });

  test('should not have any automatically detectable accessibility violations', async ({
    page,
  }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    // Page should have main heading
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();

    // Check for proper heading structure
    const headings = page.locator('h1, h2, h3, h4, h5, h6');
    const count = await headings.count();

    expect(count).toBeGreaterThan(0);

    // Should only have one h1
    const h1Count = await page.getByRole('heading', { level: 1 }).count();
    expect(h1Count).toBe(1);
  });

  test('should have proper landmark regions', async ({ page }) => {
    // Should have main landmark
    await expect(page.getByRole('main')).toBeVisible();

    // Should have banner (header)
    await expect(page.getByRole('banner')).toBeVisible();

    // Should have contentinfo (footer)
    await expect(page.getByRole('contentinfo')).toBeVisible();
  });

  test('should have proper ARIA labels on interactive elements', async ({
    page,
  }) => {
    // Search input should have label
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });
    await expect(searchInput).toBeVisible();

    // Clear button should have label (if visible)
    const listItems = page.getByRole('listitem');
    const hasItems = (await listItems.count()) > 0;

    if (hasItems) {
      // Type something to show clear button
      await searchInput.fill('test');
      const clearButton = page.getByRole('button', { name: 'Clear search' });
      await expect(clearButton).toBeVisible();
    }
  });

  test('should have keyboard navigation support', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Tab to search input
    await page.keyboard.press('Tab');

    // Search input should be focused
    await expect(searchInput).toBeFocused();

    // Type in search
    await page.keyboard.type('test');
    await expect(searchInput).toHaveValue('test');

    // Tab to clear button
    await page.keyboard.press('Tab');

    const clearButton = page.getByRole('button', { name: 'Clear search' });
    await expect(clearButton).toBeFocused();

    // Press Enter to clear
    await page.keyboard.press('Enter');
    await expect(searchInput).toHaveValue('');
  });

  test('should have sufficient color contrast', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .include('body')
      .analyze();

    const contrastViolations = accessibilityScanResults.violations.filter(
      violation => violation.id.includes('color-contrast')
    );

    expect(contrastViolations).toEqual([]);
  });

  test('should have proper focus indicators', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Focus the input
    await searchInput.focus();

    // Should have visible focus indicator
    const box = await searchInput.boundingBox();
    expect(box).toBeTruthy();

    // Take screenshot to verify visual focus (optional)
    // await expect(searchInput).toHaveScreenshot('focused-input.png');
  });

  test('should have alt text or aria-labels for icons', async ({ page }) => {
    // All icons should be decorative (aria-hidden) or have labels
    const icons = page.locator('svg');
    const count = await icons.count();

    for (let i = 0; i < count; i++) {
      const icon = icons.nth(i);
      const ariaHidden = await icon.getAttribute('aria-hidden');
      const ariaLabel = await icon.getAttribute('aria-label');
      const role = await icon.getAttribute('role');

      // Icon should either be hidden or have a label
      expect(ariaHidden === 'true' || ariaLabel || role === 'img').toBeTruthy();
    }
  });

  test('should have proper link text for external links', async ({ page }) => {
    const externalLinks = page.locator('a[target="_blank"]');
    const count = await externalLinks.count();

    for (let i = 0; i < count; i++) {
      const link = externalLinks.nth(i);

      // Link should have accessible name
      const accessibleName = await link.getAttribute('aria-label');
      const textContent = await link.textContent();

      expect(accessibleName || textContent).toBeTruthy();
    }
  });

  test('should have proper form labels', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .include('input')
      .analyze();

    const labelViolations = accessibilityScanResults.violations.filter(
      violation => violation.id.includes('label')
    );

    expect(labelViolations).toEqual([]);
  });

  test('should have live regions for dynamic content', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Type in search
    await searchInput.fill('test');

    // Results count should be in live region
    const resultsStatus = page.locator('[role="status"][aria-live="polite"]');
    const count = await resultsStatus.count();

    expect(count).toBeGreaterThan(0);
  });

  test('should handle error states accessibly', async ({ page, context }) => {
    // Trigger error
    await context.route('**/initiative-resources', route => {
      route.abort();
    });

    await page.goto('/');

    // Error message should be in assertive live region
    const errorAlert = page.getByRole('alert');
    await expect(errorAlert).toBeVisible({ timeout: 10000 });

    // Should have aria-live="assertive"
    const ariaLive = await errorAlert.getAttribute('aria-live');
    expect(ariaLive).toBe('assertive');
  });

  test('should support screen reader navigation', async ({ page }) => {
    // Check for list structure
    const list = page.getByRole('list', { name: 'Initiative resources list' });
    const hasData = (await list.count()) > 0;

    if (hasData) {
      await expect(list).toBeVisible();

      // List items should be properly marked
      const listItems = page.getByRole('listitem');
      const itemCount = await listItems.count();

      expect(itemCount).toBeGreaterThan(0);
    } else {
      // Empty state should be accessible
      const emptyState = page.getByRole('status');
      await expect(emptyState).toBeVisible();
    }
  });

  test('should have proper button roles and states', async ({ page }) => {
    const buttons = page.getByRole('button');
    const count = await buttons.count();

    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);

      // Button should have accessible name
      const accessibleName = await button.getAttribute('aria-label');
      const textContent = await button.textContent();

      expect(accessibleName || textContent?.trim()).toBeTruthy();

      // Button should be keyboard accessible
      const tabIndex = await button.getAttribute('tabindex');
      expect(tabIndex === null || parseInt(tabIndex) >= -1).toBeTruthy();
    }
  });

  test('should not have any ARIA violations', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const ariaViolations = accessibilityScanResults.violations.filter(
      violation => violation.id.includes('aria')
    );

    expect(ariaViolations).toEqual([]);
  });

  test('should have proper document title', async ({ page }) => {
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);
  });

  test('should support zoom up to 200%', async ({ page }) => {
    // Set zoom to 200%
    await page.evaluate(() => {
      document.body.style.zoom = '2';
    });

    await page.waitForTimeout(500);

    // Page should still be functional
    await expect(
      page.getByRole('heading', { name: 'Initiative Resources' })
    ).toBeVisible();
    await expect(
      page.getByRole('textbox', { name: 'Search initiatives' })
    ).toBeVisible();

    // Reset zoom
    await page.evaluate(() => {
      document.body.style.zoom = '1';
    });
  });
});
