import { Test, type TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { TechnicalRequirementsService } from './technical-requirements.service';
import {
  FileStorageService,
  type StoredTechnicalRequirement,
} from './file-storage.service';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';

describe('TechnicalRequirementsService', () => {
  let service: TechnicalRequirementsService;
  let fileStorageService: FileStorageService;

  const mockCreateDto: CreateTechnicalRequirementDto = {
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

  const mockStoredRequirement: StoredTechnicalRequirement = {
    ...mockCreateDto,
    _id: 'test-id-123',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TechnicalRequirementsService,
        {
          provide: FileStorageService,
          useValue: {
            create: vi.fn(),
            findOne: vi.fn(),
            update: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TechnicalRequirementsService>(
      TechnicalRequirementsService
    );
    fileStorageService = module.get<FileStorageService>(FileStorageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a technical requirement', async () => {
      vi.mocked(fileStorageService.create).mockResolvedValue(
        mockStoredRequirement
      );

      const result = await service.create(mockCreateDto);

      expect(fileStorageService.create).toHaveBeenCalledWith(mockCreateDto);
      expect(result).toEqual(mockStoredRequirement);
    });
  });

  describe('findOne', () => {
    it('should return a technical requirement by id', async () => {
      const id = 'test-id-123';
      vi.mocked(fileStorageService.findOne).mockResolvedValue(
        mockStoredRequirement
      );

      const result = await service.findOne(id);

      expect(fileStorageService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockStoredRequirement);
    });

    it('should return null when technical requirement not found', async () => {
      const id = 'non-existent-id';
      vi.mocked(fileStorageService.findOne).mockResolvedValue(null);

      const result = await service.findOne(id);

      expect(fileStorageService.findOne).toHaveBeenCalledWith(id);
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a technical requirement', async () => {
      const id = 'test-id-123';
      const updateDto = {
        metadata: { ...mockCreateDto.metadata, status: 'Review' as const },
      };
      const updatedRequirement = { ...mockStoredRequirement, ...updateDto };

      vi.mocked(fileStorageService.update).mockResolvedValue(
        updatedRequirement
      );

      const result = await service.update(id, updateDto);

      expect(fileStorageService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(updatedRequirement);
    });

    it('should return null when updating non-existent requirement', async () => {
      const id = 'non-existent-id';
      const updateDto = {
        metadata: { ...mockCreateDto.metadata, status: 'Review' as const },
      };

      vi.mocked(fileStorageService.update).mockResolvedValue(null);

      const result = await service.update(id, updateDto);

      expect(fileStorageService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toBeNull();
    });
  });
});
