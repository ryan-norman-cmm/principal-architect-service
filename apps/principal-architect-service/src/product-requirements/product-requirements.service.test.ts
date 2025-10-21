import { vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { ProductRequirementsService } from './product-requirements.service';
import type { ProductRequirementsFileStorage as _ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';
import type { CreateProductRequirementsDto } from './dto';
import type { ProductRequirementsDocument } from '@principal-architect-service/product-requirements-models';

describe('ProductRequirementsService', () => {
  let service: ProductRequirementsService;
  let storage: any;

  const mockProductRequirement: ProductRequirementsDocument & {
    _id: string;
    initiativeId: string;
  } = {
    _id: 'test-id',
    initiativeId: 'test-initiative-id',
    project_metadata: {
      project_name: 'Test Product',
      document_version: '1.0',
      created_date: '2024-01-01',
      last_modified: '2024-01-01',
      author: 'Test Owner',
    },
    feature_summary: {},
    requirement_open_items: [],
    problem_and_solution: {},
    users_and_stakeholders: {},
    workflows: [],
    ui_requirements: {},
    notifications: {},
    access_permissions: {},
    services_integrations: {},
    requirements_priority: {},
    open_questions_risks: {},
    appendix: {},
  };

  const mockCreateDto: CreateProductRequirementsDto & { initiativeId: string } =
    {
      initiativeId: 'test-initiative-id',
      project_metadata: {
        project_name: 'Test Product',
        document_version: '1.0',
        created_date: '2024-01-01',
        author: 'Test Owner',
      },
      feature_summary: {},
      requirement_open_items: [],
      problem_and_solution: {},
      users_and_stakeholders: {},
      workflows: [],
      ui_requirements: {},
      notifications: {},
      access_permissions: {},
      services_integrations: {},
      requirements_priority: {},
      open_questions_risks: {},
      appendix: {},
    };

  beforeEach(async () => {
    const mockStorage = {
      save: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    const mockInitiativeResourcesService = {
      findOne: vi.fn().mockResolvedValue({ id: 'test-initiative-id' }),
    };

    const mockRepository = {
      create: vi.fn(),
      save: vi.fn(),
      findOne: vi.fn(),
    };

    storage = mockStorage;
    service = new ProductRequirementsService(
      storage as any,
      mockRepository as any,
      mockInitiativeResourcesService as any
    );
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
          _id: expect.any(String),
          project_metadata: expect.objectContaining({
            ...mockCreateDto.project_metadata,
            created_date: expect.any(String),
            last_modified: expect.any(String),
          }),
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
      const updateDto = {
        project_metadata: {
          project_name: 'Updated Product',
          document_version: '1.0',
          created_date: '2024-01-01',
        },
      };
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
          project_metadata: {
            project_name: 'Updated',
            document_version: '1.0',
            created_date: '2024-01-01',
          },
        })
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when update returns null', async () => {
      storage.findById.mockResolvedValue(mockProductRequirement);
      storage.update.mockResolvedValue(null);

      await expect(
        service.update('test-id', {
          project_metadata: {
            project_name: 'Updated',
            document_version: '1.0',
            created_date: '2024-01-01',
          },
        })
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
