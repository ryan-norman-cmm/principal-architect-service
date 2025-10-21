import { test, expect } from '@playwright/test';

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display page title', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Initiative Resources' })
    ).toBeVisible();
  });

  test('should display search bar', async ({ page }) => {
    await expect(
      page.getByRole('textbox', { name: 'Search initiatives' })
    ).toBeVisible();
  });

  test('should show loading state initially', async ({ page }) => {
    // Check for loading skeleton
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeVisible();
  });

  test('should load and display initiative cards', async ({ page }) => {
    // Wait for loading to complete
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeHidden({
      timeout: 10000,
    });

    // Check for initiative cards grid
    const list = page.getByRole('list', { name: 'Initiative resources list' });
    await expect(list).toBeVisible();

    // Verify at least one card is displayed (if data exists)
    const listItems = page.getByRole('listitem');
    const count = await listItems.count();

    if (count > 0) {
      // Verify first card has required elements
      const firstCard = listItems.first();
      await expect(firstCard).toBeVisible();
    } else {
      // If no data, should show empty state
      await expect(
        page.getByText('No initiative resources available')
      ).toBeVisible();
    }
  });

  test('should display initiative details correctly', async ({ page }) => {
    // Wait for loading to complete
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeHidden({
      timeout: 10000,
    });

    const listItems = page.getByRole('listitem');
    const count = await listItems.count();

    if (count > 0) {
      const firstCard = listItems.first();

      // Each card should have title and description
      await expect(firstCard.locator('h3, [class*="title"]')).toBeVisible();

      // Each card should have update date
      await expect(firstCard.getByText(/Updated:/)).toBeVisible();
    }
  });

  test('should handle error state gracefully', async ({ page, context }) => {
    // Simulate network failure
    await context.route('**/initiative-resources', route => {
      route.abort();
    });

    await page.goto('/');

    // Should display error message
    await expect(page.getByText('Error Loading Data')).toBeVisible({
      timeout: 10000,
    });

    // Should have retry button
    await expect(
      page.getByRole('button', { name: 'Retry loading data' })
    ).toBeVisible();
  });

  test('should retry loading data when retry button is clicked', async ({
    page,
    context,
  }) => {
    let requestCount = 0;

    await context.route('**/initiative-resources', route => {
      requestCount++;
      if (requestCount === 1) {
        route.abort();
      } else {
        route.continue();
      }
    });

    await page.goto('/');

    // Wait for error state
    await expect(page.getByText('Error Loading Data')).toBeVisible({
      timeout: 10000,
    });

    // Click retry button
    await page.getByRole('button', { name: 'Retry loading data' }).click();

    // Should reload successfully
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeVisible();
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeHidden({
      timeout: 10000,
    });
  });

  test('should have responsive layout', async ({ page }) => {
    // Wait for content to load
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeHidden({
      timeout: 10000,
    });

    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(500);

    // Page should remain functional at all sizes
    await expect(
      page.getByRole('heading', { name: 'Initiative Resources' })
    ).toBeVisible();
  });

  test('should load within performance budget (<2s)', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/');

    // Wait for initial render
    await expect(
      page.getByRole('heading', { name: 'Initiative Resources' })
    ).toBeVisible();

    const loadTime = Date.now() - startTime;

    // Should load within 2 seconds
    expect(loadTime).toBeLessThan(2000);
  });
});
