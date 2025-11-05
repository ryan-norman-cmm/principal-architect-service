import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InitiativeReleasesConfluencePublisherService } from './initiative-releases-confluence-publisher.service';
import type { InitiativeReleasesStorageService } from './initiative-releases-storage.service';
import type { ConfluenceService } from '@product-initiatives-api/confluence-client';

describe('InitiativeReleasesConfluencePublisherService', () => {
  let service: InitiativeReleasesConfluencePublisherService;
  let storageService: InitiativeReleasesStorageService;
  let confluenceService: ConfluenceService;

  beforeEach(() => {
    storageService = {
      findById: vi.fn(),
    } as unknown as InitiativeReleasesStorageService;

    confluenceService = {
      updatePage: vi.fn(),
    } as unknown as ConfluenceService;

    service = new InitiativeReleasesConfluencePublisherService(
      storageService,
      confluenceService
    );
  });

  // T005: Unit test for publish() - successful publish
  describe('publish()', () => {
    it('should successfully publish a release with valid confluencePageUrl', async () => {
      const mockRelease = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        confluencePageUrl:
          'https://domain.atlassian.net/wiki/spaces/SPACE/pages/123456/Page',
        metadata: {
          initiative_name: 'Test Initiative',
          initiative_id: 'INIT-001',
          total_releases: 3,
          target_release: 'MVP Phase 1',
        },
        release_overview: {
          summary_table: [],
          key_insights: {},
        },
        releases: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.findById as any).mockResolvedValue(mockRelease);
      (confluenceService.updatePage as any).mockResolvedValue();

      const result = await service.publish(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(mockRelease.confluencePageUrl);
      expect(confluenceService.updatePage).toHaveBeenCalledWith(
        '123456',
        expect.any(String),
        undefined,
        'atlas_doc_format'
      );
    });

    // T006: Unit test for publish() - missing confluencePageUrl error
    it('should return error when confluencePageUrl is missing', async () => {
      const mockRelease = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        confluencePageUrl: undefined,
        metadata: {
          initiative_name: 'Test Initiative',
          initiative_id: 'INIT-001',
          total_releases: 3,
          target_release: 'MVP Phase 1',
        },
        release_overview: {
          summary_table: [],
          key_insights: {},
        },
        releases: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.findById as any).mockResolvedValue(mockRelease);

      const result = await service.publish(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('Confluence page URL is required');
    });

    // T007: Unit test for publish() - invalid URL format error
    it('should return error when confluencePageUrl format is invalid', async () => {
      const mockRelease = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        confluencePageUrl: 'https://domain.atlassian.net/wiki/spaces/SPACE',
        metadata: {
          initiative_name: 'Test Initiative',
          initiative_id: 'INIT-001',
          total_releases: 3,
          target_release: 'MVP Phase 1',
        },
        release_overview: {
          summary_table: [],
          key_insights: {},
        },
        releases: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.findById as any).mockResolvedValue(mockRelease);

      const result = await service.publish(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid Confluence page URL format');
    });

    // T008: Unit test for publish() - release not found error
    it('should return error when release is not found', async () => {
      (storageService.findById as any).mockResolvedValue(null);

      const result = await service.publish(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('not found');
    });
  });

  // T009: Unit test for extractPageIdFromUrl() - valid URL patterns
  describe('extractPageIdFromUrl()', () => {
    it('should extract page ID from valid Confluence URLs', () => {
      const testCases = [
        {
          url: 'https://domain.atlassian.net/wiki/spaces/SPACE/pages/123456/Page',
          expected: '123456',
        },
        {
          url: 'https://domain.atlassian.net/wiki/pages/789012',
          expected: '789012',
        },
        {
          url: 'https://domain.atlassian.net/wiki/spaces/SPACE/pages/999/Page+Title',
          expected: '999',
        },
      ];

      for (const testCase of testCases) {
        const result = service['extractPageIdFromUrl'](testCase.url);
        expect(result).toBe(testCase.expected);
      }
    });

    // T010: Unit test for extractPageIdFromUrl() - invalid URL patterns
    it('should return null for invalid Confluence URLs', () => {
      const testCases = [
        'https://domain.atlassian.net/wiki/spaces/SPACE',
        'https://domain.atlassian.net/wiki',
        'invalid-url',
        '',
      ];

      for (const testCase of testCases) {
        const result = service['extractPageIdFromUrl'](testCase);
        expect(result).toBeNull();
      }
    });
  });
});
