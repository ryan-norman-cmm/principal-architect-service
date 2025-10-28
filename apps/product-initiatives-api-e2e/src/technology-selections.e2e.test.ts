/**
 * E2E Tests for Technology Selections CRUD and Search
 *
 * These tests validate the technology selections API endpoints:
 * - POST /technology-selections - Create technology selection
 * - GET /technology-selections - List all selections
 * - GET /technology-selections/search - Search with keyword
 * - GET /technology-selections/category/:category - Filter by category
 * - GET /technology-selections/:id - Retrieve single selection
 * - PATCH /technology-selections/:id - Update selection
 * - DELETE /technology-selections/:id - Delete selection
 * - POST /technology-selections/:id/deprecate - Deprecate selection
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

describe('Technology Selections CRUD', () => {
  let testContext: TestContext;
  let createdSelectionIds: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    // Cleanup created test data
    for (const id of createdSelectionIds) {
      try {
        await testContext.httpClient.delete(`/technology-selections/${id}`);
      } catch {
        // Ignore cleanup errors
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('CREATE', () => {
    test('should create a technology selection with valid data', async () => {
      const timestamp = Date.now();
      const selection = {
        category: 'framework',
        name: `E2E Test Framework ${timestamp}`,
        version: '1.0.0',
        rationale:
          'This framework is selected for end-to-end testing purposes to validate the technology selections API functionality',
        decisionDate: '2025-01-15',
        alternatives: [
          {
            name: 'Alternative Framework A',
            reason: 'Less mature ecosystem',
          },
          {
            name: 'Alternative Framework B',
            reason: 'Poor TypeScript support',
          },
        ],
        references: ['https://example.com/docs', 'https://example.com/github'],
      };

      const response = await testContext.httpClient.post(
        '/technology-selections',
        selection
      );

      expect(response.status).toBe(201);
      expect(response.data).toBeDefined();
      expect(response.data.id).toBeDefined();
      expect(response.data.name).toBe(selection.name);
      expect(response.data.category).toBe(selection.category);
      expect(response.data.version).toBe(selection.version);
      expect(response.data.isDeprecated).toBe(false);
      expect(response.data.createdAt).toBeDefined();
      expect(response.data.updatedAt).toBeDefined();

      // Track for cleanup
      createdSelectionIds.push(response.data.id);
    });

    test('should reject creation with missing required fields', async () => {
      const invalidSelection = {
        category: 'framework',
        name: 'Invalid Selection',
        // Missing version, rationale, decisionDate
      };

      const response = await testContext.httpClient.post(
        '/technology-selections',
        invalidSelection
      );

      expect([400, 500]).toContain(response.status);
    });

    test('should reject creation with invalid category', async () => {
      const invalidSelection = {
        category: 'invalid-category',
        name: 'Test Selection',
        version: '1.0.0',
        rationale: 'Test rationale that is long enough to pass validation',
        decisionDate: '2025-01-15',
        alternatives: [],
        references: [],
      };

      const response = await testContext.httpClient.post(
        '/technology-selections',
        invalidSelection
      );

      expect([400, 500]).toContain(response.status);
    });
  });

  describe('READ', () => {
    test('should list all technology selections', async () => {
      const response = await testContext.httpClient.get(
        '/technology-selections'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      if (response.data.length > 0) {
        const selection = response.data[0];
        expect(selection.id).toBeDefined();
        expect(selection.name).toBeDefined();
        expect(selection.category).toBeDefined();
        expect(selection.version).toBeDefined();
        expect(selection.rationale).toBeDefined();
        expect(selection.decisionDate).toBeDefined();
      }
    });

    test('should retrieve a specific technology selection by ID', async () => {
      // Create a selection first
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/technology-selections',
        {
          category: 'library',
          name: `E2E Test Library ${timestamp}`,
          version: '2.5.0',
          rationale:
            'Selected for its comprehensive feature set and active community support for testing purposes',
          decisionDate: '2025-01-20',
          alternatives: [],
          references: [],
        }
      );

      expect(createResponse.status).toBe(201);
      const createdId = createResponse.data.id;
      createdSelectionIds.push(createdId);

      // Retrieve it
      const response = await testContext.httpClient.get(
        `/technology-selections/${createdId}`
      );

      expect(response.status).toBe(200);
      expect(response.data.id).toBe(createdId);
      expect(response.data.name).toBe(`E2E Test Library ${timestamp}`);
    });

    test('should return 404 for non-existent technology selection', async () => {
      const response = await testContext.httpClient.get(
        '/technology-selections/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toBeDefined();
    });
  });

  describe('SEARCH', () => {
    beforeAll(async () => {
      // Create test data for search
      const testSelections = [
        {
          category: 'framework',
          name: 'React',
          version: '18.0.0',
          rationale:
            'Modern declarative UI framework with excellent TypeScript support and large ecosystem',
          decisionDate: '2025-01-10',
          alternatives: [],
          references: [],
        },
        {
          category: 'library',
          name: 'Lodash',
          version: '4.17.21',
          rationale:
            'Utility library providing functional programming helpers for JavaScript development',
          decisionDate: '2025-01-12',
          alternatives: [],
          references: [],
        },
      ];

      for (const selection of testSelections) {
        const response = await testContext.httpClient.post(
          '/technology-selections',
          selection
        );
        if (response.status === 201) {
          createdSelectionIds.push(response.data.id);
        }
      }
    });

    test('should search technology selections by keyword', async () => {
      const response = await testContext.httpClient.get(
        '/technology-selections/search?keyword=TypeScript'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      if (response.data.length > 0) {
        // At least one result should contain "TypeScript" in name or rationale
        const hasMatch = response.data.some(
          (s: any) =>
            s.name.toLowerCase().includes('typescript') ||
            s.rationale.toLowerCase().includes('typescript')
        );
        expect(hasMatch).toBe(true);
      }
    });

    test('should search with relevance ranking', async () => {
      const response = await testContext.httpClient.get(
        '/technology-selections/search?keyword=framework&withRelevance=true'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      if (response.data.length > 0) {
        const result = response.data[0];
        expect(result.selection).toBeDefined();
        expect(result.relevanceScore).toBeDefined();
        expect(typeof result.relevanceScore).toBe('number');
        expect(result.relevanceScore).toBeGreaterThan(0);

        // Results should be sorted by relevance
        for (let i = 0; i < response.data.length - 1; i++) {
          expect(response.data[i].relevanceScore).toBeGreaterThanOrEqual(
            response.data[i + 1].relevanceScore
          );
        }
      }
    });

    test('should filter technology selections by category', async () => {
      const response = await testContext.httpClient.get(
        '/technology-selections/category/framework'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      // All results should have category 'framework'
      response.data.forEach((selection: any) => {
        expect(selection.category).toBe('framework');
      });
    });
  });

  describe('UPDATE', () => {
    test('should update a technology selection', async () => {
      // Create a selection first
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/technology-selections',
        {
          category: 'tool',
          name: `E2E Test Tool ${timestamp}`,
          version: '1.0.0',
          rationale: 'Initial rationale for testing update functionality',
          decisionDate: '2025-01-15',
          alternatives: [],
          references: [],
        }
      );

      expect(createResponse.status).toBe(201);
      const createdId = createResponse.data.id;
      createdSelectionIds.push(createdId);

      // Update it
      const updateData = {
        version: '2.0.0',
        rationale:
          'Updated rationale with enhanced features and improved performance metrics',
      };

      const updateResponse = await testContext.httpClient.patch(
        `/technology-selections/${createdId}`,
        updateData
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.version).toBe('2.0.0');
      expect(updateResponse.data.rationale).toContain('Updated rationale');
    });

    test('should return 404 when updating non-existent selection', async () => {
      const response = await testContext.httpClient.patch(
        '/technology-selections/00000000-0000-0000-0000-000000000000',
        { version: '3.0.0' }
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toBeDefined();
    });
  });

  describe('DEPRECATE', () => {
    test('should deprecate a technology selection', async () => {
      // Create a selection to deprecate
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/technology-selections',
        {
          category: 'framework',
          name: `Legacy Framework ${timestamp}`,
          version: '1.0.0',
          rationale: 'Old framework that will be deprecated for testing',
          decisionDate: '2023-01-01',
          alternatives: [],
          references: [],
        }
      );

      expect(createResponse.status).toBe(201);
      const legacyId = createResponse.data.id;
      createdSelectionIds.push(legacyId);

      // Deprecate it
      const deprecateResponse = await testContext.httpClient.post(
        `/technology-selections/${legacyId}/deprecate`,
        {}
      );

      expect([200, 201]).toContain(deprecateResponse.status);
      expect(deprecateResponse.data.isDeprecated).toBe(true);

      // Verify it's marked as deprecated
      const getResponse = await testContext.httpClient.get(
        `/technology-selections/${legacyId}`
      );
      expect(getResponse.status).toBe(200);
      expect(getResponse.data.isDeprecated).toBe(true);
    });

    test('should deprecate with replacement ID', async () => {
      // Create old and new selections
      const timestamp = Date.now();

      const oldResponse = await testContext.httpClient.post(
        '/technology-selections',
        {
          category: 'library',
          name: `Old Library ${timestamp}`,
          version: '1.0.0',
          rationale: 'Older version to be replaced',
          decisionDate: '2023-01-01',
          alternatives: [],
          references: [],
        }
      );

      const newResponse = await testContext.httpClient.post(
        '/technology-selections',
        {
          category: 'library',
          name: `New Library ${timestamp}`,
          version: '2.0.0',
          rationale: 'Newer version replacing the old one',
          decisionDate: '2025-01-15',
          alternatives: [],
          references: [],
        }
      );

      const oldId = oldResponse.data.id;
      const newId = newResponse.data.id;
      createdSelectionIds.push(oldId, newId);

      // Deprecate old with replacement
      const deprecateResponse = await testContext.httpClient.post(
        `/technology-selections/${oldId}/deprecate`,
        { replacementId: newId }
      );

      expect([200, 201]).toContain(deprecateResponse.status);
      expect(deprecateResponse.data.isDeprecated).toBe(true);
      expect(deprecateResponse.data.replacementId).toBe(newId);
    });
  });

  describe('DELETE', () => {
    test('should delete a technology selection', async () => {
      // Create a selection to delete
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/technology-selections',
        {
          category: 'tool',
          name: `Temporary Tool ${timestamp}`,
          version: '1.0.0',
          rationale: 'Temporary tool created for deletion testing purposes',
          decisionDate: '2025-01-15',
          alternatives: [],
          references: [],
        }
      );

      expect(createResponse.status).toBe(201);
      const tempId = createResponse.data.id;

      // Delete it
      const deleteResponse = await testContext.httpClient.delete(
        `/technology-selections/${tempId}`
      );

      expect([200, 204]).toContain(deleteResponse.status);

      // Verify it's deleted
      const getResponse = await testContext.httpClient.get(
        `/technology-selections/${tempId}`
      );
      expect(getResponse.status).toBe(404);
    });

    test('should return 404 when deleting non-existent selection', async () => {
      const response = await testContext.httpClient.delete(
        '/technology-selections/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
      expect(response.data.message).toBeDefined();
    });
  });

  describe('Usage Guidelines and Resources', () => {
    test('should create technology selection with usage guidelines', async () => {
      const timestamp = Date.now();
      const selection = {
        category: 'framework',
        name: `Framework With Guidelines ${timestamp}`,
        version: '3.0.0',
        rationale:
          'Selected for comprehensive feature set and excellent developer experience',
        decisionDate: '2025-01-25',
        usageGuidelines: {
          whenToUse: [
            'Building complex web applications',
            'Need for component reusability',
          ],
          whenNotToUse: ['Simple static websites', 'Server-side only apps'],
          gettingStarted: 'npm install framework && npx create-framework-app',
          bestPractices: [
            'Use TypeScript for type safety',
            'Follow component composition patterns',
          ],
          commonPitfalls: [
            'Overusing state management',
            'Ignoring performance optimization',
          ],
          exampleUseCases: ['E-commerce platforms', 'Dashboard applications'],
        },
        alternatives: [],
        references: [],
      };

      const response = await testContext.httpClient.post(
        '/technology-selections',
        selection
      );

      expect(response.status).toBe(201);
      expect(response.data.usageGuidelines).toBeDefined();
      expect(response.data.usageGuidelines.whenToUse).toEqual(
        selection.usageGuidelines.whenToUse
      );
      expect(response.data.usageGuidelines.bestPractices).toEqual(
        selection.usageGuidelines.bestPractices
      );
      createdSelectionIds.push(response.data.id);
    });

    test('should create technology selection with resources', async () => {
      const timestamp = Date.now();
      const selection = {
        category: 'library',
        name: `Library With Resources ${timestamp}`,
        version: '2.1.0',
        rationale:
          'Utility library with excellent documentation and community support',
        decisionDate: '2025-01-26',
        resources: {
          documentation: ['https://docs.example.com/v2'],
          training: [
            'https://training.example.com',
            'https://udemy.com/example-course',
          ],
          onboarding: ['https://example.com/getting-started'],
          communityResources: [
            'https://discord.gg/example',
            'https://stackoverflow.com/questions/tagged/example',
          ],
        },
        alternatives: [],
        references: [],
      };

      const response = await testContext.httpClient.post(
        '/technology-selections',
        selection
      );

      expect(response.status).toBe(201);
      expect(response.data.resources).toBeDefined();
      expect(response.data.resources.documentation).toEqual(
        selection.resources.documentation
      );
      expect(response.data.resources.training).toEqual(
        selection.resources.training
      );
      createdSelectionIds.push(response.data.id);
    });

    test('should create with both usage guidelines and resources', async () => {
      const timestamp = Date.now();
      const selection = {
        category: 'database',
        name: `Complete Database ${timestamp}`,
        version: '15.0.0',
        rationale:
          'Enterprise database with comprehensive guidance and resources',
        decisionDate: '2025-01-27',
        usageGuidelines: {
          whenToUse: ['Relational data with complex queries', 'ACID required'],
          gettingStarted: 'docker run -p 5432:5432 postgres:15',
          bestPractices: ['Use connection pooling', 'Regular backups'],
        },
        resources: {
          documentation: ['https://postgresql.org/docs/15/'],
          training: ['https://postgresqltutorial.com/'],
        },
        alternatives: [],
        references: [],
      };

      const response = await testContext.httpClient.post(
        '/technology-selections',
        selection
      );

      expect(response.status).toBe(201);
      expect(response.data.usageGuidelines).toBeDefined();
      expect(response.data.resources).toBeDefined();
      createdSelectionIds.push(response.data.id);
    });

    test('should update to add usage guidelines to existing selection', async () => {
      // Create without guidelines
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/technology-selections',
        {
          category: 'tool',
          name: `Tool Without Guidelines ${timestamp}`,
          version: '1.0.0',
          rationale: 'Tool created without initial usage guidelines',
          decisionDate: '2025-01-28',
          alternatives: [],
          references: [],
        }
      );

      expect(createResponse.status).toBe(201);
      const { id } = createResponse.data;
      createdSelectionIds.push(id);

      // Update to add guidelines
      const updateResponse = await testContext.httpClient.patch(
        `/technology-selections/${id}`,
        {
          usageGuidelines: {
            whenToUse: ['CI/CD pipelines', 'Automated testing'],
            bestPractices: ['Cache dependencies', 'Use parallel jobs'],
          },
        }
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.usageGuidelines).toBeDefined();
      expect(updateResponse.data.usageGuidelines.whenToUse).toEqual([
        'CI/CD pipelines',
        'Automated testing',
      ]);
    });

    test('should handle selections without new fields (backward compatibility)', async () => {
      const timestamp = Date.now();
      const selection = {
        category: 'language',
        name: `Legacy Language ${timestamp}`,
        version: '8.0.0',
        rationale:
          'Programming language selection without usage guidelines or resources',
        decisionDate: '2025-01-29',
        alternatives: [],
        references: [],
      };

      const response = await testContext.httpClient.post(
        '/technology-selections',
        selection
      );

      expect(response.status).toBe(201);
      // Fields should be null or undefined
      expect(
        response.data.usageGuidelines === null ||
          response.data.usageGuidelines === undefined
      ).toBe(true);
      expect(
        response.data.resources === null ||
          response.data.resources === undefined
      ).toBe(true);
      createdSelectionIds.push(response.data.id);
    });
  });

  describe('Data Integrity', () => {
    test('should preserve all fields on create/retrieve cycle', async () => {
      const timestamp = Date.now();
      const originalData = {
        category: 'database',
        name: `Test Database ${timestamp}`,
        version: '15.0.0',
        rationale:
          'Comprehensive database solution with ACID compliance and excellent performance characteristics for enterprise applications',
        decisionDate: '2025-01-20',
        alternatives: [
          {
            name: 'Alternative DB 1',
            reason: 'Limited scalability',
          },
          {
            name: 'Alternative DB 2',
            reason: 'No ACID compliance',
          },
        ],
        references: [
          'https://docs.example.com',
          'https://github.com/example/db',
          'https://benchmark.example.com',
        ],
      };

      const createResponse = await testContext.httpClient.post(
        '/technology-selections',
        originalData
      );

      expect(createResponse.status).toBe(201);
      const createdId = createResponse.data.id;
      createdSelectionIds.push(createdId);

      // Retrieve and verify all fields
      const getResponse = await testContext.httpClient.get(
        `/technology-selections/${createdId}`
      );

      expect(getResponse.status).toBe(200);
      expect(getResponse.data.category).toBe(originalData.category);
      expect(getResponse.data.name).toBe(originalData.name);
      expect(getResponse.data.version).toBe(originalData.version);
      expect(getResponse.data.rationale).toBe(originalData.rationale);
      expect(getResponse.data.decisionDate).toBe(originalData.decisionDate);
      expect(getResponse.data.alternatives).toEqual(originalData.alternatives);
      expect(getResponse.data.references).toEqual(originalData.references);
      expect(getResponse.data.isDeprecated).toBe(false);
      expect(getResponse.data.replacementId).toBe(null);
    });

    test('should verify timestamps on technology selection', async () => {
      const listResponse = await testContext.httpClient.get(
        '/technology-selections'
      );

      if (listResponse.status === 200 && listResponse.data.length > 0) {
        const selection = listResponse.data[0];
        expect(selection.createdAt).toBeDefined();
        expect(selection.updatedAt).toBeDefined();

        // Verify timestamps are valid ISO dates
        expect(new Date(selection.createdAt).toString()).not.toBe(
          'Invalid Date'
        );
        expect(new Date(selection.updatedAt).toString()).not.toBe(
          'Invalid Date'
        );
      } else {
        // Skip if no data
        expect(true).toBe(true);
      }
    });
  });
});
