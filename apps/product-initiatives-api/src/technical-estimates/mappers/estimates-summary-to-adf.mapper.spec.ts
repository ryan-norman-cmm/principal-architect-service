import { describe, it, expect, beforeEach } from 'vitest';
import { EstimatesSummaryToADFMapper } from './estimates-summary-to-adf.mapper';
import { ADFValidator } from '@product-initiatives-api/confluence-client';
import type { TechnicalEstimatesDocument } from '@product-initiatives-api/technical-estimates-models';

describe('EstimatesSummaryToADFMapper', () => {
  let mapper: EstimatesSummaryToADFMapper;
  let validator: ADFValidator;

  beforeEach(() => {
    mapper = new EstimatesSummaryToADFMapper();
    validator = new ADFValidator();
  });

  /**
   * Minimal technical estimates document for testing
   */
  const minimalDocument: TechnicalEstimatesDocument = {
    metadata: {
      feature: 'Patient Portal Enhancement',
      purpose: 'Enable patient self-service capabilities',
      targetRelease: 'Q2 2025',
      status: 'Draft',
      created: '2025-01-01',
      technicalLead: 'John Doe',
      productManager: 'Jane Smith',
      estimator: 'Bob Jones',
    },
    securityAuthentication: {
      oauth2Scopes: [],
      roleBasedAccessControls: [],
      subtotalWeeks: 3,
    },
    serviceDependencies: {
      subtotalWeeks: 11,
    },
    healthcareStandards: {
      fhirResourceProfiles: [],
      subtotalWeeks: 20,
    },
    workflowOrchestration: {
      bpmWorkflows: [],
      subtotalWeeks: 0,
    },
    eventsNotifications: {
      subtotalWeeks: 5,
    },
    uiTechnicalRequirements: {
      screens: [],
      components: [],
      subtotalWeeks: 8,
    },
    performanceScale: {
      performanceOptimizations: [],
      dataMigrationArchival: [],
      subtotalWeeks: 0,
    },
    testingQuality: {
      featureE2ETests: [],
      smokeTests: [],
      monitoringAlerting: [],
      subtotalWeeks: 4,
    },
    platformCapabilities: {
      platformServicesSetup: [],
      subtotalWeeks: 0,
    },
    summary: {
      totalsByCategory: [
        { category: 'Security & Authentication', weeks: 3 },
        { category: 'Service Dependencies', weeks: 11 },
        { category: 'Healthcare Standards', weeks: 20 },
        { category: 'Workflow Orchestration', weeks: 0 },
        { category: 'Events & Notifications', weeks: 5 },
        { category: 'UI Technical Requirements', weeks: 8 },
        { category: 'Performance & Scale', weeks: 0 },
        { category: 'Testing & Quality', weeks: 4 },
        { category: 'Platform Capabilities', weeks: 0 },
      ],
      grandTotalWeeks: 51,
    },
    assumptions: {
      keyAssumptions: [],
      externalDependencies: [],
      openQuestions: [],
    },
    criticalPath: [],
  };

  /**
   * T008: Test basic ADF structure
   */
  describe('Basic ADF structure', () => {
    it('should generate valid ADF document', () => {
      const adf = mapper.mapToADF(minimalDocument);

      expect(adf).toBeDefined();
      expect(adf.version).toBe(1);
      expect(adf.type).toBe('doc');
      expect(adf.content).toBeDefined();
      expect(adf.content.length).toBeGreaterThan(0);

      // Validate with ADFValidator
      const result = validator.validate(adf);
      expect(result.valid).toBe(true);
      if (!result.valid) {
        console.error('Validation errors:', result.errors);
      }
    });

    it('should have H1 heading with feature name', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const headingNode = adf.content.find(
        (node: any) => node.type === 'heading' && node.attrs?.level === 1
      );

      expect(headingNode).toBeDefined();
      expect(headingNode?.content?.[0]?.text).toContain(
        'Patient Portal Enhancement'
      );
    });

    it('should include metadata info panel', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const panelNode = adf.content.find(
        (node: any) => node.type === 'panel' && node.attrs?.panelType === 'info'
      );

      expect(panelNode).toBeDefined();
    });
  });

  /**
   * T008: Test category table generation
   */
  describe('T008: Category summary table', () => {
    it('should generate table with correct headers', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const tableNode = adf.content.find((node: any) => node.type === 'table');
      expect(tableNode).toBeDefined();

      // Check header row
      const headerRow = tableNode?.content?.[0];
      expect(headerRow).toBeDefined();
      expect(headerRow?.content?.length).toBe(4); // 4 columns

      // Check header cell contents
      const headerTexts = headerRow?.content?.map(
        (cell: any) => cell.content?.[0]?.content?.[0]?.text
      );
      expect(headerTexts).toContain('Category');
      expect(headerTexts).toContain('Precise Total');
      expect(headerTexts).toContain('Rounded Total');
      expect(headerTexts).toContain('Rounding Rule');
    });

    it('should include all non-zero categories in table', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const tableNode = adf.content.find((node: any) => node.type === 'table');
      const dataRows = tableNode?.content?.slice(1); // Skip header row

      // Should have 6 non-zero categories (excluding 3 zero categories)
      expect(dataRows?.length).toBe(6);

      // Verify category names are present
      const categoryNames = dataRows?.map(
        (row: any) => row.content?.[0]?.content?.[0]?.content?.[0]?.text
      );
      expect(categoryNames).toContain('Security & Authentication');
      expect(categoryNames).toContain('Service Dependencies');
      expect(categoryNames).toContain('Healthcare Standards');
      expect(categoryNames).not.toContain('Workflow Orchestration'); // Zero category
    });

    it('should display both precise and rounded totals', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const tableNode = adf.content.find((node: any) => node.type === 'table');
      const firstDataRow = tableNode?.content?.[1]; // First data row after header

      // Security & Authentication: 3 weeks → rounds to 4 weeks
      const preciseCell = firstDataRow?.content?.[1];
      const roundedCell = firstDataRow?.content?.[2];

      expect(preciseCell?.content?.[0]?.content?.[0]?.text).toContain('3 week');
      expect(roundedCell?.content?.[0]?.content?.[0]?.text).toContain('4 week'); // Rounded up to 4 weeks
    });

    it('should include rounding rule descriptions', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const tableNode = adf.content.find((node: any) => node.type === 'table');
      const firstDataRow = tableNode?.content?.[1]; // Security & Authentication

      const ruleCell = firstDataRow?.content?.[3];
      const ruleText = ruleCell?.content?.[0]?.content?.[0]?.text;

      expect(ruleText).toContain('<2 months');
      expect(ruleText).toContain('rounded up');
    });
  });

  /**
   * T014: Test ADF generation with category totals
   */
  describe('T014: Category totals rendering', () => {
    it('should apply correct rounding for < 2 months categories', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const tableNode = adf.content.find((node: any) => node.type === 'table');

      // Security & Authentication: 3 weeks → 4 weeks (< 8 weeks rule)
      const securityRow = tableNode?.content?.find((row: any) =>
        row.content?.[0]?.content?.[0]?.content?.[0]?.text?.includes('Security')
      );

      const roundedValue =
        securityRow?.content?.[2]?.content?.[0]?.content?.[0]?.text;
      expect(roundedValue).toBe('4 weeks');
    });

    it('should apply correct rounding for 2-6 months categories', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const tableNode = adf.content.find((node: any) => node.type === 'table');

      // Service Dependencies: 11 weeks → 3 months (8-26 weeks rule, rounds up)
      const serviceRow = tableNode?.content?.find((row: any) =>
        row.content?.[0]?.content?.[0]?.content?.[0]?.text?.includes(
          'Service Dependencies'
        )
      );

      const roundedValue =
        serviceRow?.content?.[2]?.content?.[0]?.content?.[0]?.text;
      expect(roundedValue).toBe('3 months');
    });

    it('should apply correct rounding for 6+ months categories', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const tableNode = adf.content.find((node: any) => node.type === 'table');

      // Healthcare Standards: 20 weeks → 5 months (rounds to nearest month in 2-6 range)
      const healthcareRow = tableNode?.content?.find((row: any) =>
        row.content?.[0]?.content?.[0]?.content?.[0]?.text?.includes(
          'Healthcare'
        )
      );

      const roundedValue =
        healthcareRow?.content?.[2]?.content?.[0]?.content?.[0]?.text;
      expect(roundedValue).toBe('5 months');
    });

    it('should exclude categories with zero weeks', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const tableNode = adf.content.find((node: any) => node.type === 'table');

      const allRows = tableNode?.content || [];
      const rowTexts = allRows
        .map((row: any) => row.content?.[0]?.content?.[0]?.content?.[0]?.text)
        .filter(Boolean);

      // Zero categories should not appear
      expect(rowTexts).not.toContain('Workflow Orchestration');
      expect(rowTexts).not.toContain('Performance & Scale');
      expect(rowTexts).not.toContain('Platform Capabilities');
    });
  });

  /**
   * T015: Test grand total panel generation
   */
  describe('T015: Grand total panel', () => {
    it('should include grand total panel', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const panels = adf.content.filter((node: any) => node.type === 'panel');
      expect(panels.length).toBeGreaterThan(1); // At least metadata panel + grand total panel
    });

    it('should display both precise and rounded grand totals', () => {
      const adf = mapper.mapToADF(minimalDocument);

      // Find the panel that contains grand total information
      const grandTotalSection = JSON.stringify(adf.content);

      // 51 weeks should be displayed as precise
      expect(grandTotalSection).toContain('51 week');

      // 51 weeks → 4 quarters (51/13 = 3.92 → rounds to 4)
      expect(grandTotalSection).toContain('4 quarter');
    });

    it('should show correct rounding rule for grand total', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const content = JSON.stringify(adf.content);

      // 51 weeks is 6+ months, should use quarterly rounding
      expect(content).toContain('6+ months');
      expect(content).toContain('quarter');
    });
  });

  /**
   * T008: Test rounding methodology section
   */
  describe('Rounding methodology', () => {
    it('should include rounding methodology section', () => {
      const adf = mapper.mapToADF(minimalDocument);

      const headingNodes = adf.content.filter(
        (node: any) => node.type === 'heading'
      );

      const methodologyHeading = headingNodes.find((node: any) =>
        node.content?.[0]?.text?.includes('Rounding Methodology')
      );

      expect(methodologyHeading).toBeDefined();
    });

    it('should explain all three rounding rules', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const content = JSON.stringify(adf.content);

      // Should explain Rule 1: < 2 months
      expect(content).toContain('2 months');
      expect(content).toContain('2-week');

      // Should explain Rule 2: 2-6 months
      expect(content).toContain('2-6 months');

      // Should explain Rule 3: 6+ months
      expect(content).toContain('6+ months');
      expect(content).toContain('quarter');
    });

    it('should include threshold definitions', () => {
      const adf = mapper.mapToADF(minimalDocument);
      const content = JSON.stringify(adf.content);

      expect(content).toContain('8 week');
      expect(content).toContain('26 week');
    });
  });

  /**
   * T020: Test navigation links to detailed estimates
   */
  describe('T020 [US2]: Navigation to detailed estimates', () => {
    it('should include link to detailed estimates when confluencePageUrl is provided', () => {
      const docWithDetailedUrl: TechnicalEstimatesDocument = {
        ...minimalDocument,
        metadata: {
          ...minimalDocument.metadata,
          confluencePageUrl: 'https://confluence.example.com/pages/654321',
        },
      };

      const adf = mapper.mapToADF(docWithDetailedUrl);

      // Find "Detailed Estimates" heading
      const headings = adf.content.filter(
        (node: any) => node.type === 'heading'
      );
      const detailedHeading = headings.find((node: any) =>
        node.content?.[0]?.text?.includes('Detailed Estimates')
      );

      expect(detailedHeading).toBeDefined();
      expect(detailedHeading?.attrs?.level).toBe(2); // H2 heading

      // Find paragraph with link
      const content = JSON.stringify(adf.content);
      expect(content).toContain('https://confluence.example.com/pages/654321');
      expect(content).toContain('View full technical estimates document');
    });

    it('should not include detailed estimates section when confluencePageUrl is missing', () => {
      const docWithoutUrl: TechnicalEstimatesDocument = {
        ...minimalDocument,
        metadata: {
          ...minimalDocument.metadata,
          // No confluencePageUrl
        },
      };

      const adf = mapper.mapToADF(docWithoutUrl);

      const headings = adf.content.filter(
        (node: any) => node.type === 'heading'
      );
      const detailedHeading = headings.find((node: any) =>
        node.content?.[0]?.text?.includes('Detailed Estimates')
      );

      expect(detailedHeading).toBeUndefined();
    });

    it('should create proper link structure in ADF', () => {
      const docWithDetailedUrl: TechnicalEstimatesDocument = {
        ...minimalDocument,
        metadata: {
          ...minimalDocument.metadata,
          confluencePageUrl: 'https://confluence.example.com/pages/999999',
        },
      };

      const adf = mapper.mapToADF(docWithDetailedUrl);

      // Find the paragraph after the Detailed Estimates heading
      const headingIndex = adf.content.findIndex(
        (node: any) =>
          node.type === 'heading' &&
          node.content?.[0]?.text?.includes('Detailed Estimates')
      );

      expect(headingIndex).toBeGreaterThan(-1);

      // The paragraph with the link should be right after the heading
      const linkParagraph = adf.content[headingIndex + 1];
      expect(linkParagraph?.type).toBe('paragraph');

      // Check for link node structure
      const linkNode = linkParagraph?.content?.find(
        (node: any) => node.type === 'text' && node.marks
      );
      expect(linkNode).toBeDefined();

      // Verify link mark with correct URL
      const linkMark = linkNode?.marks?.find(
        (mark: any) => mark.type === 'link'
      );
      expect(linkMark).toBeDefined();
      expect(linkMark?.attrs?.href).toBe(
        'https://confluence.example.com/pages/999999'
      );
    });
  });

  /**
   * Edge cases and validation
   */
  describe('Edge cases', () => {
    it('should handle document with all zero categories', () => {
      const allZeroDoc: TechnicalEstimatesDocument = {
        ...minimalDocument,
        summary: {
          totalsByCategory: [
            { category: 'Security & Authentication', weeks: 0 },
            { category: 'Service Dependencies', weeks: 0 },
          ],
          grandTotalWeeks: 0,
        },
      };

      const adf = mapper.mapToADF(allZeroDoc);
      const result = validator.validate(adf);
      expect(result.valid).toBe(true);

      const tableNode = adf.content.find((node: any) => node.type === 'table');
      const dataRows = tableNode?.content?.slice(1); // Skip header
      expect(dataRows?.length).toBe(0); // No data rows for zero categories
    });

    it('should handle very large week totals', () => {
      const largeDoc: TechnicalEstimatesDocument = {
        ...minimalDocument,
        summary: {
          totalsByCategory: [
            { category: 'Large Project', weeks: 260 }, // 20 quarters
          ],
          grandTotalWeeks: 260,
        },
      };

      const adf = mapper.mapToADF(largeDoc);
      const result = validator.validate(adf);
      expect(result.valid).toBe(true);

      const content = JSON.stringify(adf.content);
      expect(content).toContain('20 quarter');
    });

    it('should handle fractional weeks in precise totals', () => {
      const fractionalDoc: TechnicalEstimatesDocument = {
        ...minimalDocument,
        summary: {
          totalsByCategory: [{ category: 'Test Category', weeks: 3.5 }],
          grandTotalWeeks: 3.5,
        },
      };

      const adf = mapper.mapToADF(fractionalDoc);
      const result = validator.validate(adf);
      expect(result.valid).toBe(true);
    });
  });
});
