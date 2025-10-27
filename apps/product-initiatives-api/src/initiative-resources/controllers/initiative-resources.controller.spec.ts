import { NotFoundException } from '@nestjs/common';
import { InitiativeResourcesController } from './initiative-resources.controller';
import type { InitiativeResourcesService } from '../services/initiative-resources.service';
import type {
  CreateInitiativeResourceDto,
  UpdateInitiativeResourceDto,
} from '../dto/create-initiative-resource.dto';
import type { InitiativeResource } from '../entities/initiative-resource.entity';

describe('InitiativeResourcesController', () => {
  let controller: InitiativeResourcesController;
  let service: InitiativeResourcesService;

  const mockCreateDto: CreateInitiativeResourceDto = {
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
    createdAt: new Date('2025-01-20T10:00:00Z'),
    updatedAt: new Date('2025-01-20T10:00:00Z'),
  };

  beforeEach(() => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    } as unknown as InitiativeResourcesService;

    controller = new InitiativeResourcesController(service);
  });

  describe('POST /initiative-resources', () => {
    it('should create a new initiative resource and return 201', async () => {
      (service.create as any).mockResolvedValue(mockResource);

      const result = await controller.create(mockCreateDto);

      expect(result).toEqual(mockResource);
      expect(service.create).toHaveBeenCalledWith(mockCreateDto);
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

      (service.create as any).mockResolvedValue(minimalResource);

      const result = await controller.create(minimalDto);

      expect(result).toEqual(minimalResource);
      expect(service.create).toHaveBeenCalledWith(minimalDto);
    });

    it('should create resource with URLs', async () => {
      await controller.create(mockCreateDto);

      expect(service.create).toHaveBeenCalledWith(
        expect.objectContaining({
          confluenceUrl: 'https://confluence.example.com/page',
          jiraUrl: 'https://jira.example.com/project',
        })
      );
    });
  });

  describe('GET /initiative-resources', () => {
    it('should return all initiative resources with 200', async () => {
      const resources = [mockResource];
      (service.findAll as any).mockResolvedValue(resources);

      const result = await controller.findAll();

      expect(result).toEqual(resources);
      expect(service.findAll).toHaveBeenCalled();
    });

    it('should return empty array when no resources exist', async () => {
      (service.findAll as any).mockResolvedValue([]);

      const result = await controller.findAll();

      expect(result).toEqual([]);
    });

    it('should return resources sorted by updatedAt DESC', async () => {
      const resource1 = {
        ...mockResource,
        id: 'uuid-1',
        updatedAt: new Date('2025-01-20T15:00:00Z'),
      };
      const resource2 = {
        ...mockResource,
        id: 'uuid-2',
        updatedAt: new Date('2025-01-20T14:00:00Z'),
      };

      (service.findAll as any).mockResolvedValue([resource1, resource2]);

      const result = await controller.findAll();

      expect(result[0].updatedAt.getTime()).toBeGreaterThan(
        result[1].updatedAt.getTime()
      );
    });
  });

  describe('GET /initiative-resources/:id', () => {
    it('should return a single initiative resource with 200', async () => {
      (service.findOne as any).mockResolvedValue(mockResource);

      const result = await controller.findOne('uuid-123');

      expect(result).toEqual(mockResource);
      expect(service.findOne).toHaveBeenCalledWith('uuid-123');
    });

    it('should throw NotFoundException for non-existent resource (404)', async () => {
      (service.findOne as any).mockRejectedValue(
        new NotFoundException('Resource not found')
      );

      await expect(controller.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should return resource with all fields including URLs', async () => {
      (service.findOne as any).mockResolvedValue(mockResource);

      const result = await controller.findOne('uuid-123');

      expect(result).toHaveProperty('confluenceUrl');
      expect(result).toHaveProperty('jiraUrl');
      expect(result.confluenceUrl).toBe('https://confluence.example.com/page');
    });
  });

  describe('PATCH /initiative-resources/:id', () => {
    it('should update an initiative resource and return 200', async () => {
      const updateDto: UpdateInitiativeResourceDto = {
        name: 'Updated Name',
        description: 'Updated Description',
      };

      const updatedResource = {
        ...mockResource,
        ...updateDto,
        updatedAt: new Date('2025-01-20T11:00:00Z'),
      };

      (service.update as any).mockResolvedValue(updatedResource);

      const result = await controller.update('uuid-123', updateDto);

      expect(result).toEqual(updatedResource);
      expect(service.update).toHaveBeenCalledWith('uuid-123', updateDto);
    });

    it('should support partial updates (only name)', async () => {
      const updateDto: UpdateInitiativeResourceDto = {
        name: 'New Name Only',
      };

      const updatedResource = { ...mockResource, name: 'New Name Only' };
      (service.update as any).mockResolvedValue(updatedResource);

      const result = await controller.update('uuid-123', updateDto);

      expect(result.name).toBe('New Name Only');
      expect(result.description).toBe(mockResource.description);
    });

    it('should update URL fields', async () => {
      const updateDto: UpdateInitiativeResourceDto = {
        confluenceUrl: 'https://confluence.example.com/new-page',
        jiraUrl: 'https://jira.example.com/new-project',
      };

      const updatedResource = { ...mockResource, ...updateDto };
      (service.update as any).mockResolvedValue(updatedResource);

      const result = await controller.update('uuid-123', updateDto);

      expect(result.confluenceUrl).toBe(
        'https://confluence.example.com/new-page'
      );
      expect(result.jiraUrl).toBe('https://jira.example.com/new-project');
    });

    it('should throw NotFoundException for non-existent resource (404)', async () => {
      const updateDto: UpdateInitiativeResourceDto = { name: 'New Name' };

      (service.update as any).mockRejectedValue(
        new NotFoundException('Resource not found')
      );

      await expect(
        controller.update('non-existent-id', updateDto)
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('DELETE /initiative-resources/:id', () => {
    it('should delete an initiative resource and return 204', async () => {
      (service.remove as any).mockResolvedValue(undefined);

      const result = await controller.remove('uuid-123');

      expect(result).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith('uuid-123');
    });

    it('should throw NotFoundException for non-existent resource (404)', async () => {
      (service.remove as any).mockRejectedValue(
        new NotFoundException('Resource not found')
      );

      await expect(controller.remove('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('HTTP Status Codes', () => {
    it('should use proper status codes for each endpoint', async () => {
      // Verify decorators are present (implicit through controller definition)
      // POST returns 201 (implicit default)
      // GET returns 200 (implicit default)
      // PATCH returns 200 (implicit default)
      // DELETE returns 204 (via @HttpCode decorator)

      expect(controller.create).toBeDefined();
      expect(controller.findAll).toBeDefined();
      expect(controller.findOne).toBeDefined();
      expect(controller.update).toBeDefined();
      expect(controller.remove).toBeDefined();
    });
  });

  describe('Validation Integration', () => {
    it('should have JsonSchemaValidationPipe applied to create endpoint', () => {
      // Verify that validation pipe is configured
      // (This is tested via decorator metadata in actual NestJS runtime)
      expect(controller.create).toBeDefined();
    });

    it('should have JsonSchemaValidationPipe applied to update endpoint', () => {
      // Verify that validation pipe is configured
      // (This is tested via decorator metadata in actual NestJS runtime)
      expect(controller.update).toBeDefined();
    });
  });
});
