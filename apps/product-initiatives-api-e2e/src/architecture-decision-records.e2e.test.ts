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

  describe('ADR OPTIONS DIAGRAMS (T026-T032)', () => {
    test('T026: should create ADR with 0 diagrams (backward compatibility)', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR No Diagrams ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Test Driver'],
          strategicAlignment: ['Test Strategy'],
          owner: '@test-owner',
          priority: 'MEDIUM',
          description:
            'Test ADR without diagrams to verify backward compatibility',
        },
        problemStatement: {
          need: 'Need to verify backward compatibility',
          challenge: 'Ensure old ADRs without diagrams still work',
          decisionRequired: 'Test decision',
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Test option without diagrams',
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Another test option',
            keyBenefits: ['Benefit 2'],
            keyRisks: ['Risk 2'],
          },
        ],
        tags: ['e2e', 'no-diagrams'],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(201);
      expect(response.data.options[0].diagrams).toBeUndefined();
      createdADRIds.push(response.data.id);
    });

    test('T027: should create ADR with 1 diagram (full-width rendering)', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR 1 Diagram ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Test Driver'],
          strategicAlignment: ['Test Strategy'],
          owner: '@test-owner',
          priority: 'HIGH',
          description: 'Test ADR with single diagram for full-width rendering',
        },
        problemStatement: {
          need: 'Need to test single diagram rendering',
          challenge: 'Ensure single diagrams display at full width',
          decisionRequired: 'Test decision',
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Option with single diagram',
            diagrams: [
              {
                title: 'System Context Diagram',
                description:
                  'High-level architecture showing system boundaries and external actors',
                diagramType: 'system_c4',
                mermaidSyntax:
                  'graph TD\n  User[User]-->System[Our System]\n  System-->DB[Database]',
              },
            ],
            keyBenefits: ['Clear visualization'],
            keyRisks: ['May be too simple'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Alternative without diagram',
            keyBenefits: ['Simpler'],
            keyRisks: ['Less clear'],
          },
        ],
        tags: ['e2e', '1-diagram'],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(201);
      expect(response.data.options[0].diagrams).toHaveLength(1);
      expect(response.data.options[0].diagrams[0].title).toBe(
        'System Context Diagram'
      );
      expect(response.data.options[0].diagrams[0].diagramType).toBe(
        'system_c4'
      );
      createdADRIds.push(response.data.id);
    });

    test('T028: should create ADR with 2 diagrams (2-column layout)', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR 2 Diagrams ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Test Driver'],
          strategicAlignment: ['Test Strategy'],
          owner: '@test-owner',
          priority: 'HIGH',
          description:
            'Test ADR with 2 diagrams for 2-column layout verification',
        },
        problemStatement: {
          need: 'Need to test 2-column diagram layout',
          challenge: 'Ensure 2 diagrams render side by side',
          decisionRequired: 'Test decision',
        },
        options: [
          {
            optionIndex: 1,
            name: 'Microservices Option',
            overview: 'Microservices architecture with multiple diagrams',
            diagrams: [
              {
                title: 'System Context',
                description: 'Overall system boundaries',
                diagramType: 'system_c4',
                mermaidSyntax: 'graph TD\n  A[User]-->B[System]',
              },
              {
                title: 'Container Diagram',
                description: 'Services and containers',
                diagramType: 'container_c4',
                mermaidSyntax:
                  'graph TD\n  API[API Gateway]-->Auth[Auth Service]\n  API-->Data[Data Service]',
              },
            ],
            keyBenefits: ['Scalable', 'Flexible'],
            keyRisks: ['Complex', 'Distributed'],
          },
          {
            optionIndex: 2,
            name: 'Monolith Option',
            overview: 'Traditional monolithic approach',
            keyBenefits: ['Simple'],
            keyRisks: ['Limited scalability'],
          },
        ],
        tags: ['e2e', '2-diagrams'],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(201);
      expect(response.data.options[0].diagrams).toHaveLength(2);
      expect(response.data.options[0].diagrams[0].diagramType).toBe(
        'system_c4'
      );
      expect(response.data.options[0].diagrams[1].diagramType).toBe(
        'container_c4'
      );
      createdADRIds.push(response.data.id);
    });

    test('T029: should create ADR with 3 diagrams (2-column + full-width)', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR 3 Diagrams ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Test Driver'],
          strategicAlignment: ['Test Strategy'],
          owner: '@test-owner',
          priority: 'HIGH',
          description: 'Test ADR with 3 diagrams for mixed layout verification',
        },
        problemStatement: {
          need: 'Need to test mixed layout (2-column + full-width)',
          challenge: 'Ensure 3 diagrams render with proper layout strategy',
          decisionRequired: 'Test decision',
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option with 3 Diagrams',
            overview: 'Comprehensive architecture visualization',
            diagrams: [
              {
                title: 'System Context',
                description: 'High-level view',
                diagramType: 'system_c4',
                mermaidSyntax: 'graph TD\n  A-->B',
              },
              {
                title: 'Container View',
                description: 'Container-level architecture',
                diagramType: 'container_c4',
                mermaidSyntax: 'graph TD\n  C-->D',
              },
              {
                title: 'Sequence Flow',
                description: 'Detailed interaction flow',
                diagramType: 'sequence',
                mermaidSyntax:
                  'sequenceDiagram\n  A->>B: Request\n  B->>A: Response',
              },
            ],
            keyBenefits: ['Comprehensive documentation'],
            keyRisks: ['May be too detailed'],
          },
          {
            optionIndex: 2,
            name: 'Simple Option',
            overview: 'Minimal documentation',
            keyBenefits: ['Quick to understand'],
            keyRisks: ['Missing details'],
          },
        ],
        tags: ['e2e', '3-diagrams'],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(201);
      expect(response.data.options[0].diagrams).toHaveLength(3);
      createdADRIds.push(response.data.id);
    });

    test('T030: should create ADR with 4 diagrams (2 sections of 2-column)', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR 4 Diagrams ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Test Driver'],
          strategicAlignment: ['Test Strategy'],
          owner: '@test-owner',
          priority: 'HIGH',
          description: 'Test ADR with maximum 4 diagrams for full layout test',
        },
        problemStatement: {
          need: 'Need to test maximum diagram count',
          challenge:
            'Ensure 4 diagrams render in 2 sections of 2-column layout',
          decisionRequired: 'Test decision',
        },
        options: [
          {
            optionIndex: 1,
            name: 'Comprehensive Option',
            overview: 'Full architectural documentation',
            diagrams: [
              {
                title: 'System Context',
                description: 'Highest level view',
                diagramType: 'system_c4',
                mermaidSyntax: 'graph TD\n  A-->B',
              },
              {
                title: 'Container Diagram',
                description: 'Container-level view',
                diagramType: 'container_c4',
                mermaidSyntax: 'graph TD\n  C-->D',
              },
              {
                title: 'Component Diagram',
                description: 'Component-level details',
                diagramType: 'component_c4',
                mermaidSyntax: 'graph TD\n  E-->F',
              },
              {
                title: 'Workflow Diagram',
                description: 'Process flow',
                diagramType: 'workflow',
                mermaidSyntax: 'graph LR\n  Start-->Process-->End',
              },
            ],
            keyBenefits: ['Complete documentation', 'All perspectives covered'],
            keyRisks: ['Information overload'],
          },
          {
            optionIndex: 2,
            name: 'Minimal Option',
            overview: 'Basic approach',
            keyBenefits: ['Simple'],
            keyRisks: ['Incomplete'],
          },
        ],
        tags: ['e2e', '4-diagrams', 'max-diagrams'],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(201);
      expect(response.data.options[0].diagrams).toHaveLength(4);
      expect(response.data.options[0].diagrams[0].diagramType).toBe(
        'system_c4'
      );
      expect(response.data.options[0].diagrams[3].diagramType).toBe('workflow');
      createdADRIds.push(response.data.id);
    });

    test('T031: should reject ADR with 5 diagrams (validation error)', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR 5 Diagrams ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Test Driver'],
          strategicAlignment: ['Test Strategy'],
          owner: '@test-owner',
          priority: 'HIGH',
          description: 'Test ADR with too many diagrams to verify validation',
        },
        problemStatement: {
          need: 'Need to test diagram limit validation',
          challenge: 'Ensure system rejects more than 4 diagrams',
          decisionRequired: 'Test decision',
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option with Too Many Diagrams',
            overview: 'This should fail validation',
            diagrams: [
              {
                title: 'Diagram 1',
                description: 'First diagram',
                diagramType: 'system_c4',
                mermaidSyntax: 'graph TD\n  A-->B',
              },
              {
                title: 'Diagram 2',
                description: 'Second diagram',
                diagramType: 'container_c4',
                mermaidSyntax: 'graph TD\n  C-->D',
              },
              {
                title: 'Diagram 3',
                description: 'Third diagram',
                diagramType: 'component_c4',
                mermaidSyntax: 'graph TD\n  E-->F',
              },
              {
                title: 'Diagram 4',
                description: 'Fourth diagram',
                diagramType: 'sequence',
                mermaidSyntax: 'sequenceDiagram\n  A->>B: Call',
              },
              {
                title: 'Diagram 5',
                description: 'Fifth diagram (should fail)',
                diagramType: 'workflow',
                mermaidSyntax: 'graph TD\n  G-->H',
              },
            ],
            keyBenefits: ['Too many benefits'],
            keyRisks: ['Should fail validation'],
          },
          {
            optionIndex: 2,
            name: 'Valid Option',
            overview: 'This option is valid',
            keyBenefits: ['Valid'],
            keyRisks: ['None'],
          },
        ],
        tags: ['e2e', '5-diagrams', 'should-fail'],
      };

      try {
        await testContext.httpClient.post(
          '/architecture-decision-records',
          adr
        );
        throw new Error('Expected request to fail but it succeeded');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toContain('maximum of 4 diagrams');
      }
    });

    test('T032: should create ADR with Miro links', async () => {
      const timestamp = Date.now();
      const adr = {
        title: `E2E Test ADR with Miro Links ${timestamp}`,
        status: 'draft',
        overview: {
          businessDrivers: ['Test Driver'],
          strategicAlignment: ['Test Strategy'],
          owner: '@test-owner',
          priority: 'HIGH',
          description:
            'Test ADR with Miro links for clickable link verification',
        },
        problemStatement: {
          need: 'Need to test Miro link rendering',
          challenge: 'Ensure Miro links are preserved and clickable',
          decisionRequired: 'Test decision',
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option with Miro Links',
            overview: 'Architecture with editable Miro boards',
            diagrams: [
              {
                title: 'System Architecture',
                description:
                  'Overall system design with interactive Miro board',
                diagramType: 'system_c4',
                mermaidSyntax: 'graph TD\n  User-->System-->DB',
                miroLink: 'https://miro.com/app/board/o9J_system-architecture',
              },
              {
                title: 'Data Flow',
                description: 'Data flow diagram with editable version',
                diagramType: 'workflow',
                mermaidSyntax: 'graph LR\n  Input-->Process-->Output',
                miroLink: 'https://miro.com/app/board/o9J_data-flow-diagram',
              },
            ],
            keyBenefits: ['Interactive diagrams', 'Easy to edit'],
            keyRisks: ['Requires Miro access'],
          },
          {
            optionIndex: 2,
            name: 'Option without Miro',
            overview: 'Static diagrams only',
            keyBenefits: ['No external dependencies'],
            keyRisks: ['Harder to collaborate'],
          },
        ],
        tags: ['e2e', 'miro-links'],
      };

      const response = await testContext.httpClient.post(
        '/architecture-decision-records',
        adr
      );

      expect(response.status).toBe(201);
      expect(response.data.options[0].diagrams).toHaveLength(2);
      expect(response.data.options[0].diagrams[0].miroLink).toBe(
        'https://miro.com/app/board/o9J_system-architecture'
      );
      expect(response.data.options[0].diagrams[1].miroLink).toBe(
        'https://miro.com/app/board/o9J_data-flow-diagram'
      );
      createdADRIds.push(response.data.id);
    });
  });
});
