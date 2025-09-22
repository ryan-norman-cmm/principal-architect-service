import { BusinessRuleDocumentsService } from './business-rule-documents.service';
import type { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';

describe('BusinessRuleDocumentsService', () => {
  let service: BusinessRuleDocumentsService;

  const mockStorageService = {
    create: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
  };

  beforeEach(() => {
    service = new BusinessRuleDocumentsService(mockStorageService as any);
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
        _id: 'test-id',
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

      mockStorageService.findOne.mockResolvedValue(expectedResult);

      const result = await service.findOne(id);

      expect(mockStorageService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(expectedResult);
    });

    it('should return null when document is not found', async () => {
      const id = 'non-existent-id';
      mockStorageService.findOne.mockResolvedValue(null);

      const result = await service.findOne(id);

      expect(mockStorageService.findOne).toHaveBeenCalledWith(id);
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should call storage.update with the provided id and update DTO', async () => {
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

      mockStorageService.update.mockResolvedValue(expectedResult);

      const result = await service.update(id, updateDto);

      expect(mockStorageService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(expectedResult);
    });

    it('should return null when document to update is not found', async () => {
      const id = 'non-existent-id';
      const updateDto = {
        metadata: {
          documentName: 'Updated Document',
          productInitiative: 'Test Initiative',
          status: 'Review' as const,
          owner: 'Test Owner',
        },
      };

      mockStorageService.update.mockResolvedValue(null);

      const result = await service.update(id, updateDto);

      expect(mockStorageService.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toBeNull();
    });
  });
});
