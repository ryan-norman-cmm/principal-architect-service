import { describe, it, expect } from 'vitest';
import type {
  TechnicalRequirement,
  CreateTechnicalRequirementInput,
  UpdateTechnicalRequirementInput,
  Metadata,
  ProblemContext,
  Assumption,
  Security,
  ServiceDependencies,
  GraphQLRequirements,
  Workflow,
  Event,
  UIRequirements,
  Performance,
  Testing,
  Risk,
  OpenQuestion,
} from './types';
import { Priority, Status, RequirementStatus } from './enums';

describe('Technical Requirements Types', () => {
  describe('TechnicalRequirement interface', () => {
    it('should allow minimal valid technical requirement', () => {
      const requirement: TechnicalRequirement = {
        title: 'Test Requirement',
        description: 'Test Description',
        metadata: {
          feature: 'Test Feature',
        },
      };

      expect(requirement.title).toBe('Test Requirement');
      expect(requirement.description).toBe('Test Description');
      expect(requirement.metadata.feature).toBe('Test Feature');
    });

    it('should allow comprehensive technical requirement', () => {
      const requirement: TechnicalRequirement = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Comprehensive Requirement',
        description: 'Comprehensive Description',
        priority: Priority.HIGH,
        status: Status.REVIEW,
        projectId: 'PRJ-001',
        metadata: {
          feature: 'Advanced Feature',
          purpose: 'Testing comprehensive types',
          requirementStatus: RequirementStatus.APPROVED,
          approved: new Date(),
          technicalLead: 'John Doe',
          productManager: 'Jane Smith',
        },
        problemContext: {
          businessProblem: 'Need to solve X',
          technicalApproach: 'Use technology Y',
          keyChallenges: 'Challenge Z',
          solutionArchitecture: 'Architecture ABC',
        },
        problemSolutionContext: {
          businessProblem: 'Alternative context',
        },
        assumptionsSimple: ['Simple assumption 1', 'Simple assumption 2'],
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
              purpose: 'Read access',
              userRoles: ['admin'],
            },
          ],
          roleBasedAccess: [
            {
              userRole: 'admin',
              accessLevel: 'admin',
              dataResource: 'patient-data',
            },
          ],
        },
        securityAuthentication: {
          oauth2Scopes: [],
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
          externalIntegrations: {
            outgoingEndpoints: [
              {
                system: 'external-api',
                endpoint: 'https://api.external.com',
                type: 'external',
                apiType: 'rest',
              },
            ],
          },
        },
        graphqlRequirements: {
          queries: [
            {
              queryName: 'getPatient',
              purpose: 'Retrieve patient data',
              dataResources: ['Patient'],
            },
          ],
          mutations: [
            {
              mutationName: 'updatePatient',
              purpose: 'Update patient information',
            },
          ],
        },
        healthcareStandards: {
          fhirVersion: 'R4',
          profiles: ['Patient', 'Observation'],
        },
        workflowOrchestration: {
          engine: 'zeebe',
          processes: ['patient-onboarding'],
        },
        eventsNotifications: {
          events: ['patient-created', 'patient-updated'],
        },
        uiTechnicalRequirements: {
          framework: 'React',
          components: ['PatientForm', 'PatientList'],
        },
        performanceScale: {
          expectedLoad: '1000 requests/second',
          scalingStrategy: 'horizontal',
        },
        testingQuality: {
          testTypes: ['unit', 'integration', 'e2e'],
          coverageTarget: '90%',
        },
        risksMitigations: {
          identifiedRisks: ['data-breach', 'system-downtime'],
        },
        openQuestions: [
          {
            question: 'How should we handle large datasets?',
            sizingImpact: 'large',
            questionPriority: 'high',
          },
        ],
        openQuestionsStructured: {
          questions: ['Q1', 'Q2'],
        },
        fhirMapping: [
          {
            useCase: 'patient-data',
            fhirResource: 'Patient',
            profile: 'us-core-patient',
          },
        ],
        workflows: [
          {
            workflowName: 'patient-onboarding',
            workflowType: 'sequential',
            activities: [
              {
                action: 'validate-identity',
                actor: 'nurse',
                timeout: 300,
              },
            ],
          },
        ],
        events: [
          {
            eventName: 'patient-created',
            primaryResource: 'Patient',
            interaction: 'create',
          },
        ],
        uiRequirements: {
          screens: [
            {
              name: 'patient-dashboard',
              purpose: 'Display patient overview',
              mobileSupport: true,
            },
          ],
          components: [
            {
              name: 'patient-form',
              purpose: 'Input patient data',
            },
          ],
        },
        performance: {
          performanceTargets: [
            {
              userAction: 'load-patient-list',
              p50Target: '200ms',
              p99Target: '500ms',
            },
          ],
        },
        testing: {
          testScenarios: [
            {
              feature: 'patient-management',
              scenarios: [
                {
                  type: 'happy-path',
                  description: 'Create patient successfully',
                  priority: 'high',
                },
              ],
            },
          ],
        },
        risks: [
          {
            risk: 'Data breach risk',
            impact: 'critical',
            probability: 'low',
            riskStatus: 'open',
          },
        ],
      };

      expect(requirement.title).toBe('Comprehensive Requirement');
      expect(requirement.priority).toBe(Priority.HIGH);
      expect(requirement.metadata.requirementStatus).toBe(RequirementStatus.APPROVED);
      expect(requirement.assumptionsSimple).toHaveLength(2);
      expect(requirement.assumptions).toHaveLength(1);
      expect(requirement.serviceDependencies?.internalServices).toHaveLength(1);
      expect(requirement.graphqlRequirements?.queries).toHaveLength(1);
      expect(requirement.workflows).toHaveLength(1);
      expect(requirement.events).toHaveLength(1);
      expect(requirement.risks).toHaveLength(1);
    });

    it('should support both problem context naming conventions', () => {
      const requirement: TechnicalRequirement = {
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

      expect(requirement.problemContext?.businessProblem).toBe('Problem A');
      expect(requirement.problemSolutionContext?.technicalApproach).toBe('Solution B');
    });

    it('should support both security naming conventions', () => {
      const requirement: TechnicalRequirement = {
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

      expect(requirement.security?.oauth2Scopes).toHaveLength(1);
      expect(requirement.securityAuthentication?.roleBasedAccess).toHaveLength(1);
    });
  });

  describe('CreateTechnicalRequirementInput interface', () => {
    it('should extend TechnicalRequirement without _id', () => {
      const dto: CreateTechnicalRequirementInput = {
        title: 'New Requirement',
        description: 'New Description',
        metadata: {
          feature: 'New Feature',
        },
      };

      expect(dto.title).toBe('New Requirement');
      expect(dto.metadata.feature).toBe('New Feature');
      // _id should not be available on CreateDto
      expect('_id' in dto).toBe(false);
    });
  });

  describe('UpdateTechnicalRequirementInput interface', () => {
    it('should make all fields optional', () => {
      const dto: UpdateTechnicalRequirementInput = {
        title: 'Updated Title',
      };

      expect(dto.title).toBe('Updated Title');
      // Other fields should be optional
      expect(dto.description).toBeUndefined();
      expect(dto.metadata).toBeUndefined();
    });

    it('should allow partial updates', () => {
      const dto: UpdateTechnicalRequirementInput = {
        priority: Priority.CRITICAL,
        status: Status.APPROVED,
        metadata: {
          feature: 'Updated Feature',
        },
      };

      expect(dto.priority).toBe(Priority.CRITICAL);
      expect(dto.status).toBe(Status.APPROVED);
      expect(dto.metadata?.feature).toBe('Updated Feature');
    });
  });

  describe('Nested interface types', () => {
    it('should properly type Metadata interface', () => {
      const metadata: Metadata = {
        feature: 'Test Feature',
        purpose: 'Test Purpose',
        targetRelease: 'v1.0.0',
        requirementStatus: RequirementStatus.PENDING,
        approved: new Date(),
        technicalLead: 'John Doe',
        productManager: 'Jane Smith',
      };

      expect(metadata.feature).toBe('Test Feature');
      expect(metadata.requirementStatus).toBe(RequirementStatus.PENDING);
    });

    it('should properly type ServiceDependencies interface', () => {
      const deps: ServiceDependencies = {
        internalServices: [
          {
            service: 'auth-service',
            endpoint: '/api/auth',
            method: 'POST',
            required: true,
            timeout: 5000,
          },
        ],
        externalIntegrations: {
          outgoingEndpoints: [
            {
              system: 'external-api',
              endpoint: 'https://api.external.com',
              type: 'external',
              apiType: 'rest',
            },
          ],
          incomingEndpoints: [],
        },
      };

      expect(deps.internalServices).toHaveLength(1);
      expect(deps.externalIntegrations?.outgoingEndpoints).toHaveLength(1);
    });

    it('should properly type complex nested structures', () => {
      const workflow: Workflow = {
        workflowName: 'patient-onboarding',
        workflowType: 'sequential',
        activities: [
          {
            action: 'validate-identity',
            actor: 'nurse',
            timeout: 300,
            retries: 3,
          },
        ],
        decisions: [
          {
            name: 'eligibility-check',
            inputs: ['patient-data'],
            outputs: ['eligible', 'not-eligible'],
            rules: [
              {
                condition: 'age >= 18',
                result: 'eligible',
              },
            ],
          },
        ],
        errorHandling: [
          {
            errorType: 'validation-error',
            strategy: 'retry',
            fallback: 'manual-review',
          },
        ],
      };

      expect(workflow.workflowName).toBe('patient-onboarding');
      expect(workflow.activities).toHaveLength(1);
      expect(workflow.decisions).toHaveLength(1);
      expect(workflow.errorHandling).toHaveLength(1);
    });
  });

  describe('Type consistency', () => {
    it('should maintain consistent enum types across interfaces', () => {
      // Compile-time type check - if this compiles, types are consistent
      const requirement: TechnicalRequirement = {
        title: 'Test',
        description: 'Test',
        priority: Priority.MEDIUM,
        status: Status.DRAFT,
        metadata: {
          requirementStatus: RequirementStatus.PENDING,
        },
      };

      const createDto: CreateTechnicalRequirementInput = {
        title: 'Test',
        description: 'Test',
        priority: Priority.MEDIUM,
        status: Status.DRAFT,
        metadata: {
          requirementStatus: RequirementStatus.PENDING,
        },
      };

      const updateDto: UpdateTechnicalRequirementInput = {
        priority: Priority.MEDIUM,
        status: Status.DRAFT,
      };

      expect(requirement.priority).toBe(createDto.priority);
      expect(requirement.status).toBe(createDto.status);
      expect(createDto.priority).toBe(updateDto.priority);
    });
  });
});
