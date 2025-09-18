import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import {
  CreateTechnicalRequirementDto,
  UpdateTechnicalRequirementDto,
  MetadataDto,
  ProblemContextDto,
  AssumptionDto,
  SecurityDto,
  ServiceDependenciesDto,
} from './dto-factories';
import { Priority, Status, RequirementStatus, AssumptionCategory, RiskLevel } from './enums';

describe('DTO Factory Functions', () => {
  describe('MetadataDto', () => {
    it('should validate valid metadata', async () => {
      const dto = plainToClass(MetadataDto, {
        feature: 'Test Feature',
        purpose: 'Test Purpose',
        targetRelease: 'v1.0.0',
        requirementStatus: RequirementStatus.PENDING,
        approved: new Date(),
        technicalLead: 'John Doe',
        productManager: 'Jane Smith',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.feature).toBe('Test Feature');
      expect(dto.requirementStatus).toBe(RequirementStatus.PENDING);
    });

    it('should validate metadata with optional fields', async () => {
      const dto = plainToClass(MetadataDto, {});
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid requirement status', async () => {
      const dto = plainToClass(MetadataDto, {
        requirementStatus: 'invalid-status',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('requirementStatus');
    });

    it('should reject oversized fields', async () => {
      const dto = plainToClass(MetadataDto, {
        feature: 'A'.repeat(201), // Exceeds 200 character limit
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('feature');
    });
  });

  describe('CreateTechnicalRequirementDto', () => {
    it('should validate minimal technical requirement', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Test Requirement',
        description: 'Test Description',
        metadata: {
          feature: 'Test Feature',
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.title).toBe('Test Requirement');
      expect(dto.description).toBe('Test Description');
    });

    it('should validate comprehensive technical requirement', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Comprehensive Requirement',
        description: 'Comprehensive Description',
        priority: Priority.HIGH,
        status: Status.REVIEW,
        projectId: 'PRJ-001',
        metadata: {
          feature: 'Advanced Feature',
          purpose: 'Testing comprehensive validation',
          requirementStatus: RequirementStatus.APPROVED,
        },
        problemContext: {
          businessProblem: 'Need to solve X',
          technicalApproach: 'Use technology Y',
        },
        assumptionsSimple: ['Assumption 1', 'Assumption 2'],
        assumptions: [
          {
            description: 'Technical assumption',
            category: AssumptionCategory.TECHNICAL,
            riskLevel: RiskLevel.LOW,
          },
        ],
        security: {
          oauth2Scopes: [
            {
              scope: 'read:data',
              purpose: 'Read access to data',
              userRoles: ['admin', 'user'],
            },
          ],
        },
        serviceDependencies: {
          internalServices: [
            {
              service: 'auth-service',
              endpoint: '/api/auth',
              method: 'POST',
              required: true,
              timeout: 5000,
            },
          ],
        },
        healthcareStandards: {
          fhirVersion: 'R4',
          profiles: ['Patient', 'Observation'],
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.title).toBe('Comprehensive Requirement');
      expect(dto.priority).toBe(Priority.HIGH);
      expect(dto.status).toBe(Status.REVIEW);
      expect(dto.assumptions).toHaveLength(1);
      expect(dto.assumptions![0].category).toBe(AssumptionCategory.TECHNICAL);
    });

    it('should reject missing required fields', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        description: 'Missing title',
        metadata: {},
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const titleError = errors.find(error => error.property === 'title');
      expect(titleError).toBeDefined();
    });

    it('should reject empty title', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: '',
        description: 'Valid description',
        metadata: {},
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const titleError = errors.find(error => error.property === 'title');
      expect(titleError).toBeDefined();
    });

    it('should reject title exceeding maximum length', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'A'.repeat(201), // Exceeds 200 character limit
        description: 'Valid description',
        metadata: {},
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const titleError = errors.find(error => error.property === 'title');
      expect(titleError).toBeDefined();
    });

    it('should reject invalid priority', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Valid Title',
        description: 'Valid description',
        priority: 'invalid-priority' as any,
        metadata: {},
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const priorityError = errors.find(error => error.property === 'priority');
      expect(priorityError).toBeDefined();
    });

    it('should reject invalid status', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Valid Title',
        description: 'Valid description',
        status: 'invalid-status' as any,
        metadata: {},
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const statusError = errors.find(error => error.property === 'status');
      expect(statusError).toBeDefined();
    });

    it('should handle nested validation errors', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Valid Title',
        description: 'Valid description',
        metadata: {
          feature: 'A'.repeat(201), // Exceeds limit
        },
        assumptions: [
          {
            category: 'invalid-category',
          },
        ],
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('UpdateTechnicalRequirementDto', () => {
    it('should validate partial updates', async () => {
      const dto = plainToClass(UpdateTechnicalRequirementDto, {
        title: 'Updated Title',
        priority: Priority.CRITICAL,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.title).toBe('Updated Title');
      expect(dto.priority).toBe(Priority.CRITICAL);
    });

    it('should validate empty update', async () => {
      const dto = plainToClass(UpdateTechnicalRequirementDto, {});
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid enum values', async () => {
      const dto = plainToClass(UpdateTechnicalRequirementDto, {
        priority: 'invalid-priority' as any,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const priorityError = errors.find(error => error.property === 'priority');
      expect(priorityError).toBeDefined();
    });

    it('should validate field length constraints in updates', async () => {
      const dto = plainToClass(UpdateTechnicalRequirementDto, {
        title: 'A'.repeat(201), // Exceeds limit
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const titleError = errors.find(error => error.property === 'title');
      expect(titleError).toBeDefined();
    });
  });

  describe('DTO consistency with shared types', () => {
    it('should maintain consistent enum values', () => {
      // Test that DTO factories use the same enum values as shared library
      expect(Priority.LOW).toBe('low');
      expect(Status.DRAFT).toBe('draft');
      expect(RequirementStatus.PENDING).toBe('pending');
      expect(AssumptionCategory.TECHNICAL).toBe('technical');
      expect(RiskLevel.LOW).toBe('low');
    });

    it('should support both naming conventions for problem context', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Test',
        description: 'Test',
        metadata: {},
        problemContext: {
          businessProblem: 'Problem A',
        },
        problemSolutionContext: {
          technicalApproach: 'Solution B',
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.problemContext?.businessProblem).toBe('Problem A');
      expect(dto.problemSolutionContext?.technicalApproach).toBe('Solution B');
    });

    it('should support both naming conventions for security', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Test',
        description: 'Test',
        metadata: {},
        security: {
          oauth2Scopes: [{ scope: 'read' }],
        },
        securityAuthentication: {
          roleBasedAccess: [{ userRole: 'admin' }],
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.security?.oauth2Scopes).toHaveLength(1);
      expect(dto.securityAuthentication?.roleBasedAccess).toHaveLength(1);
    });

    it('should support flexible fields for comprehensive data', async () => {
      const dto = plainToClass(CreateTechnicalRequirementDto, {
        title: 'Test',
        description: 'Test',
        metadata: {},
        healthcareStandards: {
          fhirVersion: 'R4',
          customProfiles: ['CustomPatient'],
        },
        workflowOrchestration: {
          engine: 'zeebe',
          processes: ['onboarding', 'billing'],
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.healthcareStandards?.fhirVersion).toBe('R4');
      expect(dto.workflowOrchestration?.engine).toBe('zeebe');
    });
  });
});
