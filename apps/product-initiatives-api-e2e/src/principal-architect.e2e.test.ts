/**
 * E2E Tests for Principal Architect Service - Happy Path Scenarios
 *
 * These tests validate the core functionality of the product-initiatives-api:
 * 1. Health check endpoints
 * 2. Technical requirements CRUD operations
 * 3. Search functionality
 *
 * All tests focus on successful scenarios (happy path).
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  createValidTechnicalRequirement,
  trackCreatedRequirement,
  type TestContext,
} from './helpers/test-utils';

describe('Principal Architect Service E2E - Happy Path', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Health Checks', () => {
    test('should return 200 for main health check', async () => {
      const response = await testContext.httpClient.get('/health');

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('status');
    });

    test('should return readiness status', async () => {
      const response = await testContext.httpClient.get('/health/ready');

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('status', 'ready');
      expect(response.data).toHaveProperty('timestamp');
    });

    test('should return liveness status', async () => {
      const response = await testContext.httpClient.get('/health/live');

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('status', 'alive');
      expect(response.data).toHaveProperty('timestamp');
      expect(response.data).toHaveProperty('pid');
    });
  });

  describe('Technical Requirements CRUD Operations', () => {
    let createdRequirementId: string;

    test('should create a new technical requirement', async () => {
      const requirementData = createValidTechnicalRequirement();

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirementData
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.metadata.feature).toBe(
        requirementData.metadata.feature
      );
      expect(response.data.basicInfo.description).toBe(
        requirementData.basicInfo.description
      );

      createdRequirementId = response.data.id;
      trackCreatedRequirement(testContext, createdRequirementId);
    });

    test.skip('should retrieve a technical requirement by ID', async () => {
      expect(createdRequirementId).toBeDefined();

      const response = await testContext.httpClient.get(
        `/technical-requirements/${createdRequirementId}`
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('id', createdRequirementId);
      expect(response.data.metadata.feature).toContain('e2e-testing');
    });

    test.skip('should update a technical requirement', async () => {
      expect(createdRequirementId).toBeDefined();

      const updateData = {
        basicInfo: {
          description:
            'Updated description for e2e testing with sufficient length for schema validation',
          priority: 'High',
          tags: ['updated', 'e2e'],
        },
      };

      const response = await testContext.httpClient.patch(
        `/technical-requirements/${createdRequirementId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.basicInfo.description).toBe(
        'Updated description for e2e testing with sufficient length for schema validation'
      );
      expect(response.data.basicInfo.priority).toBe('High');
    });
  });

  describe('API Integration', () => {
    test('should handle multiple requests concurrently', async () => {
      const requirements = [
        createValidTechnicalRequirement(),
        createValidTechnicalRequirement(),
        createValidTechnicalRequirement(),
      ];

      // Update each requirement to have unique descriptions and features
      requirements.forEach((req, index) => {
        req.basicInfo.description = `Concurrent test requirement ${
          index + 1
        } with sufficient length for schema validation`;
        req.metadata.feature = `concurrent-test-${index + 1}-${Date.now()}`;
      });

      // Create all requirements concurrently
      const createPromises = requirements.map(req =>
        testContext.httpClient.post('/technical-requirements', req)
      );

      const responses = await Promise.all(createPromises);

      // Verify all requests succeeded and track created requirements
      responses.forEach((response, index) => {
        expect(response.status).toBe(201);
        expect(response.data.basicInfo.description).toBe(
          `Concurrent test requirement ${
            index + 1
          } with sufficient length for schema validation`
        );
        trackCreatedRequirement(testContext, response.data.id);
      });
    });
  });
});
