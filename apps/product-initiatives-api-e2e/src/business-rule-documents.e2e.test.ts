/**
 * E2E Tests for Business Rule Documents
 *
 * These tests validate basic CRUD operations for business rule documents.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  createValidBusinessRuleDocument,
  type TestContext,
} from './helpers/test-utils';

describe('Business Rule Documents', () => {
  let testContext: TestContext;
  const createdIds: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    for (const id of createdIds) {
      try {
        await testContext.httpClient.delete(`/business-rule-documents/${id}`);
      } catch {
        // Ignore
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('CREATE', () => {
    test('should create a business rule document', async () => {
      const data = createValidBusinessRuleDocument();

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        data
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.metadata.documentName).toBe(
        data.metadata.documentName
      );

      createdIds.push(response.data.id);
    });
  });

  describe('READ', () => {
    let docId: string;

    beforeAll(async () => {
      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        createValidBusinessRuleDocument()
      );
      docId = response.data.id;
      createdIds.push(docId);
    });

    test('should retrieve a document by ID', async () => {
      const response = await testContext.httpClient.get(
        `/business-rule-documents/${docId}`
      );

      expect(response.status).toBe(200);
      expect(response.data.id).toBe(docId);
    });

    test('should return 404 for non-existent document', async () => {
      const response = await testContext.httpClient.get(
        '/business-rule-documents/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
    });
  });

  describe('UPDATE', () => {
    let docId: string;

    beforeAll(async () => {
      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        createValidBusinessRuleDocument()
      );
      docId = response.data.id;
      createdIds.push(docId);
    });

    test('should update a document', async () => {
      const updateData = {
        metadata: {
          documentName: 'Updated Name',
          productInitiative: 'Updated Initiative',
          status: 'Review' as const,
          owner: 'Updated Owner',
        },
        scopeDefinition: {
          problemStatement: 'Updated problem',
          scopeDescription: 'Updated scope',
          targetUsers: ['Admin'],
        },
        businessRequirements: {
          functionalRequirements: ['Updated requirement'],
          acceptanceCriteria: ['Updated criteria'],
        },
      };

      const response = await testContext.httpClient.patch(
        `/business-rule-documents/${docId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.metadata.documentName).toBe('Updated Name');
    });

    test('should return 404 for non-existent document', async () => {
      const response = await testContext.httpClient.patch(
        '/business-rule-documents/00000000-0000-0000-0000-000000000000',
        { metadata: { documentName: 'Test' } }
      );

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE', () => {
    let docId: string;

    beforeAll(async () => {
      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        createValidBusinessRuleDocument()
      );
      docId = response.data.id;
      createdIds.push(docId);
    });

    test('should delete a document', async () => {
      const response = await testContext.httpClient.delete(
        `/business-rule-documents/${docId}`
      );

      expect(response.status).toBe(204);

      // Verify deletion
      const getResponse = await testContext.httpClient.get(
        `/business-rule-documents/${docId}`
      );
      expect(getResponse.status).toBe(404);

      createdIds.splice(createdIds.indexOf(docId), 1);
    });

    test('should return 404 for non-existent document', async () => {
      const response = await testContext.httpClient.delete(
        '/business-rule-documents/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
    });
  });
});
