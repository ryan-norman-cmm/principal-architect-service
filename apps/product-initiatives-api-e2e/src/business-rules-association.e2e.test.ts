/**
 * E2E Tests for Business Rule Documents Initiative Association
 *
 * Validates business rule documents can be associated with initiatives
 * and retrieved via initiative-based queries
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

function createValidBusinessRuleDocument(initiativeId: string) {
  return {
    initiativeId,
    metadata: {
      document_name: `Business Rules ${Date.now()}`,
      version: '1.0',
      created_date: new Date().toISOString().split('T')[0],
    },
    rules: [
      {
        id: `RULE-${Date.now()}`,
        description: 'Test business rule',
        conditions: 'Test conditions',
      },
    ],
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

describe('Business Rules Initiative Association E2E Tests', () => {
  let testContext: TestContext;
  let testInitiativeId: string;
  const createdBusinessRules: string[] = [];
  const createdInitiatives: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
    testInitiativeId = await createInitiative(
      testContext.httpClient,
      `Business Rules Initiative ${Date.now()}`
    );
    createdInitiatives.push(testInitiativeId);
  });

  afterAll(async () => {
    for (const id of createdBusinessRules) {
      try {
        await testContext.httpClient.delete(`/business-rule-documents/${id}`);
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

  describe('Business Rules Association', () => {
    test('should create business rule document with initiative', async () => {
      const data = createValidBusinessRuleDocument(testInitiativeId);

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        data
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.initiativeId).toBe(testInitiativeId);

      createdBusinessRules.push(response.data.id);
    });

    test('should retrieve business rule documents by initiative', async () => {
      const data = createValidBusinessRuleDocument(testInitiativeId);
      const createResponse = await testContext.httpClient.post(
        '/business-rule-documents',
        data
      );
      const fileId = createResponse.data.id;
      createdBusinessRules.push(fileId);

      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await testContext.httpClient.get(
        `/business-rule-documents/initiative/${testInitiativeId}`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      const found = response.data.find((item: any) => item.fileId === fileId);
      expect(found).toBeDefined();
      expect(found.initiativeId).toBe(testInitiativeId);
    });

    test('should return empty list for initiative with no rules', async () => {
      const emptyInitId = await createInitiative(
        testContext.httpClient,
        `Empty Rules Init ${Date.now()}`
      );
      createdInitiatives.push(emptyInitId);

      const response = await testContext.httpClient.get(
        `/business-rule-documents/initiative/${emptyInitId}`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBe(0);
    });

    test('should reject creation with non-existent initiative', async () => {
      const data = createValidBusinessRuleDocument(
        '00000000-0000-0000-0000-000000000000'
      );

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        data
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toContain('not found');
    });

    test('should isolate rules between initiatives', async () => {
      const init1 = await createInitiative(
        testContext.httpClient,
        `Rules Init 1 ${Date.now()}`
      );
      const init2 = await createInitiative(
        testContext.httpClient,
        `Rules Init 2 ${Date.now()}`
      );
      createdInitiatives.push(init1, init2);

      const rule1Response = await testContext.httpClient.post(
        '/business-rule-documents',
        createValidBusinessRuleDocument(init1)
      );
      const rule2Response = await testContext.httpClient.post(
        '/business-rule-documents',
        createValidBusinessRuleDocument(init2)
      );

      createdBusinessRules.push(rule1Response.data._id);
      createdBusinessRules.push(rule2Response.data._id);

      await new Promise(resolve => setTimeout(resolve, 100));

      const init1Response = await testContext.httpClient.get(
        `/business-rule-documents/initiative/${init1}`
      );
      const init2Response = await testContext.httpClient.get(
        `/business-rule-documents/initiative/${init2}`
      );

      const shouldNotBeInInit1 = init1Response.data.find(
        (item: any) => item.fileId === rule2Response.data.id
      );
      expect(shouldNotBeInInit1).toBeUndefined();

      const shouldBeInInit2 = init2Response.data.find(
        (item: any) => item.fileId === rule2Response.data.id
      );
      expect(shouldBeInInit2).toBeDefined();
    });
  });

  describe('Unified Endpoint Integration', () => {
    test('should include business rules in all-resources endpoint', async () => {
      const initId = await createInitiative(
        testContext.httpClient,
        `Unified Rules Test ${Date.now()}`
      );
      createdInitiatives.push(initId);

      const ruleResponse = await testContext.httpClient.post(
        '/business-rule-documents',
        createValidBusinessRuleDocument(initId)
      );
      createdBusinessRules.push(ruleResponse.data._id);

      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await testContext.httpClient.get(
        `/initiative-resources/${initId}/all-resources`
      );

      expect(response.status).toBe(200);
      expect(response.data.businessRuleDocuments).toBeDefined();
      expect(Array.isArray(response.data.businessRuleDocuments)).toBe(true);
      expect(response.data.businessRuleDocuments.length).toBeGreaterThan(0);
    });
  });

  describe('Multiple Rules per Initiative', () => {
    test('should handle multiple business rules per initiative', async () => {
      const initId = await createInitiative(
        testContext.httpClient,
        `Multi Rules Init ${Date.now()}`
      );
      createdInitiatives.push(initId);

      for (let i = 0; i < 3; i++) {
        const response = await testContext.httpClient.post(
          '/business-rule-documents',
          createValidBusinessRuleDocument(initId)
        );
        createdBusinessRules.push(response.data._id);
      }

      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await testContext.httpClient.get(
        `/business-rule-documents/initiative/${initId}`
      );

      expect(response.data.length).toBe(3);
    });
  });
});
