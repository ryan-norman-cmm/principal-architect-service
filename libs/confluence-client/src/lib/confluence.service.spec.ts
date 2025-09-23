import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConfluenceService } from './confluence.service';
import { ConfluenceClientWrapper } from './confluence-client';
import { ConfluenceConfigService } from '../config/confluence.config';

vi.mock('./confluence-client');
vi.mock('../config/confluence.config');

describe('ConfluenceService', () => {
  let service: ConfluenceService;
  let mockClient: any;
  let mockConfig: any;

  beforeEach(() => {
    mockClient = {
      testConnection: vi.fn(),
      createPage: vi.fn(),
      updatePage: vi.fn(),
      findPageByTitle: vi.fn(),
      deletePage: vi.fn(),
    };

    mockConfig = {
      isConfigured: vi.fn(),
      getConfig: vi.fn().mockReturnValue({
        baseUrl: 'https://test.atlassian.net',
        email: 'test@example.com',
        apiToken: 'token',
        spaceKey: 'TEST',
        parentPageId: 'parent123',
      }),
    };

    vi.mocked(ConfluenceClientWrapper).mockImplementation(() => mockClient);
    vi.mocked(ConfluenceConfigService).mockImplementation(() => mockConfig);

    service = new ConfluenceService();
  });

  describe('isConfigured', () => {
    it('should return true when config is valid and connection works', async () => {
      mockConfig.isConfigured.mockReturnValue(true);
      mockClient.testConnection.mockResolvedValue(true);

      const result = await service.isConfigured();

      expect(result).toBe(true);
      expect(mockConfig.isConfigured).toHaveBeenCalled();
      expect(mockClient.testConnection).toHaveBeenCalled();
    });

    it('should return false when config is invalid', async () => {
      mockConfig.isConfigured.mockReturnValue(false);

      const result = await service.isConfigured();

      expect(result).toBe(false);
      expect(mockClient.testConnection).not.toHaveBeenCalled();
    });

    it('should return false when connection fails', async () => {
      mockConfig.isConfigured.mockReturnValue(true);
      mockClient.testConnection.mockResolvedValue(false);

      const result = await service.isConfigured();

      expect(result).toBe(false);
    });
  });

  describe('publishTechnicalRequirements', () => {
    const mockRequirement = {
      metadata: {
        feature: 'Test Feature',
        purpose: 'Test Purpose',
        status: 'Draft',
      },
      basicInfo: {
        description: 'Test Description',
        priority: 'High' as const,
      },
    };

    it('should create a new page when no existing page is found', async () => {
      mockConfig.isConfigured.mockReturnValue(true);
      mockClient.findPageByTitle.mockResolvedValue(null);
      mockClient.createPage.mockResolvedValue({
        id: 'page123',
        title: 'Test Feature - Technical Requirements (2024-01-01)',
        webUrl: 'https://test.atlassian.net/wiki/pages/page123',
        spaceKey: 'TEST',
        version: { number: 1 },
      });

      const result = await service.publishTechnicalRequirements(
        mockRequirement
      );

      expect(result.success).toBe(true);
      expect(result.pageId).toBe('page123');
      expect(result.pageUrl).toBe(
        'https://test.atlassian.net/wiki/pages/page123'
      );
      expect(mockClient.createPage).toHaveBeenCalled();
      expect(mockClient.updatePage).not.toHaveBeenCalled();
    });

    it('should update existing page when found', async () => {
      mockConfig.isConfigured.mockReturnValue(true);
      mockClient.findPageByTitle.mockResolvedValue({
        id: 'existing123',
        title: 'Test Feature - Technical Requirements (2024-01-01)',
        webUrl: 'https://test.atlassian.net/wiki/pages/existing123',
        spaceKey: 'TEST',
        version: { number: 2 },
      });
      mockClient.updatePage.mockResolvedValue({
        id: 'existing123',
        title: 'Test Feature - Technical Requirements (2024-01-01)',
        webUrl: 'https://test.atlassian.net/wiki/pages/existing123',
        spaceKey: 'TEST',
        version: { number: 3 },
      });

      const result = await service.publishTechnicalRequirements(
        mockRequirement
      );

      expect(result.success).toBe(true);
      expect(result.pageId).toBe('existing123');
      expect(mockClient.updatePage).toHaveBeenCalled();
      expect(mockClient.createPage).not.toHaveBeenCalled();
    });

    it('should return error when configuration is invalid', async () => {
      mockConfig.isConfigured.mockReturnValue(false);

      const result = await service.publishTechnicalRequirements(
        mockRequirement
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('not properly configured');
    });

    it('should return error when validation fails', async () => {
      mockConfig.isConfigured.mockReturnValue(true);
      const invalidRequirement = {};

      const result = await service.publishTechnicalRequirements(
        invalidRequirement
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('Validation failed');
    });
  });

  describe('testConnection', () => {
    it('should return true when connection test passes', async () => {
      mockClient.testConnection.mockResolvedValue(true);

      const result = await service.testConnection();

      expect(result).toBe(true);
    });

    it('should return false when connection test fails', async () => {
      mockClient.testConnection.mockRejectedValue(
        new Error('Connection failed')
      );

      const result = await service.testConnection();

      expect(result).toBe(false);
    });
  });

  describe('getConfiguration', () => {
    it('should return masked configuration when configured', () => {
      mockConfig.isConfigured.mockReturnValue(true);

      const result = service.getConfiguration();

      expect(result).toEqual({
        baseUrl: 'https://test.atlassian.net',
        spaceKey: 'TEST',
        parentPageId: 'parent123',
        email: '***',
        apiToken: '***',
      });
    });

    it('should return null when not configured', () => {
      mockConfig.isConfigured.mockReturnValue(false);

      const result = service.getConfiguration();

      expect(result).toBeNull();
    });
  });
});
