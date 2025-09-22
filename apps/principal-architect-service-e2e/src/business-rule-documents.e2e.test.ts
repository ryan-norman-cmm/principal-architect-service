/**
 * E2E Tests for Business Rule Documents Service
 *
 * These tests validate the business rule documents functionality:
 * 1. CRUD operations for business rule documents
 * 2. Validation scenarios
 * 3. Error handling
 *
 * Tests both simple and complex business rule document scenarios.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  createValidBusinessRuleDocument,
  createComplexBusinessRuleDocument,
  trackCreatedBusinessRuleDocument,
  type TestContext,
} from './helpers/test-utils';

describe('Business Rule Documents E2E Tests', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Business Rule Documents CRUD Operations', () => {
    let createdDocumentId: string;

    test('should create a new business rule document', async () => {
      const documentData = createValidBusinessRuleDocument();

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        documentData
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('createdAt');
      expect(response.data).toHaveProperty('updatedAt');
      expect(response.data.metadata.documentName).toBe(
        documentData.metadata.documentName
      );
      expect(response.data.metadata.productInitiative).toBe(
        documentData.metadata.productInitiative
      );
      expect(response.data.metadata.status).toBe(documentData.metadata.status);
      expect(response.data.metadata.owner).toBe(documentData.metadata.owner);
      expect(response.data.scopeDefinition.problemStatement).toBe(
        documentData.scopeDefinition.problemStatement
      );
      expect(response.data.businessRequirements.functionalRequirements).toEqual(
        documentData.businessRequirements.functionalRequirements
      );

      createdDocumentId = response.data._id;
      trackCreatedBusinessRuleDocument(testContext, createdDocumentId);
    });

    test('should create a complex business rule document', async () => {
      const documentData = createComplexBusinessRuleDocument();

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        documentData
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data.metadata.documentName).toBe(
        documentData.metadata.documentName
      );
      expect(response.data.scopeDefinition.outOfScope).toEqual(
        documentData.scopeDefinition.outOfScope
      );
      expect(
        response.data.businessRequirements.nonFunctionalRequirements
      ).toEqual(documentData.businessRequirements.nonFunctionalRequirements);
      expect(response.data.additionalContext.dependencies).toEqual(
        documentData.additionalContext.dependencies
      );

      trackCreatedBusinessRuleDocument(testContext, response.data._id);
    });

    test('should retrieve a business rule document by ID', async () => {
      expect(createdDocumentId).toBeDefined();

      const response = await testContext.httpClient.get(
        `/business-rule-documents/${createdDocumentId}`
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('_id', createdDocumentId);
      expect(response.data).toHaveProperty('createdAt');
      expect(response.data).toHaveProperty('updatedAt');
      expect(response.data.metadata.documentName).toContain('E2E Test');
      expect(response.data.scopeDefinition.targetUsers).toContain('Developers');
    });

    test('should update a business rule document', async () => {
      expect(createdDocumentId).toBeDefined();

      const updateData = {
        metadata: {
          documentName: 'Updated E2E Test Business Rule Document',
          productInitiative: 'Updated Product Initiative',
          status: 'Review',
          owner: 'Updated E2E Test Owner',
        },
        businessRequirements: {
          functionalRequirements: [
            'Updated system must support creating business rule documents via REST API',
            'Updated system must validate all required fields during document creation',
            'Additional requirement for comprehensive audit logging',
          ],
          acceptanceCriteria: [
            'Updated document creation returns 201 status with generated ID',
            'Updated document retrieval returns complete document data',
            'Additional criteria for audit trail validation',
          ],
        },
      };

      const response = await testContext.httpClient.patch(
        `/business-rule-documents/${createdDocumentId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.metadata.documentName).toBe(
        'Updated E2E Test Business Rule Document'
      );
      expect(response.data.metadata.status).toBe('Review');
      expect(response.data.metadata.owner).toBe('Updated E2E Test Owner');
      expect(
        response.data.businessRequirements.functionalRequirements
      ).toHaveLength(3);
      expect(
        response.data.businessRequirements.acceptanceCriteria
      ).toHaveLength(3);

      // Verify the updatedAt timestamp changed
      expect(new Date(response.data.updatedAt).getTime()).toBeGreaterThan(
        new Date(response.data.createdAt).getTime()
      );
    });
  });

  describe('Validation Error Scenarios', () => {
    test('should reject document creation with missing required fields', async () => {
      const incompleteData = {
        metadata: {
          documentName: 'Test Document',
          // Missing required fields: productInitiative, status, owner
        },
        // Missing required scopeDefinition and businessRequirements
      };

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        incompleteData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
      expect(response.data.message).toContain('Validation failed');
    });

    test('should reject document creation with invalid status', async () => {
      const invalidData = createValidBusinessRuleDocument();
      invalidData.metadata.status = 'InvalidStatus' as any;

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        invalidData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should reject document creation with empty arrays for required fields', async () => {
      const invalidData = createValidBusinessRuleDocument();
      invalidData.scopeDefinition.targetUsers = [];
      invalidData.businessRequirements.functionalRequirements = [];
      invalidData.businessRequirements.acceptanceCriteria = [];

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        invalidData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should reject document creation with strings that are too short', async () => {
      const invalidData = createValidBusinessRuleDocument();
      invalidData.metadata.documentName = ''; // Too short
      invalidData.scopeDefinition.problemStatement = 'Short'; // Too short
      invalidData.businessRequirements.functionalRequirements = ['Short']; // Too short

      const response = await testContext.httpClient.post(
        '/business-rule-documents',
        invalidData
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('message');
    });

    test('should return 404 for non-existent document retrieval', async () => {
      const nonExistentId = 'non-existent-id-12345';

      const response = await testContext.httpClient.get(
        `/business-rule-documents/${nonExistentId}`
      );

      expect(response.status).toBe(404);
      expect(response.data).toHaveProperty('message');
      expect(response.data.message).toBe('Business rule document not found');
    });

    test('should return 404 for updating non-existent document', async () => {
      const nonExistentId = 'non-existent-id-12345';
      const updateData = {
        metadata: {
          documentName: 'Updated Document Name',
          productInitiative: 'Updated Initiative',
          status: 'Review',
          owner: 'Updated Owner',
        },
      };

      const response = await testContext.httpClient.patch(
        `/business-rule-documents/${nonExistentId}`,
        updateData
      );

      expect(response.status).toBe(404);
      expect(response.data).toHaveProperty('message');
      expect(response.data.message).toBe('Business rule document not found');
    });
  });

  describe('API Integration Tests', () => {
    test('should handle multiple document creation requests concurrently', async () => {
      const documents = [
        createValidBusinessRuleDocument(),
        createValidBusinessRuleDocument(),
        createValidBusinessRuleDocument(),
      ];

      // Update each document to have unique names and initiatives
      documents.forEach((doc, index) => {
        doc.metadata.documentName = `Concurrent Test Document ${index + 1}`;
        doc.metadata.productInitiative = `Concurrent Initiative ${index + 1}`;
      });

      // Create all documents concurrently
      const createPromises = documents.map(doc =>
        testContext.httpClient.post('/business-rule-documents', doc)
      );

      const responses = await Promise.all(createPromises);

      // Verify all requests succeeded and track created documents
      responses.forEach((response, index) => {
        expect(response.status).toBe(201);
        expect(response.data.metadata.documentName).toBe(
          `Concurrent Test Document ${index + 1}`
        );
        expect(response.data.metadata.productInitiative).toBe(
          `Concurrent Initiative ${index + 1}`
        );
        trackCreatedBusinessRuleDocument(testContext, response.data._id);
      });
    });

    test('should handle mixed operations (create, read, update) in sequence', async () => {
      // Create a document
      const documentData = createValidBusinessRuleDocument();
      documentData.metadata.documentName =
        'Sequential Operations Test Document';

      const createResponse = await testContext.httpClient.post(
        '/business-rule-documents',
        documentData
      );

      expect(createResponse.status).toBe(201);
      const documentId = createResponse.data._id;
      trackCreatedBusinessRuleDocument(testContext, documentId);

      // Read the document
      const readResponse = await testContext.httpClient.get(
        `/business-rule-documents/${documentId}`
      );

      expect(readResponse.status).toBe(200);
      expect(readResponse.data._id).toBe(documentId);

      // Update the document
      const updateData = {
        metadata: {
          documentName: 'Updated Sequential Operations Test Document',
          productInitiative: documentData.metadata.productInitiative,
          status: 'Approved',
          owner: documentData.metadata.owner,
        },
      };

      const updateResponse = await testContext.httpClient.patch(
        `/business-rule-documents/${documentId}`,
        updateData
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.metadata.documentName).toBe(
        'Updated Sequential Operations Test Document'
      );
      expect(updateResponse.data.metadata.status).toBe('Approved');

      // Read the updated document to confirm changes
      const finalReadResponse = await testContext.httpClient.get(
        `/business-rule-documents/${documentId}`
      );

      expect(finalReadResponse.status).toBe(200);
      expect(finalReadResponse.data.metadata.documentName).toBe(
        'Updated Sequential Operations Test Document'
      );
      expect(finalReadResponse.data.metadata.status).toBe('Approved');
    });
  });
});
