import { NotFoundException } from '@nestjs/common';
import { BusinessRuleDocumentsController } from './business-rule-documents.controller';
import type { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';

describe('BusinessRuleDocumentsController', () => {
  let controller: BusinessRuleDocumentsController;

  const mockService = {
    create: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
  };

  beforeEach(() => {
    controller = new BusinessRuleDocumentsController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a business rule document', async () => {
      const dto: CreateBusinessRuleDocumentDto = {
        metadata: {
          documentName: 'Test Document',
          productInitiative: 'Test Initiative',
          status: 'Draft',
          owner: 'Test Owner',
        },
        scopeDefinition: {
          problemStatement:
            'This is a test problem statement that meets the minimum length requirement.',
          scopeDescription:
            'This is a test scope description that meets the minimum length requirement.',
          targetUsers: ['Test User'],
        },
        businessRequirements: {
          functionalRequirements: ['Test functional requirement'],
          acceptanceCriteria: ['Test acceptance criteria'],
        },
      };

      const expectedResult = {
        ...dto,
        _id: 'test-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(dto);

      expect(mockService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expectedResult);
    });

    it('should let service errors bubble up', async () => {
      const dto: CreateBusinessRuleDocumentDto = {
        metadata: {
          documentName: 'Test Document',
          productInitiative: 'Test Initiative',
          status: 'Draft',
          owner: 'Test Owner',
        },
        scopeDefinition: {
          problemStatement:
            'This is a test problem statement that meets the minimum length requirement.',
          scopeDescription:
            'This is a test scope description that meets the minimum length requirement.',
          targetUsers: ['Test User'],
        },
        businessRequirements: {
          functionalRequirements: ['Test functional requirement'],
          acceptanceCriteria: ['Test acceptance criteria'],
        },
      };

      const serviceError = new Error('Creation failed');
      mockService.create.mockRejectedValue(serviceError);

      await expect(controller.create(dto)).rejects.toThrow(serviceError);
    });
  });

  describe('findOne', () => {
    it('should return a business rule document when found', async () => {
      const id = 'test-id';
      const expectedResult = {
        _id: id,
        metadata: {
          documentName: 'Test Document',
          productInitiative: 'Test Initiative',
          status: 'Draft',
          owner: 'Test Owner',
        },
        scopeDefinition: {
          problemStatement: 'Test problem statement',
          scopeDescription: 'Test scope description',
          targetUsers: ['Test User'],
        },
        businessRequirements: {
          functionalRequirements: ['Test functional requirement'],
          acceptanceCriteria: ['Test acceptance criteria'],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockService.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne(id);

      expect(mockService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(expectedResult);
    });

    it('should let service NotFoundException bubble up', async () => {
      const id = 'non-existent-id';
      const notFoundError = new NotFoundException(
        'Business rule document with ID non-existent-id not found'
      );
      mockService.findOne.mockRejectedValue(notFoundError);

      await expect(controller.findOne(id)).rejects.toThrow(notFoundError);
    });
  });

  describe('update', () => {
    it('should update a business rule document', async () => {
      const id = 'test-id';
      const updateDto = {
        metadata: {
          documentName: 'Updated Document',
          productInitiative: 'Test Initiative',
          status: 'Review' as const,
          owner: 'Test Owner',
        },
      };

      const expectedResult = {
        _id: id,
        metadata: updateDto.metadata,
        scopeDefinition: {
          problemStatement: 'Test problem statement',
          scopeDescription: 'Test scope description',
          targetUsers: ['Test User'],
        },
        businessRequirements: {
          functionalRequirements: ['Test functional requirement'],
          acceptanceCriteria: ['Test acceptance criteria'],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockService.update.mockResolvedValue(expectedResult);

      const result = await controller.update(id, updateDto);

      expect(mockService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(expectedResult);
    });

    it('should let service NotFoundException bubble up when document to update is not found', async () => {
      const id = 'non-existent-id';
      const updateDto = {
        metadata: {
          documentName: 'Updated Document',
          productInitiative: 'Test Initiative',
          status: 'Review' as const,
          owner: 'Test Owner',
        },
      };

      const notFoundError = new NotFoundException(
        'Business rule document with ID non-existent-id not found'
      );
      mockService.update.mockRejectedValue(notFoundError);

      await expect(controller.update(id, updateDto)).rejects.toThrow(
        notFoundError
      );
    });

    it('should let service errors bubble up', async () => {
      const id = 'test-id';
      const updateDto = {
        metadata: {
          documentName: 'Updated Document',
          productInitiative: 'Test Initiative',
          status: 'Review' as const,
          owner: 'Test Owner',
        },
      };

      const serviceError = new Error('Update failed');
      mockService.update.mockRejectedValue(serviceError);

      await expect(controller.update(id, updateDto)).rejects.toThrow(
        serviceError
      );
    });
  });
});
