/**
 * E2E Tests for Initiative Association Feature
 *
 * These tests validate the initiative association functionality:
 * 1. Associating product requirements with initiatives
 * 2. Retrieving all resources for an initiative
 * 3. Validation of initiative existence before creating resources
 * 4. Resource isolation between initiatives
 *
 * Tests use a hybrid storage approach where resources are stored in files
 * but tracked in the database with initiative associations.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

/**
 * Helper to create valid product requirement data
 */
function createValidProductRequirement(initiativeId: string) {
  return {
    initiativeId,
    project_metadata: {
      project_name: `Product Requirement ${Date.now()}`,
      document_version: '1.0',
      created_date: new Date().toISOString().split('T')[0],
    },
    feature_summary: {},
    requirement_open_items: [],
    problem_and_solution: {},
    users_and_stakeholders: {},
    workflows: [],
    ui_requirements: {},
    notifications: {},
    access_permissions: {},
    services_integrations: {},
    requirements_priority: {},
    open_questions_risks: {},
    appendix: {},
  };
}

/**
 * Helper to create an initiative resource
 */
async function createInitiative(
  httpClient: any,
  name: string
): Promise<string> {
  const response = await httpClient.post('/initiative-resources', {
    name,
    description: `Test initiative: ${name}`,
  });
  return response.data.id;
}

describe('Initiative Association E2E Tests', () => {
  let testContext: TestContext;
  let testInitiativeId: string;
  let secondInitiativeId: string;
  const createdProductRequirements: string[] = [];
  const createdInitiatives: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
    // Create test initiatives
    testInitiativeId = await createInitiative(
      testContext.httpClient,
      `Initiative ${Date.now()}`
    );
    createdInitiatives.push(testInitiativeId);

    secondInitiativeId = await createInitiative(
      testContext.httpClient,
      `Initiative ${Date.now() + 1000}`
    );
    createdInitiatives.push(secondInitiativeId);
  });

  afterAll(async () => {
    // Clean up created product requirements
    for (const id of createdProductRequirements) {
      try {
        await testContext.httpClient.delete(`/product-requirements/${id}`);
      } catch {
        // Ignore errors during cleanup
      }
    }

    // Clean up created initiatives
    for (const id of createdInitiatives) {
      try {
        await testContext.httpClient.delete(`/initiative-resources/${id}`);
      } catch {
        // Ignore errors during cleanup
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Product Requirements Association', () => {
    test('should create product requirement with initiative association', async () => {
      const data = createValidProductRequirement(testInitiativeId);

      const response = await testContext.httpClient.post(
        '/product-requirements',
        data
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data.initiativeId).toBe(testInitiativeId);

      createdProductRequirements.push(response.data._id);
    });

    test('should retrieve product requirement by initiative', async () => {
      // Create a product requirement for this test
      const data = createValidProductRequirement(testInitiativeId);
      const createResponse = await testContext.httpClient.post(
        '/product-requirements',
        data
      );
      const fileId = createResponse.data._id;
      createdProductRequirements.push(fileId);

      // Wait a moment for database consistency
      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await testContext.httpClient.get(
        `/product-requirements/initiative/${testInitiativeId}`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      // Verify our created resource is in the list (by fileId)
      const found = response.data.find((item: any) => item.fileId === fileId);
      expect(found).toBeDefined();
      expect(found.initiativeId).toBe(testInitiativeId);
    });

    test('should return empty list for initiative with no product requirements', async () => {
      const newInitiativeId = await createInitiative(
        testContext.httpClient,
        `Empty Initiative ${Date.now()}`
      );
      createdInitiatives.push(newInitiativeId);

      const response = await testContext.httpClient.get(
        `/product-requirements/initiative/${newInitiativeId}`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBe(0);
    });

    test('should reject product requirement with non-existent initiative', async () => {
      const data = createValidProductRequirement(
        '00000000-0000-0000-0000-000000000000'
      );

      const response = await testContext.httpClient.post(
        '/product-requirements',
        data
      );

      expect(response.status).toBe(404);
      expect(response.data).toHaveProperty('message');
      expect(response.data.message).toContain('not found');
    });

    test('should create multiple product requirements for same initiative', async () => {
      const data1 = createValidProductRequirement(testInitiativeId);
      const data2 = createValidProductRequirement(testInitiativeId);

      const response1 = await testContext.httpClient.post(
        '/product-requirements',
        data1
      );
      const response2 = await testContext.httpClient.post(
        '/product-requirements',
        data2
      );

      expect(response1.status).toBe(201);
      expect(response2.status).toBe(201);
      expect(response1.data._id).not.toBe(response2.data._id);

      createdProductRequirements.push(response1.data._id);
      createdProductRequirements.push(response2.data._id);

      // Verify both are retrieved
      await new Promise(resolve => setTimeout(resolve, 100));
      const listResponse = await testContext.httpClient.get(
        `/product-requirements/initiative/${testInitiativeId}`
      );

      expect(listResponse.data.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Unified Initiative Resources Endpoint', () => {
    test('should retrieve all resources for an initiative', async () => {
      // Create a new initiative with resources for cleaner testing
      const testInitId = await createInitiative(
        testContext.httpClient,
        `Unified Test Initiative ${Date.now()}`
      );
      createdInitiatives.push(testInitId);

      // Create resources for this test
      const prodReq = createValidProductRequirement(testInitId);
      const prodReqResponse = await testContext.httpClient.post(
        '/product-requirements',
        prodReq
      );
      createdProductRequirements.push(prodReqResponse.data._id);

      // Wait for consistency
      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await testContext.httpClient.get(
        `/initiative-resources/${testInitId}/all-resources`
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('initiative');
      expect(response.data).toHaveProperty('productRequirements');
      expect(response.data).toHaveProperty('technicalRequirements');
      expect(response.data).toHaveProperty('businessRuleDocuments');

      expect(response.data.initiative.id).toBe(testInitId);
      expect(Array.isArray(response.data.productRequirements)).toBe(true);
      expect(Array.isArray(response.data.technicalRequirements)).toBe(true);
      expect(Array.isArray(response.data.businessRuleDocuments)).toBe(true);
    });

    test('should return empty resource arrays for initiative with no resources', async () => {
      const emptyInitiativeId = await createInitiative(
        testContext.httpClient,
        `Empty Initiative ${Date.now()}`
      );
      createdInitiatives.push(emptyInitiativeId);

      const response = await testContext.httpClient.get(
        `/initiative-resources/${emptyInitiativeId}/all-resources`
      );

      expect(response.status).toBe(200);
      expect(response.data.productRequirements.length).toBe(0);
      expect(response.data.technicalRequirements.length).toBe(0);
      expect(response.data.businessRuleDocuments.length).toBe(0);
    });

    test('should return 404 for non-existent initiative', async () => {
      const response = await testContext.httpClient.get(
        `/initiative-resources/00000000-0000-0000-0000-000000000000/all-resources`
      );

      expect(response.status).toBe(404);
      expect(response.data).toHaveProperty('message');
    });
  });

  describe('Resource Isolation Between Initiatives', () => {
    test('should not return resources from different initiatives', async () => {
      // Create resources for first initiative
      const firstInitData = createValidProductRequirement(testInitiativeId);
      const firstResponse = await testContext.httpClient.post(
        '/product-requirements',
        firstInitData
      );
      createdProductRequirements.push(firstResponse.data._id);

      // Create resources for second initiative
      const secondInitData = createValidProductRequirement(secondInitiativeId);
      const secondResponse = await testContext.httpClient.post(
        '/product-requirements',
        secondInitData
      );
      createdProductRequirements.push(secondResponse.data._id);

      // Wait for consistency
      await new Promise(resolve => setTimeout(resolve, 100));

      // Verify resources are not cross-contaminated
      const firstInitResponse = await testContext.httpClient.get(
        `/product-requirements/initiative/${testInitiativeId}`
      );

      const secondRetrieveResponse = await testContext.httpClient.get(
        `/product-requirements/initiative/${secondInitiativeId}`
      );

      // Second initiative should have the resource we created
      const foundInSecond = secondRetrieveResponse.data.find(
        (item: any) => item.fileId === secondResponse.data._id
      );
      expect(foundInSecond).toBeDefined();

      // First initiative should not have resources from second initiative
      const shouldNotBeInFirst = firstInitResponse.data.find(
        (item: any) => item.fileId === secondResponse.data._id
      );
      expect(shouldNotBeInFirst).toBeUndefined();
    });

    test('should correctly filter resources across multiple initiatives', async () => {
      // Create 2 initiatives with resources
      const initiatives: string[] = [];
      const resourcesPerInitiative: Record<string, number> = {};

      for (let i = 0; i < 2; i++) {
        const initiativeId = await createInitiative(
          testContext.httpClient,
          `Multi-test Initiative ${Date.now()}-${i}`
        );
        initiatives.push(initiativeId);
        createdInitiatives.push(initiativeId);
        resourcesPerInitiative[initiativeId] = 0;

        // Create 2 product requirements per initiative
        for (let j = 0; j < 2; j++) {
          const data = createValidProductRequirement(initiativeId);
          const response = await testContext.httpClient.post(
            '/product-requirements',
            data
          );
          createdProductRequirements.push(response.data._id);
          resourcesPerInitiative[initiativeId]++;
        }
      }

      // Wait for consistency
      await new Promise(resolve => setTimeout(resolve, 100));

      // Verify counts per initiative
      for (const initiativeId of initiatives) {
        const response = await testContext.httpClient.get(
          `/product-requirements/initiative/${initiativeId}`
        );

        expect(response.data.length).toBe(resourcesPerInitiative[initiativeId]);
      }
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should return 404 for retrieving resources by non-existent initiative', async () => {
      const response = await testContext.httpClient.get(
        `/product-requirements/initiative/00000000-0000-0000-0000-000000000000`
      );

      // Should either return empty array or 404 depending on implementation
      expect(
        response.status === 404 ||
          (Array.isArray(response.data) && response.data.length === 0)
      ).toBe(true);
    });

    test('should handle missing required fields in resource creation', async () => {
      const incompleteData = {
        initiativeId: testInitiativeId,
        // Missing required project_metadata
      };

      const response = await testContext.httpClient.post(
        '/product-requirements',
        incompleteData
      );

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    test('should reject resource creation with missing initiativeId', async () => {
      const incompleteData = createValidProductRequirement(testInitiativeId);
      const { initiativeId, ...dataWithoutInitiative } = incompleteData;

      const response = await testContext.httpClient.post(
        '/product-requirements',
        dataWithoutInitiative
      );

      // Should fail because initiativeId is required
      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('Data Consistency Tests', () => {
    test('should maintain initiative reference after resource retrieval', async () => {
      const data = createValidProductRequirement(testInitiativeId);
      const createResponse = await testContext.httpClient.post(
        '/product-requirements',
        data
      );

      const fileId = createResponse.data._id;
      expect(createResponse.data.initiativeId).toBe(testInitiativeId);
      createdProductRequirements.push(fileId);

      // Retrieve the resource by initiative
      await new Promise(resolve => setTimeout(resolve, 100));

      const getResponse = await testContext.httpClient.get(
        `/product-requirements/initiative/${testInitiativeId}`
      );

      // Initiative ID should be preserved
      const found = getResponse.data.find(
        (item: any) => item.fileId === fileId
      );
      expect(found.initiativeId).toBe(testInitiativeId);
    });

    test('should create database entities with proper UUID format', async () => {
      const data = createValidProductRequirement(testInitiativeId);
      const response = await testContext.httpClient.post(
        '/product-requirements',
        data
      );

      createdProductRequirements.push(response.data._id);

      // Verify UUID format in response
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      expect(response.data._id).toMatch(uuidRegex);
      expect(response.data.initiativeId).toMatch(uuidRegex);
    });
  });
});
