import { vi } from 'vitest';
import { BusinessRuleDocumentsService } from './business-rule-documents.service';
import type { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';

describe('BusinessRuleDocumentsService', () => {
  let service: BusinessRuleDocumentsService;

  const mockStorageService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findById: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    service = new BusinessRuleDocumentsService(mockStorageService as any);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should call storage.create with the provided DTO', async () => {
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
        id: 'test-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockStorageService.create.mockResolvedValue(expectedResult);

      const result = await service.create(dto);

      expect(mockStorageService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should call storage.findOne with the provided id', async () => {
      const id = 'test-id';
      const expectedResult = {
        id,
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

      mockStorageService.findById.mockResolvedValue(expectedResult);

      const result = await service.findOne(id);

      expect(mockStorageService.findById).toHaveBeenCalledWith(id);
      expect(result).toEqual(expectedResult);
    });

    it('should throw NotFoundException when document is not found', async () => {
      const id = 'non-existent-id';
      mockStorageService.findById.mockResolvedValue(null);

      await expect(service.findOne(id)).rejects.toThrow(
        'Business rule document with ID non-existent-id not found'
      );
      expect(mockStorageService.findById).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should update a document successfully', async () => {
      const id = 'test-id';
      const updateDto = {
        metadata: {
          documentName: 'Updated Document',
          productInitiative: 'Test Initiative',
          status: 'Review' as const,
          owner: 'Test Owner',
        },
      };

      const existingDocument = {
        id,
        metadata: {
          documentName: 'Original Document',
          productInitiative: 'Test Initiative',
          status: 'Draft' as const,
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

      const expectedResult = {
        ...existingDocument,
        ...updateDto,
        updatedAt: new Date(),
      };

      mockStorageService.findById.mockResolvedValue(existingDocument);
      mockStorageService.update.mockResolvedValue(expectedResult);

      const result = await service.update(id, updateDto);

      expect(mockStorageService.findById).toHaveBeenCalledWith(id);
      expect(mockStorageService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(expectedResult);
    });

    it('should throw NotFoundException when document to update is not found', async () => {
      const id = 'non-existent-id';
      const updateDto = {
        metadata: {
          documentName: 'Updated Document',
          productInitiative: 'Test Initiative',
          status: 'Review' as const,
          owner: 'Test Owner',
        },
      };

      mockStorageService.findById.mockResolvedValue(null);

      await expect(service.update(id, updateDto)).rejects.toThrow(
        'Business rule document with ID non-existent-id not found'
      );
      expect(mockStorageService.findById).toHaveBeenCalledWith(id);
      expect(mockStorageService.update).not.toHaveBeenCalled();
    });
  });
});
