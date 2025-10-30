import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ADRConfluencePublisherService } from './adr-confluence-publisher.service';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';

interface MockConfluenceService {
  updatePage: ReturnType<typeof vi.fn>;
}

describe('ADRConfluencePublisherService', () => {
  let service: ADRConfluencePublisherService;
  let mockConfluenceService: MockConfluenceService;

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
    service = new ADRConfluencePublisherService(mockConfluenceService);
  });

  describe('publishToConfluence()', () => {
    it('should publish ADR successfully with ADF format (default)', async () => {
      const result = await service.publishToConfluence(mockADR);

      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(mockADR.confluencePageUrl);
      expect(mockConfluenceService.updatePage).toHaveBeenCalledWith(
        '123456789',
        expect.stringContaining('"type":"doc"'), // ADF JSON
        'ADR-2025-001: Test ADR',
        'atlas_doc_format' // ADF uses atlas_doc_format representation
      );
    });

    it('should publish ADR successfully with wiki markup format', async () => {
      const result = await service.publishToConfluence(mockADR, 'wiki');

      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(mockADR.confluencePageUrl);
      expect(mockConfluenceService.updatePage).toHaveBeenCalledWith(
        '123456789',
        expect.stringContaining('Test ADR'), // Wiki markup text
        expect.stringContaining('ADR-2025-001'),
        'wiki'
      );
    });

    it('should publish ADR with explicit ADF format parameter', async () => {
      const result = await service.publishToConfluence(
        mockADR,
        'atlas_doc_format'
      );

      expect(result.success).toBe(true);
      expect(mockConfluenceService.updatePage).toHaveBeenCalledWith(
        '123456789',
        expect.stringContaining('"version":1'), // ADF version
        expect.any(String),
        'atlas_doc_format'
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
