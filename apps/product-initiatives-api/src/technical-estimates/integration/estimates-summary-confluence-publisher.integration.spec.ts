import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TechnicalEstimatesController } from '../technical-estimates.controller';
import { EstimatesSummaryToADFMapper } from '../mappers/estimates-summary-to-adf.mapper';
import { ADFValidator } from '@product-initiatives-api/confluence-client';
import type { TechnicalEstimatesDocument } from '@product-initiatives-api/technical-estimates-models';

/**
 * T019: Integration tests for technical estimates summary Confluence publisher
 *
 * Tests the end-to-end flow:
 * 1. Load TechnicalEstimatesDocument from service
 * 2. Apply intelligent rounding to category totals
 * 3. Generate valid ADF document with summary table
 * 4. Publish to Confluence
 * 5. Verify all non-zero categories included
 * 6. Verify grand total calculated correctly
 */
describe('Technical Estimates Summary Confluence Publisher Integration', () => {
  let controller: TechnicalEstimatesController;
  let mapper: EstimatesSummaryToADFMapper;
  let validator: ADFValidator;
  let mockService: any;
  let mockConfluenceService: any;

  const testDocument: TechnicalEstimatesDocument = {
    _id: '550e8400-e29b-41d4-a716-446655440000',
    metadata: {
      feature: 'Patient Portal V2',
      purpose: 'Modernize patient self-service capabilities',
      targetRelease: 'Q2 2025',
      status: 'Approved',
      created: '2025-01-01',
      technicalLead: 'Alice Developer',
      productManager: 'Bob Manager',
      estimator: 'Charlie Architect',
      confluenceSummaryPageUrl: 'https://confluence.example.com/pages/789012',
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
      subtotalWeeks: 2,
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
        { category: 'Performance & Scale', weeks: 2 },
        { category: 'Testing & Quality', weeks: 4 },
        { category: 'Platform Capabilities', weeks: 0 },
      ],
      grandTotalWeeks: 53,
    },
    assumptions: {
      keyAssumptions: [],
      externalDependencies: [],
      openQuestions: [],
    },
    criticalPath: [],
  };

  beforeEach(() => {
    mockService = {
      findOne: vi.fn().mockResolvedValue(testDocument),
    };

    mockConfluenceService = {
      updatePage: vi.fn().mockResolvedValue({ success: true }),
    };

    mapper = new EstimatesSummaryToADFMapper();
    validator = new ADFValidator();

    controller = new TechnicalEstimatesController(
      mockService,
      mockConfluenceService,
      mapper
    );
  });

  describe('publishSummary() - Full Integration', () => {
    /**
     * T019: Test end-to-end publish flow
     *
     * Verifies complete workflow:
     * 1. Document loaded from service
     * 2. Rounding applied to all category totals
     * 3. ADF generated and validated
     * 4. Published to Confluence successfully
     */
    it('should successfully publish summary with rounding applied', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      const result = await controller.publishSummary(documentId);

      // Verify document was fetched
      expect(mockService.findOne).toHaveBeenCalledWith(documentId);

      // Verify Confluence service was called with correct page ID
      expect(mockConfluenceService.updatePage).toHaveBeenCalled();
      const updateCall = mockConfluenceService.updatePage.mock.calls[0];
      expect(updateCall[0]).toBe('789012'); // Page ID extracted from URL
      expect(updateCall[2]).toBeUndefined(); // No version parameter
      expect(updateCall[3]).toBe('atlas_doc_format'); // ADF format

      // Verify success response
      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(
        testDocument.metadata.confluenceSummaryPageUrl
      );
    });

    /**
     * T019: Verify all non-zero categories included
     */
    it('should include all categories with >0 weeks in summary', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      await controller.publishSummary(documentId);

      // Extract ADF content from Confluence service call
      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      // Validate ADF structure
      const validationResult = validator.validate(adf);
      expect(validationResult.valid).toBe(true);

      // Find the category table in ADF
      const tableNode = adf.content.find((node: any) => node.type === 'table');
      expect(tableNode).toBeDefined();

      // Skip header row
      const dataRows = tableNode?.content?.slice(1) || [];

      // Should have 7 non-zero categories
      expect(dataRows.length).toBe(7);

      // Verify specific categories are present
      const categoryTexts = dataRows.map(
        (row: any) => row.content?.[0]?.content?.[0]?.content?.[0]?.text
      );

      expect(categoryTexts).toContain('Security & Authentication');
      expect(categoryTexts).toContain('Service Dependencies');
      expect(categoryTexts).toContain('Healthcare Standards');
      expect(categoryTexts).toContain('Events & Notifications');
      expect(categoryTexts).toContain('UI Technical Requirements');
      expect(categoryTexts).toContain('Performance & Scale');
      expect(categoryTexts).toContain('Testing & Quality');

      // Verify zero categories excluded
      expect(categoryTexts).not.toContain('Workflow Orchestration');
      expect(categoryTexts).not.toContain('Platform Capabilities');
    });

    /**
     * T019: Verify grand total calculated correctly
     */
    it('should calculate and display correct grand total', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      const result = await controller.publishSummary(documentId);

      // Verify summary statistics in response
      expect(result.summary.componentCount).toBe(9); // Total categories
      expect(result.summary.categories).toBe(7); // Non-zero categories
      expect(result.summary.grandTotal.precise).toBe('53 weeks');

      // Extract ADF to verify grand total rendering
      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      // Check grand total appears in ADF content
      const adfText = JSON.stringify(adf.content);
      expect(adfText).toContain('53 week'); // Precise total

      // 53 weeks → 4 quarters (53/13 = 4.08 → rounds to 4)
      expect(adfText).toContain('4 quarter');
    });

    /**
     * T019: Verify ADF validates successfully
     */
    it('should generate valid ADF document', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      await controller.publishSummary(documentId);

      // Extract and validate ADF
      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      const validationResult = validator.validate(adf);

      expect(validationResult.valid).toBe(true);
      if (!validationResult.valid) {
        console.error('ADF Validation errors:', validationResult.errors);
      }

      // Verify ADF structure
      expect(adf.version).toBe(1);
      expect(adf.type).toBe('doc');
      expect(adf.content).toBeDefined();
      expect(adf.content.length).toBeGreaterThan(0);
    });

    /**
     * T019: Verify rounding rules applied correctly
     */
    it('should apply correct rounding rules to all categories', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      await controller.publishSummary(documentId);

      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      const tableNode = adf.content.find((node: any) => node.type === 'table');
      const dataRows = tableNode?.content?.slice(1) || [];

      // Security & Authentication: 3 weeks → 4 weeks (< 8 weeks rule)
      const securityRow = dataRows.find((row: any) =>
        row.content?.[0]?.content?.[0]?.content?.[0]?.text?.includes('Security')
      );
      expect(securityRow?.content?.[2]?.content?.[0]?.content?.[0]?.text).toBe(
        '4 weeks'
      );

      // Service Dependencies: 11 weeks → 3 months (8-26 weeks rule)
      const serviceRow = dataRows.find((row: any) =>
        row.content?.[0]?.content?.[0]?.content?.[0]?.text?.includes(
          'Service Dependencies'
        )
      );
      expect(serviceRow?.content?.[2]?.content?.[0]?.content?.[0]?.text).toBe(
        '3 months'
      );

      // Healthcare Standards: 20 weeks → 5 months (8-26 weeks rule)
      const healthcareRow = dataRows.find((row: any) =>
        row.content?.[0]?.content?.[0]?.content?.[0]?.text?.includes(
          'Healthcare'
        )
      );
      expect(
        healthcareRow?.content?.[2]?.content?.[0]?.content?.[0]?.text
      ).toBe('5 months');
    });

    /**
     * Verify rounding methodology section included
     */
    it('should include rounding methodology explanation', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      await controller.publishSummary(documentId);

      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      // Find Rounding Methodology heading
      const headings = adf.content.filter(
        (node: any) => node.type === 'heading'
      );
      const methodologyHeading = headings.find((node: any) =>
        node.content?.[0]?.text?.includes('Rounding Methodology')
      );

      expect(methodologyHeading).toBeDefined();

      // Verify explanation content exists
      const contentText = JSON.stringify(adf.content);
      expect(contentText).toContain('2 months');
      expect(contentText).toContain('2-week');
      expect(contentText).toContain('2-6 months');
      expect(contentText).toContain('6+ months');
      expect(contentText).toContain('quarter');
    });

    /**
     * Edge case: Large project with 6+ months total
     */
    it('should handle large projects with quarterly rounding', async () => {
      const largeDocument = {
        ...testDocument,
        summary: {
          totalsByCategory: [
            { category: 'Large Feature Set', weeks: 104 }, // 2 years = 8 quarters
          ],
          grandTotalWeeks: 104,
        },
      };

      mockService.findOne.mockResolvedValue(largeDocument);

      await controller.publishSummary('550e8400-e29b-41d4-a716-446655440000');

      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      // 104 weeks / 13 = 8 quarters exactly
      const adfText = JSON.stringify(adf.content);
      expect(adfText).toContain('8 quarter');
    });

    /**
     * T022 [US2]: Test navigation link to detailed estimates
     */
    it('should include navigation link to detailed estimates when URL provided', async () => {
      const docWithDetailedUrl = {
        ...testDocument,
        metadata: {
          ...testDocument.metadata,
          confluencePageUrl: 'https://confluence.example.com/pages/111222',
        },
      };

      mockService.findOne.mockResolvedValue(docWithDetailedUrl);

      const result = await controller.publishSummary(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      // Verify detailedEstimatesUrl is returned in response
      expect(result.detailedEstimatesUrl).toBe(
        'https://confluence.example.com/pages/111222'
      );

      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      // Find Detailed Estimates heading
      const headings = adf.content.filter(
        (node: any) => node.type === 'heading'
      );
      const detailedHeading = headings.find((node: any) =>
        node.content?.[0]?.text?.includes('Detailed Estimates')
      );

      expect(detailedHeading).toBeDefined();

      // Verify link is present in content
      const contentText = JSON.stringify(adf.content);
      expect(contentText).toContain(
        'https://confluence.example.com/pages/111222'
      );
      expect(contentText).toContain('View full technical estimates document');
    });

    /**
     * T022 [US2]: Test no navigation link when URL not provided
     */
    it('should not include navigation link when detailed page URL missing', async () => {
      const docWithoutDetailedUrl = {
        ...testDocument,
        metadata: {
          ...testDocument.metadata,
          confluencePageUrl: undefined,
        },
      };

      mockService.findOne.mockResolvedValue(docWithoutDetailedUrl);

      const result = await controller.publishSummary(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      // Verify detailedEstimatesUrl is null when not provided
      expect(result.detailedEstimatesUrl).toBeNull();

      const adfContent = mockConfluenceService.updatePage.mock.calls[0][1];
      const adf = JSON.parse(adfContent);

      // Detailed Estimates heading should NOT be present
      const headings = adf.content.filter(
        (node: any) => node.type === 'heading'
      );
      const detailedHeading = headings.find((node: any) =>
        node.content?.[0]?.text?.includes('Detailed Estimates')
      );

      expect(detailedHeading).toBeUndefined();
    });
  });
});
