import { vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { ProductRequirementsService } from './product-requirements.service';
import type { ProductRequirementsFileStorage as _ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';
import type { CreateProductRequirementsDto } from './dto';
import type { ProductRequirement } from './interfaces/product-requirement.interface';

describe('ProductRequirementsService', () => {
  let service: ProductRequirementsService;
  let storage: any;

  const mockProductRequirement: ProductRequirement = {
    id: 'test-id',
    metadata: {
      productName: 'Test Product',
      purpose: 'Test purpose for the product',
      status: 'Draft',
      owner: 'Test Owner',
      created: '2024-01-01',
      lastModified: '2024-01-01',
    },
    productDefinition: {
      problemStatement:
        'This is a test problem statement that needs to be addressed',
      solutionOverview: 'This is a test solution overview',
      targetUsers: ['Test User Group'],
    },
  };

  const mockCreateDto: CreateProductRequirementsDto = {
    metadata: {
      productName: 'Test Product',
      purpose: 'Test purpose for the product',
      status: 'Draft',
      owner: 'Test Owner',
    },
    productDefinition: {
      problemStatement:
        'This is a test problem statement that needs to be addressed',
      solutionOverview: 'This is a test solution overview',
      targetUsers: ['Test User Group'],
    },
  };

  beforeEach(async () => {
    const mockStorage = {
      save: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    storage = mockStorage;
    service = new ProductRequirementsService(storage as any);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a product requirement', async () => {
      storage.save.mockResolvedValue(mockProductRequirement);

      const result = await service.create(mockCreateDto);

      expect(result).toEqual(mockProductRequirement);
      expect(storage.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.any(String),
          metadata: expect.objectContaining({
            ...mockCreateDto.metadata,
            created: expect.any(String),
            lastModified: expect.any(String),
          }),
          productDefinition: mockCreateDto.productDefinition,
        })
      );
    });
  });

  describe('findAll', () => {
    it('should return all product requirements', async () => {
      const mockRequirements = [mockProductRequirement];
      storage.findAll.mockResolvedValue(mockRequirements);

      const result = await service.findAll();

      expect(result).toEqual(mockRequirements);
      expect(storage.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a product requirement by id', async () => {
      storage.findById.mockResolvedValue(mockProductRequirement);

      const result = await service.findOne('test-id');

      expect(result).toEqual(mockProductRequirement);
      expect(storage.findById).toHaveBeenCalledWith('test-id');
    });

    it('should throw NotFoundException when product requirement not found', async () => {
      storage.findById.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('update', () => {
    it('should update a product requirement', async () => {
      const updateDto = { metadata: { productName: 'Updated Product' } };
      const updatedRequirement = { ...mockProductRequirement, ...updateDto };

      storage.findById.mockResolvedValue(mockProductRequirement);
      storage.update.mockResolvedValue(updatedRequirement);

      const result = await service.update('test-id', updateDto);

      expect(result).toEqual(updatedRequirement);
      expect(storage.update).toHaveBeenCalledWith('test-id', updateDto);
    });

    it('should throw NotFoundException when product requirement not found for update', async () => {
      storage.findById.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', {
          metadata: { productName: 'Updated' },
        })
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when update returns null', async () => {
      storage.findById.mockResolvedValue(mockProductRequirement);
      storage.update.mockResolvedValue(null);

      await expect(
        service.update('test-id', { metadata: { productName: 'Updated' } })
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a product requirement', async () => {
      storage.delete.mockResolvedValue(true);

      await service.remove('test-id');

      expect(storage.delete).toHaveBeenCalledWith('test-id');
    });

    it('should throw NotFoundException when product requirement not found for deletion', async () => {
      storage.delete.mockResolvedValue(false);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
