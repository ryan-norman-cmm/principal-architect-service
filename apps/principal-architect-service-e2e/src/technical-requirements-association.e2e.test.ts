/**
 * E2E Tests for Technical Requirements Initiative Association
 *
 * Validates technical requirements can be associated with initiatives
 * and retrieved via initiative-based queries
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

function createValidTechnicalRequirement(initiativeId: string) {
  return {
    initiativeId,
    api_definitions: {
      description: `API definitions ${Date.now()}`,
    },
    document_version: '1.0',
    created_date: new Date().toISOString().split('T')[0],
    requirement_overview: {
      summary: 'Technical requirement overview',
    },
  };
}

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

describe('Technical Requirements Initiative Association E2E Tests', () => {
  let testContext: TestContext;
  let testInitiativeId: string;
  const createdTechnicalRequirements: string[] = [];
  const createdInitiatives: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
    testInitiativeId = await createInitiative(
      testContext.httpClient,
      `Tech Req Initiative ${Date.now()}`
    );
    createdInitiatives.push(testInitiativeId);
  });

  afterAll(async () => {
    for (const id of createdTechnicalRequirements) {
      try {
        await testContext.httpClient.delete(`/technical-requirements/${id}`);
      } catch {
        // Ignore errors
      }
    }

    for (const id of createdInitiatives) {
      try {
        await testContext.httpClient.delete(`/initiative-resources/${id}`);
      } catch {
        // Ignore errors
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Technical Requirements Association', () => {
    test('should create technical requirement with initiative', async () => {
      const data = createValidTechnicalRequirement(testInitiativeId);

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        data
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.initiativeId).toBe(testInitiativeId);

      createdTechnicalRequirements.push(response.data.id);
    });

    test('should retrieve technical requirements by initiative', async () => {
      const data = createValidTechnicalRequirement(testInitiativeId);
      const createResponse = await testContext.httpClient.post(
        '/technical-requirements',
        data
      );
      const fileId = createResponse.data.id;
      createdTechnicalRequirements.push(fileId);

      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await testContext.httpClient.get(
        `/technical-requirements/initiative/${testInitiativeId}`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      const found = response.data.find((item: any) => item.fileId === fileId);
      expect(found).toBeDefined();
      expect(found.initiativeId).toBe(testInitiativeId);
    });

    test('should return empty list for initiative with no requirements', async () => {
      const emptyInitId = await createInitiative(
        testContext.httpClient,
        `Empty Tech Init ${Date.now()}`
      );
      createdInitiatives.push(emptyInitId);

      const response = await testContext.httpClient.get(
        `/technical-requirements/initiative/${emptyInitId}`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBe(0);
    });

    test('should reject creation with non-existent initiative', async () => {
      const data = createValidTechnicalRequirement(
        '00000000-0000-0000-0000-000000000000'
      );

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        data
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toContain('not found');
    });

    test('should isolate requirements between initiatives', async () => {
      const init1 = await createInitiative(
        testContext.httpClient,
        `Tech Init 1 ${Date.now()}`
      );
      const init2 = await createInitiative(
        testContext.httpClient,
        `Tech Init 2 ${Date.now()}`
      );
      createdInitiatives.push(init1, init2);

      const req1Response = await testContext.httpClient.post(
        '/technical-requirements',
        createValidTechnicalRequirement(init1)
      );
      const req2Response = await testContext.httpClient.post(
        '/technical-requirements',
        createValidTechnicalRequirement(init2)
      );

      createdTechnicalRequirements.push(req1Response.data._id);
      createdTechnicalRequirements.push(req2Response.data._id);

      await new Promise(resolve => setTimeout(resolve, 100));

      const init1Response = await testContext.httpClient.get(
        `/technical-requirements/initiative/${init1}`
      );
      const init2Response = await testContext.httpClient.get(
        `/technical-requirements/initiative/${init2}`
      );

      const shouldNotBeInInit1 = init1Response.data.find(
        (item: any) => item.fileId === req2Response.data.id
      );
      expect(shouldNotBeInInit1).toBeUndefined();

      const shouldBeInInit2 = init2Response.data.find(
        (item: any) => item.fileId === req2Response.data.id
      );
      expect(shouldBeInInit2).toBeDefined();
    });
  });

  describe('Unified Endpoint Integration', () => {
    test('should include technical requirements in all-resources endpoint', async () => {
      const initId = await createInitiative(
        testContext.httpClient,
        `Unified Test ${Date.now()}`
      );
      createdInitiatives.push(initId);

      const techReqResponse = await testContext.httpClient.post(
        '/technical-requirements',
        createValidTechnicalRequirement(initId)
      );
      createdTechnicalRequirements.push(techReqResponse.data._id);

      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await testContext.httpClient.get(
        `/initiative-resources/${initId}/all-resources`
      );

      expect(response.status).toBe(200);
      expect(response.data.technicalRequirements).toBeDefined();
      expect(Array.isArray(response.data.technicalRequirements)).toBe(true);
      expect(response.data.technicalRequirements.length).toBeGreaterThan(0);
    });
  });
});
