import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TechnicalRequirementsConfluencePublisherService } from './technical-requirements-confluence-publisher.service';
import type { TechnicalRequirementsDocument } from '@product-initiatives-api/technical-requirements-models';

interface MockConfluenceService {
  updatePage: ReturnType<typeof vi.fn>;
}

interface MockMapper {
  mapToADF: ReturnType<typeof vi.fn>;
}

interface MockStorage {
  findById: ReturnType<typeof vi.fn>;
}

describe('TechnicalRequirementsConfluencePublisherService', () => {
  let service: TechnicalRequirementsConfluencePublisherService;
  let mockConfluenceService: MockConfluenceService;
  let mockMapper: MockMapper;
  let mockStorage: MockStorage;

  const mockDocument: TechnicalRequirementsDocument = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    metadata: {
      feature: 'User Authentication',
      purpose: 'Enable secure user login',
      status: 'Approved',
      targetRelease: 'v2.0.0',
      technicalLead: 'Alice Developer',
      productManager: 'Bob Manager',
      created: '2025-01-01T00:00:00Z',
    },
    assumptions: ['OAuth provider available', 'HTTPS enforced'],
    problemSolutionContext: {
      businessProblem: 'Users need secure access',
      highLevelTechnicalApproach: 'OAuth2 + OIDC',
      keyTechnicalChallenges: 'Token refresh handling',
      solutionArchitecture: 'Centralized auth service',
    },
    securityAuthentication: {
      oauth2Scopes: ['openid', 'profile'],
      roleBasedAccessControls: ['ADMIN', 'USER'],
    },
    serviceDependencies: {
      internalServices: ['auth-service'],
      externalIntegrations: {
        outgoingEndpoints: ['https://oauth.example.com/token'],
        incomingEndpoints: [],
      },
      graphqlRequirements: {
        requiredQueries: ['getCurrentUser'],
        requiredMutations: ['login'],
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
    confluencePageUrl: 'https://confluence.example.com/pages/123456',
  };

  const mockADFDoc = {
    version: 1,
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 1 },
        content: [
          { type: 'text', text: 'Technical Requirements: User Authentication' },
        ],
      },
    ],
  };

  beforeEach(() => {
    mockConfluenceService = {
      updatePage: vi.fn().mockResolvedValue({ success: true }),
    };
    mockMapper = {
      mapToADF: vi.fn().mockReturnValue(mockADFDoc),
    };
    mockStorage = {
      findById: vi.fn().mockResolvedValue(mockDocument),
    };
    service = new TechnicalRequirementsConfluencePublisherService(
      mockStorage as any,
      mockMapper as any,
      mockConfluenceService as any
    );
  });

  describe('publish()', () => {
    /**
     * T016: Test successful publish flow
     */
    it('should publish technical requirements successfully', async () => {
      const result = await service.publish(mockDocument.id);

      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(mockDocument.confluencePageUrl);
      expect(mockStorage.findById).toHaveBeenCalledWith(mockDocument.id);
      expect(mockMapper.mapToADF).toHaveBeenCalledWith(mockDocument);
      expect(mockConfluenceService.updatePage).toHaveBeenCalledWith(
        '123456',
        JSON.stringify(mockADFDoc),
        undefined,
        'atlas_doc_format'
      );
    });

    /**
     * T017: Test document not found error
     */
    it('should return error when document not found', async () => {
      mockStorage.findById.mockResolvedValue(null);
      const result = await service.publish('nonexistent-id');

      expect(result.success).toBe(false);
      expect(result.error).toContain('not found');
    });

    /**
     * T018: Test missing confluence URL error
     */
    it('should return error when confluencePageUrl is missing', async () => {
      const docWithoutUrl = { ...mockDocument, confluencePageUrl: null };
      mockStorage.findById.mockResolvedValue(docWithoutUrl);

      const result = await service.publish(mockDocument.id);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Confluence page URL is required');
    });

    /**
     * T019: Test empty confluence URL error
     */
    it('should return error when confluencePageUrl is empty', async () => {
      const docWithEmptyUrl = { ...mockDocument, confluencePageUrl: '' };
      mockStorage.findById.mockResolvedValue(docWithEmptyUrl);

      const result = await service.publish(mockDocument.id);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Confluence page URL is required');
    });

    /**
     * T020: Test invalid URL format error
     */
    it('should return error when page ID cannot be extracted from URL', async () => {
      const docWithInvalidUrl = {
        ...mockDocument,
        confluencePageUrl: 'https://invalid-url.com',
      };
      mockStorage.findById.mockResolvedValue(docWithInvalidUrl);

      const result = await service.publish(mockDocument.id);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid Confluence page URL format');
    });

    /**
     * T021: Test Confluence API error handling
     */
    it('should handle Confluence API errors', async () => {
      mockConfluenceService.updatePage.mockRejectedValue(
        new Error('Authentication failed')
      );
      const result = await service.publish(mockDocument.id);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to publish');
      expect(result.error).toContain('Authentication failed');
    });
  });

  describe('extractPageIdFromUrl()', () => {
    it('should extract page ID from standard Confluence URL', () => {
      const pageId = service['extractPageIdFromUrl'](
        'https://confluence.example.com/pages/123456'
      );
      expect(pageId).toBe('123456');
    });

    it('should extract page ID from URL with trailing slash', () => {
      const pageId = service['extractPageIdFromUrl'](
        'https://confluence.example.com/pages/789012/'
      );
      expect(pageId).toBe('789012');
    });

    it('should extract page ID from URL with page title', () => {
      const pageId = service['extractPageIdFromUrl'](
        'https://confluence.example.com/pages/345678/Page+Title'
      );
      expect(pageId).toBe('345678');
    });

    it('should return null for invalid URL format', () => {
      const pageId = service['extractPageIdFromUrl']('https://invalid-url.com');
      expect(pageId).toBeNull();
    });

    it('should return null for URL missing /pages/ segment', () => {
      const pageId = service['extractPageIdFromUrl'](
        'https://confluence.example.com/wiki/123456'
      );
      expect(pageId).toBeNull();
    });
  });
});
