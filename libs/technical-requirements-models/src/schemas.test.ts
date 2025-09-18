import { describe, it, expect } from 'vitest';
import {
  CreateTechnicalRequirementSchema,
  UpdateTechnicalRequirementSchema,
  TechnicalRequirementQuerySchema,
  MetadataSchema,
} from './schemas';
import { Priority, Status, RequirementStatus } from './enums';

describe('Technical Requirements Zod Schemas', () => {
  describe('MetadataSchema', () => {
    it('should validate valid metadata', () => {
      const validData = {
        feature: 'Test Feature',
        purpose: 'Test Purpose',
        targetRelease: 'v1.0.0',
        requirementStatus: RequirementStatus.PENDING,
        approved: new Date(),
        technicalLead: 'John Doe',
        productManager: 'Jane Smith',
      };

      const result = MetadataSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.feature).toBe('Test Feature');
        expect(result.data.requirementStatus).toBe(RequirementStatus.PENDING);
      }
    });

    it('should validate metadata with optional fields missing', () => {
      const minimalData = {};
      const result = MetadataSchema.safeParse(minimalData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid requirement status', () => {
      const invalidData = {
        requirementStatus: 'invalid-status',
      };
      const result = MetadataSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('CreateTechnicalRequirementSchema', () => {
    it('should validate minimal valid technical requirement', () => {
      const validData = {
        title: 'Test Requirement',
        description: 'Test Description',
        metadata: {
          feature: 'Test Feature',
        },
      };

      const result = CreateTechnicalRequirementSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe('Test Requirement');
        expect(result.data.description).toBe('Test Description');
      }
    });

    it('should validate comprehensive technical requirement', () => {
      const comprehensiveData = {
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
            category: 'technical',
            riskLevel: 'low',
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
        openQuestions: [
          {
            question: 'How should we handle edge case X?',
            sizingImpact: 'moderate',
            questionPriority: 'high',
          },
        ],
      };

      const result =
        CreateTechnicalRequirementSchema.safeParse(comprehensiveData);
      if (!result.success) {
        console.log(
          'Validation errors:',
          JSON.stringify(result.error.issues, null, 2)
        );
      }
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe('Comprehensive Requirement');
        expect(result.data.priority).toBe(Priority.HIGH);
        expect(result.data.status).toBe(Status.REVIEW);
        expect(result.data.assumptions).toHaveLength(1);
        expect(result.data.serviceDependencies?.internalServices).toHaveLength(
          1
        );
      }
    });

    it('should reject missing required fields', () => {
      const invalidData = {
        description: 'Missing title',
        metadata: {},
      };
      const result = CreateTechnicalRequirementSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject title exceeding maximum length', () => {
      const invalidData = {
        title: 'A'.repeat(201), // Exceeds 200 character limit
        description: 'Valid description',
        metadata: {},
      };
      const result = CreateTechnicalRequirementSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject invalid priority value', () => {
      const invalidData = {
        title: 'Valid Title',
        description: 'Valid description',
        priority: 'invalid-priority',
        metadata: {},
      };
      const result = CreateTechnicalRequirementSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject invalid status value', () => {
      const invalidData = {
        title: 'Valid Title',
        description: 'Valid description',
        status: 'invalid-status',
        metadata: {},
      };
      const result = CreateTechnicalRequirementSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('UpdateTechnicalRequirementSchema', () => {
    it('should validate partial updates', () => {
      const partialUpdate = {
        title: 'Updated Title',
        priority: Priority.CRITICAL,
      };

      const result = UpdateTechnicalRequirementSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe('Updated Title');
        expect(result.data.priority).toBe(Priority.CRITICAL);
      }
    });

    it('should validate empty update', () => {
      const result = UpdateTechnicalRequirementSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should reject invalid enum values in updates', () => {
      const invalidUpdate = {
        priority: 'invalid-priority',
      };
      const result = UpdateTechnicalRequirementSchema.safeParse(invalidUpdate);
      expect(result.success).toBe(false);
    });
  });

  describe('TechnicalRequirementQuerySchema', () => {
    it('should validate query parameters', () => {
      const validQuery = {
        id: '507f1f77bcf86cd799439011',
        feature: 'auth',
        status: Status.APPROVED,
        priority: Priority.HIGH,
      };

      const result = TechnicalRequirementQuerySchema.safeParse(validQuery);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.status).toBe(Status.APPROVED);
        expect(result.data.priority).toBe(Priority.HIGH);
      }
    });

    it('should validate empty query', () => {
      const result = TechnicalRequirementQuerySchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should reject invalid enum values in query', () => {
      const invalidQuery = {
        status: 'invalid-status',
      };
      const result = TechnicalRequirementQuerySchema.safeParse(invalidQuery);
      expect(result.success).toBe(false);
    });
  });

  describe('Schema consistency', () => {
    it('should use consistent enum values across schemas', () => {
      const data = {
        title: 'Test',
        description: 'Test',
        priority: Priority.MEDIUM,
        status: Status.DRAFT,
        metadata: {
          requirementStatus: RequirementStatus.PENDING,
        },
      };

      const createResult = CreateTechnicalRequirementSchema.safeParse(data);
      expect(createResult.success).toBe(true);

      const updateResult = UpdateTechnicalRequirementSchema.safeParse({
        priority: Priority.MEDIUM,
        status: Status.DRAFT,
      });
      expect(updateResult.success).toBe(true);

      const queryResult = TechnicalRequirementQuerySchema.safeParse({
        priority: Priority.MEDIUM,
        status: Status.DRAFT,
      });
      expect(queryResult.success).toBe(true);
    });

    it('should handle both problem context naming conventions', () => {
      const data = {
        title: 'Test',
        description: 'Test',
        metadata: {},
        problemContext: {
          businessProblem: 'Problem A',
        },
        problemSolutionContext: {
          technicalApproach: 'Solution B',
        },
      };

      const result = CreateTechnicalRequirementSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.problemContext?.businessProblem).toBe('Problem A');
        expect(result.data.problemSolutionContext?.technicalApproach).toBe(
          'Solution B'
        );
      }
    });

    it('should handle both security naming conventions', () => {
      const data = {
        title: 'Test',
        description: 'Test',
        metadata: {},
        security: {
          oauth2Scopes: [{ scope: 'read' }],
        },
        securityAuthentication: {
          roleBasedAccess: [{ userRole: 'admin' }],
        },
      };

      const result = CreateTechnicalRequirementSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.security?.oauth2Scopes).toHaveLength(1);
        expect(
          result.data.securityAuthentication?.roleBasedAccess
        ).toHaveLength(1);
      }
    });
  });
});
