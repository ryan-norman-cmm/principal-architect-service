import { vi } from 'vitest';
import { TechnicalRequirementsController } from './technical-requirements.controller';
import type { TechnicalRequirementsService } from '../services/technical-requirements.service';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import type { UpdateTechnicalRequirementDto } from '../dto/update-technical-requirement.dto';

describe('TechnicalRequirementsController', () => {
  let controller: TechnicalRequirementsController;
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

  const mockService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    controller = new TechnicalRequirementsController(mockService as any);
    service = mockService as any;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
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

      mockService.create.mockResolvedValue(mockTechnicalRequirement);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockTechnicalRequirement);
    });
  });

  describe('findAll', () => {
    it('should return an array of technical requirements', async () => {
      const requirements = [mockTechnicalRequirement];
      mockService.findAll.mockResolvedValue(requirements);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(requirements);
    });

    it('should return filtered requirements by projectId', async () => {
      const requirements = [mockTechnicalRequirement];
      const projectId = 'project-123';
      mockService.findAll.mockResolvedValue(requirements);

      const result = await controller.findAll(projectId);

      expect(service.findAll).toHaveBeenCalledWith(projectId);
      expect(result).toEqual(requirements);
    });
  });

  describe('findOne', () => {
    it('should return a technical requirement by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockService.findOne.mockResolvedValue(mockTechnicalRequirement);

      const result = await controller.findOne(id);

      expect(service.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockTechnicalRequirement);
    });

    it('should throw NotFoundException when requirement not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockService.findOne.mockResolvedValue(null);

      await expect(controller.findOne(id)).rejects.toThrow(
        'Technical requirement not found'
      );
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
      mockService.update.mockResolvedValue(updatedRequirement);

      const result = await controller.update(id, updateDto);

      expect(service.update).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(updatedRequirement);
    });

    it('should throw NotFoundException when requirement not found', async () => {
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

      mockService.update.mockResolvedValue(null);

      await expect(controller.update(id, updateDto)).rejects.toThrow(
        'Technical requirement not found'
      );
    });
  });

  describe('remove', () => {
    it('should delete a technical requirement', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockService.remove.mockResolvedValue(mockTechnicalRequirement);

      const result = await controller.remove(id);

      expect(service.remove).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockTechnicalRequirement);
    });

    it('should throw NotFoundException when requirement not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockService.remove.mockResolvedValue(null);

      await expect(controller.remove(id)).rejects.toThrow(
        'Technical requirement not found'
      );
    });
  });
});
