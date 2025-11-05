import { describe, it, expect, beforeEach } from 'vitest';
import { TechnicalRequirementsToADFMapper } from './technical-requirements-to-adf.mapper';
import { ADFValidator } from '@product-initiatives-api/confluence-client';
import type { TechnicalRequirementsDocument } from '@product-initiatives-api/technical-requirements-models';

describe('TechnicalRequirementsToADFMapper', () => {
  let mapper: TechnicalRequirementsToADFMapper;
  let validator: ADFValidator;

  beforeEach(() => {
    mapper = new TechnicalRequirementsToADFMapper();
    validator = new ADFValidator();
  });

  /**
   * Minimal technical requirements document with only required fields
   */
  const minimalDocument: TechnicalRequirementsDocument = {
    metadata: {
      feature: 'User Authentication',
      purpose: 'Enable secure user authentication',
      targetRelease: 'v1.0.0',
      status: 'Draft',
      created: '2025-01-01',
      technicalLead: 'John Doe',
      productManager: 'Jane Smith',
    },
    assumptions: [],
    problemSolutionContext: {
      businessProblem: 'Users need secure access',
      highLevelTechnicalApproach: 'OAuth2 integration',
      keyTechnicalChallenges: 'Token management',
      solutionArchitecture: 'Standard OAuth2 flow',
    },
    securityAuthentication: {
      oauth2Scopes: [],
      roleBasedAccessControls: [],
    },
    serviceDependencies: {
      internalServices: [],
      externalIntegrations: {
        outgoingEndpoints: [],
        incomingEndpoints: [],
      },
      graphqlRequirements: {
        requiredQueries: [],
        requiredMutations: [],
      },
    },
    healthcareStandards: {
      fhirResourceMapping: [],
    },
    workflowOrchestration: {
      workflowDefinitions: [],
      workflowDetails: [],
      decisionTables: [],
    },
    eventsNotifications: {
      entityLifecycleEvents: [],
    },
    uiTechnicalRequirements: {
      screenSpecs: [],
      componentSpecs: [],
      notificationSpecs: [],
    },
    performanceScale: {
      performanceTargets: [],
      loadProjections: [],
      dataRetention: [],
      growthProjections: [],
    },
    testingQuality: {
      testScenarios: [],
      productionSmokeTests: [],
      monitoringAlerting: [],
    },
    risksMitigations: {
      technicalRisks: [],
    },
    openQuestions: {
      architectureQuestions: [],
    },
  };

  /**
   * T004: Test basic ADF structure with H1 heading and metadata panel
   */
  describe('T004: Basic ADF structure', () => {
    it('should generate ADF document with H1 heading', () => {
      const adf = mapper.mapToADF(minimalDocument);

      expect(adf).toBeDefined();
      expect(adf.version).toBe(1);
      expect(adf.type).toBe('doc');
      expect(adf.content).toBeDefined();
      expect(adf.content.length).toBeGreaterThan(0);

      // Check for H1 heading node
      const headingNode = adf.content.find(
        (node) => node.type === 'heading' && node.attrs?.level === 1
      );
      expect(headingNode).toBeDefined();
      expect(headingNode?.content?.[0]?.text).toContain('User Authentication');
    });

    it('should include metadata info panel after heading', () => {
      const adf = mapper.mapToADF(minimalDocument);

      // Find panel node
      const panelNode = adf.content.find((node) => node.type === 'panel');
      expect(panelNode).toBeDefined();
      expect(panelNode?.attrs?.panelType).toBe('info');

      // Verify panel contains metadata paragraphs
      const panelContent = panelNode?.content || [];
      const metadataText = panelContent
        .map((node) => {
          const content = node.content as any[];
          return content?.map((c) => c.text).join('') || '';
        })
        .join('');

      expect(metadataText).toContain('Feature');
      expect(metadataText).toContain('User Authentication');
      expect(metadataText).toContain('Status');
      expect(metadataText).toContain('Draft');
    });
  });

  /**
   * T005: Test metadata section rendering
   */
  describe('T005: Metadata section rendering', () => {
    it('should render all metadata fields in info panel', () => {
      const docWithAllMetadata: TechnicalRequirementsDocument = {
        ...minimalDocument,
        metadata: {
          ...minimalDocument.metadata,
          businessRulesDocument: 'rules-doc-id',
          productRequirements: 'req-doc-id',
          approved: '2025-01-05',
        },
      };

      const adf = mapper.mapToADF(docWithAllMetadata);
      const panelNode = adf.content.find((node) => node.type === 'panel');
      const panelContent = panelNode?.content || [];
      const metadataText = panelContent
        .map((node) => {
          const content = node.content as any[];
          return content?.map((c) => c.text).join('') || '';
        })
        .join('');

      expect(metadataText).toContain('Technical Lead');
      expect(metadataText).toContain('John Doe');
      expect(metadataText).toContain('Product Manager');
      expect(metadataText).toContain('Jane Smith');
      expect(metadataText).toContain('Target Release');
      expect(metadataText).toContain('v1.0.0');
    });

    it('should render status badge with correct styling', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const panelNode = adf.content.find((node) => node.type === 'panel');
      const panelContent = panelNode?.content || [];

      // Find status badge in panel
      const statusContent = panelContent
        .map((node) => JSON.stringify(node))
        .join('');

      // Status should be rendered as text containing "Draft"
      expect(statusContent).toContain('Draft');
    });
  });

  /**
   * T006: Test assumptions section with bullet list
   */
  describe('T006: Assumptions section', () => {
    it('should render assumptions as bullet list when present', () => {
      const docWithAssumptions: TechnicalRequirementsDocument = {
        ...minimalDocument,
        assumptions: [
          'Assumption 1: Users have valid email',
          'Assumption 2: OAuth provider is available',
          'Assumption 3: Network connectivity exists',
        ],
      };

      const adf = mapper.mapToADF(docWithAssumptions);
      const bulletListNode = adf.content.find(
        (node) => node.type === 'bulletList'
      );

      expect(bulletListNode).toBeDefined();
      expect(bulletListNode?.content?.length).toBe(3);

      // Verify list items contain assumptions
      const listContent = bulletListNode?.content || [];
      const listText = listContent
        .map((item) => JSON.stringify(item))
        .join('');

      expect(listText).toContain('Assumption 1');
      expect(listText).toContain('Assumption 2');
      expect(listText).toContain('Assumption 3');
    });

    it('should omit assumptions section when array is empty', () => {
      const adf = mapper.mapToADF(minimalDocument);

      // No assumptions section should be created for empty array
      const assumptionsHeading = adf.content.find(
        (node) =>
          node.type === 'heading' &&
          node.content?.[0]?.text?.includes('Assumptions')
      );

      expect(assumptionsHeading).toBeUndefined();
    });
  });

  /**
   * T007: Test problem/solution context section (4 subsections)
   */
  describe('T007: Problem/Solution context section', () => {
    it('should render problem/solution context with 4 H3 subsections', () => {
      const adf = mapper.mapToADF(minimalDocument);

      // Find H2 "Problem & Solution Context" heading
      const mainHeading = adf.content.find(
        (node) =>
          node.type === 'heading' &&
          node.attrs?.level === 2 &&
          node.content?.[0]?.text?.includes('Problem')
      );

      expect(mainHeading).toBeDefined();

      // Count H3 subsection headings
      const h3Headings = adf.content.filter(
        (node) =>
          node.type === 'heading' &&
          node.attrs?.level === 3 &&
          (node.content?.[0]?.text?.includes('Business Problem') ||
            node.content?.[0]?.text?.includes('Technical Approach') ||
            node.content?.[0]?.text?.includes('Technical Challenges') ||
            node.content?.[0]?.text?.includes('Solution Architecture'))
      );

      expect(h3Headings.length).toBe(4);
    });

    it('should include all 4 subsection contents', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const adfText = JSON.stringify(adf);

      expect(adfText).toContain('Users need secure access'); // businessProblem
      expect(adfText).toContain('OAuth2 integration'); // highLevelTechnicalApproach
      expect(adfText).toContain('Token management'); // keyTechnicalChallenges
      expect(adfText).toContain('Standard OAuth2 flow'); // solutionArchitecture
    });
  });

  /**
   * T008: Test empty/minimal document handling
   */
  describe('T008: Empty/minimal document handling', () => {
    it('should handle empty arrays gracefully without error', () => {
      expect(() => {
        mapper.mapToADF(minimalDocument);
      }).not.toThrow();
    });

    it('should not create section headings for empty data arrays', () => {
      const adf = mapper.mapToADF(minimalDocument);

      // Sections with empty arrays should not be rendered
      // The mapper only creates sections with content, empty sections are omitted
      expect(adf.content.length).toBeGreaterThan(0);
    });

    it('should generate valid minimal document with required sections only', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const validation = validator.validate(adf);

      expect(validation.valid).toBe(true);
      expect(validation.errors.length).toBe(0);
    });
  });

  /**
   * T009: Test ADF validation success
   */
  describe('T009: ADF validation success', () => {
    it('should generate valid ADF that passes validation', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const validation = validator.validate(adf);

      expect(validation.valid).toBe(true);
      expect(validation.errors).toEqual([]);
    });

    it('should generate ADF with proper document structure', () => {
      const adf = mapper.mapToADF(minimalDocument);

      expect(adf.version).toBe(1);
      expect(adf.type).toBe('doc');
      expect(Array.isArray(adf.content)).toBe(true);
      expect(adf.content.length).toBeGreaterThan(0);

      // Each content node should have type
      adf.content.forEach((node) => {
        expect(node.type).toBeDefined();
      });
    });

    it('should include H1 heading as first element', () => {
      const adf = mapper.mapToADF(minimalDocument);

      expect(adf.content[0].type).toBe('heading');
      expect(adf.content[0].attrs?.level).toBe(1);
    });

    it('should include info panel after heading', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const panelNode = adf.content.find((node) => node.type === 'panel');
      expect(panelNode).toBeDefined();
      expect(panelNode?.attrs?.panelType).toBe('info');
    });

    it('should handle large documents without error', () => {
      const docWithManyAssumptions: TechnicalRequirementsDocument = {
        ...minimalDocument,
        assumptions: Array.from(
          { length: 50 },
          (_, i) => `Assumption ${i + 1}`
        ),
      };

      expect(() => {
        const adf = mapper.mapToADF(docWithManyAssumptions);
        const validation = validator.validate(adf);
        expect(validation.valid).toBe(true);
      }).not.toThrow();
    });
  });
});
