/**
 * E2E Tests for Initiative Resources CRUD
 *
 * These tests validate the initiative resources API endpoints:
 * - POST /product-initiatives - Create new initiative
 * - GET /product-initiatives - List all initiatives
 * - GET /product-initiatives/:id - Retrieve single initiative
 * - PATCH /product-initiatives/:id - Update initiative
 * - DELETE /product-initiatives/:id - Delete initiative
 *
 * Tests cover:
 * 1. Basic CRUD operations
 * 2. Input validation
 * 3. Error handling
 * 4. Data integrity
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

/**
 * Create a valid initiative with all optional fields
 */
function createValidInitiative() {
  const timestamp = Date.now();
  return {
    name: `Initiative ${timestamp}`,
    description: 'Test initiative with all fields',
    confluenceUrl: 'https://confluence.example.com/wiki/test',
    jiraUrl: 'https://jira.example.com/browse/TEST-1',
  };
}

/**
 * Create a minimal initiative (only required name field)
 */
function createMinimalInitiative() {
  const timestamp = Date.now();
  return {
    name: `Minimal Initiative ${timestamp}`,
  };
}

describe('Initiative Resources CRUD', () => {
  let testContext: TestContext;
  const createdIds: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    // Clean up created resources
    for (const id of createdIds) {
      try {
        await testContext.httpClient.delete(`/product-initiatives/${id}`);
      } catch {
        // Ignore cleanup errors
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('CREATE', () => {
    test('should create initiative with all fields', async () => {
      const initiative = createValidInitiative();

      const response = await testContext.httpClient.post(
        '/product-initiatives',
        initiative
      );

      expect(response.status).toBe(201);
      expect(response.data.id).toBeDefined();
      expect(response.data.name).toBe(initiative.name);
      expect(response.data.description).toBe(initiative.description);
      expect(response.data.confluenceUrl).toBe(initiative.confluenceUrl);
      expect(response.data.jiraUrl).toBe(initiative.jiraUrl);
      expect(response.data.createdAt).toBeDefined();
      expect(response.data.updatedAt).toBeDefined();

      createdIds.push(response.data.id);
    });

    test('should create initiative with minimal fields', async () => {
      const initiative = createMinimalInitiative();

      const response = await testContext.httpClient.post(
        '/product-initiatives',
        initiative
      );

      expect(response.status).toBe(201);
      expect(response.data.id).toBeDefined();
      expect(response.data.name).toBe(initiative.name);
      expect(response.data.description).toBeNull();
      expect(response.data.confluenceUrl).toBeNull();
      expect(response.data.jiraUrl).toBeNull();

      createdIds.push(response.data.id);
    });

    test('should reject missing name field', async () => {
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        { description: 'No name provided' }
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toBeDefined();
    });

    test('should reject empty name', async () => {
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        { name: '' }
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toBeDefined();
    });

    test('should reject invalid confluenceUrl', async () => {
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        { name: 'Test', confluenceUrl: 'not-a-url' }
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toBeDefined();
    });

    test('should reject confluenceUrl exceeding max length', async () => {
      const longUrl = `https://example.com/${'x'.repeat(500)}`;
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        { name: 'Test', confluenceUrl: longUrl }
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toBeDefined();
    });

    test('should reject invalid jiraUrl', async () => {
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        { name: 'Test', jiraUrl: 'not-a-url' }
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toBeDefined();
    });
  });

  describe('READ', () => {
    let initiativeId: string;

    beforeAll(async () => {
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        createValidInitiative()
      );
      initiativeId = response.data.id;
      createdIds.push(initiativeId);
    });

    test('should list all initiatives', async () => {
      const response = await testContext.httpClient.get('/product-initiatives');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);

      const found = response.data.find((item: any) => item.id === initiativeId);
      expect(found).toBeDefined();
    });

    test('should retrieve initiative by ID', async () => {
      const response = await testContext.httpClient.get(
        `/product-initiatives/${initiativeId}`
      );

      expect(response.status).toBe(200);
      expect(response.data.id).toBe(initiativeId);
      expect(response.data.name).toBeDefined();
      expect(response.data.createdAt).toBeDefined();
      expect(response.data.updatedAt).toBeDefined();
    });

    test('should list sorted by updatedAt DESC', async () => {
      const response = await testContext.httpClient.get('/product-initiatives');

      expect(response.status).toBe(200);

      for (let i = 0; i < response.data.length - 1; i++) {
        const current = new Date(response.data[i].updatedAt).getTime();
        const next = new Date(response.data[i + 1].updatedAt).getTime();
        expect(current).toBeGreaterThanOrEqual(next);
      }
    });

    test('should return 404 for non-existent initiative', async () => {
      const response = await testContext.httpClient.get(
        '/product-initiatives/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toBeDefined();
    });
  });

  describe('UPDATE', () => {
    let initiativeId: string;

    beforeAll(async () => {
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        createMinimalInitiative()
      );
      initiativeId = response.data.id;
      createdIds.push(initiativeId);
    });

    test('should update all fields', async () => {
      const updateData = {
        name: 'Updated Name',
        description: 'Updated Description',
        confluenceUrl: 'https://confluence.example.com/updated',
        jiraUrl: 'https://jira.example.com/updated',
      };

      const response = await testContext.httpClient.patch(
        `/product-initiatives/${initiativeId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.name).toBe(updateData.name);
      expect(response.data.description).toBe(updateData.description);
      expect(response.data.confluenceUrl).toBe(updateData.confluenceUrl);
      expect(response.data.jiraUrl).toBe(updateData.jiraUrl);
    });

    test('should update partial fields', async () => {
      const updateData = { name: 'Partially Updated' };

      const response = await testContext.httpClient.patch(
        `/product-initiatives/${initiativeId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.name).toBe(updateData.name);
      expect(response.data.description).toBe('Updated Description');
    });

    test('should preserve createdAt on update', async () => {
      const getResponse = await testContext.httpClient.get(
        `/product-initiatives/${initiativeId}`
      );
      const originalCreatedAt = getResponse.data.createdAt;

      await new Promise(resolve => setTimeout(resolve, 100));

      const updateResponse = await testContext.httpClient.patch(
        `/product-initiatives/${initiativeId}`,
        { name: 'Another Update' }
      );

      expect(updateResponse.data.createdAt).toBe(originalCreatedAt);
      expect(new Date(updateResponse.data.updatedAt).getTime()).toBeGreaterThan(
        new Date(originalCreatedAt).getTime()
      );
    });

    test('should reject empty name on update', async () => {
      const response = await testContext.httpClient.patch(
        `/product-initiatives/${initiativeId}`,
        { name: '' }
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toBeDefined();
    });

    test('should reject invalid confluenceUrl on update', async () => {
      const response = await testContext.httpClient.patch(
        `/product-initiatives/${initiativeId}`,
        { confluenceUrl: 'not-a-url' }
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toBeDefined();
    });

    test('should return 404 for non-existent initiative', async () => {
      const response = await testContext.httpClient.patch(
        '/product-initiatives/00000000-0000-0000-0000-000000000000',
        { name: 'Updated' }
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toBeDefined();
    });

    test('should allow clearing URL fields with null', async () => {
      const response = await testContext.httpClient.patch(
        `/product-initiatives/${initiativeId}`,
        {
          confluenceUrl: null,
          jiraUrl: null,
        }
      );

      expect(response.status).toBe(200);
      expect(response.data.confluenceUrl).toBeNull();
      expect(response.data.jiraUrl).toBeNull();
    });
  });

  describe('DELETE', () => {
    let initiativeId: string;

    beforeAll(async () => {
      const response = await testContext.httpClient.post(
        '/product-initiatives',
        createMinimalInitiative()
      );
      initiativeId = response.data.id;
      createdIds.push(initiativeId);
    });

    test('should delete initiative', async () => {
      const response = await testContext.httpClient.delete(
        `/product-initiatives/${initiativeId}`
      );

      expect(response.status).toBe(204);

      // Verify deletion
      const getResponse = await testContext.httpClient.get(
        `/product-initiatives/${initiativeId}`
      );
      expect(getResponse.status).toBe(404);

      createdIds.splice(createdIds.indexOf(initiativeId), 1);
    });

    test('should return 404 for non-existent initiative', async () => {
      const response = await testContext.httpClient.delete(
        '/product-initiatives/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toBeDefined();
    });
  });

  describe('Data Integrity', () => {
    test('should generate unique IDs', async () => {
      const response1 = await testContext.httpClient.post(
        '/product-initiatives',
        createMinimalInitiative()
      );
      const response2 = await testContext.httpClient.post(
        '/product-initiatives',
        createMinimalInitiative()
      );

      expect(response1.data.id).not.toBe(response2.data.id);

      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      expect(response1.data.id).toMatch(uuidRegex);
      expect(response2.data.id).toMatch(uuidRegex);

      createdIds.push(response1.data.id, response2.data.id);
    });

    test('should handle concurrent creates', async () => {
      const initiatives = [
        createMinimalInitiative(),
        createMinimalInitiative(),
        createMinimalInitiative(),
      ];

      const responses = await Promise.all(
        initiatives.map(init =>
          testContext.httpClient.post('/product-initiatives', init)
        )
      );

      responses.forEach((response, index) => {
        expect(response.status).toBe(201);
        expect(response.data.id).toBeDefined();
        expect(response.data.name).toBe(initiatives[index].name);
        createdIds.push(response.data.id);
      });
    });
  });
});
