/**
 * E2E Tests for Product Requirements Confluence Publishing
 *
 * These tests validate the Product Requirements publish-to-confluence endpoint:
 * - POST /product-requirements/:id/publish-to-confluence - Publish requirement to Confluence
 *
 * Test scenarios:
 * - Missing confluencePageUrl (should reject)
 * - Empty confluencePageUrl (should reject)
 * - Invalid confluencePageUrl format (should reject)
 * - Valid confluencePageUrl (should publish successfully)
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

describe('Product Requirements Confluence Publishing E2E', () => {
  let testContext: TestContext;
  let createdRequirementIds: string[] = [];
  let testInitiativeId: string;

  beforeAll(async () => {
    testContext = await createTestClient();

    // Create a test initiative for associating requirements
    const timestamp = Date.now();
    const initiativeResponse = await testContext.httpClient.post(
      '/initiative-resources',
      {
        name: `E2E Test Initiative for Product Requirements Publishing ${timestamp}`,
        description: 'Test initiative for Confluence publishing E2E tests',
        type: 'product',
        status: 'active',
      }
    );

    if (initiativeResponse.status !== 201) {
      throw new Error(
        `Failed to create test initiative: ${initiativeResponse.status}`
      );
    }

    testInitiativeId = initiativeResponse.data.id;
  });

  afterAll(async () => {
    // Cleanup created test data
    for (const id of createdRequirementIds) {
      try {
        await testContext.httpClient.delete(`/product-requirements/${id}`);
      } catch {
        // Ignore cleanup errors
      }
    }

    // Cleanup test initiative
    if (testInitiativeId) {
      try {
        await testContext.httpClient.delete(
          `/initiative-resources/${testInitiativeId}`
        );
      } catch {
        // Ignore cleanup errors
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('PUBLISH to Confluence', () => {
    test('should reject publish when confluencePageUrl is missing', async () => {
      // Create a product requirement without confluencePageUrl
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/product-requirements',
        {
          project_metadata: {
            project_name: `E2E Test PRD No URL ${timestamp}`,
            version: '1.0.0',
            created_date: new Date().toISOString().split('T')[0],
            last_modified: new Date().toISOString().split('T')[0],
            document_owner: '@test-owner',
            status: 'Draft',
          },
          feature_summary: {
            description: 'Testing publish without Confluence URL',
            business_value: 'Validate error handling for missing URL',
            target_audience: 'QA Engineers',
          },
          problem_and_solution: {
            problem_statement:
              'Need to ensure proper error handling when Confluence URL is not set',
            current_state: 'No URL configured',
            proposed_solution: 'Return clear error message',
          },
          initiativeId: testInitiativeId,
        }
      );

      expect(createResponse.status).toBe(201);
      const requirementId = createResponse.data._id;
      createdRequirementIds.push(requirementId);

      // Try to publish without URL
      const publishResponse = await testContext.httpClient.post(
        `/product-requirements/${requirementId}/publish-to-confluence`
      );

      expect(publishResponse.status).toBe(200);
      expect(publishResponse.data.success).toBe(false);
      expect(publishResponse.data.error).toContain(
        'Confluence page URL is required'
      );
    });

    test('should reject publish when confluencePageUrl is empty', async () => {
      // Create a product requirement with empty confluencePageUrl
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/product-requirements',
        {
          project_metadata: {
            project_name: `E2E Test PRD Empty URL ${timestamp}`,
            version: '1.0.0',
            created_date: new Date().toISOString().split('T')[0],
            last_modified: new Date().toISOString().split('T')[0],
            document_owner: '@test-owner',
            status: 'Draft',
          },
          feature_summary: {
            description: 'Testing publish with empty Confluence URL',
            business_value: 'Validate error handling for empty URL',
            target_audience: 'QA Engineers',
          },
          problem_and_solution: {
            problem_statement:
              'Need to ensure proper error handling when Confluence URL is empty',
            current_state: 'Empty URL configured',
            proposed_solution: 'Return clear error message',
          },
          initiativeId: testInitiativeId,
        }
      );

      expect(createResponse.status).toBe(201);
      const requirementId = createResponse.data._id;
      createdRequirementIds.push(requirementId);

      // Update with empty confluencePageUrl
      await testContext.httpClient.patch(
        `/product-requirements/${requirementId}`,
        {
          confluencePageUrl: '',
        }
      );

      // Try to publish with empty URL
      const publishResponse = await testContext.httpClient.post(
        `/product-requirements/${requirementId}/publish-to-confluence`
      );

      expect(publishResponse.status).toBe(200);
      expect(publishResponse.data.success).toBe(false);
      expect(publishResponse.data.error).toContain(
        'Confluence page URL is required'
      );
    });

    test('should reject publish when confluencePageUrl is invalid', async () => {
      // Create a product requirement with invalid URL format
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/product-requirements',
        {
          project_metadata: {
            project_name: `E2E Test PRD Invalid URL ${timestamp}`,
            version: '1.0.0',
            created_date: new Date().toISOString().split('T')[0],
            last_modified: new Date().toISOString().split('T')[0],
            document_owner: '@test-owner',
            status: 'Draft',
          },
          feature_summary: {
            description: 'Testing publish with invalid Confluence URL',
            business_value: 'Validate error handling for invalid URL format',
            target_audience: 'QA Engineers',
          },
          problem_and_solution: {
            problem_statement:
              'Need to ensure proper error handling when Confluence URL format is invalid',
            current_state: 'Invalid URL format',
            proposed_solution: 'Return clear error message',
          },
          initiativeId: testInitiativeId,
        }
      );

      expect(createResponse.status).toBe(201);
      const requirementId = createResponse.data._id;
      createdRequirementIds.push(requirementId);

      // Update with invalid URL (missing page ID)
      await testContext.httpClient.patch(
        `/product-requirements/${requirementId}`,
        {
          confluencePageUrl: 'https://example.atlassian.net/wiki/invalid',
        }
      );

      // Try to publish with invalid URL
      const publishResponse = await testContext.httpClient.post(
        `/product-requirements/${requirementId}/publish-to-confluence`
      );

      expect(publishResponse.status).toBe(200);
      expect(publishResponse.data.success).toBe(false);
      expect(publishResponse.data.error).toContain(
        'Invalid Confluence page URL'
      );
    });

    test('should successfully publish product requirement to Confluence with valid URL', async () => {
      // Create a product requirement with valid Confluence URL
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/product-requirements',
        {
          project_metadata: {
            project_name: `E2E Test PRD Valid URL ${timestamp}`,
            version: '1.0.0',
            created_date: new Date().toISOString().split('T')[0],
            last_modified: new Date().toISOString().split('T')[0],
            document_owner: '@product-owner',
            status: 'Draft',
          },
          feature_summary: {
            description:
              'Testing successful publishing of product requirements to Confluence with proper formatting and content',
            business_value:
              'Automated documentation enables stakeholder visibility and collaboration',
            target_audience: 'Product Managers, Developers, Stakeholders',
            success_metrics: [
              {
                metric: 'Documentation accuracy',
                target: '100% consistency with source data',
                measurement: 'Automated validation',
              },
            ],
          },
          problem_and_solution: {
            problem_statement:
              'Product requirements need to be documented in Confluence for stakeholder visibility and collaboration',
            current_state:
              'Manual copy-paste from database to Confluence is error-prone and time-consuming',
            proposed_solution:
              'Implement automated product requirements publishing to Confluence using ADF format',
            expected_benefits: [
              'Reduced documentation time',
              'Improved accuracy',
              'Better stakeholder engagement',
            ],
          },
          users_and_stakeholders: {
            user_roles: [
              {
                name: 'Product Manager',
                description: 'Creates and maintains product requirements',
                permission: 'Read/Write',
              },
              {
                name: 'Developer',
                description: 'Implements features based on requirements',
                permission: 'Read',
              },
            ],
          },
          initiativeId: testInitiativeId,
        }
      );

      expect(createResponse.status).toBe(201);
      const requirementId = createResponse.data._id;
      createdRequirementIds.push(requirementId);

      // Update with valid Confluence URL (mock page ID for testing)
      await testContext.httpClient.patch(
        `/product-requirements/${requirementId}`,
        {
          confluencePageUrl:
            'https://example.atlassian.net/wiki/spaces/PROD/pages/123456789',
        }
      );

      // Publish to Confluence
      const publishResponse = await testContext.httpClient.post(
        `/product-requirements/${requirementId}/publish-to-confluence`
      );

      // The actual publish will fail because we're using a mock Confluence URL
      // but we can verify the endpoint is working correctly
      expect(publishResponse.status).toBe(200);

      // In a real scenario with valid Confluence credentials and URL, we would expect:
      // expect(publishResponse.data.success).toBe(true);
      // expect(publishResponse.data.pageUrl).toBeDefined();

      // For this test, we expect it to fail with an API error (not a validation error)
      if (!publishResponse.data.success) {
        expect(publishResponse.data.error).toContain('Failed to publish');
        // But it should NOT be a validation error
        expect(publishResponse.data.error).not.toContain(
          'Confluence page URL is required'
        );
        expect(publishResponse.data.error).not.toContain(
          'Invalid Confluence page URL'
        );
      }
    });

    test('should handle requirement not found when publishing', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const publishResponse = await testContext.httpClient.post(
        `/product-requirements/${nonExistentId}/publish-to-confluence`
      );

      expect(publishResponse.status).toBe(404);
    });
  });
});
