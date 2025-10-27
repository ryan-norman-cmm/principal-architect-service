import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { InitiativeResourcesService } from './initiative-resources.service';
import { InitiativeResource } from '../entities/initiative-resource.entity';
import { ProductRequirement } from '../../product-requirements/entities/product-requirement.entity';
import { TechnicalRequirement } from '../../technical-requirements/entities/technical-requirement.entity';
import { BusinessRuleDocument } from '../../business-rule-documents/entities/business-rule-document.entity';
import type {
  CreateInitiativeResourceDto,
  UpdateInitiativeResourceDto,
} from '../dto/create-initiative-resource.dto';

describe('InitiativeResourcesService', () => {
  let service: InitiativeResourcesService;
  let repository: Repository<InitiativeResource>;

  const mockResourceDto: CreateInitiativeResourceDto = {
    name: 'Test Initiative',
    description: 'Test Description',
    confluenceUrl: 'https://confluence.example.com/page',
    jiraUrl: 'https://jira.example.com/project',
  };

  const mockResource: InitiativeResource = {
    id: 'uuid-123',
    name: 'Test Initiative',
    description: 'Test Description',
    confluenceUrl: 'https://confluence.example.com/page',
    jiraUrl: 'https://jira.example.com/project',
    createdAt: new Date('2025-01-01T00:00:00Z'),
    updatedAt: new Date('2025-01-01T00:00:00Z'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InitiativeResourcesService,
        {
          provide: getRepositoryToken(InitiativeResource),
          useValue: {
            create: vi.fn(),
            save: vi.fn(),
            find: vi.fn(),
            findOne: vi.fn(),
            remove: vi.fn(),
          },
        },
        {
          provide: getRepositoryToken(ProductRequirement),
          useValue: {
            find: vi.fn(),
          },
        },
        {
          provide: getRepositoryToken(TechnicalRequirement),
          useValue: {
            find: vi.fn(),
          },
        },
        {
          provide: getRepositoryToken(BusinessRuleDocument),
          useValue: {
            find: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<InitiativeResourcesService>(
      InitiativeResourcesService
    );
    repository = module.get<Repository<InitiativeResource>>(
      getRepositoryToken(InitiativeResource)
    );
  });

  describe('create', () => {
    it('should create and return a new initiative resource', async () => {
      vi.spyOn(repository, 'create').mockReturnValue(mockResource);
      vi.spyOn(repository, 'save').mockResolvedValue(mockResource);

      const result = await service.create(mockResourceDto);

      expect(result).toEqual(mockResource);
      expect(repository.create).toHaveBeenCalledWith(mockResourceDto);
      expect(repository.save).toHaveBeenCalledWith(mockResource);
    });

    it('should create resource with required fields', async () => {
      const minimalDto: CreateInitiativeResourceDto = {
        name: 'Minimal',
        description: 'A minimal resource',
      };
      const minimalResource: InitiativeResource = {
        id: 'uuid-456',
        name: 'Minimal',
        description: 'A minimal resource',
        confluenceUrl: null,
        jiraUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.spyOn(repository, 'create').mockReturnValue(minimalResource);
      vi.spyOn(repository, 'save').mockResolvedValue(minimalResource);

      const result = await service.create(minimalDto);

      expect(result).toEqual(minimalResource);
      expect(repository.create).toHaveBeenCalledWith(minimalDto);
    });
  });

  describe('findAll', () => {
    it('should return all initiative resources sorted by updatedAt DESC', async () => {
      const mockResources = [mockResource];
      vi.spyOn(repository, 'find').mockResolvedValue(mockResources);

      const result = await service.findAll();

      expect(result).toEqual(mockResources);
      expect(repository.find).toHaveBeenCalledWith({
        order: { updatedAt: 'DESC' },
      });
    });

    it('should return empty array when no resources exist', async () => {
      vi.spyOn(repository, 'find').mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a single initiative resource by ID', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(mockResource);

      const result = await service.findOne('uuid-123');

      expect(result).toEqual(mockResource);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
    });

    it('should throw NotFoundException when resource not found', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        'Initiative resource with ID "non-existent-id" not found'
      );
    });
  });

  describe('update', () => {
    it('should update and return the modified resource', async () => {
      const updateDto: UpdateInitiativeResourceDto = {
        name: 'Updated Name',
        description: 'Updated Description',
      };

      const updatedResource = {
        ...mockResource,
        ...updateDto,
        updatedAt: new Date('2025-01-02T00:00:00Z'),
      };

      vi.spyOn(repository, 'findOne').mockResolvedValue(mockResource);
      vi.spyOn(repository, 'save').mockResolvedValue(updatedResource);

      const result = await service.update('uuid-123', updateDto);

      expect(result).toEqual(updatedResource);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
      expect(repository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException when resource not found for update', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { name: 'New Name' })
      ).rejects.toThrow(NotFoundException);
    });

    it('should update only provided fields', async () => {
      const updateDto: UpdateInitiativeResourceDto = {
        jiraUrl: 'https://jira.example.com/new-project',
      };

      const updatedResource = {
        ...mockResource,
        jiraUrl: 'https://jira.example.com/new-project',
      };

      vi.spyOn(repository, 'findOne').mockResolvedValue(mockResource);
      vi.spyOn(repository, 'save').mockResolvedValue(updatedResource);

      const result = await service.update('uuid-123', updateDto);

      expect(result.jiraUrl).toBe('https://jira.example.com/new-project');
      expect(result.name).toBe(mockResource.name);
    });
  });

  describe('remove', () => {
    it('should delete a resource and return void', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(mockResource);
      vi.spyOn(repository, 'remove').mockResolvedValue(mockResource);

      await expect(service.remove('uuid-123')).resolves.toBeUndefined();

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
      expect(repository.remove).toHaveBeenCalledWith(mockResource);
    });

    it('should throw NotFoundException when resource not found for deletion', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
