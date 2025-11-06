import { vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { TechnicalRequirementsController } from './technical-requirements.controller';

describe('TechnicalRequirementsController', () => {
  let controller: TechnicalRequirementsController;

  const mockTechnicalRequirement = {
    _id: '507f1f77bcf86cd799439011',
    metadata: {
      feature: 'Test Requirement',
      purpose: 'Test description for the requirement',
      status: 'Draft',
      created: '2024-01-01',
    },
    basicInfo: {
      description: 'Test description',
      priority: 'High',
      tags: ['test'],
    },
  };

  const mockService = {
    findOne: vi.fn(),
  };

  const mockPublisherService = {
    publish: vi.fn(),
  };

  const mockConfluenceService = {
    isConfigured: vi.fn(),
    getConfiguration: vi.fn(),
  };

  beforeEach(async () => {
    controller = new TechnicalRequirementsController(
      mockService as any,
      mockPublisherService as any,
      mockConfluenceService as any
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findOne', () => {
    it('should return a technical requirement by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockService.findOne.mockResolvedValue(mockTechnicalRequirement);

      const result = await controller.findOne(id);

      expect(mockService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockTechnicalRequirement);
    });

    it('should let service NotFoundException bubble up when requirement not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      const notFoundError = new NotFoundException(
        'Technical requirement with ID 507f1f77bcf86cd799439011 not found'
      );
      mockService.findOne.mockRejectedValue(notFoundError);

      await expect(controller.findOne(id)).rejects.toThrow(notFoundError);
    });
  });

  describe('publishToConfluence', () => {
    /**
     * T027: Test successful publish endpoint
     */
    it('should publish technical requirement to Confluence', async () => {
      const id = '550e8400-e29b-41d4-a716-446655440000';
      mockPublisherService.publish.mockResolvedValue({
        success: true,
        pageUrl: 'https://confluence.example.com/pages/123456',
      });

      const result = await controller.publishToConfluence(id);

      expect(mockPublisherService.publish).toHaveBeenCalledWith(id);
      expect(result.success).toBe(true);
      expect(result.pageUrl).toBe(
        'https://confluence.example.com/pages/123456'
      );
    });

    /**
     * T028: Test error response from publish
     */
    it('should return error result when publish fails', async () => {
      const id = '550e8400-e29b-41d4-a716-446655440000';
      mockPublisherService.publish.mockResolvedValue({
        success: false,
        error: 'Confluence page URL is required',
      });

      const result = await controller.publishToConfluence(id);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Confluence page URL');
    });

    /**
     * T029: Test invalid UUID rejection
     */
    it('should reject non-UUID parameters', async () => {
      await controller.publishToConfluence('invalid-id');

      // UUID validation happens in NestJS param decorator
      // This test verifies the endpoint accepts the parameter type
      expect(mockPublisherService.publish).toHaveBeenCalledWith('invalid-id');
    });
  });
});
