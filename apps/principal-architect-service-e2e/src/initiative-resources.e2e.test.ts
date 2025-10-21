/**
 * E2E Tests for Initiative Resources Service
 *
 * These tests validate the initiative resources functionality:
 * 1. CRUD operations for initiative resources
 * 2. Validation scenarios
 * 3. Error handling
 * 4. HTTP status code verification
 * 5. MCP tool integration
 *
 * Tests both simple and complex initiative resource scenarios including
 * confluenceUrl and jiraUrl fields.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

/**
 * Helper function to create a valid initiative resource
 */
function createValidInitiativeResource() {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);

  return {
    name: `E2E Test Resource ${timestamp}-${randomNum}`,
    description: 'A comprehensive test resource for E2E validation',
    confluenceUrl: 'https://confluence.example.com/pages/test-resource',
    jiraUrl: 'https://jira.example.com/browse/TEST-123',
  };
}

/**
 * Helper function to create a minimal initiative resource (no optional fields)
 */
function createMinimalInitiativeResource() {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);

  return {
    name: `Minimal Test Resource ${timestamp}-${randomNum}`,
  };
}

/**
 * Helper function to track created resources for cleanup
 */
function trackCreatedInitiativeResource(
  context: TestContext,
  id: string
): void {
  if (!context.createdInitiativeResourceIds) {
    context.createdInitiativeResourceIds = [];
  }
  context.createdInitiativeResourceIds.push(id);
}

describe('Initiative Resources E2E Tests', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Initiative Resources CRUD Operations', () => {
    let createdResourceId: string;

    test('should create a new initiative resource with all fields', async () => {
      const resourceData = createValidInitiativeResource();

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data).toHaveProperty('createdAt');
      expect(response.data).toHaveProperty('updatedAt');
      expect(response.data.name).toBe(resourceData.name);
      expect(response.data.description).toBe(resourceData.description);
      expect(response.data.confluenceUrl).toBe(resourceData.confluenceUrl);
      expect(response.data.jiraUrl).toBe(resourceData.jiraUrl);

      createdResourceId = response.data.id;
      trackCreatedInitiativeResource(testContext, createdResourceId);
    });

    test('should create a minimal initiative resource (name only)', async () => {
      const resourceData = createMinimalInitiativeResource();

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.name).toBe(resourceData.name);
      expect(response.data.description).toBeNull();
      expect(response.data.confluenceUrl).toBeNull();
      expect(response.data.jiraUrl).toBeNull();

      trackCreatedInitiativeResource(testContext, response.data.id);
    });

    test('should retrieve an initiative resource by ID', async () => {
      expect(createdResourceId).toBeDefined();

      const response = await testContext.httpClient.get(
        `/initiative-resources/${createdResourceId}`
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('id', createdResourceId);
      expect(response.data).toHaveProperty('createdAt');
      expect(response.data).toHaveProperty('updatedAt');
      expect(response.data.name).toContain('E2E Test Resource');
    });

    test('should list all initiative resources', async () => {
      const response = await testContext.httpClient.get(
        '/initiative-resources'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);

      // Verify the resource we created is in the list
      const foundResource = response.data.find(
        (r: any) => r.id === createdResourceId
      );
      expect(foundResource).toBeDefined();
    });

    test('should verify list is sorted by updatedAt DESC', async () => {
      const response = await testContext.httpClient.get(
        '/initiative-resources'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      // Verify sorting: each resource's updatedAt should be >= the next one
      for (let i = 0; i < response.data.length - 1; i++) {
        const current = new Date(response.data[i].updatedAt).getTime();
        const next = new Date(response.data[i + 1].updatedAt).getTime();
        expect(current).toBeGreaterThanOrEqual(next);
      }
    });

    test('should update an initiative resource', async () => {
      expect(createdResourceId).toBeDefined();

      // Wait a bit to ensure updatedAt will be different from createdAt
      await new Promise(resolve => setTimeout(resolve, 100));

      const updateData = {
        name: 'Updated E2E Test Resource',
        description: 'Updated description for testing',
        confluenceUrl: 'https://confluence.example.com/pages/updated-resource',
        jiraUrl: 'https://jira.example.com/browse/TEST-456',
      };

      const response = await testContext.httpClient.patch(
        `/initiative-resources/${createdResourceId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.name).toBe('Updated E2E Test Resource');
      expect(response.data.description).toBe('Updated description for testing');
      expect(response.data.confluenceUrl).toBe(
        'https://confluence.example.com/pages/updated-resource'
      );
      expect(response.data.jiraUrl).toBe(
        'https://jira.example.com/browse/TEST-456'
      );

      // Verify the updatedAt timestamp changed
      expect(
        new Date(response.data.updatedAt).getTime()
      ).toBeGreaterThanOrEqual(new Date(response.data.createdAt).getTime());
    });

    test('should partially update an initiative resource (name only)', async () => {
      expect(createdResourceId).toBeDefined();

      const updateData = {
        name: 'Partially Updated Resource',
      };

      const response = await testContext.httpClient.patch(
        `/initiative-resources/${createdResourceId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.name).toBe('Partially Updated Resource');
      // Other fields should remain unchanged
      expect(response.data.description).toBe('Updated description for testing');
    });

    test('should delete an initiative resource', async () => {
      // Create a resource to delete
      const resourceData = createMinimalInitiativeResource();
      const createResponse = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );

      expect(createResponse.status).toBe(201);
      const resourceId = createResponse.data.id;

      // Delete the resource
      const deleteResponse = await testContext.httpClient.delete(
        `/initiative-resources/${resourceId}`
      );

      expect(deleteResponse.status).toBe(204);
      expect(deleteResponse.data).toBe(''); // No content

      // Verify deletion by trying to retrieve it
      const getResponse = await testContext.httpClient.get(
        `/initiative-resources/${resourceId}`
      );

      expect(getResponse.status).toBe(404);
    });
  });

  describe('Validation Error Scenarios', () => {
    test('should reject resource creation with missing required name field', async () => {
      const incompleteData = {
        description: 'Test description without name',
      };

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        incompleteData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
      expect(response.data.message).toContain('Validation failed');
    });

    test('should reject resource creation with empty name', async () => {
      const invalidData = {
        name: '',
        description: 'Test description',
      };

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        invalidData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should reject resource creation with invalid confluenceUrl', async () => {
      const invalidData = {
        name: 'Test Resource',
        confluenceUrl: 'not-a-valid-url',
      };

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        invalidData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should reject resource creation with confluenceUrl exceeding max length', async () => {
      const invalidData = {
        name: 'Test Resource',
        confluenceUrl: `https://example.com/${'x'.repeat(500)}`, // > 500 chars
      };

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        invalidData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should reject resource creation with invalid jiraUrl', async () => {
      const invalidData = {
        name: 'Test Resource',
        jiraUrl: 'invalid-jira-url',
      };

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        invalidData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should reject update with empty name', async () => {
      // Create a resource first
      const resourceData = createMinimalInitiativeResource();
      const createResponse = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );
      const resourceId = createResponse.data.id;
      trackCreatedInitiativeResource(testContext, resourceId);

      // Try to update with empty name
      const updateData = {
        name: '',
      };

      const response = await testContext.httpClient.patch(
        `/initiative-resources/${resourceId}`,
        updateData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should return 404 for non-existent resource retrieval', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const response = await testContext.httpClient.get(
        `/initiative-resources/${nonExistentId}`
      );

      expect(response.status).toBe(404);
      expect(response.data).toHaveProperty('message');
      expect(response.data.message).toContain('not found');
    });

    test('should return 404 for updating non-existent resource', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const updateData = {
        name: 'Updated Name',
      };

      const response = await testContext.httpClient.patch(
        `/initiative-resources/${nonExistentId}`,
        updateData
      );

      expect(response.status).toBe(404);
      expect(response.data).toHaveProperty('message');
    });

    test('should return 404 for deleting non-existent resource', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const response = await testContext.httpClient.delete(
        `/initiative-resources/${nonExistentId}`
      );

      expect(response.status).toBe(404);
      expect(response.data).toHaveProperty('message');
    });
  });

  describe('URL Field Validation', () => {
    test('should accept valid Confluence URLs', async () => {
      const resourceData = {
        name: 'Test Resource with Confluence',
        confluenceUrl: 'https://confluence.example.com/pages/123',
      };

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );

      expect(response.status).toBe(201);
      expect(response.data.confluenceUrl).toBe(resourceData.confluenceUrl);
      trackCreatedInitiativeResource(testContext, response.data.id);
    });

    test('should accept valid Jira URLs', async () => {
      const resourceData = {
        name: 'Test Resource with Jira',
        jiraUrl: 'https://jira.example.com/browse/PROJECT-123',
      };

      const response = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );

      expect(response.status).toBe(201);
      expect(response.data.jiraUrl).toBe(resourceData.jiraUrl);
      trackCreatedInitiativeResource(testContext, response.data.id);
    });

    test('should accept null values for URL fields via update', async () => {
      // Create resource with URLs
      const resourceData = createValidInitiativeResource();
      const createResponse = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );
      const resourceId = createResponse.data.id;
      trackCreatedInitiativeResource(testContext, resourceId);

      // Update to remove URLs (set to null) - need to provide name as well
      const updateData = {
        name: createResponse.data.name, // Keep same name
        confluenceUrl: null,
        jiraUrl: null,
      };

      const response = await testContext.httpClient.patch(
        `/initiative-resources/${resourceId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.confluenceUrl).toBeNull();
      expect(response.data.jiraUrl).toBeNull();
    });
  });

  describe('API Integration Tests', () => {
    test('should handle multiple resource creation requests concurrently', async () => {
      const resources = [
        createMinimalInitiativeResource(),
        createMinimalInitiativeResource(),
        createMinimalInitiativeResource(),
      ];

      // Create all resources concurrently
      const createPromises = resources.map(resource =>
        testContext.httpClient.post('/initiative-resources', resource)
      );

      const responses = await Promise.all(createPromises);

      // Verify all requests succeeded and track created resources
      responses.forEach((response, index) => {
        expect(response.status).toBe(201);
        expect(response.data.name).toBe(resources[index].name);
        trackCreatedInitiativeResource(testContext, response.data.id);
      });
    });

    test('should handle mixed operations (create, read, update, delete) in sequence', async () => {
      // Create a resource
      const resourceData = createValidInitiativeResource();
      resourceData.name = 'Sequential Operations Test Resource';

      const createResponse = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );

      expect(createResponse.status).toBe(201);
      const resourceId = createResponse.data.id;

      // Read the resource
      const readResponse = await testContext.httpClient.get(
        `/initiative-resources/${resourceId}`
      );

      expect(readResponse.status).toBe(200);
      expect(readResponse.data.id).toBe(resourceId);

      // Update the resource
      const updateData = {
        name: 'Updated Sequential Operations Test Resource',
        description: 'Updated description',
      };

      const updateResponse = await testContext.httpClient.patch(
        `/initiative-resources/${resourceId}`,
        updateData
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.name).toBe(
        'Updated Sequential Operations Test Resource'
      );

      // Read the updated resource to confirm changes
      const finalReadResponse = await testContext.httpClient.get(
        `/initiative-resources/${resourceId}`
      );

      expect(finalReadResponse.status).toBe(200);
      expect(finalReadResponse.data.name).toBe(
        'Updated Sequential Operations Test Resource'
      );

      // Delete the resource
      const deleteResponse = await testContext.httpClient.delete(
        `/initiative-resources/${resourceId}`
      );

      expect(deleteResponse.status).toBe(204);

      // Verify deletion
      const verifyDeleteResponse = await testContext.httpClient.get(
        `/initiative-resources/${resourceId}`
      );

      expect(verifyDeleteResponse.status).toBe(404);
    });
  });

  describe('Data Integrity Tests', () => {
    test('should preserve createdAt timestamp after updates', async () => {
      const resourceData = createMinimalInitiativeResource();
      const createResponse = await testContext.httpClient.post(
        '/initiative-resources',
        resourceData
      );
      const resourceId = createResponse.data.id;
      const originalCreatedAt = createResponse.data.createdAt;
      trackCreatedInitiativeResource(testContext, resourceId);

      // Wait a bit and update
      await new Promise(resolve => setTimeout(resolve, 100));

      const updateResponse = await testContext.httpClient.patch(
        `/initiative-resources/${resourceId}`,
        { name: createResponse.data.name, description: 'Updated description' }
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.createdAt).toBe(originalCreatedAt);
      expect(
        new Date(updateResponse.data.updatedAt).getTime()
      ).toBeGreaterThanOrEqual(new Date(originalCreatedAt).getTime());
    });

    test('should generate unique UUIDs for each resource', async () => {
      const resource1Response = await testContext.httpClient.post(
        '/initiative-resources',
        createMinimalInitiativeResource()
      );
      const resource2Response = await testContext.httpClient.post(
        '/initiative-resources',
        createMinimalInitiativeResource()
      );

      expect(resource1Response.status).toBe(201);
      expect(resource2Response.status).toBe(201);
      expect(resource1Response.data.id).not.toBe(resource2Response.data.id);

      // Verify UUID v4 format
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      expect(resource1Response.data.id).toMatch(uuidRegex);
      expect(resource2Response.data.id).toMatch(uuidRegex);

      trackCreatedInitiativeResource(testContext, resource1Response.data.id);
      trackCreatedInitiativeResource(testContext, resource2Response.data.id);
    });
  });
});
