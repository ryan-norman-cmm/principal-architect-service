import { vi } from 'vitest';
import { TechnicalRequirementsService } from './technical-requirements.service';
import type {
  TechnicalRequirementsStorageService,
  StoredTechnicalRequirement,
} from './technical-requirements-storage.service';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';

describe('TechnicalRequirementsService', () => {
  let service: TechnicalRequirementsService;
  let fileStorageService: TechnicalRequirementsStorageService;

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
    id: 'test-id-123',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockFileStorageService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findById: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    // Use direct instantiation to avoid NestJS DI issues in tests
    service = new TechnicalRequirementsService(mockFileStorageService as any);
    fileStorageService = mockFileStorageService as any;
  });

  afterEach(() => {
    vi.clearAllMocks();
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
      vi.mocked(fileStorageService.findById).mockResolvedValue(
        mockStoredRequirement
      );

      const result = await service.findOne(id);

      expect(fileStorageService.findById).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockStoredRequirement);
    });

    it('should throw NotFoundException when technical requirement not found', async () => {
      const id = 'non-existent-id';
      vi.mocked(fileStorageService.findById).mockResolvedValue(null);

      await expect(service.findOne(id)).rejects.toThrow(
        'Technical requirement with ID non-existent-id not found'
      );
      expect(fileStorageService.findById).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should update a technical requirement', async () => {
      const id = 'test-id-123';
      const updateDto = {
        metadata: { ...mockCreateDto.metadata, status: 'Review' as const },
      };
      const updatedRequirement = { ...mockStoredRequirement, ...updateDto };

      vi.mocked(fileStorageService.findById).mockResolvedValue(
        mockStoredRequirement
      );
      vi.mocked(fileStorageService.update).mockResolvedValue(
        updatedRequirement
      );

      const result = await service.update(id, updateDto);

      expect(fileStorageService.findById).toHaveBeenCalledWith(id);
      expect(fileStorageService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(updatedRequirement);
    });

    it('should throw NotFoundException when updating non-existent requirement', async () => {
      const id = 'non-existent-id';
      const updateDto = {
        metadata: { ...mockCreateDto.metadata, status: 'Review' as const },
      };

      vi.mocked(fileStorageService.findById).mockResolvedValue(null);

      await expect(service.update(id, updateDto)).rejects.toThrow(
        'Technical requirement with ID non-existent-id not found'
      );
      expect(fileStorageService.findById).toHaveBeenCalledWith(id);
      expect(fileStorageService.update).not.toHaveBeenCalled();
    });
  });
});
