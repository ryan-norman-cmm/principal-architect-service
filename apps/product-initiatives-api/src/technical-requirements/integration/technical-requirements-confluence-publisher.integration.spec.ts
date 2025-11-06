import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TechnicalRequirementsConfluencePublisherService } from '../services/technical-requirements-confluence-publisher.service';
import { TechnicalRequirementsToADFMapper } from '../mappers/technical-requirements-to-adf.mapper';
import type { TechnicalRequirementsDocument } from '@product-initiatives-api/technical-requirements-models';

/**
 * T029-T030: Integration tests for technical requirements Confluence publisher
 *
 * Tests the end-to-end flow of publishing a technical requirements document
 * to Confluence.
 *
 * Uses a minimal document with metadata + assumptions + problem/solution context.
 */
describe('Technical Requirements Confluence Publisher Integration', () => {
  let publisherService: TechnicalRequirementsConfluencePublisherService;
  let mockStorageService: any;
  let mockConfluenceService: any;

  const minimalDocument: TechnicalRequirementsDocument = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    initiativeId: 'initiative-123',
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
      businessProblem: 'Users need secure access to the system',
      highLevelTechnicalApproach: 'OAuth2 + OIDC with JWT tokens',
      keyTechnicalChallenges: 'Token refresh handling and session management',
      solutionArchitecture: 'Centralized auth service with token caching',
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
    confluencePageUrl: 'https://confluence.example.com/pages/123456',
  };

  beforeEach(() => {
    mockStorageService = {
      findById: vi.fn().mockResolvedValue(minimalDocument),
    };

    mockConfluenceService = {
      updatePage: vi.fn().mockResolvedValue({ success: true }),
    };

    const mapper = new TechnicalRequirementsToADFMapper();

    publisherService = new TechnicalRequirementsConfluencePublisherService(
      mockStorageService,
      mapper,
      mockConfluenceService
    );
  });

  describe('publish() - Full Integration', () => {
    /**
     * T029: Test successful publish integration
     *
     * Verifies that:
     * 1. Document is loaded from storage
     * 2. Document is transformed to ADF format
     * 3. Document is successfully published to Confluence
     * 4. Response includes success flag and page URL
     */
    it('should successfully publish minimal document to Confluence', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      const result = await publisherService.publish(documentId);

      // Verify document was fetched
      expect(mockStorageService.findById).toHaveBeenCalledWith(documentId);

      // Verify Confluence service was called
      expect(mockConfluenceService.updatePage).toHaveBeenCalled();

      // Verify success response
      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(minimalDocument.confluencePageUrl);
    });

    /**
     * T030: Verify integration test passes with minimal document
     *
     * Confirms that a document with only:
     * - metadata (feature, purpose, status, etc)
     * - assumptions
     * - problem/solution context
     *
     * Can be successfully transformed and published without errors.
     *
     * This demonstrates the mapper correctly handles minimal documents
     * with all required fields but without optional extended sections.
     */
    it('should handle minimal document structure correctly', async () => {
      const documentId = '550e8400-e29b-41d4-a716-446655440000';

      const result = await publisherService.publish(documentId);

      // Document should be successfully published
      expect(result.success).toBe(true);

      // Confluence page URL should be extracted correctly
      expect(result.pageUrl).toBe(
        'https://confluence.example.com/pages/123456'
      );

      // All services should be called in sequence
      expect(mockStorageService.findById).toHaveBeenCalledWith(documentId);
      expect(mockConfluenceService.updatePage).toHaveBeenCalled();
    });

    /**
     * Additional test: Handle missing document
     *
     * Verifies error handling when document not found
     */
    it('should return error when document not found', async () => {
      mockStorageService.findById.mockResolvedValueOnce(null);

      const result = await publisherService.publish('nonexistent-id');

      expect(result.success).toBe(false);
      expect(result.error).toContain('not found');
    });

    /**
     * Additional test: Handle missing Confluence URL
     *
     * Verifies error handling when Confluence page URL is not configured
     */
    it('should return error when Confluence URL is missing', async () => {
      const docWithoutUrl = { ...minimalDocument, confluencePageUrl: null };
      mockStorageService.findById.mockResolvedValueOnce(docWithoutUrl);

      const result = await publisherService.publish(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('Confluence page URL is required');
    });

    /**
     * Additional test: Handle Confluence API errors
     *
     * Verifies error handling when Confluence API fails
     */
    it('should handle Confluence API errors', async () => {
      mockConfluenceService.updatePage.mockRejectedValueOnce(
        new Error('API rate limit exceeded')
      );

      const result = await publisherService.publish(
        '550e8400-e29b-41d4-a716-446655440000'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to publish');
    });
  });
});
