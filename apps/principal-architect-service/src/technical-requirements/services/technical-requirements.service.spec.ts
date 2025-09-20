import { Test, type TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { TechnicalRequirementsService } from './technical-requirements.service';
import type { TechnicalRequirementDocument } from '../schemas/technical-requirement.schema';

// Mock mongoose
vi.mock('mongoose', () => ({
  default: {
    model: vi.fn(),
  },
}));

// Mock the schema module
vi.mock('../schemas/technical-requirement.schema', () => ({
  createTechnicalRequirementSchema: vi.fn().mockResolvedValue({}),
}));

describe('TechnicalRequirementsService', () => {
  let service: TechnicalRequirementsService;

  const mockTechnicalRequirement: Partial<TechnicalRequirementDocument> = {
    _id: '507f1f77bcf86cd799439011' as any,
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TechnicalRequirementsService],
    }).compile();

    service = module.get<TechnicalRequirementsService>(
      TechnicalRequirementsService
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return a technical requirement by id', async () => {
      const id = '507f1f77bcf86cd799439011';

      // Mock the model and its methods
      const mockExec = vi.fn().mockResolvedValue(mockTechnicalRequirement);
      const mockFindById = vi.fn().mockReturnValue({ exec: mockExec });
      const mockModel = { findById: mockFindById };

      // Mock the getModel method
      vi.spyOn(service as any, 'getModel').mockResolvedValue(mockModel);

      const result = await service.findOne(id);

      expect(mockFindById).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockTechnicalRequirement);
    });

    it('should return null when technical requirement not found', async () => {
      const id = '507f1f77bcf86cd799439011';

      // Mock the model to return null
      const mockExec = vi.fn().mockResolvedValue(null);
      const mockFindById = vi.fn().mockReturnValue({ exec: mockExec });
      const mockModel = { findById: mockFindById };

      // Mock the getModel method
      vi.spyOn(service as any, 'getModel').mockResolvedValue(mockModel);

      const result = await service.findOne(id);

      expect(result).toBeNull();
    });
  });
});
