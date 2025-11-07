/**
 * ADR to ADF Mapper Tests
 *
 * TDD approach - tests for transforming ADR entities to ADF format.
 * Uses fixtures from wiki-markup tests for consistency.
 */

import { ADRToADFMapper } from './adr-to-adf.mapper';
import {
  ADRStatus,
  CriteriaRating,
  type ADRTemplateContext,
} from '@product-initiatives-api/architecture-decision-records-models';
import { ADFValidator } from '../adf/adf.validator';

describe('ADRToADFMapper', () => {
  let mapper: ADRToADFMapper;

  beforeEach(() => {
    mapper = new ADRToADFMapper();
  });

  describe('Minimal ADR', () => {
    it('should map minimal ADR with required fields only', () => {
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

      const result = mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
      expect(result.content.length).toBeGreaterThan(0);

      // Should have layout section as first element (containing table and TOC)
      expect(result.content[0].type).toBe('layoutSection');

      // Should have metadata table inside layout section
      const table = findTableInContent(result.content);
      expect(table).toBeDefined();
    });
  });

  describe('Complete ADR', () => {
    it('should map complete ADR with all sections', () => {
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
            name: 'Option A',
            overview: 'First option',
            keyBenefits: ['Benefit 1', 'Benefit 2'],
            keyRisks: ['Risk 1'],
          },
          {
            name: 'Option B',
            overview: 'Second option',
            keyBenefits: ['Benefit 3'],
            keyRisks: ['Risk 2', 'Risk 3'],
          },
        ],
        evaluationCriteria: {
          Performance: {
            weight: 'High',
            description: 'System performance',
            options: {
              'Option A': {
                assessment: 'Good performance',
                rating: CriteriaRating.GOOD,
              },
              'Option B': {
                assessment: 'Okay performance',
                rating: CriteriaRating.OKAY,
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

      const result = mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
      expect(result.content.length).toBeGreaterThan(10); // Should have many sections
    });
  });

  describe('Metadata Section', () => {
    it('should create metadata table with title', () => {
      const adr = createMinimalADR();
      adr.adrId = 'ADR-123';
      adr.title = 'My Test ADR';

      const result = mapper.mapToADF(adr);

      // Find metadata table (now inside layout section)
      const table = findTableInContent(result.content);
      expect(table).toBeDefined();

      // Table should contain title in cells (ADR ID is for page title, not in metadata)
      const tableContent = JSON.stringify(table);
      expect(tableContent).toContain('My Test ADR');
    });

    it('should create table with status, date, and tags', () => {
      const adr = createMinimalADR();
      adr.status = ADRStatus.APPROVED;
      adr.decisionDate = new Date('2024-01-15');
      adr.tags = ['architecture', 'api'];

      const result = mapper.mapToADF(adr);

      const table = findTableInContent(result.content);
      expect(table).toBeDefined();
      expect((table as any).content.length).toBeGreaterThan(0);
    });
  });

  describe('Overview Section', () => {
    it('should include overview in metadata table', () => {
      const adr = createMinimalADR();
      adr.overview.businessDrivers = ['Driver 1', 'Driver 2'];
      adr.overview.description = 'Test overview description';

      const result = mapper.mapToADF(adr);

      // Overview is now part of the metadata table (inside layout section)
      const table = findTableInContent(result.content);
      expect(table).toBeDefined();

      // Table should contain overview information
      const tableContent = JSON.stringify(table);
      expect(tableContent).toContain('Driver 1');
      expect(tableContent).toContain('Test overview description');
    });
  });

  describe('Problem Statement Section', () => {
    it('should create problem statement with heading and content', () => {
      const adr = createMinimalADR();
      adr.problemStatement.need = 'Business need description';
      adr.problemStatement.challenge = 'Technical challenge';

      const result = mapper.mapToADF(adr);

      const problemHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Problem Statement')
      );
      expect(problemHeading).toBeDefined();
    });
  });

  describe('Options Section', () => {
    it('should create section for each option with benefits and risks', () => {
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

      const result = mapper.mapToADF(adr);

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
    it('should create table with criteria assessments', () => {
      const adr = createMinimalADR();
      adr.evaluationCriteria = {
        Performance: {
          weight: 'High',
          description: 'System performance',
          options: {
            'Option A': {
              assessment: 'Good performance',
              rating: CriteriaRating.GOOD,
            },
          },
        },
      };

      const result = mapper.mapToADF(adr);

      const evaluationHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Evaluation Criteria')
      );
      expect(evaluationHeading).toBeDefined();
    });

    it('should skip evaluation criteria if null', () => {
      const adr = createMinimalADR();
      adr.evaluationCriteria = null;

      const result = mapper.mapToADF(adr);

      const evaluationHeading = result.content.find(
        node =>
          node.type === 'heading' &&
          (node as any).content[0]?.text?.includes('Evaluation Criteria')
      );
      expect(evaluationHeading).toBeUndefined();
    });
  });

  describe('Decision Outcome Section', () => {
    it('should create decision table with selected option', () => {
      const adr = createMinimalADR();
      adr.decisionOutcome = {
        selectedOption: 'Option A',
        justification: ['Reason 1', 'Reason 2'],
        stakeholders: {
          decisionMakers: ['CTO'],
        },
      };

      const result = mapper.mapToADF(adr);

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

    it('should show empty decision table if outcome is null', () => {
      const adr = createMinimalADR();
      adr.decisionOutcome = null;

      const result = mapper.mapToADF(adr);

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
    it('should generate valid ADF that passes validation', () => {
      const adr = createCompleteADR();

      const result = mapper.mapToADF(adr);

      const validator = new ADFValidator();
      const validationResult = validator.validate(result);

      expect(validationResult.valid).toBe(true);
      expect(validationResult.errors).toHaveLength(0);
    });

    it('T024: should generate valid ADF with diagrams that passes validation', () => {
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

      const result = mapper.mapToADF(adr);

      const validator = new ADFValidator();
      const validationResult = validator.validate(result);

      expect(validationResult.valid).toBe(true);
      expect(validationResult.errors).toHaveLength(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty arrays gracefully', () => {
      const adr = createMinimalADR();
      adr.options = [];
      adr.tags = [];

      const result = mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
    });

    it('should handle special characters in text', () => {
      const adr = createMinimalADR();
      adr.title = 'ADR with <special> & "quotes" characters';
      adr.overview.description = 'Description with \\ backslashes';

      const result = mapper.mapToADF(adr);

      expect(result.version).toBe(1);
      // Special characters should be preserved in the document
      const resultString = JSON.stringify(result);
      expect(resultString).toContain('<special>');
      expect(resultString).toContain('backslashes');
    });
  });

  describe('T013-T015: Diagram Rendering', () => {
    describe('T013: ADRToADFMapper diagram rendering', () => {
      it('should render a single diagram with full width', () => {
        const adr = createMinimalADR();
        adr.options[0].diagrams = [
          {
            title: 'System Context',
            description: 'High-level architecture diagram',
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\\n  A[User]-->B[System]',
          },
        ];

        const result = mapper.mapToADF(adr);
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

      it('should render diagram with optional Miro link', () => {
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

        const result = mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have Miro link
        expect(resultString).toContain('https://miro.com/app/board/abc123');
        expect(resultString).toContain('View in Miro');
      });

      it('should handle option with no diagrams (backward compatibility)', () => {
        const adr = createMinimalADR();
        // No diagrams field - backward compatibility

        const result = mapper.mapToADF(adr);

        expect(result.version).toBe(1);
        expect(result.type).toBe('doc');
        // Should not throw error
      });
    });

    describe('T014: 2-column layout generation for diagram pairs', () => {
      it('should render 2 diagrams in 2-column layout', () => {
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

        const result = mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have layout section for 2-column
        expect(resultString).toContain('"type":"layoutSection"');
        expect(resultString).toContain('"type":"layoutColumn"');
        // Should have both diagrams
        expect(resultString).toContain('Diagram 1');
        expect(resultString).toContain('Diagram 2');
      });

      it('should render 4 diagrams in 2 sections of 2-column layout', () => {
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

        const result = mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have multiple layout sections
        expect(resultString).toContain('"type":"layoutSection"');
        // Should have all 4 diagrams
        expect(resultString).toContain('Diagram 1');
        expect(resultString).toContain('Diagram 2');
        expect(resultString).toContain('Diagram 3');
        expect(resultString).toContain('Diagram 4');
      });
    });

    describe('T015: Full-width rendering for odd diagrams', () => {
      it('should render 3 diagrams: 2-column layout + full-width', () => {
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
            title: 'Diagram 3 (Full Width)',
            description: 'Third diagram at full width',
            diagramType: 'sequence',
            mermaidSyntax: 'sequenceDiagram\\n  A->>B: Call',
          },
        ];

        const result = mapper.mapToADF(adr);
        const resultString = JSON.stringify(result);

        // Should have all 3 diagrams
        expect(resultString).toContain('Diagram 1');
        expect(resultString).toContain('Diagram 2');
        expect(resultString).toContain('Diagram 3 (Full Width)');
        // Should have layout section for first 2
        expect(resultString).toContain('"type":"layoutSection"');
        // Third should be outside layout (full width)
        expect(resultString).toContain('Third diagram at full width');
      });
    });
  });
});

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
          'Option A': {
            assessment: 'Good',
            rating: CriteriaRating.GOOD,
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
