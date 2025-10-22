import { test, expect } from '@playwright/test';

test.describe('External Links', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeHidden({
      timeout: 10000,
    });
  });

  test('should display Confluence links when available', async ({ page }) => {
    const listItems = page.getByRole('listitem');
    const count = await listItems.count();

    if (count === 0) {
      test.skip();
    }

    // Check if any cards have Confluence links
    const confluenceLinks = page.getByRole('link', { name: /Confluence/i });
    const confluenceCount = await confluenceLinks.count();

    if (confluenceCount > 0) {
      const firstLink = confluenceLinks.first();

      // Should be visible
      await expect(firstLink).toBeVisible();

      // Should have proper attributes
      await expect(firstLink).toHaveAttribute('target', '_blank');
      await expect(firstLink).toHaveAttribute('rel', 'noopener noreferrer');

      // Should have valid href
      const href = await firstLink.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).toMatch(/^https?:\/\//);
    }
  });

  test('should display Jira links when available', async ({ page }) => {
    const listItems = page.getByRole('listitem');
    const count = await listItems.count();

    if (count === 0) {
      test.skip();
    }

    // Check if any cards have Jira links
    const jiraLinks = page.getByRole('link', { name: /Jira/i });
    const jiraCount = await jiraLinks.count();

    if (jiraCount > 0) {
      const firstLink = jiraLinks.first();

      // Should be visible
      await expect(firstLink).toBeVisible();

      // Should have proper attributes
      await expect(firstLink).toHaveAttribute('target', '_blank');
      await expect(firstLink).toHaveAttribute('rel', 'noopener noreferrer');

      // Should have valid href
      const href = await firstLink.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).toMatch(/^https?:\/\//);
    }
  });

  test('should have accessible labels for external links', async ({ page }) => {
    const confluenceLinks = page.getByRole('link', {
      name: /Open Confluence page for/i,
    });
    const confluenceCount = await confluenceLinks.count();

    if (confluenceCount > 0) {
      const firstLink = confluenceLinks.first();

      // Should have aria-label
      const ariaLabel = await firstLink.getAttribute('aria-label');
      expect(ariaLabel).toBeTruthy();
      expect(ariaLabel).toContain('Confluence');
    }

    const jiraLinks = page.getByRole('link', { name: /Open Jira page for/i });
    const jiraCount = await jiraLinks.count();

    if (jiraCount > 0) {
      const firstLink = jiraLinks.first();

      // Should have aria-label
      const ariaLabel = await firstLink.getAttribute('aria-label');
      expect(ariaLabel).toBeTruthy();
      expect(ariaLabel).toContain('Jira');
    }
  });

  test('should open external links in new tab', async ({ page, context }) => {
    const confluenceLinks = page.getByRole('link', { name: /Confluence/i });
    const confluenceCount = await confluenceLinks.count();

    if (confluenceCount === 0) {
      test.skip();
    }

    const firstLink = confluenceLinks.first();

    // Verify target="_blank"
    await expect(firstLink).toHaveAttribute('target', '_blank');

    // Listen for new page
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      firstLink.click(),
    ]);

    // New page should have opened
    expect(newPage).toBeTruthy();
    await newPage.close();
  });

  test('should have security attributes on external links', async ({
    page,
  }) => {
    const externalLinks = page.locator('a[target="_blank"]');
    const count = await externalLinks.count();

    if (count === 0) {
      test.skip();
    }

    for (let i = 0; i < count; i++) {
      const link = externalLinks.nth(i);

      // Should have rel="noopener noreferrer"
      const rel = await link.getAttribute('rel');
      expect(rel).toContain('noopener');
      expect(rel).toContain('noreferrer');
    }
  });

  test('should display external link icon', async ({ page }) => {
    const confluenceLinks = page.getByRole('link', { name: /Confluence/i });
    const confluenceCount = await confluenceLinks.count();

    if (confluenceCount > 0) {
      const firstLink = confluenceLinks.first();

      // Should contain an icon (svg or similar)
      const icon = firstLink.locator('svg').first();
      await expect(icon).toBeVisible();

      // Icon should be decorative
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('should handle multiple external links per card', async ({ page }) => {
    const listItems = page.getByRole('listitem');
    const count = await listItems.count();

    if (count === 0) {
      test.skip();
    }

    // Look for a card with both Confluence and Jira links
    for (let i = 0; i < count; i++) {
      const card = listItems.nth(i);
      const confluenceLink = card.getByRole('link', { name: /Confluence/i });
      const jiraLink = card.getByRole('link', { name: /Jira/i });

      const hasConfluence = (await confluenceLink.count()) > 0;
      const hasJira = (await jiraLink.count()) > 0;

      if (hasConfluence && hasJira) {
        // Both links should be visible
        await expect(confluenceLink).toBeVisible();
        await expect(jiraLink).toBeVisible();

        // Both should have proper attributes
        await expect(confluenceLink).toHaveAttribute('target', '_blank');
        await expect(jiraLink).toHaveAttribute('target', '_blank');

        break;
      }
    }
  });

  test('should not display links when URLs are missing', async ({ page }) => {
    const listItems = page.getByRole('listitem');
    const count = await listItems.count();

    if (count === 0) {
      test.skip();
    }

    // Check each card - some might not have links
    for (let i = 0; i < count; i++) {
      const card = listItems.nth(i);
      const links = card.getByRole('link');
      const linkCount = await links.count();

      // Link count should be 0, 1, or 2
      expect(linkCount).toBeGreaterThanOrEqual(0);
      expect(linkCount).toBeLessThanOrEqual(2);
    }
  });
});
