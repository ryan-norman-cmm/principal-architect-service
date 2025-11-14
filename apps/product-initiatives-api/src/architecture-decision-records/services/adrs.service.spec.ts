import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ADRsService } from './adrs.service';
import { ArchitectureDecisionRecord } from '../entities/adr.entity';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';
import type { CreateADRDto } from '../dto/create-adr.dto';
import type { UpdateADRDto } from '../dto/update-adr.dto';

describe('ADRsService', () => {
  let service: ADRsService;
  let repository: any;

  const mockRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    count: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ADRsService,
        {
          provide: getRepositoryToken(ArchitectureDecisionRecord),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ADRsService>(ADRsService);
    repository = module.get(getRepositoryToken(ArchitectureDecisionRecord));

    // Reset all mocks before each test
    vi.clearAllMocks();
  });

  describe('create', () => {
    const validDto: CreateADRDto = {
      title: 'Test ADR for Microservices Architecture',
      status: ADRStatus.DRAFT,
      overview: {
        businessDrivers: ['Scalability', 'Team autonomy'],
        strategicAlignment: ['Cloud-first strategy'],
        owner: '@tech-lead',
        priority: 'HIGH',
        description:
          'This ADR documents the decision to adopt microservices architecture for our platform',
      },
      problemStatement: {
        need: 'Need to scale development teams independently',
        challenge:
          'Monolithic architecture limits velocity and deployment flexibility',
        decisionRequired: 'Should we migrate to microservices',
        successCriteria: {},
        constraints: {},
      },
      options: [
        {
          name: 'Microservices',
          overview: 'Decompose into independently deployable services',
          keyBenefits: ['Independent scaling'],
          keyRisks: ['Increased complexity'],
        },
        {
          name: 'Modular Monolith',
          overview: 'Refactor into well-defined modules',
          keyBenefits: ['Simpler deployment'],
          keyRisks: ['Limited scaling'],
        },
      ],
      tags: ['architecture', 'backend'],
    };

    it('should create an ADR with generated ID', async () => {
      repository.count.mockResolvedValue(5);
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(validDto as any);
      repository.save.mockResolvedValue({
        ...validDto,
        id: 'uuid-123',
        adrId: 'ADR-2025-006',
      } as any);

      const result = await service.create(validDto);

      expect(repository.count).toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw error if title already exists', async () => {
      repository.findOne.mockResolvedValue({ title: validDto.title } as any);

      await expect(service.create(validDto)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw error if overview description is too short', async () => {
      const invalidDto = {
        ...validDto,
        overview: { ...validDto.overview, description: 'Too short' },
      };

      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'at least 50 characters'
      );
    });

    it('should throw error if problem statement need is too short', async () => {
      const invalidDto = {
        ...validDto,
        problemStatement: { ...validDto.problemStatement, need: 'Short' },
      };

      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'at least 30 characters'
      );
    });

    it('should throw error if less than 2 options provided', async () => {
      const invalidDto = {
        ...validDto,
        options: [validDto.options[0]],
      };

      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'At least 2 alternative options'
      );
    });

    it('should throw error if option missing key benefits', async () => {
      const invalidDto = {
        ...validDto,
        options: [
          { ...validDto.options[0], keyBenefits: [] },
          validDto.options[1],
        ],
      };

      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'at least one key benefit'
      );
    });

    it('should default status to DRAFT if not provided', async () => {
      const dtoWithoutStatus = { ...validDto };
      delete dtoWithoutStatus.status;

      repository.count.mockResolvedValue(0);
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(dtoWithoutStatus as any);
      repository.save.mockResolvedValue({
        ...dtoWithoutStatus,
        status: ADRStatus.DRAFT,
      } as any);

      await service.create(dtoWithoutStatus);

      expect(repository.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all ADRs ordered by updatedAt', async () => {
      const mockADRs = [
        { id: '1', title: 'ADR 1', updatedAt: new Date('2025-02-01') },
        { id: '2', title: 'ADR 2', updatedAt: new Date('2025-01-01') },
      ];
      repository.find.mockResolvedValue(mockADRs as any);

      const result = await service.findAll();

      expect(result).toEqual(mockADRs);
      expect(repository.find).toHaveBeenCalledWith({
        where: {},
        order: { updatedAt: 'DESC' },
      });
    });

    it('should filter by status', async () => {
      repository.find.mockResolvedValue([]);

      await service.findAll({ status: ADRStatus.APPROVED });

      expect(repository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: ADRStatus.APPROVED },
        })
      );
    });

    it('should filter by year', async () => {
      repository.find.mockResolvedValue([]);

      await service.findAll({ year: '2025' });

      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return an ADR by ID', async () => {
      const mockADR = { id: 'uuid-123', title: 'Test ADR' };
      repository.findOne.mockResolvedValue(mockADR as any);

      const result = await service.findOne('uuid-123');

      expect(result).toEqual(mockADR);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
    });

    it('should throw NotFoundException if ADR not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        'ADR with ID "nonexistent" not found'
      );
    });
  });

  describe('update', () => {
    const existingADR = {
      id: 'uuid-123',
      adrId: 'ADR-2025-001',
      title: 'Original Title',
      status: ADRStatus.DRAFT,
      overview: {
        businessDrivers: ['Driver 1'],
        strategicAlignment: ['Strategy 1'],
        owner: '@owner',
        priority: 'HIGH' as const,
        description:
          'Original description with sufficient length for validation purposes',
      },
      problemStatement: {
        need: 'Original need with sufficient length',
        challenge: 'Original challenge with sufficient length',
        decisionRequired: 'Original decision',
        successCriteria: {},
        constraints: {},
      },
      options: [
        {
          name: 'Opt1',
          overview: 'Overview 1',
          keyBenefits: ['B1'],
          keyRisks: ['R1'],
        },
        {
          name: 'Opt2',
          overview: 'Overview 2',
          keyBenefits: ['B2'],
          keyRisks: ['R2'],
        },
      ],
    };

    it('should update an ADR', async () => {
      repository.findOne
        .mockResolvedValueOnce(existingADR as any) // First call: get ADR by ID
        .mockResolvedValueOnce(null); // Second call: check for duplicate title
      repository.save.mockResolvedValue({
        ...existingADR,
        title: 'Updated Title',
      } as any);

      const result = await service.update('uuid-123', {
        title: 'Updated Title',
      });

      expect(result.title).toBe('Updated Title');
      expect(repository.save).toHaveBeenCalled();
    });

    it('should validate status transition', async () => {
      repository.findOne.mockResolvedValue({
        ...existingADR,
        status: ADRStatus.DRAFT,
      } as any);

      const updateDto: UpdateADRDto = { status: ADRStatus.APPROVED };

      await expect(service.update('uuid-123', updateDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.update('uuid-123', updateDto)).rejects.toThrow(
        'Invalid status transition'
      );
    });

    it('should allow valid status transition: DRAFT -> UNDER_REVIEW', async () => {
      repository.findOne.mockResolvedValue({
        ...existingADR,
        status: ADRStatus.DRAFT,
      } as any);
      repository.save.mockResolvedValue({
        ...existingADR,
        status: ADRStatus.UNDER_REVIEW,
      } as any);

      const result = await service.update('uuid-123', {
        status: ADRStatus.UNDER_REVIEW,
      });

      expect(result.status).toBe(ADRStatus.UNDER_REVIEW);
    });

    it('should allow valid status transition: APPROVED -> SUPERSEDED', async () => {
      repository.findOne.mockResolvedValue({
        ...existingADR,
        status: ADRStatus.APPROVED,
      } as any);
      repository.save.mockResolvedValue({
        ...existingADR,
        status: ADRStatus.SUPERSEDED,
      } as any);

      const result = await service.update('uuid-123', {
        status: ADRStatus.SUPERSEDED,
        supersededBy: 'new-adr-id',
      });

      expect(result.status).toBe(ADRStatus.SUPERSEDED);
    });

    it('should not allow SUPERSEDED -> DRAFT transition', async () => {
      repository.findOne.mockResolvedValue({
        ...existingADR,
        status: ADRStatus.SUPERSEDED,
      } as any);

      await expect(
        service.update('uuid-123', { status: ADRStatus.DRAFT })
      ).rejects.toThrow(BadRequestException);
    });

    it('should provide detailed error message for invalid APPROVED -> DRAFT transition', async () => {
      repository.findOne.mockResolvedValue({
        ...existingADR,
        status: ADRStatus.APPROVED,
      } as any);

      try {
        await service.update('uuid-123', { status: ADRStatus.DRAFT });
        // Should not reach here
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        const errorMessage = (error as BadRequestException).message;
        expect(errorMessage).toContain('Invalid status transition');
        expect(errorMessage).toContain('approved');
        expect(errorMessage).toContain('draft');
        expect(errorMessage).toContain('Valid transitions from "approved"');
        expect(errorMessage).toContain('superseded');
        expect(errorMessage).toContain('Status transition rules');
        expect(errorMessage).toContain(
          'APPROVED → SUPERSEDED (terminal state, cannot revert to draft)'
        );
      }
    });

    it('should throw error if updated title already exists', async () => {
      repository.findOne
        .mockResolvedValueOnce(existingADR as any)
        .mockResolvedValueOnce({
          id: 'other-id',
          title: 'Duplicate Title',
        } as any);

      await expect(
        service.update('uuid-123', { title: 'Duplicate Title' })
      ).rejects.toThrow(BadRequestException);
    });

    it('should validate template compliance on update', async () => {
      repository.findOne.mockResolvedValue(existingADR as any);

      const invalidUpdate: UpdateADRDto = {
        options: [existingADR.options[0]], // Only 1 option (need 2)
      };

      await expect(service.update('uuid-123', invalidUpdate)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.update('uuid-123', invalidUpdate)).rejects.toThrow(
        'At least 2 alternative options'
      );
    });
  });

  describe('search', () => {
    it('should search ADRs by keyword', async () => {
      const mockResults = [
        { id: '1', title: 'Microservices Architecture', adrId: 'ADR-2025-001' },
        { id: '2', title: 'Database Selection', adrId: 'ADR-2025-002' },
      ];
      repository.find.mockResolvedValue(mockResults as any);

      const results = await service.search('microservices');

      expect(results).toEqual(mockResults);
      expect(repository.find).toHaveBeenCalled();
    });

    it('should return empty array if no matches', async () => {
      repository.find.mockResolvedValue([]);

      const results = await service.search('nonexistent');

      expect(results).toEqual([]);
    });
  });

  describe('searchWithRelevance', () => {
    it('should return results with relevance scores', async () => {
      const mockADRs = [
        {
          id: '1',
          title: 'Microservices Architecture Decision',
          adrId: 'ADR-2025-001',
          overview: {
            description: 'This describes our microservices approach',
          },
          problemStatement: {
            need: 'Need',
            challenge: 'Challenge',
            decisionRequired: 'Decision',
          },
          options: [],
        },
        {
          id: '2',
          title: 'Database Selection',
          adrId: 'ADR-2025-002',
          overview: { description: 'Choosing a database' },
          problemStatement: {
            need: 'Need',
            challenge: 'Challenge',
            decisionRequired: 'Decision',
          },
          options: [],
        },
      ];
      repository.find.mockResolvedValue(mockADRs as any);

      const results = await service.searchWithRelevance('microservices');

      expect(results).toHaveLength(2);
      expect(results[0].relevanceScore).toBeGreaterThan(
        results[1].relevanceScore
      );
      expect(results[0].adr.title).toContain('Microservices');
    });

    it('should include snippets in results', async () => {
      const mockADR = {
        id: '1',
        title: 'Test ADR',
        adrId: 'ADR-2025-001',
        overview: {
          description:
            'This is a test description containing the keyword microservices in the middle of the text',
        },
        problemStatement: {
          need: 'Need',
          challenge: 'Challenge',
          decisionRequired: 'Decision',
        },
        options: [],
      };
      repository.find.mockResolvedValue([mockADR] as any);

      const results = await service.searchWithRelevance('microservices');

      expect(results[0].snippet).toBeDefined();
      expect(results[0].snippet).toContain('microservices');
    });
  });

  describe('evaluation criteria validation', () => {
    const baseDto: CreateADRDto = {
      title: 'Test ADR with Evaluation Criteria',
      status: ADRStatus.DRAFT,
      overview: {
        businessDrivers: ['Scalability', 'Team autonomy'],
        strategicAlignment: ['Cloud-first strategy'],
        owner: '@tech-lead',
        priority: 'HIGH',
        description:
          'This ADR documents the decision to adopt microservices architecture for our platform',
      },
      problemStatement: {
        need: 'Need to scale development teams independently',
        challenge:
          'Monolithic architecture limits velocity and deployment flexibility',
        decisionRequired: 'Should we migrate to microservices',
        successCriteria: {},
        constraints: {},
      },
      options: [
        {
          optionIndex: 1,
          name: 'Microservices',
          overview: 'Decompose into independently deployable services',
          keyBenefits: ['Independent scaling'],
          keyRisks: ['Increased complexity'],
        },
        {
          optionIndex: 2,
          name: 'Modular Monolith',
          overview: 'Refactor into well-defined modules',
          keyBenefits: ['Simpler deployment'],
          keyRisks: ['Limited scaling'],
        },
      ],
      tags: ['architecture', 'backend'],
    };

    it('should accept evaluation criteria with exactly 4 criteria', async () => {
      const validDto = {
        ...baseDto,
        evaluationCriteria: {
          Performance: {
            weight: 25,
            options: {
              '1': { score: 5, rationale: 'Excellent performance' },
              '2': { score: 3, rationale: 'Moderate performance' },
            },
          },
          Scalability: {
            weight: 25,
            options: {
              '1': { score: 5, rationale: 'Highly scalable' },
              '2': { score: 3, rationale: 'Limited scalability' },
            },
          },
          Maintainability: {
            weight: 25,
            options: {
              '1': { score: 3, rationale: 'Complex to maintain' },
              '2': { score: 5, rationale: 'Easy to maintain' },
            },
          },
          Cost: {
            weight: 25,
            options: {
              '1': { score: 2, rationale: 'Higher operational cost' },
              '2': { score: 4, rationale: 'Lower cost overall' },
            },
          },
        },
      };

      repository.count.mockResolvedValue(0);
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(validDto as any);
      repository.save.mockResolvedValue({ ...validDto, id: 'uuid-123' } as any);

      const result = await service.create(validDto);
      expect(result).toBeDefined();
    });

    it('should accept evaluation criteria with exactly 6 criteria', async () => {
      const validDto = {
        ...baseDto,
        evaluationCriteria: {
          Performance: {
            weight: 20,
            options: {
              '1': { score: 5, rationale: 'Excellent performance' },
              '2': { score: 3, rationale: 'Moderate performance' },
            },
          },
          Scalability: {
            weight: 20,
            options: {
              '1': { score: 5, rationale: 'Highly scalable' },
              '2': { score: 3, rationale: 'Limited scalability' },
            },
          },
          Maintainability: {
            weight: 15,
            options: {
              '1': { score: 3, rationale: 'Complex to maintain' },
              '2': { score: 5, rationale: 'Easy to maintain' },
            },
          },
          Cost: {
            weight: 15,
            options: {
              '1': { score: 2, rationale: 'Higher operational cost' },
              '2': { score: 4, rationale: 'Lower cost overall' },
            },
          },
          Security: {
            weight: 15,
            options: {
              '1': { score: 4, rationale: 'Good security posture' },
              '2': { score: 4, rationale: 'Good security posture' },
            },
          },
          'Developer Experience': {
            weight: 15,
            options: {
              '1': { score: 3, rationale: 'Moderate complexity' },
              '2': { score: 5, rationale: 'Simpler development' },
            },
          },
        },
      };

      repository.count.mockResolvedValue(0);
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(validDto as any);
      repository.save.mockResolvedValue({ ...validDto, id: 'uuid-123' } as any);

      const result = await service.create(validDto);
      expect(result).toBeDefined();
    });

    it('should reject evaluation criteria with less than 4 criteria', async () => {
      const invalidDto = {
        ...baseDto,
        evaluationCriteria: {
          Performance: {
            weight: 40,
            options: {
              '1': { score: 5, rationale: 'Excellent performance' },
              '2': { score: 3, rationale: 'Moderate performance' },
            },
          },
          Scalability: {
            weight: 30,
            options: {
              '1': { score: 5, rationale: 'Highly scalable' },
              '2': { score: 3, rationale: 'Limited scalability' },
            },
          },
          Cost: {
            weight: 30,
            options: {
              '1': { score: 2, rationale: 'Higher operational cost' },
              '2': { score: 4, rationale: 'Lower cost overall' },
            },
          },
        },
      };

      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'Evaluation criteria must have at least 4 criteria (currently 3)'
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'Please add 1 more evaluation criterion'
      );
    });

    it('should reject evaluation criteria with more than 6 criteria', async () => {
      const invalidDto = {
        ...baseDto,
        evaluationCriteria: {
          Performance: {
            weight: 15,
            options: {
              '1': { score: 5, rationale: 'Excellent performance' },
              '2': { score: 3, rationale: 'Moderate performance' },
            },
          },
          Scalability: {
            weight: 15,
            options: {
              '1': { score: 5, rationale: 'Highly scalable' },
              '2': { score: 3, rationale: 'Limited scalability' },
            },
          },
          Maintainability: {
            weight: 10,
            options: {
              '1': { score: 3, rationale: 'Complex to maintain' },
              '2': { score: 5, rationale: 'Easy to maintain' },
            },
          },
          Cost: {
            weight: 15,
            options: {
              '1': { score: 2, rationale: 'Higher operational cost' },
              '2': { score: 4, rationale: 'Lower cost overall' },
            },
          },
          Security: {
            weight: 15,
            options: {
              '1': { score: 4, rationale: 'Good security posture' },
              '2': { score: 4, rationale: 'Good security posture' },
            },
          },
          'Developer Experience': {
            weight: 10,
            options: {
              '1': { score: 3, rationale: 'Moderate complexity' },
              '2': { score: 5, rationale: 'Simpler development' },
            },
          },
          'Time to Market': {
            weight: 20,
            options: {
              '1': { score: 2, rationale: 'Slower initial delivery' },
              '2': { score: 5, rationale: 'Faster delivery' },
            },
          },
        },
      };

      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'Evaluation criteria must have at most 6 criteria (currently 7)'
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'Please remove 1 criterion'
      );
    });

    it('should provide helpful error message for too few criteria', async () => {
      const invalidDto = {
        ...baseDto,
        evaluationCriteria: {
          Performance: {
            weight: 50,
            options: {
              '1': { score: 5, rationale: 'Excellent performance' },
              '2': { score: 3, rationale: 'Moderate performance' },
            },
          },
          Cost: {
            weight: 50,
            options: {
              '1': { score: 2, rationale: 'Higher operational cost' },
              '2': { score: 4, rationale: 'Lower cost overall' },
            },
          },
        },
      };

      try {
        await service.create(invalidDto);
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        const errorMessage = (error as BadRequestException).message;
        expect(errorMessage).toContain('at least 4 criteria');
        expect(errorMessage).toContain('currently 2');
        expect(errorMessage).toContain('Performance');
        expect(errorMessage).toContain('Cost');
        expect(errorMessage).toContain('Please add 2 more evaluation criteria');
      }
    });

    it('should still validate weights sum to 100% with 4-6 criteria', async () => {
      const invalidDto = {
        ...baseDto,
        evaluationCriteria: {
          Performance: {
            weight: 30,
            options: {
              '1': { score: 5, rationale: 'Excellent performance' },
              '2': { score: 3, rationale: 'Moderate performance' },
            },
          },
          Scalability: {
            weight: 25,
            options: {
              '1': { score: 5, rationale: 'Highly scalable' },
              '2': { score: 3, rationale: 'Limited scalability' },
            },
          },
          Maintainability: {
            weight: 25,
            options: {
              '1': { score: 3, rationale: 'Complex to maintain' },
              '2': { score: 5, rationale: 'Easy to maintain' },
            },
          },
          Cost: {
            weight: 25,
            options: {
              '1': { score: 2, rationale: 'Higher operational cost' },
              '2': { score: 4, rationale: 'Lower cost overall' },
            },
          },
        },
      };

      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'weights must sum to 100%'
      );
      await expect(service.create(invalidDto)).rejects.toThrow('currently 105');
    });
  });

  describe('updateOption', () => {
    const mockADR = {
      id: 'adr-123',
      adrId: 'ADR-2025-001',
      title: 'Test ADR',
      status: ADRStatus.DRAFT,
      overview: {
        businessDrivers: ['Scalability'],
        strategicAlignment: ['Cloud-first'],
        owner: '@tech-lead',
        priority: 'HIGH',
        description: 'Test description',
      },
      problemStatement: {
        need: 'Test need',
        challenge: 'Test challenge',
        decisionRequired: 'Test decision',
      },
      options: [
        {
          optionIndex: 0,
          name: 'Original Option 1',
          overview: 'Original overview for option 1',
          keyBenefits: ['Benefit 1'],
          keyRisks: ['Risk 1'],
          pros: ['Pro 1'],
          cons: ['Con 1'],
        },
        {
          optionIndex: 1,
          name: 'Original Option 2',
          overview: 'Original overview for option 2',
          keyBenefits: ['Benefit 2'],
          keyRisks: ['Risk 2'],
          pros: ['Pro 2'],
          cons: ['Con 2'],
        },
      ],
    };

    it('should update a single field of an option', async () => {
      repository.findOne.mockResolvedValue({ ...mockADR });
      repository.save.mockResolvedValue({
        ...mockADR,
        options: [
          {
            ...mockADR.options[0],
            name: 'Updated Option 1',
          },
          mockADR.options[1],
        ],
      });

      const result = await service.updateOption(mockADR.id, 0, {
        name: 'Updated Option 1',
      });

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: mockADR.id },
      });
      expect(repository.save).toHaveBeenCalled();
      expect(result.options[0].name).toBe('Updated Option 1');
    });

    it('should update multiple fields of an option', async () => {
      const freshMockADR = JSON.parse(JSON.stringify(mockADR));
      repository.findOne.mockResolvedValue(freshMockADR);
      repository.save.mockResolvedValue({
        ...freshMockADR,
        options: [
          {
            ...freshMockADR.options[0],
            name: 'Updated Option',
            overview: 'Updated overview with more details',
            pros: ['New pro 1', 'New pro 2'],
          },
          freshMockADR.options[1],
        ],
      });

      const result = await service.updateOption(freshMockADR.id, 0, {
        name: 'Updated Option',
        overview: 'Updated overview with more details',
        pros: ['New pro 1', 'New pro 2'],
      });

      expect(result.options[0].name).toBe('Updated Option');
      expect(result.options[0].overview).toBe(
        'Updated overview with more details'
      );
      expect(result.options[0].pros).toEqual(['New pro 1', 'New pro 2']);
    });

    it('should preserve unchanged fields when updating', async () => {
      const freshMockADR = JSON.parse(JSON.stringify(mockADR));
      repository.findOne.mockResolvedValue(freshMockADR);
      repository.save.mockResolvedValue({
        ...freshMockADR,
        options: [
          {
            ...freshMockADR.options[0],
            name: 'New Name',
          },
          freshMockADR.options[1],
        ],
      });

      const result = await service.updateOption(freshMockADR.id, 0, {
        name: 'New Name',
      });

      // Verify unchanged fields remain the same
      expect(result.options[0].name).toBe('New Name');
      expect(result.options[0].overview).toBe('Original overview for option 1');
      expect(result.options[0].keyBenefits).toEqual(['Benefit 1']);
      expect(result.options[0].keyRisks).toEqual(['Risk 1']);
    });

    it('should preserve other options when updating one', async () => {
      repository.findOne.mockResolvedValue({ ...mockADR });
      repository.save.mockResolvedValue({
        ...mockADR,
        options: [
          {
            ...mockADR.options[0],
            name: 'Updated Option 1',
          },
          mockADR.options[1],
        ],
      });

      const result = await service.updateOption(mockADR.id, 0, {
        name: 'Updated Option 1',
      });

      // Verify option 1 (index 1) is unchanged
      expect(result.options[1]).toEqual(mockADR.options[1]);
    });

    it('should throw NotFoundException for invalid option index', async () => {
      repository.findOne.mockResolvedValue({ ...mockADR });

      await expect(
        service.updateOption(mockADR.id, 5, { name: 'Test' })
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.updateOption(mockADR.id, 5, { name: 'Test' })
      ).rejects.toThrow('Option at index 5 not found');
    });

    it('should throw NotFoundException for negative option index', async () => {
      repository.findOne.mockResolvedValue({ ...mockADR });

      await expect(
        service.updateOption(mockADR.id, -1, { name: 'Test' })
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if updated option violates template requirements', async () => {
      repository.findOne.mockResolvedValue({ ...mockADR });

      // Try to update with name that's too short
      await expect(
        service.updateOption(mockADR.id, 0, { name: 'AB' })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if ADR not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(
        service.updateOption('non-existent-id', 0, { name: 'Test' })
      ).rejects.toThrow(NotFoundException);
    });
  });
});
