import { vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { TechnicalRequirementsController } from './technical-requirements.controller';
import type { TechnicalRequirementsService } from '../services/technical-requirements.service';

describe('TechnicalRequirementsController', () => {
  let controller: TechnicalRequirementsController;
  let service: TechnicalRequirementsService;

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

  beforeEach(async () => {
    controller = new TechnicalRequirementsController(mockService as any);
    service = mockService as any;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findOne', () => {
    it('should return a technical requirement by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockService.findOne.mockResolvedValue(mockTechnicalRequirement);

      const result = await controller.findOne(id);

      expect(service.findOne).toHaveBeenCalledWith(id);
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
});
