import { Test, type TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { vi } from 'vitest';
import { TechnicalRequirementsService } from './technical-requirements.service';
import { TechnicalRequirement } from '../schemas/technical-requirement.schema';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import type { UpdateTechnicalRequirementDto } from '../dto/update-technical-requirement.dto';

describe('TechnicalRequirementsService', () => {
  let service: TechnicalRequirementsService;

  const mockTechnicalRequirement = {
    _id: '507f1f77bcf86cd799439011',
    title: 'Test Requirement',
    description: 'Test description',
    priority: 'high',
    status: 'draft',
    projectId: 'project-123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockModel = {
    new: vi.fn().mockResolvedValue(mockTechnicalRequirement),
    constructor: vi.fn().mockResolvedValue(mockTechnicalRequirement),
    find: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
    create: vi.fn(),
    exec: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TechnicalRequirementsService,
        {
          provide: getModelToken(TechnicalRequirement.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<TechnicalRequirementsService>(
      TechnicalRequirementsService
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a technical requirement', async () => {
      const createDto: CreateTechnicalRequirementDto = {
        metadata: {
          feature: 'Test Requirement',
          purpose: 'Test description for the requirement',
          targetRelease: 'v1.0.0',
          status: 'Draft',
          created: '2024-01-01',
          technicalLead: 'Test Lead',
          productManager: 'Test PM',
        },
        assumptions: ['Test assumption'],
        problemSolutionContext: {
          businessProblem: 'Test Problem',
          highLevelTechnicalApproach: 'Test Approach',
          keyTechnicalChallenges: 'Test challenges',
          solutionArchitecture: 'Test architecture',
        },
        securityAuthentication: {
          oauth2Scopes: [],
          roleBasedAccessControls: [],
        },
        serviceDependencies: { externalServices: [], internalServices: [] },
        healthcareStandards: {
          fhirVersion: 'R4',
          fhirResources: [],
          hl7Standards: [],
          hipaaCompliance: { required: true, controls: [] },
        },
        workflowOrchestration: { workflowFramework: 'Test', workflowSteps: [] },
        eventsNotifications: { eventTypes: [], notificationChannels: [] },
        uiTechnicalRequirements: {
          accessibilityCompliance: { standard: 'WCAG 2.1', level: 'AA' },
          browserSupport: [],
        },
        performanceScale: {
          expectedLoad: { concurrent: 100, peak: 1000 },
          responseTime: { target: 200, maximum: 500 },
          scalingStrategy: 'Test strategy',
        },
        testingQuality: {
          testingStrategy: 'Test strategy',
          testTypes: [],
          qualityGates: [],
        },
        risksMitigations: {
          technicalRisks: [],
          securityRisks: [],
          operationalRisks: [],
        },
        openQuestions: [],
      };

      mockModel.create.mockReturnValue(mockTechnicalRequirement);

      const result = await service.create(createDto);

      expect(mockModel.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockTechnicalRequirement);
    });
  });

  describe('findAll', () => {
    it('should return an array of technical requirements', async () => {
      const requirements = [mockTechnicalRequirement];
      mockModel.find.mockReturnValue({
        exec: vi.fn().mockResolvedValue(requirements),
      });

      const result = await service.findAll();

      expect(mockModel.find).toHaveBeenCalled();
      expect(result).toEqual(requirements);
    });

    it('should filter by projectId when provided', async () => {
      const projectId = 'project-123';
      const requirements = [mockTechnicalRequirement];
      mockModel.find.mockReturnValue({
        exec: vi.fn().mockResolvedValue(requirements),
      });

      const result = await service.findAll(projectId);

      expect(mockModel.find).toHaveBeenCalledWith({ projectId });
      expect(result).toEqual(requirements);
    });
  });

  describe('findOne', () => {
    it('should return a technical requirement by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(mockTechnicalRequirement),
      });

      const result = await service.findOne(id);

      expect(mockModel.findById).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockTechnicalRequirement);
    });

    it('should return null when technical requirement not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      const result = await service.findOne(id);

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a technical requirement', async () => {
      const id = '507f1f77bcf86cd799439011';
      const updateDto: UpdateTechnicalRequirementDto = {
        metadata: {
          feature: 'Updated Requirement',
          purpose: 'Updated description',
          targetRelease: 'v1.1.0',
          status: 'Review',
          created: '2024-01-01',
          technicalLead: 'Test Lead',
          productManager: 'Test PM',
        },
      };

      const updatedRequirement = { ...mockTechnicalRequirement, ...updateDto };
      mockModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updatedRequirement),
      });

      const result = await service.update(id, updateDto);

      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(id, updateDto, {
        new: true,
      });
      expect(result).toEqual(updatedRequirement);
    });

    it('should return null when technical requirement not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      const updateDto: UpdateTechnicalRequirementDto = {
        metadata: {
          feature: 'Updated Requirement',
          purpose: 'Updated description',
          targetRelease: 'v1.1.0',
          status: 'Review',
          created: '2024-01-01',
          technicalLead: 'Test Lead',
          productManager: 'Test PM',
        },
      };

      mockModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      const result = await service.update(id, updateDto);

      expect(result).toBeNull();
    });
  });

  describe('remove', () => {
    it('should delete a technical requirement', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockModel.findByIdAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(mockTechnicalRequirement),
      });

      const result = await service.remove(id);

      expect(mockModel.findByIdAndDelete).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockTechnicalRequirement);
    });

    it('should return null when technical requirement not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockModel.findByIdAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      const result = await service.remove(id);

      expect(result).toBeNull();
    });
  });
});
