import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ADRsController } from './adrs.controller';
import type { ADRsService } from '../services/adrs.service';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';
import type { CreateADRDto } from '../dto/create-adr.dto';
import type { UpdateADRDto } from '../dto/update-adr.dto';
import type { ArchitectureDecisionRecord } from '../entities/adr.entity';

describe('ADRsController', () => {
  let controller: ADRsController;
  let service: ADRsService;

  const mockADR: ArchitectureDecisionRecord = {
    id: 'uuid-123',
    adrId: 'ADR-2025-001',
    title: 'Test ADR',
    status: ADRStatus.DRAFT,
    overview: {
      businessDrivers: ['Driver 1'],
      strategicAlignment: ['Strategy 1'],
      owner: '@owner',
      priority: 'HIGH',
      description: 'Test description with sufficient length for validation',
    },
    problemStatement: {
      need: 'Test need with sufficient length',
      challenge: 'Test challenge with sufficient length',
      decisionRequired: 'Test decision',
      successCriteria: {},
      constraints: {},
    },
    options: [
      {
        name: 'Option 1',
        overview: 'Overview 1',
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      },
      {
        name: 'Option 2',
        overview: 'Overview 2',
        keyBenefits: ['Benefit 2'],
        keyRisks: ['Risk 2'],
      },
    ],
    evaluationCriteria: {},
    decisionOutcome: null,
    relatedInformation: null,
    implementationPlan: null,
    arbReview: null,
    decisionDate: null,
    supersededBy: null,
    tags: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      search: vi.fn(),
      searchWithRelevance: vi.fn(),
      publishToConfluence: vi.fn(),
    } as unknown as ADRsService;

    controller = new ADRsController(service);
  });

  describe('create', () => {
    it('should create an ADR', async () => {
      const createDto: CreateADRDto = {
        title: 'New ADR',
        status: ADRStatus.DRAFT,
        overview: mockADR.overview,
        problemStatement: mockADR.problemStatement,
        options: mockADR.options,
        tags: ['test'],
      };

      (service.create as any).mockResolvedValue(mockADR);

      const result = await controller.create(createDto);

      expect(result).toEqual(mockADR);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });

    it('T016: should create an ADR with diagrams', async () => {
      const createDto: CreateADRDto = {
        title: 'ADR with Diagrams',
        status: ADRStatus.DRAFT,
        overview: mockADR.overview,
        problemStatement: mockADR.problemStatement,
        options: [
          {
            optionIndex: 1,
            name: 'Option 1',
            overview: 'Overview with diagrams for better understanding',
            diagrams: [
              {
                title: 'System Context',
                description: 'High-level architecture diagram',
                diagramType: 'system_c4',
                mermaidSyntax: 'graph TD\n  A[User]-->B[System]',
              },
              {
                title: 'Container Diagram',
                description: 'Service architecture',
                diagramType: 'container_c4',
                mermaidSyntax: 'graph TD\n  A-->B',
                miroLink: 'https://miro.com/app/board/abc123',
              },
            ],
            keyBenefits: ['Benefit 1'],
            keyRisks: ['Risk 1'],
          },
          {
            optionIndex: 2,
            name: 'Option 2',
            overview: 'Alternative approach',
            keyBenefits: ['Benefit 2'],
            keyRisks: ['Risk 2'],
          },
        ],
        tags: ['test', 'diagrams'],
      };

      const mockADRWithDiagrams = {
        ...mockADR,
        options: createDto.options,
      };

      (service.create as any).mockResolvedValue(mockADRWithDiagrams);

      const result = await controller.create(createDto);

      expect(result).toEqual(mockADRWithDiagrams);
      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result.options[0].diagrams).toHaveLength(2);
      expect(result.options[0].diagrams![0].title).toBe('System Context');
      expect(result.options[0].diagrams![1].miroLink).toBe(
        'https://miro.com/app/board/abc123'
      );
    });
  });

  describe('findAll', () => {
    it('should return all ADRs', async () => {
      const mockADRs = [mockADR];
      (service.findAll as any).mockResolvedValue(mockADRs);

      const result = await controller.findAll({});

      expect(result).toEqual(mockADRs);
      expect(service.findAll).toHaveBeenCalledWith({});
    });

    it('should pass query parameters to service', async () => {
      (service.findAll as any).mockResolvedValue([]);

      await controller.findAll({ status: ADRStatus.APPROVED, year: '2025' });

      expect(service.findAll).toHaveBeenCalledWith({
        status: ADRStatus.APPROVED,
        year: '2025',
      });
    });
  });

  describe('findOne', () => {
    it('should return a single ADR', async () => {
      (service.findOne as any).mockResolvedValue(mockADR);

      const result = await controller.findOne('uuid-123');

      expect(result).toEqual(mockADR);
      expect(service.findOne).toHaveBeenCalledWith('uuid-123');
    });
  });

  describe('update', () => {
    it('should update an ADR', async () => {
      const updateDto: UpdateADRDto = {
        title: 'Updated Title',
        status: ADRStatus.UNDER_REVIEW,
      };

      const updatedADR = { ...mockADR, ...updateDto };
      (service.update as any).mockResolvedValue(updatedADR);

      const result = await controller.update('uuid-123', updateDto);

      expect(result).toEqual({ success: true });
      expect(service.update).toHaveBeenCalledWith('uuid-123', updateDto);
    });
  });

  describe('search', () => {
    it('should search ADRs without relevance', async () => {
      const mockResults = [mockADR];
      (service.search as any).mockResolvedValue(mockResults);

      const result = await controller.search('keyword');

      expect(result).toEqual(mockResults);
      expect(service.search).toHaveBeenCalledWith(
        'keyword',
        undefined,
        undefined
      );
    });

    it('should search ADRs with relevance', async () => {
      const mockResults = [
        { adr: mockADR, relevanceScore: 100, snippet: 'Test snippet' },
      ];
      (service.searchWithRelevance as any).mockResolvedValue(mockResults);

      const result = await controller.search('keyword', 'true');

      expect(result).toEqual(mockResults);
      expect(service.searchWithRelevance).toHaveBeenCalledWith(
        'keyword',
        undefined,
        undefined
      );
    });

    it('should pass date filters to search', async () => {
      (service.search as any).mockResolvedValue([]);

      await controller.search('keyword', undefined, '2025-01-01', '2025-12-31');

      expect(service.search).toHaveBeenCalledWith(
        'keyword',
        '2025-01-01',
        '2025-12-31'
      );
    });
  });

  describe('publishToConfluence', () => {
    it('should publish ADR to Confluence successfully', async () => {
      const mockResult = {
        success: true,
        pageUrl:
          'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789',
      };
      (service.publishToConfluence as any).mockResolvedValue(mockResult);

      const result = await controller.publishToConfluence('uuid-123');

      expect(result).toEqual(mockResult);
      expect(service.publishToConfluence).toHaveBeenCalledWith('uuid-123');
    });

    it('should return error when publishing fails', async () => {
      const mockResult = {
        success: false,
        error: 'Confluence page URL is required',
      };
      (service.publishToConfluence as any).mockResolvedValue(mockResult);

      const result = await controller.publishToConfluence('uuid-123');

      expect(result).toEqual(mockResult);
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});
