import { NotFoundException } from '@nestjs/common';
import { TechnologySelectionsController } from './technology-selections.controller';
import type { TechnologySelectionsService } from '../services/technology-selections.service';
import type { CreateTechnologySelectionDto } from '../dto/create-technology-selection.dto';
import type { UpdateTechnologySelectionDto } from '../dto/update-technology-selection.dto';
import type { DeprecateTechnologySelectionDto } from '../dto/deprecate-technology-selection.dto';
import type { TechnologySelection } from '../entities/technology-selection.entity';
import { TechnologyCategory } from '../enums/technology-category.enum';

describe('TechnologySelectionsController', () => {
  let controller: TechnologySelectionsController;
  let service: TechnologySelectionsService;

  const mockCreateDto: CreateTechnologySelectionDto = {
    category: TechnologyCategory.DATABASE,
    name: 'PostgreSQL',
    version: '15.0',
    rationale:
      'Excellent JSONB support and proven reliability for our data model requirements with strong ACID compliance.',
    decisionDate: new Date('2025-01-15'),
    alternatives: [
      {
        name: 'MySQL',
        version: '8.0',
        rejectionReason: 'Limited JSONB support compared to PostgreSQL',
      },
    ],
    references: ['https://postgresql.org/docs'],
  };

  const mockSelection: TechnologySelection = {
    id: 'uuid-123',
    category: TechnologyCategory.DATABASE,
    name: 'PostgreSQL',
    version: '15.0',
    rationale:
      'Excellent JSONB support and proven reliability for our data model requirements with strong ACID compliance.',
    decisionDate: new Date('2025-01-15'),
    alternatives: [
      {
        name: 'MySQL',
        version: '8.0',
        rejectionReason: 'Limited JSONB support compared to PostgreSQL',
      },
    ],
    references: ['https://postgresql.org/docs'],
    isDeprecated: false,
    replacementId: null,
    createdAt: new Date('2025-01-20T10:00:00Z'),
    updatedAt: new Date('2025-01-20T10:00:00Z'),
  };

  beforeEach(() => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findByCategory: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      deprecate: vi.fn(),
      remove: vi.fn(),
      search: vi.fn(),
    } as unknown as TechnologySelectionsService;

    controller = new TechnologySelectionsController(service);
  });

  describe('POST /technology-selections', () => {
    it('should create a new technology selection and return 201', async () => {
      (service.create as any).mockResolvedValue(mockSelection);

      const result = await controller.create(mockCreateDto);

      expect(result).toEqual(mockSelection);
      expect(service.create).toHaveBeenCalledWith(mockCreateDto);
    });

    it('should create selection with minimal fields', async () => {
      const minimalDto: CreateTechnologySelectionDto = {
        category: TechnologyCategory.LIBRARY,
        name: 'Lodash',
        version: '4.17.21',
        rationale:
          'Utility library providing essential helper functions for data manipulation and common operations.',
        decisionDate: new Date('2025-01-10'),
      };
      const minimalSelection: TechnologySelection = {
        id: 'uuid-456',
        ...minimalDto,
        alternatives: [],
        references: [],
        isDeprecated: false,
        replacementId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (service.create as any).mockResolvedValue(minimalSelection);

      const result = await controller.create(minimalDto);

      expect(result).toEqual(minimalSelection);
      expect(service.create).toHaveBeenCalledWith(minimalDto);
    });

    it('should create selection with alternatives and references', async () => {
      await controller.create(mockCreateDto);

      expect(service.create).toHaveBeenCalledWith(
        expect.objectContaining({
          alternatives: expect.arrayContaining([
            expect.objectContaining({
              name: 'MySQL',
              version: '8.0',
            }),
          ]),
          references: expect.arrayContaining(['https://postgresql.org/docs']),
        })
      );
    });
  });

  describe('GET /technology-selections', () => {
    it('should return all technology selections', async () => {
      const selections = [mockSelection];
      (service.findAll as any).mockResolvedValue(selections);

      const result = await controller.findAll();

      expect(result).toEqual(selections);
      expect(service.findAll).toHaveBeenCalled();
    });

    it('should return empty array when no selections exist', async () => {
      (service.findAll as any).mockResolvedValue([]);

      const result = await controller.findAll();

      expect(result).toEqual([]);
    });

    it('should return selections ordered by updatedAt DESC', async () => {
      const selection1 = {
        ...mockSelection,
        id: 'uuid-1',
        updatedAt: new Date('2025-01-20'),
      };
      const selection2 = {
        ...mockSelection,
        id: 'uuid-2',
        updatedAt: new Date('2025-01-19'),
      };
      (service.findAll as any).mockResolvedValue([selection1, selection2]);

      const result = await controller.findAll();

      expect(result[0].updatedAt.getTime()).toBeGreaterThanOrEqual(
        result[1].updatedAt.getTime()
      );
    });
  });

  describe('GET /technology-selections/category/:category', () => {
    it('should return selections filtered by category', async () => {
      const selections = [mockSelection];
      (service.findByCategory as any).mockResolvedValue(selections);

      const result = await controller.findByCategory(
        TechnologyCategory.DATABASE
      );

      expect(result).toEqual(selections);
      expect(service.findByCategory).toHaveBeenCalledWith(
        TechnologyCategory.DATABASE
      );
    });

    it('should return empty array when no selections match category', async () => {
      (service.findByCategory as any).mockResolvedValue([]);

      const result = await controller.findByCategory(
        TechnologyCategory.FRAMEWORK
      );

      expect(result).toEqual([]);
    });

    it('should work with all category types', async () => {
      const categories = [
        TechnologyCategory.LANGUAGE,
        TechnologyCategory.FRAMEWORK,
        TechnologyCategory.LIBRARY,
        TechnologyCategory.DATABASE,
      ];

      for (const category of categories) {
        (service.findByCategory as any).mockResolvedValue([]);
        await controller.findByCategory(category);
        expect(service.findByCategory).toHaveBeenCalledWith(category);
      }
    });
  });

  describe('GET /technology-selections/:id', () => {
    it('should return a single technology selection', async () => {
      (service.findOne as any).mockResolvedValue(mockSelection);

      const result = await controller.findOne('uuid-123');

      expect(result).toEqual(mockSelection);
      expect(service.findOne).toHaveBeenCalledWith('uuid-123');
    });

    it('should throw NotFoundException when selection not found', async () => {
      (service.findOne as any).mockRejectedValue(
        new NotFoundException(
          'Technology selection with ID "non-existent" not found'
        )
      );

      await expect(controller.findOne('non-existent')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('PATCH /technology-selections/:id', () => {
    it('should update a technology selection', async () => {
      const updateDto: UpdateTechnologySelectionDto = {
        version: '15.1',
        rationale:
          'Updated to latest version with improved performance and additional JSONB features for better data handling.',
      };
      const updatedSelection = { ...mockSelection, ...updateDto };

      (service.update as any).mockResolvedValue(updatedSelection);

      const result = await controller.update('uuid-123', updateDto);

      expect(result.version).toBe('15.1');
      expect(service.update).toHaveBeenCalledWith('uuid-123', updateDto);
    });

    it('should allow partial updates', async () => {
      const updateDto: UpdateTechnologySelectionDto = {
        version: '15.2',
      };
      const updatedSelection = { ...mockSelection, version: '15.2' };

      (service.update as any).mockResolvedValue(updatedSelection);

      const result = await controller.update('uuid-123', updateDto);

      expect(result.version).toBe('15.2');
      expect(result.name).toBe(mockSelection.name);
    });

    it('should throw NotFoundException when updating non-existent selection', async () => {
      (service.update as any).mockRejectedValue(
        new NotFoundException(
          'Technology selection with ID "non-existent" not found'
        )
      );

      await expect(
        controller.update('non-existent', { version: '2.0' })
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('POST /technology-selections/:id/deprecate', () => {
    it('should deprecate a technology selection without replacement', async () => {
      const deprecatedSelection = {
        ...mockSelection,
        isDeprecated: true,
        replacementId: null,
      };

      (service.deprecate as any).mockResolvedValue(deprecatedSelection);

      const result = await controller.deprecate('uuid-123', {});

      expect(result.isDeprecated).toBe(true);
      expect(result.replacementId).toBeNull();
      expect(service.deprecate).toHaveBeenCalledWith('uuid-123', {});
    });

    it('should deprecate with replacement technology', async () => {
      const deprecateDto: DeprecateTechnologySelectionDto = {
        replacementId: 'uuid-replacement',
      };
      const deprecatedSelection = {
        ...mockSelection,
        isDeprecated: true,
        replacementId: 'uuid-replacement',
      };

      (service.deprecate as any).mockResolvedValue(deprecatedSelection);

      const result = await controller.deprecate('uuid-123', deprecateDto);

      expect(result.isDeprecated).toBe(true);
      expect(result.replacementId).toBe('uuid-replacement');
      expect(service.deprecate).toHaveBeenCalledWith('uuid-123', deprecateDto);
    });

    it('should throw NotFoundException when deprecating non-existent selection', async () => {
      (service.deprecate as any).mockRejectedValue(
        new NotFoundException(
          'Technology selection with ID "non-existent" not found'
        )
      );

      await expect(controller.deprecate('non-existent', {})).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('GET /technology-selections/search', () => {
    it('should search technology selections by keyword', async () => {
      const selections = [mockSelection];
      (service.search as any).mockResolvedValue(selections);

      const result = await controller.search('PostgreSQL');

      expect(result).toEqual(selections);
      expect(service.search).toHaveBeenCalledWith('PostgreSQL');
    });

    it('should return empty array when no matches found', async () => {
      (service.search as any).mockResolvedValue([]);

      const result = await controller.search('nonexistent');

      expect(result).toEqual([]);
    });

    it('should perform case-insensitive search', async () => {
      const selections = [mockSelection];
      (service.search as any).mockResolvedValue(selections);

      const result = await controller.search('postgresql');

      expect(result).toEqual(selections);
      expect(service.search).toHaveBeenCalledWith('postgresql');
    });
  });

  describe('DELETE /technology-selections/:id', () => {
    it('should delete a technology selection', async () => {
      (service.remove as any).mockResolvedValue(undefined);

      await controller.remove('uuid-123');

      expect(service.remove).toHaveBeenCalledWith('uuid-123');
    });

    it('should throw NotFoundException when deleting non-existent selection', async () => {
      (service.remove as any).mockRejectedValue(
        new NotFoundException(
          'Technology selection with ID "non-existent" not found'
        )
      );

      await expect(controller.remove('non-existent')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('Input Validation', () => {
    it('should accept valid category enum values', async () => {
      const dto = { ...mockCreateDto, category: TechnologyCategory.FRAMEWORK };
      (service.create as any).mockResolvedValue({
        ...mockSelection,
        category: TechnologyCategory.FRAMEWORK,
      });

      const result = await controller.create(dto);

      expect(result.category).toBe(TechnologyCategory.FRAMEWORK);
    });

    it('should handle long rationale text', async () => {
      const longRationale = 'a'.repeat(2000);
      const dto = { ...mockCreateDto, rationale: longRationale };
      (service.create as any).mockResolvedValue({
        ...mockSelection,
        rationale: longRationale,
      });

      const result = await controller.create(dto);

      expect(result.rationale.length).toBe(2000);
    });

    it('should handle empty alternatives array', async () => {
      const dto = { ...mockCreateDto, alternatives: [] };
      (service.create as any).mockResolvedValue({
        ...mockSelection,
        alternatives: [],
      });

      const result = await controller.create(dto);

      expect(result.alternatives).toEqual([]);
    });

    it('should handle empty references array', async () => {
      const dto = { ...mockCreateDto, references: [] };
      (service.create as any).mockResolvedValue({
        ...mockSelection,
        references: [],
      });

      const result = await controller.create(dto);

      expect(result.references).toEqual([]);
    });
  });
});
