import { test, expect } from '@playwright/test';

test.describe('Search Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await expect(
      page.getByRole('status', { name: 'Loading initiatives' })
    ).toBeHidden({
      timeout: 10000,
    });
  });

  test('should filter initiatives when typing in search box', async ({
    page,
  }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Count initial items
    const initialItems = page.getByRole('listitem');
    const initialCount = await initialItems.count();

    // Skip test if no data
    if (initialCount === 0) {
      test.skip();
    }

    // Get first initiative name
    const firstName = await initialItems
      .first()
      .locator('h3, [class*="title"]')
      .textContent();

    if (firstName) {
      // Search for first word of the name
      const searchTerm = firstName.split(' ')[0];
      await searchInput.fill(searchTerm);

      // Should show results count
      await expect(page.getByText(/result.*found/i)).toBeVisible();

      // Should display filtered results
      const filteredItems = page.getByRole('listitem');
      const filteredCount = await filteredItems.count();

      expect(filteredCount).toBeGreaterThan(0);
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
    }
  });

  test('should show empty state when no results match search', async ({
    page,
  }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Type nonsensical search term
    await searchInput.fill('xyznonexistent12345');

    // Should show no results message
    await expect(page.getByText(/No initiatives found matching/)).toBeVisible();

    // Should show zero results
    await expect(page.getByText('No results found')).toBeVisible();
  });

  test('should display clear button when search has value', async ({
    page,
  }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Initially no clear button
    await expect(
      page.getByRole('button', { name: 'Clear search' })
    ).toBeHidden();

    // Type in search
    await searchInput.fill('test');

    // Clear button should appear
    await expect(
      page.getByRole('button', { name: 'Clear search' })
    ).toBeVisible();
  });

  test('should clear search when clear button is clicked', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Type in search
    await searchInput.fill('test');
    await expect(searchInput).toHaveValue('test');

    // Click clear button
    await page.getByRole('button', { name: 'Clear search' }).click();

    // Search should be cleared
    await expect(searchInput).toHaveValue('');

    // Clear button should be hidden
    await expect(
      page.getByRole('button', { name: 'Clear search' })
    ).toBeHidden();
  });

  test('should update results count dynamically', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    const initialItems = page.getByRole('listitem');
    const initialCount = await initialItems.count();

    // Skip test if no data
    if (initialCount === 0) {
      test.skip();
    }

    // Get first initiative name
    const firstName = await initialItems
      .first()
      .locator('h3, [class*="title"]')
      .textContent();

    if (firstName) {
      // Search for first word
      const searchTerm = firstName.split(' ')[0];
      await searchInput.fill(searchTerm);

      // Should show results count
      const resultsText = await page
        .getByText(/\d+ result.*found/i)
        .textContent();
      expect(resultsText).toBeTruthy();

      // Clear search
      await page.getByRole('button', { name: 'Clear search' }).click();

      // Results count should disappear
      await expect(page.getByText(/\d+ result.*found/i)).toBeHidden();
    }
  });

  test('should be case-insensitive', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    const initialItems = page.getByRole('listitem');
    const initialCount = await initialItems.count();

    // Skip test if no data
    if (initialCount === 0) {
      test.skip();
    }

    const firstName = await initialItems
      .first()
      .locator('h3, [class*="title"]')
      .textContent();

    if (firstName) {
      const searchTerm = firstName.split(' ')[0];

      // Search with lowercase
      await searchInput.fill(searchTerm.toLowerCase());
      const lowercaseCount = await page.getByRole('listitem').count();

      // Search with uppercase
      await searchInput.fill(searchTerm.toUpperCase());
      const uppercaseCount = await page.getByRole('listitem').count();

      // Should return same results
      expect(lowercaseCount).toBe(uppercaseCount);
    }
  });

  test('should search in both name and description', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    const initialItems = page.getByRole('listitem');
    const initialCount = await initialItems.count();

    // Skip test if no data
    if (initialCount === 0) {
      test.skip();
    }

    // Get description text from first card
    const firstCard = initialItems.first();
    const description = await firstCard.locator('p').first().textContent();

    if (description && description !== 'No description available') {
      // Search for word from description
      const descriptionWords = description.split(' ').filter(w => w.length > 3);

      if (descriptionWords.length > 0) {
        await searchInput.fill(descriptionWords[0]);

        // Should find results
        const resultsCount = await page.getByRole('listitem').count();
        expect(resultsCount).toBeGreaterThan(0);
      }
    }
  });

  test('should preserve search term on page interaction', async ({ page }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    // Enter search term
    await searchInput.fill('test search');

    // Click somewhere else on the page
    await page.click('h1');

    // Search term should still be there
    await expect(searchInput).toHaveValue('test search');
  });

  test('should show singular vs plural results text correctly', async ({
    page,
  }) => {
    const searchInput = page.getByRole('textbox', {
      name: 'Search initiatives',
    });

    const initialItems = page.getByRole('listitem');
    const initialCount = await initialItems.count();

    if (initialCount >= 2) {
      // Get first initiative name
      const firstName = await initialItems
        .first()
        .locator('h3, [class*="title"]')
        .textContent();

      if (firstName) {
        // Search for exact name to potentially get 1 result
        await searchInput.fill(firstName);

        const resultsCount = await page.getByRole('listitem').count();

        if (resultsCount === 1) {
          await expect(page.getByText('1 result found')).toBeVisible();
        } else if (resultsCount > 1) {
          await expect(page.getByText(/\d+ results found/)).toBeVisible();
        }
      }
    }
  });
});
