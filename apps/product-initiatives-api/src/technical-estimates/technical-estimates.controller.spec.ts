import { vi } from 'vitest';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { TechnicalEstimatesController } from './technical-estimates.controller';
import type { TechnicalEstimatesDocument } from '@product-initiatives-api/technical-estimates-models';

describe('TechnicalEstimatesController', () => {
  let controller: TechnicalEstimatesController;

  const mockTechnicalEstimate: TechnicalEstimatesDocument = {
    _id: '550e8400-e29b-41d4-a716-446655440000',
    metadata: {
      feature: 'Test Feature',
      purpose: 'Test estimates',
      targetRelease: 'v1.0',
      status: 'Draft',
      created: '2024-01-01',
      technicalLead: 'John Doe',
      productManager: 'Jane Smith',
      estimator: 'Bob Jones',
      confluenceSummaryPageUrl: 'https://confluence.example.com/pages/123456',
    },
    securityAuthentication: {
      oauth2Scopes: [],
      roleBasedAccessControls: [],
      subtotalWeeks: 0,
    },
    serviceDependencies: {
      subtotalWeeks: 0,
    },
    healthcareStandards: {
      fhirResourceProfiles: [],
      subtotalWeeks: 0,
    },
    workflowOrchestration: {
      bpmWorkflows: [],
      subtotalWeeks: 0,
    },
    eventsNotifications: {
      subtotalWeeks: 0,
    },
    uiTechnicalRequirements: {
      screens: [],
      components: [],
      subtotalWeeks: 0,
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
      subtotalWeeks: 0,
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
      ],
      grandTotalWeeks: 34,
    },
    assumptions: {
      keyAssumptions: [],
      externalDependencies: [],
      openQuestions: [],
    },
    criticalPath: [],
  };

  const mockService = {
    findOne: vi.fn(),
    create: vi.fn(),
    findAll: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  const mockConfluenceService = {
    updatePage: vi.fn(),
  };

  const mockSummaryMapper = {
    mapToADF: vi.fn(),
  };

  beforeEach(async () => {
    controller = new TechnicalEstimatesController(
      mockService as any,
      mockConfluenceService as any,
      mockSummaryMapper as any
    );

    // Reset mocks
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('publishSummary', () => {
    const validId = '550e8400-e29b-41d4-a716-446655440000';
    const mockADFDoc = {
      version: 1,
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Test Summary' }],
        },
      ],
    };

    /**
     * T017: Test 200 success response
     */
    it('should successfully publish summary to Confluence', async () => {
      mockService.findOne.mockResolvedValue(mockTechnicalEstimate);
      mockSummaryMapper.mapToADF.mockReturnValue(mockADFDoc);
      mockConfluenceService.updatePage.mockResolvedValue(undefined);

      const result = await controller.publishSummary(validId);

      expect(mockService.findOne).toHaveBeenCalledWith(validId);
      expect(mockSummaryMapper.mapToADF).toHaveBeenCalledWith(
        mockTechnicalEstimate
      );
      expect(mockConfluenceService.updatePage).toHaveBeenCalledWith(
        '123456',
        JSON.stringify(mockADFDoc),
        undefined,
        'atlas_doc_format'
      );
      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(
        'https://confluence.example.com/pages/123456'
      );
      expect(result.summary.componentCount).toBe(3);
      expect(result.summary.categories).toBe(3);
      expect(result.summary.grandTotal.precise).toBe('34 weeks');
    });

    /**
     * T017: Test 404 document not found
     */
    it('should throw NotFoundException when document not found', async () => {
      mockService.findOne.mockResolvedValue(null);

      await expect(controller.publishSummary(validId)).rejects.toThrow(
        NotFoundException
      );
      await expect(controller.publishSummary(validId)).rejects.toThrow(
        `Technical estimates document with ID ${validId} not found`
      );

      expect(mockService.findOne).toHaveBeenCalledWith(validId);
      expect(mockSummaryMapper.mapToADF).not.toHaveBeenCalled();
      expect(mockConfluenceService.updatePage).not.toHaveBeenCalled();
    });

    /**
     * T017: Test 400 missing confluenceSummaryPageUrl
     */
    it('should throw BadRequestException when confluenceSummaryPageUrl is missing', async () => {
      const estimateWithoutUrl = {
        ...mockTechnicalEstimate,
        metadata: {
          ...mockTechnicalEstimate.metadata,
          confluenceSummaryPageUrl: undefined,
        },
      };
      mockService.findOne.mockResolvedValue(estimateWithoutUrl);

      await expect(controller.publishSummary(validId)).rejects.toThrow(
        BadRequestException
      );
      await expect(controller.publishSummary(validId)).rejects.toThrow(
        'Confluence summary page URL is required'
      );

      expect(mockService.findOne).toHaveBeenCalledWith(validId);
      expect(mockSummaryMapper.mapToADF).not.toHaveBeenCalled();
      expect(mockConfluenceService.updatePage).not.toHaveBeenCalled();
    });

    /**
     * T017: Test 400 missing confluenceSummaryPageUrl (empty string)
     */
    it('should throw BadRequestException when confluenceSummaryPageUrl is empty', async () => {
      const estimateWithEmptyUrl = {
        ...mockTechnicalEstimate,
        metadata: {
          ...mockTechnicalEstimate.metadata,
          confluenceSummaryPageUrl: '   ',
        },
      };
      mockService.findOne.mockResolvedValue(estimateWithEmptyUrl);

      await expect(controller.publishSummary(validId)).rejects.toThrow(
        BadRequestException
      );
      await expect(controller.publishSummary(validId)).rejects.toThrow(
        'Confluence summary page URL is required'
      );
    });

    /**
     * T017: Test 400 invalid Confluence page URL format
     */
    it('should throw BadRequestException when Confluence URL format is invalid', async () => {
      const estimateWithInvalidUrl = {
        ...mockTechnicalEstimate,
        metadata: {
          ...mockTechnicalEstimate.metadata,
          confluenceSummaryPageUrl: 'https://confluence.example.com/invalid',
        },
      };
      mockService.findOne.mockResolvedValue(estimateWithInvalidUrl);

      await expect(controller.publishSummary(validId)).rejects.toThrow(
        BadRequestException
      );
      await expect(controller.publishSummary(validId)).rejects.toThrow(
        'Invalid Confluence page URL format'
      );
    });

    /**
     * T017: Test valid Confluence URL with pageId query parameter
     */
    it('should extract page ID from pageId query parameter format', async () => {
      const estimateWithQueryParamUrl = {
        ...mockTechnicalEstimate,
        metadata: {
          ...mockTechnicalEstimate.metadata,
          confluenceSummaryPageUrl:
            'https://confluence.example.com/display/SPACE?pageId=789012',
        },
      };
      mockService.findOne.mockResolvedValue(estimateWithQueryParamUrl);
      mockSummaryMapper.mapToADF.mockReturnValue(mockADFDoc);
      mockConfluenceService.updatePage.mockResolvedValue(undefined);

      const result = await controller.publishSummary(validId);

      expect(mockConfluenceService.updatePage).toHaveBeenCalledWith(
        '789012',
        JSON.stringify(mockADFDoc),
        undefined,
        'atlas_doc_format'
      );
      expect(result.success).toBe(true);
    });

    /**
     * T017: Test 500 Confluence publish failure
     */
    it('should throw BadRequestException when Confluence service fails', async () => {
      mockService.findOne.mockResolvedValue(mockTechnicalEstimate);
      mockSummaryMapper.mapToADF.mockReturnValue(mockADFDoc);
      mockConfluenceService.updatePage.mockRejectedValue(
        new Error('Confluence API connection timeout')
      );

      await expect(controller.publishSummary(validId)).rejects.toThrow(
        BadRequestException
      );
      await expect(controller.publishSummary(validId)).rejects.toThrow(
        'Failed to publish summary: Confluence API connection timeout'
      );

      expect(mockService.findOne).toHaveBeenCalledWith(validId);
      expect(mockSummaryMapper.mapToADF).toHaveBeenCalledWith(
        mockTechnicalEstimate
      );
      expect(mockConfluenceService.updatePage).toHaveBeenCalled();
    });

    /**
     * T017: Test ADF validation error from mapper
     */
    it('should throw BadRequestException when ADF validation fails', async () => {
      mockService.findOne.mockResolvedValue(mockTechnicalEstimate);
      mockSummaryMapper.mapToADF.mockImplementation(() => {
        throw new Error('Invalid ADF: Missing required content field');
      });

      await expect(controller.publishSummary(validId)).rejects.toThrow(
        BadRequestException
      );
      await expect(controller.publishSummary(validId)).rejects.toThrow(
        'Failed to publish summary: Invalid ADF: Missing required content field'
      );

      expect(mockService.findOne).toHaveBeenCalledWith(validId);
      expect(mockSummaryMapper.mapToADF).toHaveBeenCalledWith(
        mockTechnicalEstimate
      );
      expect(mockConfluenceService.updatePage).not.toHaveBeenCalled();
    });

    /**
     * Test filtering zero-week categories in summary statistics
     */
    it('should exclude categories with zero weeks from category count', async () => {
      const estimateWithZeroCategories = {
        ...mockTechnicalEstimate,
        summary: {
          totalsByCategory: [
            { category: 'Security & Authentication', weeks: 3 },
            { category: 'Service Dependencies', weeks: 0 },
            { category: 'Healthcare Standards', weeks: 20 },
            { category: 'UI Technical Requirements', weeks: 0 },
          ],
          grandTotalWeeks: 23,
        },
      };
      mockService.findOne.mockResolvedValue(estimateWithZeroCategories);
      mockSummaryMapper.mapToADF.mockReturnValue(mockADFDoc);
      mockConfluenceService.updatePage.mockResolvedValue(undefined);

      const result = await controller.publishSummary(validId);

      expect(result.summary.componentCount).toBe(4); // All categories
      expect(result.summary.categories).toBe(2); // Only non-zero categories
      expect(result.summary.grandTotal.precise).toBe('23 weeks');
    });
  });

  describe('findOne', () => {
    it('should return a technical estimate by id', async () => {
      const id = '550e8400-e29b-41d4-a716-446655440000';
      mockService.findOne.mockResolvedValue(mockTechnicalEstimate);

      const result = await controller.findOne(id);

      expect(mockService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockTechnicalEstimate);
    });
  });

  describe('findAll', () => {
    it('should return all technical estimates', async () => {
      mockService.findAll.mockResolvedValue([mockTechnicalEstimate]);

      const result = await controller.findAll();

      expect(mockService.findAll).toHaveBeenCalled();
      expect(result).toEqual([mockTechnicalEstimate]);
    });
  });

  describe('create', () => {
    it('should create a new technical estimate', async () => {
      const createDto = {
        metadata: mockTechnicalEstimate.metadata,
        securityAuthentication: mockTechnicalEstimate.securityAuthentication,
        serviceDependencies: mockTechnicalEstimate.serviceDependencies,
        healthcareStandards: mockTechnicalEstimate.healthcareStandards,
        workflowOrchestration: mockTechnicalEstimate.workflowOrchestration,
        eventsNotifications: mockTechnicalEstimate.eventsNotifications,
        uiTechnicalRequirements: mockTechnicalEstimate.uiTechnicalRequirements,
        performanceScale: mockTechnicalEstimate.performanceScale,
        testingQuality: mockTechnicalEstimate.testingQuality,
        platformCapabilities: mockTechnicalEstimate.platformCapabilities,
        summary: mockTechnicalEstimate.summary,
        assumptions: mockTechnicalEstimate.assumptions,
        criticalPath: mockTechnicalEstimate.criticalPath,
      };

      mockService.create.mockResolvedValue(mockTechnicalEstimate);

      const result = await controller.create(createDto as any);

      expect(mockService.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockTechnicalEstimate);
    });
  });

  describe('update', () => {
    it('should update a technical estimate', async () => {
      const id = '550e8400-e29b-41d4-a716-446655440000';
      const updateDto = {
        metadata: {
          confluenceSummaryPageUrl:
            'https://confluence.example.com/pages/999999',
        },
      };

      const updatedEstimate = {
        ...mockTechnicalEstimate,
        metadata: {
          ...mockTechnicalEstimate.metadata,
          ...updateDto.metadata,
        },
      };

      mockService.update.mockResolvedValue(updatedEstimate);

      const result = await controller.update(id, updateDto as any);

      expect(mockService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(updatedEstimate);
    });
  });

  describe('remove', () => {
    it('should remove a technical estimate', async () => {
      const id = '550e8400-e29b-41d4-a716-446655440000';
      mockService.remove.mockResolvedValue(undefined);

      await controller.remove(id);

      expect(mockService.remove).toHaveBeenCalledWith(id);
    });
  });
});
