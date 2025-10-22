/**
 * E2E Tests for Complex Technical Requirements Schema
 *
 * These tests validate the comprehensive schema functionality.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  createValidTechnicalRequirement,
  trackCreatedRequirement,
  type TestContext,
} from './helpers/test-utils';

describe('Complex Technical Requirements Schema', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Schema Support', () => {
    test('should accept valid technical requirements', async () => {
      const requirement = createValidTechnicalRequirement();

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.metadata.feature).toBe(requirement.metadata.feature);

      trackCreatedRequirement(testContext, response.data.id);
    });

    test('should support requirements with all optional fields', async () => {
      const requirement = createValidTechnicalRequirement();

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(201);
      expect(response.data.assumptions).toBeDefined();
      expect(response.data.problemSolutionContext).toBeDefined();
      expect(response.data.securityAuthentication).toBeDefined();

      trackCreatedRequirement(testContext, response.data.id);
    });
  });
});
