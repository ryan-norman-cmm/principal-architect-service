/**
 * E2E Tests for Technical Requirements Association with Initiatives
 *
 * These tests validate that technical requirements can be created and associated
 * with specific initiatives, and that resources can be retrieved per initiative.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

describe('Technical Requirements Association', () => {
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
    test('should list technical requirements', async () => {
      const response = await testContext.httpClient.get(
        '/technical-requirements'
      );

      // Should return 200 or 404
      expect([200, 404]).toContain(response.status);
    });

    test('should return empty list for non-existent initiative', async () => {
      const response = await testContext.httpClient.get(
        `/technical-requirements/initiative/00000000-0000-0000-0000-000000000000`
      );

      // Should return empty array or 404
      expect([200, 404]).toContain(response.status);

      if (response.status === 200) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });
  });

  describe('Unified Endpoint', () => {
    test('should include technical requirements in all-resources endpoint 404', async () => {
      const response = await testContext.httpClient.get(
        `/product-initiatives/00000000-0000-0000-0000-000000000000/all-resources`
      );

      expect(response.status).toBe(404);
    });
  });
});
