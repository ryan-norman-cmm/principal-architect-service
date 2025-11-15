/**
 * ADR to ADF Mapper Tests
 *
 * TDD approach - tests for transforming ADR entities to ADF format.
 * Uses fixtures from wiki-markup tests for consistency.
 */

import {
  ADRStatus,
  type ADRTemplateContext,
} from '@product-initiatives-api/architecture-decision-records-models';
import { ADFValidator } from '../adf/adf.validator';
import { ADRToADFMapper } from './adr-to-adf.mapper';
import type { UserResolutionService } from '../services/user-resolution.service';

describe('ADRToADFMapper', () => {
  let mapper: ADRToADFMapper;
  let mockUserResolution: UserResolutionService;

  beforeEach(() => {
    // Mock UserResolutionService - returns empty map (no mentions resolved)
    mockUserResolution = {
      resolveUser: vi.fn().mockResolvedValue(null),
      resolveUsers: vi.fn().mockResolvedValue(new Map()),
    } as any;

    mapper = new ADRToADFMapper(mockUserResolution);
  });

  describe('Minimal ADR', () => {
    it('should map minimal ADR with required fields only', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-001',
        title: 'Test ADR',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            name: 'Option 1',
            overview: 'Overview',
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
      expect(result.content.length).toBeGreaterThan(0);

      // First element should be layout section
      expect(result.content[0].type).toBe('layoutSection');

      // Page properties should be inside the layout section's first column
      const layoutSection = result.content[0] as any;
      expect(layoutSection.content).toBeDefined();
      expect(layoutSection.content.length).toBeGreaterThan(0);

      const leftColumn = layoutSection.content[0];
      expect(leftColumn.type).toBe('layoutColumn');
      expect(leftColumn.content[0].type).toBe('bodiedExtension');
      expect(leftColumn.content[0].attrs.extensionKey).toBe('details');
    });
  });

  describe('Complete ADR', () => {
    it('should map complete ADR with all sections', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-002',
        title: 'Complete Test ADR',
        status: ADRStatus.APPROVED,
        overview: {
          businessDrivers: ['Driver 1', 'Driver 2'],
          strategicAlignment: ['Alignment 1'],
          owner: 'Jane Doe',
          priority: 'CRITICAL',
          description: 'Complete description',
        },
        problemStatement: {
          need: 'Business need',
          challenge: 'Technical challenge',
          decisionRequired: 'Architecture decision',
          successCriteria: {
            userMetrics: ['Metric 1'],
            technicalMetrics: ['Metric 2'],
          },
          constraints: {
            timeline: ['Q1 2024'],
            technical: ['Must use existing infrastructure'],
          },
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option A',
            overview: 'First option',
            keyBenefits: ['Benefit 1', 'Benefit 2'],
            keyRisks: ['Risk 1'],
          },
          {
            optionIndex: 2,
            name: 'Option B',
            overview: 'Second option',
            keyBenefits: ['Benefit 3'],
            keyRisks: ['Risk 2', 'Risk 3'],
          },
        ],
        evaluationCriteria: {
          Performance: {
            weight: 40,
            description: 'System performance',
            options: {
              1: {
                score: 5,
                rationale: 'Good performance with sub-100ms latency',
              },
              2: {
                score: 3,
                rationale: 'Okay performance but needs optimization',
              },
            },
          },
        },
        decisionOutcome: {
          selectedOption: 'Option A',
          justification: ['Reason 1', 'Reason 2'],
          stakeholders: {
            decisionMakers: ['CTO'],
            consulted: ['Tech Lead'],
          },
        },
        arbReview: {
          receivedOn: '2024-01-01',
          recommendations: 'Approved with conditions',
        },
        implementationPlan: {
          keyMilestones: [
            {
              milestone: 'Phase 1',
              description: 'Initial setup',
              targetDate: '2024-02-01',
              owner: 'Dev Team',
              status: 'In Progress',
            },
          ],
        },
        relatedInformation: {
          references: [
            {
              reference: 'RFC-001',
              link: 'https://example.com/rfc-001',
              type: 'RFC',
            },
          ],
        },
        tags: ['architecture', 'backend'],
        decisionDate: new Date('2024-01-15'),
        supersededBy: null,
        updatedAt: new Date('2024-01-15'),
      };

      const result = await mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
      expect(result.content.length).toBeGreaterThan(10); // Should have many sections
    });
  });

  describe('Metadata Section', () => {
    it('should create page properties with title', async () => {
      const adr = createMinimalADR();
      adr.adrId = 'ADR-123';
      adr.title = 'My Test ADR';

      const result = await mapper.mapToADF(adr);

      // Page properties should be inside layout section's first column
      const layoutSection = result.content[0] as any;
      expect(layoutSection.type).toBe('layoutSection');

      const leftColumn = layoutSection.content[0];
      expect(leftColumn.type).toBe('layoutColumn');

      const pagePropertiesNode = leftColumn.content[0];
      expect(pagePropertiesNode.type).toBe('bodiedExtension');
      expect((pagePropertiesNode as any).attrs.extensionKey).toBe('details');

      // Page properties should contain title
      const pagePropertiesContent = JSON.stringify(pagePropertiesNode);
      expect(pagePropertiesContent).toContain('My Test ADR');
    });

    it('should create table with status, date, and tags', async () => {
      const adr = createMinimalADR();
      adr.status = ADRStatus.APPROVED;
      adr.decisionDate = new Date('2024-01-15');
      adr.tags = ['architecture', 'api'];

      const result = await mapper.mapToADF(adr);

      const table = findTableInContent(result.content);
      expect(table).toBeDefined();
      expect((table as any).content.length).toBeGreaterThan(0);
    });

    it('should include decision component above TOC when ADR is approved', async () => {
      const adr = createMinimalADR();
      adr.status = ADRStatus.APPROVED;
      adr.decisionOutcome = {
        selectedOption: 'Use Microservices Architecture',
        justification: ['Better scalability', 'Team autonomy'],
        stakeholders: {
          decisionMakers: ['CTO', 'VP Engineering'],
        },
      };

      const result = await mapper.mapToADF(adr);

      // Get the layout section (first element)
      const layoutSection = result.content[0] as any;
      expect(layoutSection.type).toBe('layoutSection');

      // Get the right column (second column)
      const rightColumn = layoutSection.content[1];
      expect(rightColumn.type).toBe('layoutColumn');

      // Right column should contain decision list as first element
      const firstElement = rightColumn.content[0];
      expect(firstElement.type).toBe('decisionList');

      // Verify decision content
      const decisionItem = firstElement.content[0];
      expect(decisionItem.type).toBe('decisionItem');
      expect(decisionItem.attrs.state).toBe('DECIDED');

      // Check decision text
      const decisionText = decisionItem.content[0];
      expect(decisionText.type).toBe('text');
      expect(decisionText.text).toBe('Use Microservices Architecture');
    });

    it('should remove "Option N:" prefix from decision component', async () => {
      const adr = createMinimalADR();
      adr.status = ADRStatus.APPROVED;
      adr.decisionOutcome = {
        selectedOption: 'Option 2: Use Microservices Architecture',
        justification: ['Better scalability'],
        stakeholders: {
          decisionMakers: ['CTO'],
        },
      };

      const result = await mapper.mapToADF(adr);

      // Get the decision component
      const layoutSection = result.content[0] as any;
      const rightColumn = layoutSection.content[1];
      const decisionList = rightColumn.content[0];
      const decisionItem = decisionList.content[0];
      const decisionText = decisionItem.content[0];

      // Should have "Option 2:" prefix removed
      expect(decisionText.text).toBe('Use Microservices Architecture');
      expect(decisionText.text).not.toContain('Option');
    });

    it('should NOT include decision component when ADR is not approved', async () => {
      const adr = createMinimalADR();
      adr.status = ADRStatus.DRAFT;
      adr.decisionOutcome = {
        selectedOption: 'Use Microservices Architecture',
        justification: ['Better scalability'],
        stakeholders: {
          decisionMakers: ['CTO'],
        },
      };

      const result = await mapper.mapToADF(adr);

      // Get the layout section (first element)
      const layoutSection = result.content[0] as any;
      const rightColumn = layoutSection.content[1];

      // Right column should NOT have decision list as first element
      const firstElement = rightColumn.content[0];
      expect(firstElement.type).not.toBe('decisionList');
    });

    it('should NOT include decision component when ADR is approved but has no decision outcome', async () => {
      const adr = createMinimalADR();
      adr.status = ADRStatus.APPROVED;
      adr.decisionOutcome = null;

      const result = await mapper.mapToADF(adr);

      // Get the layout section (first element)
      const layoutSection = result.content[0] as any;
      const rightColumn = layoutSection.content[1];

      // Right column should NOT have decision list
      const firstElement = rightColumn.content[0];
      expect(firstElement.type).not.toBe('decisionList');
    });
  });

  describe('Overview Section', () => {
    it('should include overview in page properties and business drivers in problem statement', async () => {
      const adr = createMinimalADR();
      adr.overview.businessDrivers = ['Driver 1', 'Driver 2'];
      adr.overview.description = 'Test overview description';

      const result = await mapper.mapToADF(adr);

      // Overview description is in page properties (inside layout section's first column)
      const layoutSection = result.content[0] as any;
      expect(layoutSection.type).toBe('layoutSection');

      const leftColumn = layoutSection.content[0];
      const pagePropertiesNode = leftColumn.content[0];
      expect(pagePropertiesNode.type).toBe('bodiedExtension');

      // Page properties should contain overview description
      const pagePropertiesContent = JSON.stringify(pagePropertiesNode);
      expect(pagePropertiesContent).toContain('Test overview description');

      // Business drivers should be in Problem Statement section
      const problemStatementHeading = result.content.find(
        (node: any) =>
          node.type === 'heading' &&
          node.content?.[0]?.text === 'Problem Statement'
      );
      expect(problemStatementHeading).toBeDefined();

      // Find the table after the Problem Statement heading
      const headingIndex = result.content.indexOf(problemStatementHeading);
      const problemStatementTable = result.content[headingIndex + 1] as any;
      expect(problemStatementTable.type).toBe('table');

      // Business drivers should be in the first row of the table
      const tableContent = JSON.stringify(problemStatementTable);
      expect(tableContent).toContain('Driver 1');
      expect(tableContent).toContain('Driver 2');
    });
  });

  describe('Problem Statement Section', () => {
    it('should create problem statement with heading and content', async () => {
      const adr = createMinimalADR();
      adr.problemStatement.need = 'Business need description';
      adr.problemStatement.challenge = 'Technical challenge';

      const result = await mapper.mapToADF(adr);

      const problemHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Problem Statement')
      );
      expect(problemHeading).toBeDefined();
    });
  });

  describe('Options Section', () => {
    it('should create section for each option with benefits and risks', async () => {
      const adr = createMinimalADR();
      adr.options = [
        {
          name: 'Option A',
          overview: 'First option overview',
          keyBenefits: ['Benefit 1', 'Benefit 2'],
          keyRisks: ['Risk 1'],
        },
        {
          name: 'Option B',
          overview: 'Second option overview',
          keyBenefits: ['Benefit 3'],
          keyRisks: ['Risk 2', 'Risk 3'],
        },
      ];

      const result = await mapper.mapToADF(adr);

      // Should have options section heading
      const optionsHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Options Considered')
      );
      expect(optionsHeading).toBeDefined();

      // Should have paragraphs with colored symbols for benefits/risks
      const paragraphs = result.content.filter(
        node => node.type === 'paragraph'
      );
      expect(paragraphs.length).toBeGreaterThan(0);

      // Check for benefit/risk content using string search
      const resultString = JSON.stringify(result);
      expect(resultString).toContain('Benefit 1');
      expect(resultString).toContain('Risk 1');
    });
  });

  describe('Evaluation Criteria Section', () => {
    it('should create table with criteria assessments', async () => {
      const adr = createMinimalADR();
      adr.evaluationCriteria = {
        Performance: {
          weight: 40,
          description: 'System performance',
          options: {
            1: {
              score: 5,
              rationale: 'Good performance with sub-100ms latency',
            },
          },
        },
      };

      const result = await mapper.mapToADF(adr);

      const evaluationHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Evaluation Criteria')
      );
      expect(evaluationHeading).toBeDefined();
    });

    it('should skip evaluation criteria if null', async () => {
      const adr = createMinimalADR();
      adr.evaluationCriteria = null;

      const result = await mapper.mapToADF(adr);

      const evaluationHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Evaluation Criteria')
      );
      expect(evaluationHeading).toBeUndefined();
    });
  });

  describe('Decision Outcome Section', () => {
    it('should create decision table with selected option', async () => {
      const adr = createMinimalADR();
      adr.decisionOutcome = {
        selectedOption: 'Option A',
        justification: ['Reason 1', 'Reason 2'],
        stakeholders: {
          decisionMakers: ['CTO'],
        },
      };

      const result = await mapper.mapToADF(adr);

      // Should have "Decision" heading (not "Decision Outcome")
      const decisionHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Decision')
      );
      expect(decisionHeading).toBeDefined();

      // Should have decision table (not success panel)
      const tables = result.content.filter(node => node.type === 'table');
      expect(tables.length).toBeGreaterThan(0);

      // Table should contain decision information
      const resultString = JSON.stringify(result);
      expect(resultString).toContain('Option A');
      expect(resultString).toContain('Reason 1');
    });

    it('should show empty decision table if outcome is null', async () => {
      const adr = createMinimalADR();
      adr.decisionOutcome = null;

      const result = await mapper.mapToADF(adr);

      // Decision section should always be present, even with null outcome
      const decisionHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text === 'Decision'
      );
      expect(decisionHeading).toBeDefined();

      // Should have decision table with empty cells
      const tables = result.content.filter(node => node.type === 'table');
      const hasDecisionTable = tables.length > 0;
      expect(hasDecisionTable).toBe(true);
    });
  });

  describe('Validation', () => {
    it('should generate valid ADF that passes validation', async () => {
      const adr = createCompleteADR();

      const result = await mapper.mapToADF(adr);

      const validator = new ADFValidator();
      const validationResult = validator.validate(result);

      expect(validationResult.valid).toBe(true);
      expect(validationResult.errors).toHaveLength(0);
    });

    it('T024: should generate valid ADF with diagrams that passes validation', async () => {
      const adr = createMinimalADR();
      adr.options[0].diagrams = [
        {
          title: 'System Context',
          description: 'High-level architecture diagram',
          diagramType: 'system_c4',
          mermaidSyntax: 'graph TD\\n  A[User]-->B[System]',
        },
        {
          title: 'Container Diagram',
          description: 'Service architecture with Miro link',
          diagramType: 'container_c4',
          mermaidSyntax: 'graph TD\\n  A-->B',
          miroLink: 'https://miro.com/app/board/abc123',
        },
      ];

      const result = await mapper.mapToADF(adr);

      const validator = new ADFValidator();
      const validationResult = validator.validate(result);

      expect(validationResult.valid).toBe(true);
      expect(validationResult.errors).toHaveLength(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty arrays gracefully', async () => {
      const adr = createMinimalADR();
      adr.options = [];
      adr.tags = [];

      const result = await mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
    });

    it('should handle special characters in text', async () => {
      const adr = createMinimalADR();
      adr.title = 'ADR with <special> & "quotes" characters';
      adr.overview.description = 'Description with \\ backslashes';

      const result = await mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      // Special characters should be preserved in the document
      const resultString = JSON.stringify(result);
      expect(resultString).toContain('<special>');
      expect(resultString).toContain('backslashes');
    });
  });

  describe('T013-T015: Diagram Rendering', () => {
    describe('T013: ADRToADFMapper diagram rendering', () => {
      it('should render a single diagram with full width', async () => {
        const adr = createMinimalADR();
        adr.options[0].diagrams = [
          {
            title: 'System Context',
            description: 'High-level architecture diagram',
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\\n  A[User]-->B[System]',
          },
        ];

        const result = await mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have diagram title as heading
        expect(resultString).toContain('System Context');
        // Should have description
        expect(resultString).toContain('High-level architecture diagram');
        // Should have code block with mermaid language
        expect(resultString).toContain('"type":"codeBlock"');
        expect(resultString).toContain('"language":"mermaid"');
        // Should have mermaid syntax
        expect(resultString).toContain('graph TD');
      });

      it('should render diagram with optional Miro link', async () => {
        const adr = createMinimalADR();
        adr.options[0].diagrams = [
          {
            title: 'Container Diagram',
            description: 'Service architecture',
            diagramType: 'container_c4',
            mermaidSyntax: 'graph TD\\n  A-->B',
            miroLink: 'https://miro.com/app/board/abc123',
          },
        ];

        const result = await mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have normalized Miro link
        expect(resultString).toContain(
          'https://miro.com/app/live-embed/abc123'
        );
        expect(resultString).toContain('View in Miro');
      });

      it('should handle option with no diagrams (backward compatibility)', async () => {
        const adr = createMinimalADR();
        // No diagrams field - backward compatibility

        const result = await mapper.mapToADF(adr);

        expect(result.version).toBe(1);
        expect(result.type).toBe('doc');
        // Should not throw error
      });
    });

    describe('T014: Sequential diagram rendering', () => {
      it('should render 2 diagrams sequentially in expand components', async () => {
        const adr = createMinimalADR();
        adr.options[0].diagrams = [
          {
            title: 'Diagram 1',
            description: 'First diagram description',
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\\n  A1-->B1',
          },
          {
            title: 'Diagram 2',
            description: 'Second diagram description',
            diagramType: 'container_c4',
            mermaidSyntax: 'graph TD\\n  A2-->B2',
          },
        ];

        const result = await mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have expand components for diagrams
        expect(resultString).toContain('"type":"expand"');
        // Should have both diagrams
        expect(resultString).toContain('Diagram 1');
        expect(resultString).toContain('Diagram 2');

        // Verify expand nodes exist (not inside layoutSections for diagrams)
        const expandNodes = [];
        const findExpands = (nodes: any[]) => {
          if (!nodes) return;
          for (const node of nodes) {
            if (node.type === 'expand') expandNodes.push(node);
            if (node.content) findExpands(node.content);
          }
        };
        findExpands(result.content);
        expect(expandNodes.length).toBeGreaterThanOrEqual(2);
      });

      it('should render 4 diagrams sequentially in expand components', async () => {
        const adr = createMinimalADR();
        adr.options[0].diagrams = [
          {
            title: 'Diagram 1',
            description: 'First',
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\\n  A-->B',
          },
          {
            title: 'Diagram 2',
            description: 'Second',
            diagramType: 'container_c4',
            mermaidSyntax: 'graph TD\\n  C-->D',
          },
          {
            title: 'Diagram 3',
            description: 'Third',
            diagramType: 'sequence',
            mermaidSyntax: 'sequenceDiagram\\n  A->>B: Call',
          },
          {
            title: 'Diagram 4',
            description: 'Fourth',
            diagramType: 'workflow',
            mermaidSyntax: 'graph TD\\n  E-->F',
          },
        ];

        const result = await mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have expand components for diagrams
        expect(resultString).toContain('"type":"expand"');
        // Should have all 4 diagrams
        expect(resultString).toContain('Diagram 1');
        expect(resultString).toContain('Diagram 2');
        expect(resultString).toContain('Diagram 3');
        expect(resultString).toContain('Diagram 4');

        // Verify expand nodes exist
        const expandNodes = [];
        const findExpands = (nodes: any[]) => {
          if (!nodes) return;
          for (const node of nodes) {
            if (node.type === 'expand') expandNodes.push(node);
            if (node.content) findExpands(node.content);
          }
        };
        findExpands(result.content);
        expect(expandNodes.length).toBeGreaterThanOrEqual(4);
      });
    });

    describe('T015: Sequential rendering for all diagrams', () => {
      it('should render 3 diagrams sequentially in expand components', async () => {
        const adr = createMinimalADR();
        adr.options[0].diagrams = [
          {
            title: 'Diagram 1',
            description: 'First',
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\\n  A-->B',
          },
          {
            title: 'Diagram 2',
            description: 'Second',
            diagramType: 'container_c4',
            mermaidSyntax: 'graph TD\\n  C-->D',
          },
          {
            title: 'Diagram 3',
            description: 'Third diagram',
            diagramType: 'sequence',
            mermaidSyntax: 'sequenceDiagram\\n  A->>B: Call',
          },
        ];

        const result = await mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have all 3 diagrams in expand components
        expect(resultString).toContain('Diagram 1');
        expect(resultString).toContain('Diagram 2');
        expect(resultString).toContain('Diagram 3');
        expect(resultString).toContain('"type":"expand"');
        expect(resultString).toContain('Third diagram');

        // Verify expand nodes exist
        const expandNodes = [];
        const findExpands = (nodes: any[]) => {
          if (!nodes) return;
          for (const node of nodes) {
            if (node.type === 'expand') expandNodes.push(node);
            if (node.content) findExpands(node.content);
          }
        };
        findExpands(result.content);
        expect(expandNodes.length).toBeGreaterThanOrEqual(3);
      });
    });
  });

  describe('Miro Diagram Embedding', () => {
    describe('US1: View ADR Option with Visual Diagram', () => {
      it('should render Miro diagram in expand component with extension node', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              name: 'Option 1',
              overview: 'Test option',
              keyBenefits: ['Benefit 1'],
              keyRisks: ['Risk 1'],
              diagrams: [
                {
                  title: 'Architecture Diagram',
                  description: 'Shows system components',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/live-embed/test123/?boardAccessToken=token123',
                },
              ],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);

        // Find the expand node
        const expandNode = findNodeByType(result.content, 'expand');
        expect(expandNode).toBeDefined();
        expect(expandNode?.attrs?.title).toBe('Architecture Diagram');

        // Find the extension node within expand
        expect(expandNode?.content).toBeDefined();
        const extensionNode = findNodeByType(expandNode.content, 'extension');
        expect(extensionNode).toBeDefined();
        expect(extensionNode?.attrs?.extensionKey).toBe('miro-macro-resizing');
        expect(extensionNode?.attrs?.extensionType).toBe(
          'com.atlassian.confluence.macro.core'
        );
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;
        expect(embedUrl).toContain('/app/live-embed/');
        expect(embedUrl).toContain('boardAccessToken=token123');
        expect(embedUrl).toContain('autoplay=true');
        expect(embedUrl).toContain('embedMode=view_only_without_ui');
      });

      it('should use diagram title as expand header', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              name: 'Option 1',
              overview: 'Test',
              keyBenefits: [],
              keyRisks: [],
              diagrams: [
                {
                  title: 'Custom Diagram Title',
                  description: 'Description text',
                  diagramType: 'sequence',
                  mermaidSyntax: 'sequenceDiagram',
                  miroLink: 'https://miro.com/app/live-embed/abc123/',
                },
              ],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');

        expect(expandNode?.attrs?.title).toBe('Custom Diagram Title');
      });

      it('should render description with em and textColor marks (gray italic)', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              name: 'Option 1',
              overview: 'Test',
              keyBenefits: [],
              keyRisks: [],
              diagrams: [
                {
                  title: 'Test Diagram',
                  description: 'This is the diagram description',
                  diagramType: 'workflow',
                  mermaidSyntax: 'graph LR',
                  miroLink: 'https://miro.com/app/live-embed/xyz/',
                },
              ],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        expect(expandNode?.content).toBeDefined();

        // Find paragraph node with description
        const paragraphNode = expandNode.content.find(
          (node: any) => node.type === 'paragraph'
        );
        expect(paragraphNode).toBeDefined();

        // Check text content
        const textNode = paragraphNode?.content?.[0];
        expect(textNode?.text).toBe('This is the diagram description');

        // Check for em mark
        expect(textNode?.marks).toContainEqual({ type: 'em' });

        // Check for textColor mark with gray color
        const textColorMark = textNode?.marks?.find(
          (mark: any) => mark.type === 'textColor'
        );
        expect(textColorMark).toBeDefined();
        expect(textColorMark?.attrs?.color).toBe('#97a0af');
      });

      it('should validate Miro extension node structure exactly', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test',
              keyBenefits: [],
              keyRisks: [],
              diagrams: [
                {
                  title: 'Test',
                  description: 'Desc',
                  diagramType: 'component_c4',
                  mermaidSyntax: 'graph',
                  miroLink:
                    'https://miro.com/app/live-embed/board123/?boardAccessToken=secret',
                },
              ],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');

        // Verify exact structure
        expect(extensionNode?.type).toBe('extension');
        expect(extensionNode?.attrs?.extensionKey).toBe('miro-macro-resizing');
        expect(extensionNode?.attrs?.extensionType).toBe(
          'com.atlassian.confluence.macro.core'
        );
        expect(extensionNode?.attrs?.layout).toBe('default');
        expect(extensionNode?.attrs?.localId).toBeDefined();

        // Verify parameters structure
        const params = extensionNode?.attrs?.parameters;
        const embedUrl = params?.macroParams?.accessLink?.value;
        expect(embedUrl).toContain('/app/live-embed/');
        expect(embedUrl).toContain('boardAccessToken=secret');
        expect(embedUrl).toContain('autoplay=true');
        expect(embedUrl).toContain('embedMode=view_only_without_ui');
        expect(params?.macroMetadata?.schemaVersion?.value).toBe('1');
        expect(params?.macroMetadata?.title).toBe('Miro');
        expect(params?.macroMetadata?.macroId?.value).toBeDefined();

        // Verify placeholder structure
        expect(params?.macroMetadata?.placeholder).toHaveLength(1);
        expect(params?.macroMetadata?.placeholder?.[0]?.type).toBe('icon');
        expect(params?.macroMetadata?.placeholder?.[0]?.data?.url).toBe(
          'https://miro.com/embed/confluence-cloud-app/img/miro.png'
        );
      });
    });

    describe('US2: Expand Diagram for Detailed Review', () => {
      it('should render expand component with correct ADF structure for native Confluence behavior', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'System Diagram',
                  description: 'Interactive system diagram',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/live-embed/xyz/?boardAccessToken=token',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');

        // Verify expand node structure supports Confluence native expand/collapse
        expect(expandNode?.type).toBe('expand');
        expect(expandNode?.attrs?.title).toBe('System Diagram');
        expect(expandNode?.content).toBeDefined();
        expect(Array.isArray(expandNode?.content)).toBe(true);

        // Verify no explicit "collapsed" attribute (Confluence default behavior)
        expect(expandNode?.attrs).not.toHaveProperty('collapsed');

        // Verify expand contains extension node for Miro
        const extensionNode = findNodeByType(expandNode.content, 'extension');
        expect(extensionNode).toBeDefined();
      });

      it('should maintain independent expand states for multiple diagrams', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Diagram 1',
                  description: 'First diagram',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A1-->B1;',
                  miroLink: 'https://miro.com/app/live-embed/board1/',
                },
                {
                  title: 'Diagram 2',
                  description: 'Second diagram',
                  diagramType: 'container_c4',
                  mermaidSyntax: 'graph TD;\n  A2-->B2;',
                  miroLink: 'https://miro.com/app/live-embed/board2/',
                },
                {
                  title: 'Diagram 3',
                  description: 'Third diagram',
                  diagramType: 'sequence',
                  mermaidSyntax: 'sequenceDiagram',
                  miroLink: 'https://miro.com/app/live-embed/board3/',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);

        // Find "Options Considered" section
        let optionsSectionIndex = -1;
        for (let i = 0; i < result.content.length; i++) {
          if (
            result.content[i].type === 'heading' &&
            result.content[i].content?.[0]?.text === 'Options Considered'
          ) {
            optionsSectionIndex = i;
            break;
          }
        }

        expect(optionsSectionIndex).toBeGreaterThan(-1);

        // Collect expand nodes only from options section (until next h2 heading)
        const allExpandNodes: any[] = [];
        function collectExpandNodes(nodes: any[]): void {
          for (const node of nodes) {
            if (node.type === 'expand') {
              allExpandNodes.push(node);
            }
            if (node.content) {
              collectExpandNodes(node.content);
            }
            if (node.type === 'layoutSection' && node.content) {
              for (const col of node.content) {
                if (col.content) collectExpandNodes(col.content);
              }
            }
          }
        }

        // Search from options section until next h2 heading
        for (let i = optionsSectionIndex + 1; i < result.content.length; i++) {
          const node = result.content[i];
          if (node.type === 'heading' && node.attrs?.level === 2) {
            break; // Stop at next h2 section
          }
          collectExpandNodes([node]);
        }

        // De-duplicate by localId (the collect function may find same nodes multiple times)
        const uniqueExpandNodes = Array.from(
          new Map(
            allExpandNodes.map(node => {
              const ext = findNodeByType(node.content, 'extension');
              return [ext?.attrs?.localId, node];
            })
          ).values()
        );

        // Verify we have exactly 3 unique expand nodes (one per diagram with miroLink)
        expect(uniqueExpandNodes).toHaveLength(3);

        // Verify each diagram has unique title
        const titles = uniqueExpandNodes.map(n => n.attrs.title);
        expect(titles).toContain('Diagram 1');
        expect(titles).toContain('Diagram 2');
        expect(titles).toContain('Diagram 3');

        // Verify each expand has its own extension node with unique IDs
        const localIds = new Set<string>();
        const macroIds = new Set<string>();

        for (const expandNode of uniqueExpandNodes) {
          const extensionNode = findNodeByType(expandNode.content, 'extension');
          expect(extensionNode).toBeDefined();

          // Collect localId and macroId
          localIds.add(extensionNode.attrs.localId);
          macroIds.add(
            extensionNode.attrs.parameters.macroMetadata.macroId.value
          );
        }

        // Verify all IDs are unique (no duplicates)
        expect(localIds.size).toBe(3);
        expect(macroIds.size).toBe(3);
      });
    });

    describe('US3: Handle Missing or Invalid Diagram Data', () => {
      it('should fallback to Mermaid rendering when miroLink is missing', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Architecture Diagram',
                  description: 'Shows system components',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  // No miroLink - should fall back to standard Mermaid rendering
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);

        // Should have expand node (all diagrams use expand now)
        const expandNode = findNodeByType(result.content, 'expand');
        expect(expandNode).toBeDefined();
        expect(expandNode?.attrs?.title).toBe('Architecture Diagram');

        // Should have Mermaid code block inside expand
        const codeBlockNode = findNodeByType(expandNode?.content, 'codeBlock');
        expect(codeBlockNode).toBeDefined();
        expect(codeBlockNode?.attrs?.language).toBe('mermaid');

        // Should have description paragraph inside expand
        const paragraphNode = expandNode?.content?.find(
          (n: any) => n.type === 'paragraph'
        );
        expect(paragraphNode).toBeDefined();
        const paragraphText = paragraphNode?.content?.[0]?.text;
        expect(paragraphText).toBe('Shows system components');

        // Should NOT have extension node (no Miro embed)
        const extensionNode = findNodeByType(expandNode?.content, 'extension');
        expect(extensionNode).toBeUndefined();
      });

      it('should use default title "Diagram" when diagram title is empty', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: '', // Empty title
                  description: 'System architecture',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/live-embed/board1/?boardAccessToken=token',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');

        // Should have expand node with default title "Diagram"
        expect(expandNode).toBeDefined();
        expect(expandNode?.attrs?.title).toBe('Diagram');
      });

      it('should work with regular Miro board URLs (without boardAccessToken)', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Architecture Board',
                  description: 'Interactive architecture diagram',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink: 'https://miro.com/app/board/uXjVJuI6VdI=/', // Regular board URL without token
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');

        // Should still create Miro embed with regular board URL
        expect(expandNode).toBeDefined();
        expect(expandNode?.attrs?.title).toBe('Architecture Board');
        expect(extensionNode).toBeDefined();
        expect(extensionNode?.attrs?.extensionKey).toBe('miro-macro-resizing');
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;
        expect(embedUrl).toContain('/app/live-embed/');
        expect(embedUrl).toContain('autoplay=true');
        expect(embedUrl).toContain('embedMode=view_only_without_ui');
      });

      it('should skip description paragraph when description is missing', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'System Diagram',
                  description: '', // Empty description
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/live-embed/board1/?boardAccessToken=token',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');

        expect(expandNode).toBeDefined();
        expect(expandNode?.content).toBeDefined();

        // Should have extension node and external link paragraph, but no description paragraph
        const contentTypes = expandNode.content.map((n: any) => n.type);
        expect(contentTypes).toContain('extension');
        expect(contentTypes).toContain('paragraph'); // External Miro link is always present

        // Verify there's only one paragraph (the external link) and it contains "View in Miro"
        const paragraphs = expandNode.content.filter(
          (n: any) => n.type === 'paragraph'
        );
        expect(paragraphs).toHaveLength(1);
        const paragraphText = JSON.stringify(paragraphs[0]);
        expect(paragraphText).toContain('View in Miro');
      });
    });

    describe('Miro URL Normalization', () => {
      it('should convert /app/board/ URLs to /app/live-embed/ format', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Test Diagram',
                  description: 'Test description',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/board/uXjVJuI6VdI=/?moveToWidget=123',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;

        expect(embedUrl).toContain('/app/live-embed/');
        expect(embedUrl).not.toContain('/app/board/');
      });

      it('should add autoplay=true parameter', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Test Diagram',
                  description: 'Test description',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink: 'https://miro.com/app/board/uXjVJuI6VdI=/',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;

        expect(embedUrl).toContain('autoplay=true');
      });

      it('should add embedMode=view_only_without_ui parameter', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Test Diagram',
                  description: 'Test description',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink: 'https://miro.com/app/board/uXjVJuI6VdI=/',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;

        expect(embedUrl).toContain('embedMode=view_only_without_ui');
      });

      it('should convert moveToWidget to focusWidget parameter', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Test Diagram',
                  description: 'Test description',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/board/uXjVJuI6VdI=/?moveToWidget=3458764647636364850',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;

        expect(embedUrl).toContain('focusWidget=3458764647636364850');
        expect(embedUrl).not.toContain('moveToWidget');
      });

      it('should preserve existing focusWidget parameter', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Test Diagram',
                  description: 'Test description',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/live-embed/uXjVJuI6VdI=/?focusWidget=999',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;

        expect(embedUrl).toContain('focusWidget=999');
      });

      it('should preserve boardAccessToken if present', async () => {
        const adr: ADRTemplateContext = {
          ...createMinimalADR(),
          options: [
            {
              optionIndex: 1,
              name: 'Option 1',
              overview: 'Test option',
              diagrams: [
                {
                  title: 'Test Diagram',
                  description: 'Test description',
                  diagramType: 'system_c4',
                  mermaidSyntax: 'graph TD;\n  A-->B;',
                  miroLink:
                    'https://miro.com/app/board/uXjVJuI6VdI=/?boardAccessToken=secret123',
                },
              ],
              keyBenefits: ['Benefit'],
              keyRisks: ['Risk'],
            },
          ],
        };

        const result = await mapper.mapToADF(adr);
        const expandNode = findNodeByType(result.content, 'expand');
        const extensionNode = findNodeByType(expandNode?.content, 'extension');
        const embedUrl =
          extensionNode?.attrs?.parameters?.macroParams?.accessLink?.value;

        expect(embedUrl).toContain('boardAccessToken=secret123');
      });
    });
  });

  // ============================================================================
  // Page Properties Tests (T014-T015)
  // ============================================================================

  describe('Page Properties Integration (US1)', () => {
    it('T014: should add page properties before other content', async () => {
      const adr: ADRTemplateContext = {
        ...createMinimalADR(),
        title: 'Test ADR Title',
        status: ADRStatus.APPROVED,
        overview: {
          ...createMinimalADR().overview,
          owner: 'Jane Smith',
          priority: 'HIGH',
        },
        decisionOutcome: {
          selectedOption: 'Option A',
          justification: ['Reason 1'],
          stakeholders: {
            decisionMakers: ['CTO'],
          },
        },
      };

      const result = await mapper.mapToADF(adr);

      // First node should be layout section
      expect(result.content[0].type).toBe('layoutSection');

      // Page properties should be inside the layout section's first column
      const layoutSection = result.content[0] as any;
      const leftColumn = layoutSection.content[0];
      expect(leftColumn.type).toBe('layoutColumn');

      const pagePropertiesNode = leftColumn.content[0];
      expect(pagePropertiesNode.type).toBe('bodiedExtension');
      expect(pagePropertiesNode.attrs.extensionKey).toBe('details');
      expect(pagePropertiesNode.attrs.extensionType).toBe(
        'com.atlassian.confluence.macro.core'
      );
    });

    it('T015: should map ADR metadata correctly to page properties', async () => {
      const adr: ADRTemplateContext = {
        ...createMinimalADR(),
        title: 'My Test ADR',
        status: ADRStatus.APPROVED,
        overview: {
          ...createMinimalADR().overview,
          owner: 'John Doe',
          priority: 'CRITICAL',
        },
        decisionOutcome: {
          selectedOption: 'Option B: Cloud Architecture',
          justification: ['Best scalability'],
          stakeholders: {
            decisionMakers: ['CTO'],
          },
        },
        decisionDate: new Date('2024-01-15'),
      };

      const result = await mapper.mapToADF(adr);

      // Page properties should be inside layout section's first column
      const layoutSection = result.content[0] as any;
      const leftColumn = layoutSection.content[0];
      const pagePropertiesNode = leftColumn.content[0];
      expect(pagePropertiesNode.type).toBe('bodiedExtension');

      // Get the table from page properties content
      const table = (pagePropertiesNode as any).content[0];
      expect(table.type).toBe('table');

      // Convert table rows to a map for easier testing
      const propertyMap: Record<string, string> = {};
      table.content.forEach((row: any) => {
        const headerCell = row.content[0];
        const dataCell = row.content[1];

        const propertyName = headerCell.content?.[0]?.content?.[0]?.text || '';

        // Handle both text nodes and status nodes
        const cellContent = dataCell.content?.[0]?.content?.[0];
        let propertyValue = '';
        if (cellContent) {
          if (cellContent.type === 'status') {
            // Status label - get text from attrs
            propertyValue = cellContent.attrs?.text || '';
          } else if (cellContent.type === 'text') {
            // Text node - get text directly
            propertyValue = cellContent.text || '';
          }
        }

        propertyMap[propertyName] = propertyValue;
      });

      // Verify all mapped properties
      expect(propertyMap['Title']).toBe('My Test ADR');
      expect(propertyMap['Status']).toBe('Approved');
      expect(propertyMap['Owner']).toBe('John Doe');
      expect(propertyMap['Priority']).toBe('CRITICAL');
      expect(propertyMap['Decision']).toBe('Option B: Cloud Architecture');
      expect(propertyMap['Approved']).toBe('Yes'); // Status is 'approved', so Approved should be 'Yes'
    });
  });
});

// Helper function to recursively find node by type
function findNodeByType(nodes: any[] | undefined, type: string): any {
  if (!nodes) return undefined;
  for (const node of nodes) {
    if (node.type === type) return node;
    // Recursively search in content
    if (node.content) {
      const found = findNodeByType(node.content, type);
      if (found) return found;
    }
    // Search in layout columns
    if (node.type === 'layoutSection' && node.content) {
      for (const column of node.content) {
        if (column.content) {
          const found = findNodeByType(column.content, type);
          if (found) return found;
        }
      }
    }
  }
  return undefined;
}

// Helper function to find table in content (including nested in layout sections)
function findTableInContent(content: any[]): any {
  for (const node of content) {
    if (node.type === 'table') {
      return node;
    }
    // Check inside layout sections
    if (node.type === 'layoutSection' && node.content) {
      for (const column of node.content) {
        if (column.type === 'layoutColumn' && column.content) {
          const table = findTableInContent(column.content);
          if (table) return table;
        }
      }
    }
  }
  return undefined;
}

// Helper functions for creating test ADRs
function createMinimalADR(): ADRTemplateContext {
  return {
    adrId: 'ADR-001',
    title: 'Test ADR',
    status: ADRStatus.DRAFT,
    overview: {
      businessDrivers: ['Driver 1'],
      strategicAlignment: ['Alignment 1'],
      owner: 'Test Owner',
      priority: 'MEDIUM',
      description: 'Test description',
    },
    problemStatement: {
      need: 'Test need',
      challenge: 'Test challenge',
      decisionRequired: 'Test decision',
      successCriteria: {},
      constraints: {},
    },
    options: [
      {
        optionIndex: 1,
        name: 'Option 1',
        overview: 'Test overview',
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      },
    ],
    evaluationCriteria: null,
    decisionOutcome: null,
    arbReview: null,
    implementationPlan: null,
    relatedInformation: null,
    tags: [],
    decisionDate: null,
    supersededBy: null,
    updatedAt: new Date('2024-01-01'),
  };
}

function createCompleteADR(): ADRTemplateContext {
  return {
    adrId: 'ADR-002',
    title: 'Complete Test ADR',
    status: ADRStatus.APPROVED,
    overview: {
      businessDrivers: ['Driver 1', 'Driver 2'],
      strategicAlignment: ['Alignment 1'],
      owner: 'Jane Doe',
      priority: 'CRITICAL',
      description: 'Complete description',
    },
    problemStatement: {
      need: 'Business need',
      challenge: 'Technical challenge',
      decisionRequired: 'Architecture decision',
      successCriteria: {
        userMetrics: ['Metric 1'],
        technicalMetrics: ['Metric 2'],
      },
      constraints: {
        timeline: ['Q1 2024'],
      },
    },
    options: [
      {
        optionIndex: 1,
        name: 'Option A',
        overview: 'First option',
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      },
    ],
    evaluationCriteria: {
      Performance: {
        weight: 'High',
        description: 'System performance',
        options: {
          1: {
            score: 5,
            rationale: 'Good performance with excellent metrics',
          },
        },
      },
    },
    decisionOutcome: {
      selectedOption: 'Option A',
      justification: ['Reason 1'],
      stakeholders: {
        decisionMakers: ['CTO'],
      },
    },
    arbReview: {
      receivedOn: '2024-01-01',
    },
    implementationPlan: {
      keyMilestones: [
        {
          milestone: 'Phase 1',
          description: 'Setup',
          targetDate: '2024-02-01',
          owner: 'Team',
          status: 'Pending',
        },
      ],
    },
    relatedInformation: {
      references: [
        {
          reference: 'RFC-001',
          link: 'https://example.com',
          type: 'RFC',
        },
      ],
    },
    tags: ['architecture'],
    decisionDate: new Date('2024-01-15'),
    supersededBy: null,
    updatedAt: new Date('2024-01-15'),
  };
}

describe('Numeric Scoring (New Format)', () => {
  let mapper: ADRToADFMapper;
  let mockUserResolution: UserResolutionService;

  beforeEach(() => {
    // Mock UserResolutionService - returns empty map (no mentions resolved)
    mockUserResolution = {
      resolveUser: vi.fn().mockResolvedValue(null),
      resolveUsers: vi.fn().mockResolvedValue(new Map()),
    } as any;

    mapper = new ADRToADFMapper(mockUserResolution);
  });

  describe('US1: View Numeric Scores', () => {
    it('should render numeric scores (1-5) instead of colored circles', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-NUMERIC-001',
        title: 'Numeric Scoring Test ADR',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Test driver'],
          strategicAlignment: ['Test alignment'],
          owner: 'Test Owner',
          priority: 'HIGH',
          description: 'Testing numeric scoring format',
        },
        problemStatement: {
          need: 'Test need for numeric scoring',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'First option overview',
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Second option overview',
            keyBenefits: ['Benefit 2'],
            keyRisks: ['Risk 2'],
          },
        ],
        evaluationCriteria: {
          Performance: {
            weight: 40,
            description: 'System performance metrics',
            options: {
              1: {
                score: 5,
                rationale: 'Excellent throughput with sub-100ms p95 latency',
              },
              2: {
                score: 3,
                rationale:
                  'Adequate performance but may need optimization under load',
              },
            },
          },
          Cost: {
            weight: 30,
            options: {
              1: {
                score: 2,
                rationale:
                  'Higher infrastructure costs due to additional services',
              },
              2: {
                score: 4,
                rationale:
                  'Cost-effective with minimal infrastructure overhead',
              },
            },
          },
        },
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);

      expect(result).toBeDefined();
      expect(result.type).toBe('doc');

      // Verify ADF is valid
      const validator = new ADFValidator();
      const validationResult = validator.validate(result);
      expect(validationResult.valid).toBe(true);

      // TODO: Verify table structure contains numeric scores in bold
      // TODO: Verify no colored circle indicators present
    });
  });

  describe('US2: Two-Row Format', () => {
    it('should render evaluation criteria with score in first row and rationale in second row', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-TWO-ROW-001',
        title: 'Two-Row Format Test',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Test driver'],
          strategicAlignment: ['Test alignment'],
          owner: 'Test Owner',
          priority: 'HIGH',
          description: 'Testing two-row format for criteria',
        },
        problemStatement: {
          need: 'Test need for two-row format',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'First option',
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: {
          Maintainability: {
            weight: 40,
            options: {
              1: {
                score: 4,
                rationale:
                  'Well-documented with active community support and clear upgrade paths',
              },
            },
          },
        },
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);

      expect(result).toBeDefined();

      // Verify ADF is valid
      const validator = new ADFValidator();
      const validationResult = validator.validate(result);
      expect(validationResult.valid).toBe(true);

      // TODO: Verify criteria name and weight span 2 rows (rowspan=2)
      // TODO: Verify first row contains numeric score
      // TODO: Verify second row contains rationale text
    });
  });

  describe('US3: Total Score Calculation', () => {
    it('should display total scores in footer row', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-TOTAL-001',
        title: 'Total Score Test',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Test driver'],
          strategicAlignment: ['Test alignment'],
          owner: 'Test Owner',
          priority: 'HIGH',
          description: 'Testing total score calculation',
        },
        problemStatement: {
          need: 'Test need for total scores',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'First option',
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Second option',
            keyBenefits: ['Benefit 2'],
            keyRisks: ['Risk 2'],
          },
        ],
        evaluationCriteria: {
          Performance: {
            weight: 40,
            options: {
              1: { score: 5, rationale: 'Excellent performance' },
              2: { score: 3, rationale: 'Good performance' },
            },
          },
          Cost: {
            weight: 30,
            options: {
              1: { score: 2, rationale: 'Higher cost' },
              2: { score: 5, rationale: 'Lower cost' },
            },
          },
          Maintainability: {
            weight: 30,
            options: {
              1: { score: 4, rationale: 'Easy to maintain' },
              2: { score: 3, rationale: 'Moderate maintenance' },
            },
          },
        },
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);

      expect(result).toBeDefined();

      // Verify ADF is valid
      const validator = new ADFValidator();
      const validationResult = validator.validate(result);
      expect(validationResult.valid).toBe(true);

      // Weighted scores:
      // Option 1: (5/5)*40 + (2/5)*30 + (4/5)*30 = 40 + 12 + 24 = 76.0
      // Option 2: (3/5)*40 + (5/5)*30 + (3/5)*30 = 24 + 30 + 18 = 72.0
      // TODO: Verify footer row exists with "Total Score" label
      // TODO: Verify Option 1 total = 76.0
      // TODO: Verify Option 2 total = 72.0
    });
  });

  describe('Code Examples', () => {
    it('should render code examples section with heading', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-001',
        title: 'Test ADR with Code Examples',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description with code examples',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [
              {
                type: 'group',
                title: 'TypeScript Example',
                items: [
                  { type: 'text', content: 'Example text' },
                  {
                    type: 'code',
                    language: 'typescript',
                    code: 'const x = 1;',
                  },
                ],
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify "Code Examples" heading exists
      expect(adfString).toContain('"text":"Code Examples"');
      expect(adfString).toContain('"type":"heading"');
    });

    it('should render text content as paragraphs within expand', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-002',
        title: 'Test ADR with Text Content',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [
              {
                type: 'group',
                title: 'Explanatory Text Example',
                items: [
                  {
                    type: 'text',
                    content: 'This is explanatory text before code',
                  },
                ],
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify text content is rendered as paragraph within expand
      expect(adfString).toContain(
        '"text":"This is explanatory text before code"'
      );
      expect(adfString).toContain('"type":"paragraph"');
      expect(adfString).toContain('"title":"Explanatory Text Example"');
      expect(adfString).toContain('"type":"expand"');
    });

    it('should render code blocks with language in expand', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-003',
        title: 'Test ADR with Code Block',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [
              {
                type: 'group',
                title: 'User Interface Example',
                items: [
                  {
                    type: 'code',
                    language: 'typescript',
                    code: 'interface User {\n  id: string;\n  name: string;\n}',
                  },
                ],
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify code block with language in expand
      expect(adfString).toContain('"type":"codeBlock"');
      expect(adfString).toContain('"language":"typescript"');
      expect(adfString).toContain('interface User');
      expect(adfString).toContain('"title":"User Interface Example"');
      expect(adfString).toContain('"type":"expand"');
    });

    it('should render code blocks without language in expand', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-004',
        title: 'Test ADR with Plain Code Block',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [
              {
                type: 'group',
                title: 'Console Output Example',
                items: [
                  {
                    type: 'code',
                    code: 'Console output:\nStatus: OK\nTime: 42ms',
                  },
                ],
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify code block without language in expand
      expect(adfString).toContain('"type":"codeBlock"');
      expect(adfString).toContain('Console output');
      expect(adfString).toContain('"title":"Console Output Example"');
      expect(adfString).toContain('"type":"expand"');
    });

    it('should preserve item order within groups', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-005',
        title: 'Test ADR with Ordered Code Examples',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [
              {
                type: 'group',
                title: 'Multiple Examples',
                items: [
                  { type: 'text', content: 'First text' },
                  {
                    type: 'code',
                    language: 'typescript',
                    code: 'const x = 1;',
                  },
                  { type: 'text', content: 'Second text' },
                  { type: 'code', language: 'json', code: '{"key": "value"}' },
                ],
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify all items are present
      expect(adfString).toContain('First text');
      expect(adfString).toContain('const x = 1');
      expect(adfString).toContain('Second text');
      expect(adfString).toContain('\\"key\\"'); // JSON is escaped in ADF

      // Verify order by checking index positions
      const firstTextIndex = adfString.indexOf('First text');
      const codeIndex = adfString.indexOf('const x = 1');
      const secondTextIndex = adfString.indexOf('Second text');
      const jsonIndex = adfString.indexOf('\\"key\\"');

      expect(firstTextIndex).toBeLessThan(codeIndex);
      expect(codeIndex).toBeLessThan(secondTextIndex);
      expect(secondTextIndex).toBeLessThan(jsonIndex);
    });

    it('should not render section when codeExamples is undefined', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-006',
        title: 'Test ADR without Code Examples',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            // codeExamples is undefined
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify "Code Examples" heading does NOT exist
      expect(adfString).not.toContain('"text":"Code Examples"');
    });

    it('should not render section when codeExamples is empty array', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-007',
        title: 'Test ADR with Empty Code Examples',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [], // empty array
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify "Code Examples" heading does NOT exist
      expect(adfString).not.toContain('"text":"Code Examples"');
    });

    it('should handle special characters in code within groups', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-008',
        title: 'Test ADR with Special Characters',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [
              {
                type: 'group',
                title: 'Special Characters Example',
                items: [
                  {
                    type: 'code',
                    language: 'typescript',
                    code: 'const str = "quotes";\nconst arr = [1, 2, 3];\nconst obj = {key: "value"};',
                  },
                ],
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify special characters are preserved
      expect(adfString).toContain('const str');
      expect(adfString).toContain('const arr');
      expect(adfString).toContain('const obj');
    });

    it('should handle multiple programming languages in groups', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-009',
        title: 'Test ADR with Multiple Languages',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Business driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: 'John Doe',
          priority: 'HIGH',
          description: 'Test description',
        },
        problemStatement: {
          need: 'Test need',
          challenge: 'Test challenge',
          decisionRequired: 'Test decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            codeExamples: [
              {
                type: 'group',
                title: 'Multi-Language Examples',
                items: [
                  {
                    type: 'code',
                    language: 'typescript',
                    code: 'const x = 1;',
                  },
                  { type: 'code', language: 'javascript', code: 'var y = 2;' },
                  { type: 'code', language: 'json', code: '{"key": "value"}' },
                  { type: 'code', language: 'yaml', code: 'key: value' },
                  {
                    type: 'code',
                    language: 'sql',
                    code: 'SELECT * FROM users;',
                  },
                  {
                    type: 'code',
                    language: 'python',
                    code: 'def func():\n  pass',
                  },
                ],
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
        ],
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date('2024-01-01'),
      };

      const result = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(result);

      // Verify all languages are present
      expect(adfString).toContain('"language":"typescript"');
      expect(adfString).toContain('"language":"javascript"');
      expect(adfString).toContain('"language":"json"');
      expect(adfString).toContain('"language":"yaml"');
      expect(adfString).toContain('"language":"sql"');
      expect(adfString).toContain('"language":"python"');
    });
  });

  describe('Human-Readable Criteria Names', () => {
    it('should convert PascalCase criteria names to human-readable format', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-001',
        title: 'Test ADR',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Driver'],
          strategicAlignment: ['Alignment'],
          owner: 'Owner',
          priority: 'HIGH',
          description: 'Description',
        },
        problemStatement: {
          need: 'Need',
          challenge: 'Challenge',
          decisionRequired: 'Decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            keyBenefits: ['Benefit'],
            keyRisks: ['Risk'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Overview',
            keyBenefits: ['Benefit'],
            keyRisks: ['Risk'],
          },
        ],
        evaluationCriteria: {
          PerformanceMetrics: {
            weight: 30,
            options: {
              '1': { score: 4, rationale: 'Good performance' },
              '2': { score: 3, rationale: 'Acceptable performance' },
            },
          },
          CostEffectiveness: {
            weight: 40,
            options: {
              '1': { score: 3, rationale: 'Moderate cost' },
              '2': { score: 5, rationale: 'Low cost' },
            },
          },
          APIResponseTime: {
            weight: 30,
            options: {
              '1': { score: 5, rationale: 'Fast' },
              '2': { score: 4, rationale: 'Good' },
            },
          },
        },
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date(),
      };

      const adf = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(adf);

      // Verify PascalCase is converted to human-readable format
      expect(adfString).toContain('Performance Metrics (Score)');
      expect(adfString).toContain('Performance Metrics (Rationale)');
      expect(adfString).toContain('Cost Effectiveness (Score)');
      expect(adfString).toContain('Cost Effectiveness (Rationale)');
      expect(adfString).toContain('API Response Time (Score)');
      expect(adfString).toContain('API Response Time (Rationale)');

      // Verify original names are NOT present
      expect(adfString).not.toContain('PerformanceMetrics (Score)');
      expect(adfString).not.toContain('CostEffectiveness (Score)');
      expect(adfString).not.toContain('APIResponseTime (Score)');
    });

    it('should convert snake_case criteria names to human-readable format', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-001',
        title: 'Test ADR',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Driver'],
          strategicAlignment: ['Alignment'],
          owner: 'Owner',
          priority: 'HIGH',
          description: 'Description',
        },
        problemStatement: {
          need: 'Need',
          challenge: 'Challenge',
          decisionRequired: 'Decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            keyBenefits: ['Benefit'],
            keyRisks: ['Risk'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Overview',
            keyBenefits: ['Benefit'],
            keyRisks: ['Risk'],
          },
        ],
        evaluationCriteria: {
          performance_metrics: {
            weight: 30,
            options: {
              '1': { score: 4, rationale: 'Good performance' },
              '2': { score: 3, rationale: 'Acceptable performance' },
            },
          },
          cost_effectiveness: {
            weight: 40,
            options: {
              '1': { score: 3, rationale: 'Moderate cost' },
              '2': { score: 5, rationale: 'Low cost' },
            },
          },
          api_response_time: {
            weight: 30,
            options: {
              '1': { score: 5, rationale: 'Fast' },
              '2': { score: 4, rationale: 'Good' },
            },
          },
        },
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date(),
      };

      const adf = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(adf);

      // Verify snake_case is converted to human-readable format
      expect(adfString).toContain('Performance Metrics (Score)');
      expect(adfString).toContain('Performance Metrics (Rationale)');
      expect(adfString).toContain('Cost Effectiveness (Score)');
      expect(adfString).toContain('Cost Effectiveness (Rationale)');
      expect(adfString).toContain('API Response Time (Score)');
      expect(adfString).toContain('API Response Time (Rationale)');

      // Verify original names are NOT present
      expect(adfString).not.toContain('performance_metrics (Score)');
      expect(adfString).not.toContain('cost_effectiveness (Score)');
      expect(adfString).not.toContain('api_response_time (Score)');
    });

    it('should handle mixed case criteria names correctly', async () => {
      const adr: ADRTemplateContext = {
        adrId: 'ADR-001',
        title: 'Test ADR',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Driver'],
          strategicAlignment: ['Alignment'],
          owner: 'Owner',
          priority: 'HIGH',
          description: 'Description',
        },
        problemStatement: {
          need: 'Need',
          challenge: 'Challenge',
          decisionRequired: 'Decision',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview',
            keyBenefits: ['Benefit'],
            keyRisks: ['Risk'],
          },
        ],
        evaluationCriteria: {
          DB_Performance: {
            weight: 50,
            options: {
              '1': { score: 4, rationale: 'Good' },
            },
          },
          httpAPI_Latency: {
            weight: 50,
            options: {
              '1': { score: 5, rationale: 'Excellent' },
            },
          },
        },
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        tags: [],
        decisionDate: null,
        supersededBy: null,
        updatedAt: new Date(),
      };

      const adf = await mapper.mapToADF(adr);
      const adfString = JSON.stringify(adf);

      // Verify mixed case with acronyms is handled correctly
      expect(adfString).toContain('DB Performance (Score)');
      expect(adfString).toContain('HTTP API Latency (Score)');
    });
  });
});
