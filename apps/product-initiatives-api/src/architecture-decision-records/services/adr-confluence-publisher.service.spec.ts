import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ADRConfluencePublisherService } from './adr-confluence-publisher.service';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';

interface MockConfluenceService {
  updatePage: ReturnType<typeof vi.fn>;
}

interface MockUserResolutionService {
  resolveUsers: ReturnType<typeof vi.fn>;
}

describe('ADRConfluencePublisherService', () => {
  let service: ADRConfluencePublisherService;
  let mockConfluenceService: MockConfluenceService;
  let mockUserResolutionService: MockUserResolutionService;

  const mockADR = {
    id: 'uuid-123',
    adrId: 'ADR-2025-001',
    title: 'Test ADR',
    status: ADRStatus.APPROVED,
    overview: {
      businessDrivers: ['Test'],
      strategicAlignment: ['Test'],
      owner: '@owner',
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
        overview: 'Test',
        keyBenefits: ['B1'],
        keyRisks: ['R1'],
      },
    ],
    evaluationCriteria: null,
    decisionOutcome: null,
    arbReview: null,
    implementationPlan: null,
    relatedInformation: null,
    decisionDate: null,
    supersededBy: null,
    tags: [],
    confluencePageUrl:
      'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    mockConfluenceService = {
      updatePage: vi.fn().mockResolvedValue({ success: true }),
    };
    mockUserResolutionService = {
      resolveUsers: vi.fn().mockResolvedValue(new Map()),
    };
    service = new ADRConfluencePublisherService(
      mockConfluenceService,
      mockUserResolutionService
    );
  });

  describe('publishToConfluence()', () => {
    it('should publish ADR successfully with ADF format', async () => {
      const result = await service.publishToConfluence(mockADR);

      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(mockADR.confluencePageUrl);
      expect(mockConfluenceService.updatePage).toHaveBeenCalledWith(
        '123456789',
        expect.stringContaining('"type":"doc"'), // ADF JSON
        undefined, // Don't override existing page title
        'atlas_doc_format' // ADF uses atlas_doc_format representation
      );
    });

    it('should return error when confluencePageUrl is missing', async () => {
      const adrWithoutUrl = { ...mockADR, confluencePageUrl: null };
      const result = await service.publishToConfluence(adrWithoutUrl);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Confluence page URL is required');
    });

    it('should return error when confluencePageUrl is empty', async () => {
      const adrWithEmptyUrl = { ...mockADR, confluencePageUrl: '' };
      const result = await service.publishToConfluence(adrWithEmptyUrl);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Confluence page URL is required');
    });

    it('should return error when page ID cannot be extracted', async () => {
      const adrWithInvalidUrl = {
        ...mockADR,
        confluencePageUrl: 'https://invalid-url.com',
      };
      const result = await service.publishToConfluence(adrWithInvalidUrl);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid Confluence page URL');
    });

    it('should handle Confluence API errors', async () => {
      mockConfluenceService.updatePage.mockRejectedValue(
        new Error('API Error')
      );
      const result = await service.publishToConfluence(mockADR);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to publish to Confluence');
    });

    it('T017: should publish ADR with diagrams to Confluence', async () => {
      const adrWithDiagrams = {
        ...mockADR,
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Test overview',
            diagrams: [
              {
                title: 'System Context',
                description: 'High-level architecture diagram',
                diagramType: 'system_c4',
                mermaidSyntax: 'graph TD\n  A[User]-->B[System]',
              },
              {
                title: 'Container Diagram',
                description: 'Service architecture',
                diagramType: 'container_c4',
                mermaidSyntax: 'graph TD\n  A-->B',
                miroLink: 'https://miro.com/app/board/abc123',
              },
            ],
            keyBenefits: ['B1'],
            keyRisks: ['R1'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Alternative approach',
            diagrams: [
              {
                title: 'Sequence Diagram',
                description: 'Flow diagram',
                diagramType: 'sequence',
                mermaidSyntax: 'sequenceDiagram\n  A->>B: Call',
              },
            ],
            keyBenefits: ['B2'],
            keyRisks: ['R2'],
          },
        ],
      };

      const result = await service.publishToConfluence(adrWithDiagrams);

      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(mockADR.confluencePageUrl);

      // Verify the ADF contains diagram content
      const updatePageCall = mockConfluenceService.updatePage.mock.calls[0];
      const adfContent = updatePageCall[1];

      // Should contain diagram titles
      expect(adfContent).toContain('System Context');
      expect(adfContent).toContain('Container Diagram');
      expect(adfContent).toContain('Sequence Diagram');

      // Should contain Mermaid code blocks
      expect(adfContent).toContain('"type":"codeBlock"');
      expect(adfContent).toContain('"language":"mermaid"');

      // Should contain normalized Miro link
      expect(adfContent).toContain('https://miro.com/app/live-embed/abc123');
      expect(adfContent).toContain('View in Miro');

      // Should contain layout sections for diagram pairs
      expect(adfContent).toContain('"type":"layoutSection"');
      expect(adfContent).toContain('"type":"layoutColumn"');
    });
  });

  describe('extractPageIdFromUrl()', () => {
    it('should extract page ID from standard Confluence URL', () => {
      const pageId = service['extractPageIdFromUrl'](
        'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789'
      );
      expect(pageId).toBe('123456789');
    });

    it('should extract page ID from URL with page title', () => {
      const pageId = service['extractPageIdFromUrl'](
        'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789/Page+Title'
      );
      expect(pageId).toBe('123456789');
    });

    it('should return null for invalid URL', () => {
      const pageId = service['extractPageIdFromUrl']('https://invalid-url.com');
      expect(pageId).toBeNull();
    });
  });
});
