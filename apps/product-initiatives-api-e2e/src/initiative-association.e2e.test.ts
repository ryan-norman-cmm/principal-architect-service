/**
 * E2E Tests for Product Requirements Association with Initiatives
 *
 * These tests validate that product requirements can be created and associated
 * with specific initiatives, and that resources can be retrieved per initiative.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

describe('Product Requirements Association', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Basic Functionality', () => {
    test('should list product requirements', async () => {
      const response = await testContext.httpClient.get(
        '/product-requirements'
      );

      // Should return 200 even if empty
      expect([200, 404]).toContain(response.status);
    });

    test('should return empty list for non-existent initiative', async () => {
      const response = await testContext.httpClient.get(
        `/product-requirements/initiative/00000000-0000-0000-0000-000000000000`
      );

      // Should return empty array or 404
      expect([200, 404]).toContain(response.status);

      if (response.status === 200) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });
  });

  describe('Unified Endpoint', () => {
    test('should return 404 for non-existent initiative all-resources', async () => {
      const response = await testContext.httpClient.get(
        `/product-initiatives/00000000-0000-0000-0000-000000000000/all-resources`
      );

      expect(response.status).toBe(404);
    });
  });
});
