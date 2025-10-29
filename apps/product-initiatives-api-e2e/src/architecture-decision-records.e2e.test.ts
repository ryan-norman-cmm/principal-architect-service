/**
 * E2E Tests for Architecture Decision Records (ADRs) CRUD and Search
 *
 * These tests validate the ADR API endpoints:
 * - POST /architecture-decision-records - Create ADR
 * - GET /architecture-decision-records - List all ADRs
 * - GET /architecture-decision-records/search - Search with keyword and relevance
 * - GET /architecture-decision-records/:id - Retrieve single ADR
 * - PATCH /architecture-decision-records/:id - Update ADR
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  clearADRs,
  type TestContext,
} from './helpers/test-utils';

describe('Architecture Decision Records E2E', () => {
  let testContext: TestContext;
  let createdADRIds: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
    // Clear all existing ADRs to ensure clean test state
    await clearADRs(testContext);
  });

  afterAll(async () => {
    // Cleanup created test data
    for (const id of createdADRIds) {
      try {
        await testContext.httpClient.delete(
          `/architecture-decision-records/${id}`
        );
      } catch {
        // Ignore cleanup errors
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('CREATE ADR', () => {
    test('should create an ADR with valid data', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR for Microservices Architecture ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Scalability', 'Team autonomy', 'Faster delivery'],
          strategicAlignment: [
            'Cloud-first strategy',
            'API-driven architecture',
          ],
          owner: '@tech-lead-e2e',
          priority: 'HIGH',
          description:
            'This ADR documents the decision to adopt microservices architecture for our platform to enable independent scaling and team autonomy',
        },
        problemStatement: {
          need: 'Need to scale development teams independently without blocking each other',
          challenge:
            'Current monolithic architecture limits team velocity and deployment flexibility significantly',
          decisionRequired: 'Should we migrate to microservices architecture',
          successCriteria: {
            teamVelocity: 'Increase deployment frequency by 3x',
            scalability: 'Independently scale services based on load',
          },
          constraints: {
            budget: 'Must complete migration within 6 months',
            skills: 'Team needs training on distributed systems',
          },
        },
        options: [
          {
            name: 'Microservices Architecture',
            overview:
              'Decompose monolith into independently deployable services',
            keyBenefits: [
              'Independent scaling',
              'Technology flexibility',
              'Team autonomy',
            ],
            keyRisks: [
              'Increased operational complexity',
              'Distributed system challenges',
            ],
          },
          {
            name: 'Modular Monolith',
            overview:
              'Refactor existing monolith into well-defined modules with clear boundaries',
            keyBenefits: [
              'Simpler deployment',
              'Lower operational overhead',
              'Easier debugging',
            ],
            keyRisks: [
              'Limited independent scaling',
              'Still shares deployment lifecycle',
            ],
          },
        ],
        tags: ['architecture', 'backend', 'e2e-test'],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(201);
      expect(response.data).toBeDefined();
      expect(response.data.id).toBeDefined();
      expect(response.data.adrId).toMatch(/^ADR-\d{4}-\d{3}$/);
      expect(response.data.title).toBe(adr.title);
      expect(response.data.status).toBe('draft');
      expect(response.data.overview.businessDrivers).toHaveLength(3);
      expect(response.data.options).toHaveLength(2);
      expect(response.data.createdAt).toBeDefined();
      expect(response.data.updatedAt).toBeDefined();

      createdADRIds.push(response.data.id);
    });

    test('should reject ADR with title too short', async () => {
      const adr = {
        title: 'Short',
        overview: {
          businessDrivers: ['Driver'],
          strategicAlignment: ['Strategy'],
          owner: '@owner',
          priority: 'HIGH',
          description: 'A'.repeat(50),
        },
        problemStatement: {
          need: 'A'.repeat(30),
          challenge: 'B'.repeat(30),
          decisionRequired: 'C'.repeat(10),
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            name: 'Opt1',
            overview: 'A'.repeat(20),
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
          {
            name: 'Opt2',
            overview: 'B'.repeat(20),
            keyBenefits: ['Benefit 2'],
            keyRisks: ['Risk 2'],
          },
        ],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toContain('Validation failed');
    });

    test('should reject ADR with fewer than 2 options', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR Single Option ${timestamp}`,
        overview: {
          businessDrivers: ['Driver'],
          strategicAlignment: ['Strategy'],
          owner: '@owner',
          priority: 'HIGH',
          description: 'A'.repeat(50),
        },
        problemStatement: {
          need: 'A'.repeat(30),
          challenge: 'B'.repeat(30),
          decisionRequired: 'C'.repeat(10),
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            name: 'Only Option',
            overview: 'A'.repeat(20),
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(400);
      expect(response.data.message).toContain('Validation failed');
    });
  });

  describe('LIST ADRs', () => {
    test('should retrieve all ADRs', async () => {
      const response = await testContext.httpClient.get(
        '/architecture-decision-records'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);

      // Verify structure of first ADR
      const firstADR = response.data[0];
      expect(firstADR.id).toBeDefined();
      expect(firstADR.adrId).toBeDefined();
      expect(firstADR.title).toBeDefined();
      expect(firstADR.status).toBeDefined();
      expect(firstADR.overview).toBeDefined();
      expect(firstADR.problemStatement).toBeDefined();
      expect(firstADR.options).toBeDefined();
    });

    test('should filter ADRs by status', async () => {
      const response = await testContext.httpClient.get(
        '/architecture-decision-records?status=draft'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      // All returned ADRs should have draft status
      response.data.forEach((adr: { status: string }) => {
        expect(adr.status).toBe('draft');
      });
    });

    test('should filter ADRs by year', async () => {
      const currentYear = new Date().getFullYear();
      const response = await testContext.httpClient.get(
        `/architecture-decision-records?year=${currentYear}`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      // All returned ADRs should have adrId from current year
      response.data.forEach((adr: { adrId: string }) => {
        expect(adr.adrId).toMatch(new RegExp(`^ADR-${currentYear}-\\d{3}$`));
      });
    });
  });

  describe('GET Single ADR', () => {
    test('should retrieve a single ADR by ID', async () => {
      // First create an ADR
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/architecture-decision-records',
        {
          title: `E2E Test Single Retrieve ${timestamp}`,
          overview: {
            businessDrivers: ['Driver'],
            strategicAlignment: ['Strategy'],
            owner: '@owner',
            priority: 'MEDIUM',
            description: 'A'.repeat(50),
          },
          problemStatement: {
            need: 'A'.repeat(30),
            challenge: 'B'.repeat(30),
            decisionRequired: 'C'.repeat(10),
            successCriteria: {},
            constraints: {},
          },
          options: [
            {
              name: 'Option A',
              overview: 'A'.repeat(20),
              keyBenefits: ['Benefit 1'],
              keyRisks: ['Risk 1'],
            },
            {
              name: 'Option B',
              overview: 'B'.repeat(20),
              keyBenefits: ['Benefit 2'],
              keyRisks: ['Risk 2'],
            },
          ],
        }
      );

      const createdId = createResponse.data.id;
      createdADRIds.push(createdId);

      // Retrieve the ADR
      const response = await testContext.httpClient.get(
        `/architecture-decision-records/${createdId}`
      );

      expect(response.status).toBe(200);
      expect(response.data.id).toBe(createdId);
      expect(response.data.title).toContain('E2E Test Single Retrieve');
    });

    test('should return 404 for non-existent ADR', async () => {
      const response = await testContext.httpClient.get(
        '/architecture-decision-records/00000000-0000-0000-0000-000000000000'
      );

      expect(response.status).toBe(404);
    });
  });

  describe('UPDATE ADR', () => {
    test('should update ADR title', async () => {
      // Create an ADR
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/architecture-decision-records',
        {
          title: `E2E Test Update Title ${timestamp}`,
          overview: {
            businessDrivers: ['Driver'],
            strategicAlignment: ['Strategy'],
            owner: '@owner',
            priority: 'LOW',
            description: 'A'.repeat(50),
          },
          problemStatement: {
            need: 'A'.repeat(30),
            challenge: 'B'.repeat(30),
            decisionRequired: 'C'.repeat(10),
            successCriteria: {},
            constraints: {},
          },
          options: [
            {
              name: 'Option A',
              overview: 'A'.repeat(20),
              keyBenefits: ['Benefit 1'],
              keyRisks: ['Risk 1'],
            },
            {
              name: 'Option B',
              overview: 'B'.repeat(20),
              keyBenefits: ['Benefit 2'],
              keyRisks: ['Risk 2'],
            },
          ],
        }
      );

      const createdId = createResponse.data.id;
      createdADRIds.push(createdId);

      // Update the title
      const newTitle = `E2E Test Updated Title ${timestamp}`;
      const updateResponse = await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { title: newTitle }
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.title).toBe(newTitle);
      expect(updateResponse.data.id).toBe(createdId);
    });

    test('should transition status from draft to under_review', async () => {
      // Create a draft ADR
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/architecture-decision-records',
        {
          title: `E2E Test Status Transition ${timestamp}`,
          status: 'draft',
          overview: {
            businessDrivers: ['Driver'],
            strategicAlignment: ['Strategy'],
            owner: '@owner',
            priority: 'HIGH',
            description: 'A'.repeat(50),
          },
          problemStatement: {
            need: 'A'.repeat(30),
            challenge: 'B'.repeat(30),
            decisionRequired: 'C'.repeat(10),
            successCriteria: {},
            constraints: {},
          },
          options: [
            {
              name: 'Option A',
              overview: 'A'.repeat(20),
              keyBenefits: ['Benefit 1'],
              keyRisks: ['Risk 1'],
            },
            {
              name: 'Option B',
              overview: 'B'.repeat(20),
              keyBenefits: ['Benefit 2'],
              keyRisks: ['Risk 2'],
            },
          ],
        }
      );

      const createdId = createResponse.data.id;
      createdADRIds.push(createdId);

      // Transition to under_review
      const updateResponse = await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'under_review' }
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.status).toBe('under_review');
    });

    test('should reject invalid status transition', async () => {
      // Create a draft ADR
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/architecture-decision-records',
        {
          title: `E2E Test Invalid Transition ${timestamp}`,
          status: 'draft',
          overview: {
            businessDrivers: ['Driver'],
            strategicAlignment: ['Strategy'],
            owner: '@owner',
            priority: 'MEDIUM',
            description: 'A'.repeat(50),
          },
          problemStatement: {
            need: 'A'.repeat(30),
            challenge: 'B'.repeat(30),
            decisionRequired: 'C'.repeat(10),
            successCriteria: {},
            constraints: {},
          },
          options: [
            {
              name: 'Option A',
              overview: 'A'.repeat(20),
              keyBenefits: ['Benefit 1'],
              keyRisks: ['Risk 1'],
            },
            {
              name: 'Option B',
              overview: 'B'.repeat(20),
              keyBenefits: ['Benefit 2'],
              keyRisks: ['Risk 2'],
            },
          ],
        }
      );

      const createdId = createResponse.data.id;
      createdADRIds.push(createdId);

      // Try to transition directly from draft to approved (invalid)
      const updateResponse = await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'approved' }
      );

      expect(updateResponse.status).toBe(400);
      expect(updateResponse.data.message).toContain(
        'Invalid status transition'
      );
    });

    test('should provide detailed error when trying to move APPROVED to DRAFT', async () => {
      // Create an ADR and move it to approved status
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/architecture-decision-records',
        {
          title: `E2E Test Approved to Draft Error ${timestamp}`,
          status: 'draft',
          overview: {
            businessDrivers: ['Driver'],
            strategicAlignment: ['Strategy'],
            owner: '@owner',
            priority: 'HIGH',
            description: 'A'.repeat(50),
          },
          problemStatement: {
            need: 'A'.repeat(30),
            challenge: 'B'.repeat(30),
            decisionRequired: 'C'.repeat(10),
            successCriteria: {},
            constraints: {},
          },
          options: [
            {
              name: 'Option A',
              overview: 'A'.repeat(20),
              keyBenefits: ['Benefit 1'],
              keyRisks: ['Risk 1'],
            },
            {
              name: 'Option B',
              overview: 'B'.repeat(20),
              keyBenefits: ['Benefit 2'],
              keyRisks: ['Risk 2'],
            },
          ],
        }
      );

      const createdId = createResponse.data.id;
      createdADRIds.push(createdId);

      // Move to under_review first
      await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'under_review' }
      );

      // Then move to approved
      await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'approved' }
      );

      // Try to move back to draft (should fail with detailed message)
      const errorResponse = await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'draft' }
      );

      expect(errorResponse.status).toBe(400);
      expect(errorResponse.data.message).toContain('Invalid status transition');
      expect(errorResponse.data.message).toContain('approved');
      expect(errorResponse.data.message).toContain('draft');
      expect(errorResponse.data.message).toContain(
        'Valid transitions from "approved"'
      );
      expect(errorResponse.data.message).toContain('superseded');
      expect(errorResponse.data.message).toContain('Status transition rules');
      expect(errorResponse.data.message).toContain(
        'APPROVED → SUPERSEDED (terminal state, cannot revert to draft)'
      );
    });

    test('should successfully transition from APPROVED to SUPERSEDED', async () => {
      // Create an ADR and move it to approved status
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/architecture-decision-records',
        {
          title: `E2E Test Approved to Superseded ${timestamp}`,
          status: 'draft',
          overview: {
            businessDrivers: ['Driver'],
            strategicAlignment: ['Strategy'],
            owner: '@owner',
            priority: 'MEDIUM',
            description: 'A'.repeat(50),
          },
          problemStatement: {
            need: 'A'.repeat(30),
            challenge: 'B'.repeat(30),
            decisionRequired: 'C'.repeat(10),
            successCriteria: {},
            constraints: {},
          },
          options: [
            {
              name: 'Option A',
              overview: 'A'.repeat(20),
              keyBenefits: ['Benefit 1'],
              keyRisks: ['Risk 1'],
            },
            {
              name: 'Option B',
              overview: 'B'.repeat(20),
              keyBenefits: ['Benefit 2'],
              keyRisks: ['Risk 2'],
            },
          ],
        }
      );

      const createdId = createResponse.data.id;
      createdADRIds.push(createdId);

      // Move to under_review
      await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'under_review' }
      );

      // Move to approved
      await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'approved' }
      );

      // Move to superseded (valid transition)
      const updateResponse = await testContext.httpClient.patch(
        `/architecture-decision-records/${createdId}`,
        { status: 'superseded', supersededBy: 'ADR-2025-999' }
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.status).toBe('superseded');
      expect(updateResponse.data.supersededBy).toBe('ADR-2025-999');
    });
  });

  describe('SEARCH ADRs', () => {
    test('should search ADRs by keyword', async () => {
      const response = await testContext.httpClient.get(
        '/architecture-decision-records/search?keyword=microservices'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      // Verify results contain the keyword
      response.data.forEach((adr: { title: string }) => {
        const lowerTitle = adr.title.toLowerCase();
        expect(lowerTitle).toContain('microservices');
      });
    });

    test('should search ADRs with relevance scoring', async () => {
      const response = await testContext.httpClient.get(
        '/architecture-decision-records/search?keyword=architecture&withRelevance=true'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      if (response.data.length > 0) {
        // Verify relevance structure
        const firstResult = response.data[0];
        expect(firstResult.adr).toBeDefined();
        expect(firstResult.relevanceScore).toBeDefined();
        expect(typeof firstResult.relevanceScore).toBe('number');
        expect(firstResult.relevanceScore).toBeGreaterThan(0);

        // Verify results are sorted by relevance (descending)
        for (let i = 1; i < response.data.length; i++) {
          expect(response.data[i - 1].relevanceScore).toBeGreaterThanOrEqual(
            response.data[i].relevanceScore
          );
        }
      }
    });

    test('should return empty array for non-matching search', async () => {
      const response = await testContext.httpClient.get(
        '/architecture-decision-records/search?keyword=xyznonexistentkeyword123'
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data).toHaveLength(0);
    });
  });

  describe('ADR Lifecycle', () => {
    test('should complete full ADR lifecycle: draft -> review -> approved', async () => {
      const timestamp = Date.now();

      // 1. Create draft ADR
      const createResponse = await testContext.httpClient.post(
        '/architecture-decision-records',
        {
          title: `E2E Test Full Lifecycle ${timestamp}`,
          status: 'draft',
          overview: {
            businessDrivers: ['Cost reduction', 'Performance'],
            strategicAlignment: ['Cloud migration'],
            owner: '@architect-e2e',
            priority: 'CRITICAL',
            description:
              'Testing the complete lifecycle of an ADR from creation through approval process',
          },
          problemStatement: {
            need: 'Need to validate the complete ADR workflow in our system',
            challenge:
              'Ensure all status transitions work correctly in production',
            decisionRequired: 'Implement proper ADR workflow',
            successCriteria: {
              workflow: 'All transitions work as expected',
            },
            constraints: {
              time: 'Must be completed in current sprint',
            },
          },
          options: [
            {
              name: 'Manual Review Process',
              overview: 'Use manual ARB reviews for all decisions',
              keyBenefits: ['High quality', 'Thorough review'],
              keyRisks: ['Slow process', 'Bottleneck'],
            },
            {
              name: 'Automated Review',
              overview: 'Automate review process with checklist',
              keyBenefits: ['Fast', 'Consistent'],
              keyRisks: ['May miss edge cases'],
            },
          ],
        }
      );

      expect(createResponse.data.status).toBe('draft');
      const adrId = createResponse.data.id;
      createdADRIds.push(adrId);

      // 2. Transition to under_review
      const reviewResponse = await testContext.httpClient.patch(
        `/architecture-decision-records/${adrId}`,
        { status: 'under_review' }
      );

      expect(reviewResponse.data.status).toBe('under_review');

      // 3. Transition to approved
      const approveResponse = await testContext.httpClient.patch(
        `/architecture-decision-records/${adrId}`,
        { status: 'approved' }
      );

      expect(approveResponse.data.status).toBe('approved');

      // 4. Verify final state
      const finalResponse = await testContext.httpClient.get(
        `/architecture-decision-records/${adrId}`
      );

      expect(finalResponse.data.status).toBe('approved');
      expect(finalResponse.data.id).toBe(adrId);
    });
  });
});
