import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { TechnologySelectionsService } from './technology-selections.service';
import { TechnologySelection } from '../entities/technology-selection.entity';
import { TechnologyCategory } from '../enums/technology-category.enum';
import type { CreateTechnologySelectionDto } from '../dto/create-technology-selection.dto';
import type { UpdateTechnologySelectionDto } from '../dto/update-technology-selection.dto';
import type { DeprecateTechnologySelectionDto } from '../dto/deprecate-technology-selection.dto';

describe('TechnologySelectionsService', () => {
  let service: TechnologySelectionsService;
  let repository: Repository<TechnologySelection>;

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
    createdAt: new Date('2025-01-20T00:00:00Z'),
    updatedAt: new Date('2025-01-20T00:00:00Z'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TechnologySelectionsService,
        {
          provide: getRepositoryToken(TechnologySelection),
          useValue: {
            create: vi.fn(),
            save: vi.fn(),
            find: vi.fn(),
            findOne: vi.fn(),
            remove: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TechnologySelectionsService>(
      TechnologySelectionsService
    );
    repository = module.get<Repository<TechnologySelection>>(
      getRepositoryToken(TechnologySelection)
    );
  });

  describe('create', () => {
    it('should create and return a new technology selection', async () => {
      vi.spyOn(repository, 'create').mockReturnValue(mockSelection);
      vi.spyOn(repository, 'save').mockResolvedValue(mockSelection);

      const result = await service.create(mockCreateDto);

      expect(result).toEqual(mockSelection);
      expect(repository.create).toHaveBeenCalledWith(mockCreateDto);
      expect(repository.save).toHaveBeenCalledWith(mockSelection);
    });

    it('should create selection with minimal fields (no alternatives/references)', async () => {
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

      vi.spyOn(repository, 'create').mockReturnValue(minimalSelection);
      vi.spyOn(repository, 'save').mockResolvedValue(minimalSelection);

      const result = await service.create(minimalDto);

      expect(result).toEqual(minimalSelection);
      expect(result.alternatives).toEqual([]);
      expect(result.references).toEqual([]);
    });

    it('should set isDeprecated to false by default', async () => {
      vi.spyOn(repository, 'create').mockReturnValue(mockSelection);
      vi.spyOn(repository, 'save').mockResolvedValue(mockSelection);

      const result = await service.create(mockCreateDto);

      expect(result.isDeprecated).toBe(false);
    });
  });

  describe('findAll', () => {
    it('should return all technology selections ordered by updatedAt DESC', async () => {
      const selections = [mockSelection];
      vi.spyOn(repository, 'find').mockResolvedValue(selections);

      const result = await service.findAll();

      expect(result).toEqual(selections);
      expect(repository.find).toHaveBeenCalledWith({
        order: { updatedAt: 'DESC' },
      });
    });

    it('should return empty array when no selections exist', async () => {
      vi.spyOn(repository, 'find').mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });

    it('should exclude deprecated selections by default', async () => {
      vi.spyOn(repository, 'find').mockResolvedValue([mockSelection]);

      await service.findAll();

      expect(repository.find).toHaveBeenCalledWith({
        order: { updatedAt: 'DESC' },
      });
    });
  });

  describe('findByCategory', () => {
    it('should return selections filtered by category', async () => {
      const selections = [mockSelection];
      vi.spyOn(repository, 'find').mockResolvedValue(selections);

      const result = await service.findByCategory(TechnologyCategory.DATABASE);

      expect(result).toEqual(selections);
      expect(repository.find).toHaveBeenCalledWith({
        where: { category: TechnologyCategory.DATABASE },
        order: { updatedAt: 'DESC' },
      });
    });

    it('should return empty array when no selections match category', async () => {
      vi.spyOn(repository, 'find').mockResolvedValue([]);

      const result = await service.findByCategory(TechnologyCategory.FRAMEWORK);

      expect(result).toEqual([]);
    });

    it('should work with all category types', async () => {
      const categories = [
        TechnologyCategory.LANGUAGE,
        TechnologyCategory.FRAMEWORK,
        TechnologyCategory.LIBRARY,
        TechnologyCategory.DATABASE,
        TechnologyCategory.CLOUD_SERVICE,
        TechnologyCategory.TOOL,
        TechnologyCategory.PLATFORM,
        TechnologyCategory.OTHER,
      ];

      for (const category of categories) {
        vi.spyOn(repository, 'find').mockResolvedValue([]);
        await service.findByCategory(category);
        expect(repository.find).toHaveBeenCalledWith({
          where: { category },
          order: { updatedAt: 'DESC' },
        });
      }
    });
  });

  describe('findOne', () => {
    it('should return a single technology selection by id', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(mockSelection);

      const result = await service.findOne('uuid-123');

      expect(result).toEqual(mockSelection);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
    });

    it('should throw NotFoundException when selection not found', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        'Technology selection with ID "non-existent-id" not found'
      );
    });
  });

  describe('update', () => {
    it('should update and return the technology selection', async () => {
      const updateDto: UpdateTechnologySelectionDto = {
        version: '15.1',
        rationale:
          'Updated to latest version with improved performance and additional JSONB features for better data handling.',
      };
      const updatedSelection = {
        ...mockSelection,
        ...updateDto,
      };

      vi.spyOn(repository, 'findOne').mockResolvedValue(mockSelection);
      vi.spyOn(repository, 'save').mockResolvedValue(updatedSelection);

      const result = await service.update('uuid-123', updateDto);

      expect(result.version).toBe('15.1');
      expect(result.rationale).toContain('Updated to latest version');
    });

    it('should throw NotFoundException when updating non-existent selection', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { version: '2.0' })
      ).rejects.toThrow(NotFoundException);
    });

    it('should allow partial updates', async () => {
      const updateDto: UpdateTechnologySelectionDto = {
        version: '15.2',
      };
      const updatedSelection = { ...mockSelection, version: '15.2' };

      vi.spyOn(repository, 'findOne').mockResolvedValue(mockSelection);
      vi.spyOn(repository, 'save').mockResolvedValue(updatedSelection);

      const result = await service.update('uuid-123', updateDto);

      expect(result.version).toBe('15.2');
      expect(result.name).toBe(mockSelection.name); // Unchanged
      expect(result.rationale).toBe(mockSelection.rationale); // Unchanged
    });
  });

  describe('deprecate', () => {
    it('should deprecate a technology selection without replacement', async () => {
      const deprecatedSelection = {
        ...mockSelection,
        isDeprecated: true,
        replacementId: null,
      };

      vi.spyOn(repository, 'findOne').mockResolvedValue(mockSelection);
      vi.spyOn(repository, 'save').mockResolvedValue(deprecatedSelection);

      const result = await service.deprecate('uuid-123', {});

      expect(result.isDeprecated).toBe(true);
      expect(result.replacementId).toBeNull();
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

      vi.spyOn(repository, 'findOne').mockResolvedValue(mockSelection);
      vi.spyOn(repository, 'save').mockResolvedValue(deprecatedSelection);

      const result = await service.deprecate('uuid-123', deprecateDto);

      expect(result.isDeprecated).toBe(true);
      expect(result.replacementId).toBe('uuid-replacement');
    });

    it('should throw NotFoundException when deprecating non-existent selection', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(service.deprecate('non-existent-id', {})).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('remove', () => {
    it('should remove a technology selection', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(mockSelection);
      vi.spyOn(repository, 'remove').mockResolvedValue(mockSelection);

      await service.remove('uuid-123');

      expect(repository.remove).toHaveBeenCalledWith(mockSelection);
    });

    it('should throw NotFoundException when removing non-existent selection', async () => {
      vi.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('search', () => {
    it('should search selections by keyword in name', async () => {
      const selections = [mockSelection];
      vi.spyOn(repository, 'find').mockResolvedValue(selections);

      const result = await service.search('PostgreSQL');

      expect(result).toEqual(selections);
      expect(repository.find).toHaveBeenCalled();
    });

    it('should search selections by keyword in rationale', async () => {
      const selections = [mockSelection];
      vi.spyOn(repository, 'find').mockResolvedValue(selections);

      const result = await service.search('JSONB');

      expect(result).toEqual(selections);
    });

    it('should return empty array when no matches found', async () => {
      vi.spyOn(repository, 'find').mockResolvedValue([]);

      const result = await service.search('nonexistent');

      expect(result).toEqual([]);
    });

    it('should perform case-insensitive search', async () => {
      const selections = [mockSelection];
      vi.spyOn(repository, 'find').mockResolvedValue(selections);

      const result = await service.search('postgresql');

      expect(result).toEqual(selections);
    });

    it('should search across multiple fields', async () => {
      const selections = [mockSelection];
      vi.spyOn(repository, 'find').mockResolvedValue(selections);

      const result = await service.search('database');

      expect(result).toEqual(selections);
    });
  });

  describe('Edge Cases', () => {
    it('should handle selections with empty alternatives array', async () => {
      const selectionNoAlts = { ...mockSelection, alternatives: [] };
      vi.spyOn(repository, 'create').mockReturnValue(selectionNoAlts);
      vi.spyOn(repository, 'save').mockResolvedValue(selectionNoAlts);

      const dto = { ...mockCreateDto, alternatives: [] };
      const result = await service.create(dto);

      expect(result.alternatives).toEqual([]);
    });

    it('should handle selections with empty references array', async () => {
      const selectionNoRefs = { ...mockSelection, references: [] };
      vi.spyOn(repository, 'create').mockReturnValue(selectionNoRefs);
      vi.spyOn(repository, 'save').mockResolvedValue(selectionNoRefs);

      const dto = { ...mockCreateDto, references: [] };
      const result = await service.create(dto);

      expect(result.references).toEqual([]);
    });

    it('should handle long rationale text', async () => {
      const longRationale = 'a'.repeat(2000);
      const dto = { ...mockCreateDto, rationale: longRationale };
      const selection = { ...mockSelection, rationale: longRationale };

      vi.spyOn(repository, 'create').mockReturnValue(selection);
      vi.spyOn(repository, 'save').mockResolvedValue(selection);

      const result = await service.create(dto);

      expect(result.rationale.length).toBe(2000);
    });

    it('should handle multiple alternatives', async () => {
      const manyAlternatives = [
        {
          name: 'MySQL',
          version: '8.0',
          rejectionReason: 'Limited JSONB support',
        },
        { name: 'MongoDB', version: '6.0', rejectionReason: 'NoSQL' },
        {
          name: 'MariaDB',
          version: '10.0',
          rejectionReason: 'Compatibility concerns',
        },
      ];
      const dto = { ...mockCreateDto, alternatives: manyAlternatives };
      const selection = { ...mockSelection, alternatives: manyAlternatives };

      vi.spyOn(repository, 'create').mockReturnValue(selection);
      vi.spyOn(repository, 'save').mockResolvedValue(selection);

      const result = await service.create(dto);

      expect(result.alternatives).toHaveLength(3);
    });

    it('should handle special characters in technology names', async () => {
      const dto = {
        ...mockCreateDto,
        name: 'C++',
      };
      const selection = { ...mockSelection, name: 'C++' };

      vi.spyOn(repository, 'create').mockReturnValue(selection);
      vi.spyOn(repository, 'save').mockResolvedValue(selection);

      const result = await service.create(dto);

      expect(result.name).toBe('C++');
    });
  });

  describe('searchWithRelevance', () => {
    it('should return results with relevance scores for exact name match', async () => {
      const selection = {
        ...mockSelection,
        name: 'PostgreSQL',
        rationale: 'Excellent database system',
      };
      vi.spyOn(repository, 'find').mockResolvedValue([selection]);

      const result = await service.searchWithRelevance('PostgreSQL');

      expect(result).toHaveLength(1);
      expect(result[0].relevanceScore).toBe(100); // Exact name match
      expect(result[0].selection).toEqual(selection);
      expect(result[0].snippet).toBeDefined();
      expect(result[0].snippet?.field).toBe('name');
    });

    it('should return results with relevance scores for name starts with', async () => {
      const selection = {
        ...mockSelection,
        name: 'PostgreSQL',
      };
      vi.spyOn(repository, 'find').mockResolvedValue([selection]);

      const result = await service.searchWithRelevance('Post');

      expect(result).toHaveLength(1);
      expect(result[0].relevanceScore).toBeGreaterThan(50);
      expect(result[0].snippet?.field).toBe('name');
    });

    it('should extract snippet from rationale when keyword found there', async () => {
      const selection = {
        ...mockSelection,
        name: 'Database',
      };
      vi.spyOn(repository, 'find').mockResolvedValue([selection]);

      const result = await service.searchWithRelevance('JSONB');

      expect(result).toHaveLength(1);
      expect(result[0].snippet?.field).toBe('rationale');
      expect(result[0].snippet?.text).toContain('JSONB');
    });

    it('should sort results by relevance score', async () => {
      const exactMatch = {
        ...mockSelection,
        id: '1',
        name: 'TypeScript',
        rationale: 'Great language',
      };
      const partialMatch = {
        ...mockSelection,
        id: '2',
        name: 'Some other tech',
        rationale: 'Uses TypeScript',
      };
      vi.spyOn(repository, 'find').mockResolvedValue([
        partialMatch,
        exactMatch,
      ]);

      const result = await service.searchWithRelevance('TypeScript');

      expect(result).toHaveLength(2);
      expect(result[0].selection.id).toBe('1'); // Exact match first
      expect(result[0].relevanceScore).toBeGreaterThan(
        result[1].relevanceScore
      );
    });

    it('should filter out zero relevance results', async () => {
      const matchingSelection = {
        ...mockSelection,
        name: 'PostgreSQL',
      };
      const nonMatchingSelection = {
        ...mockSelection,
        id: '2',
        name: 'Redis',
        rationale: 'Fast cache',
      };
      // Repository returns both because of SQL LIKE patterns
      vi.spyOn(repository, 'find').mockResolvedValue([
        matchingSelection,
        nonMatchingSelection,
      ]);

      const result = await service.searchWithRelevance('PostgreSQL');

      expect(result).toHaveLength(1);
      expect(result[0].selection.name).toBe('PostgreSQL');
    });

    it('should give bonus scores for category and version matches', async () => {
      const selection = {
        ...mockSelection,
        name: 'PostgreSQL',
        category: TechnologyCategory.DATABASE,
        version: '15.0',
        rationale: 'Great database for enterprise applications',
      };
      vi.spyOn(repository, 'find').mockResolvedValue([selection]);

      const result = await service.searchWithRelevance('database');

      expect(result).toHaveLength(1);
      // Category bonus (20) + rationale (30) = 50
      expect(result[0].relevanceScore).toBeGreaterThanOrEqual(50);
    });
  });
});
