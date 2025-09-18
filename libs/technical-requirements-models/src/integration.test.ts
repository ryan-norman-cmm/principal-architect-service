import 'reflect-metadata';
import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import {
  // Enums
  Priority,
  Status,
  RequirementStatus,
  AssumptionCategory,
  RiskLevel,
  AccessLevel,
  // Types
  type TechnicalRequirement,
  type CreateTechnicalRequirementInput as CreateTechnicalRequirementInputType,
  // Schemas
  CreateTechnicalRequirementSchema,
  UpdateTechnicalRequirementSchema,
  // DTO Factories
  CreateTechnicalRequirementDto,
  UpdateTechnicalRequirementDto,
} from './index';

describe('Technical Requirements Integration Tests', () => {
  const sampleRequirementData = {
    title: 'Patient Data Management System',
    description:
      'Comprehensive system for managing patient healthcare data with FHIR R4 compliance',
    priority: Priority.HIGH,
    status: Status.REVIEW,
    projectId: 'HEALTH-001',
    metadata: {
      feature: 'Patient Management',
      purpose: 'Enable secure and compliant patient data operations',
      targetRelease: 'v2.0.0',
      requirementStatus: RequirementStatus.APPROVED,
      approved: new Date('2024-01-15'),
      technicalLead: 'Dr. Jane Smith',
      productManager: 'Bob Johnson',
    },
    problemContext: {
      businessProblem:
        'Current system lacks FHIR R4 compliance and has performance issues with large datasets',
      technicalApproach:
        'Implement FHIR R4 compliant API with optimized data storage and caching',
      keyChallenges:
        'Data migration, performance optimization, regulatory compliance',
      solutionArchitecture:
        'Microservices architecture with FHIR server, caching layer, and audit system',
    },
    assumptionsSimple: [
      'FHIR R4 standard will remain stable',
      'Database migration can be completed in maintenance window',
    ],
    assumptions: [
      {
        description:
          'External EHR systems will support FHIR R4 within 6 months',
        category: AssumptionCategory.INTEGRATION,
        riskLevel: RiskLevel.MEDIUM,
      },
      {
        description: 'Staff training can be completed within 2 weeks',
        category: AssumptionCategory.BUSINESS,
        riskLevel: RiskLevel.LOW,
      },
    ],
    security: {
      oauth2Scopes: [
        {
          scope: 'patient:read',
          purpose: 'Read patient data',
          userRoles: ['doctor', 'nurse', 'admin'],
        },
        {
          scope: 'patient:write',
          purpose: 'Create and update patient data',
          userRoles: ['doctor', 'admin'],
        },
      ],
      roleBasedAccess: [
        {
          userRole: 'doctor',
          controlName: 'patient-data-access',
          dataResource: 'Patient',
          accessLevel: AccessLevel.WRITE,
          contextRestrictions: 'assigned patients only',
          requiredScope: 'patient:write',
        },
        {
          userRole: 'nurse',
          controlName: 'patient-data-access',
          dataResource: 'Patient',
          accessLevel: AccessLevel.read,
          contextRestrictions: 'department patients only',
          requiredScope: 'patient:read',
        },
      ],
    },
    serviceDependencies: {
      internalServices: [
        {
          service: 'auth-service',
          endpoint: '/api/v2/auth/validate',
          purpose: 'User authentication and authorization',
          method: 'POST',
          required: true,
          timeout: 3000,
        },
        {
          service: 'audit-service',
          endpoint: '/api/v1/audit/log',
          purpose: 'Log all patient data access for compliance',
          method: 'POST',
          required: true,
          timeout: 1000,
        },
      ],
      externalIntegrations: {
        outgoingEndpoints: [
          {
            system: 'Epic EHR',
            endpoint:
              'https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4',
            type: 'external',
            apiType: 'rest',
            authentication: 'OAuth2',
            purpose: 'Sync patient data with Epic EHR system',
          },
        ],
        incomingEndpoints: [
          {
            system: 'Lab Results System',
            endpoint: '/api/fhir/R4/Observation',
            type: 'external',
            apiType: 'rest',
            authentication: 'API Key',
            purpose: 'Receive lab results',
          },
        ],
      },
    },
    graphqlRequirements: {
      queries: [
        {
          queryName: 'getPatientById',
          purpose: 'Retrieve patient by FHIR ID',
          dataResources: ['Patient', 'Observation', 'Condition'],
          operationType: 'read',
        },
        {
          queryName: 'searchPatients',
          purpose: 'Search patients by demographics',
          dataResources: ['Patient'],
          operationType: 'search',
        },
      ],
      mutations: [
        {
          mutationName: 'createPatient',
          purpose: 'Create new patient record',
          operation: 'create',
          operationType: 'create',
        },
        {
          mutationName: 'updatePatient',
          purpose: 'Update existing patient record',
          operation: 'update',
          operationType: 'update',
        },
      ],
    },
    healthcareStandards: {
      fhirVersion: 'R4',
      profiles: ['us-core-patient', 'us-core-observation'],
      extensions: ['patient-birthPlace', 'patient-citizenship'],
      terminologies: ['SNOMED CT', 'LOINC', 'ICD-10'],
    },
    workflowOrchestration: {
      engine: 'Camunda',
      processes: [
        'patient-registration',
        'lab-result-processing',
        'clinical-decision-support',
      ],
      integrationPoints: ['EHR-sync', 'lab-interface', 'billing-system'],
    },
    performanceScale: {
      expectedLoad: '10,000 concurrent users',
      peakLoad: '50,000 requests/minute',
      scalingStrategy: 'auto-scaling with load balancer',
      cacheStrategy: 'Redis with 15-minute TTL',
    },
    testingQuality: {
      testTypes: ['unit', 'integration', 'performance', 'security'],
      coverageTarget: '95%',
      performanceTargets: {
        responseTime: '<200ms p95',
        throughput: '>1000 RPS',
      },
    },
    openQuestions: [
      {
        question:
          'Should we implement real-time sync with all EHR systems or batch processing?',
        impactOnArchitecture:
          'Significant - affects integration patterns and infrastructure',
        sizingImpact: 'large',
        needByWhen: '2024-02-01',
        questionPriority: 'critical',
      },
      {
        question:
          'What is the data retention policy for archived patient records?',
        impactOnArchitecture: 'Moderate - affects storage architecture',
        sizingImpact: 'medium',
        needByWhen: '2024-01-20',
        questionPriority: 'high',
      },
    ],
  };

  describe('Cross-library compatibility', () => {
    it('should validate the same data across TypeScript types, Zod schemas, and class-validator DTOs', async () => {
      // 1. TypeScript type checking (compile-time)
      const typedRequirement: TechnicalRequirement = sampleRequirementData;
      expect(typedRequirement.title).toBe('Patient Data Management System');
      expect(typedRequirement.priority).toBe(Priority.HIGH);

      // 2. Zod schema validation (runtime)
      const zodResult = CreateTechnicalRequirementSchema.safeParse(
        sampleRequirementData
      );
      expect(zodResult.success).toBe(true);
      if (zodResult.success) {
        expect(zodResult.data.title).toBe('Patient Data Management System');
        expect(zodResult.data.priority).toBe(Priority.HIGH);
        expect(zodResult.data.assumptions).toHaveLength(2);
        expect(zodResult.data.security?.oauth2Scopes).toHaveLength(2);
        expect(
          zodResult.data.serviceDependencies?.internalServices
        ).toHaveLength(2);
      }

      // 3. Class-validator DTO validation
      const dto = plainToClass(
        CreateTechnicalRequirementDto,
        sampleRequirementData
      );
      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);
      expect(dto.title).toBe('Patient Data Management System');
      expect(dto.priority).toBe(Priority.HIGH);
      expect(dto.assumptions).toHaveLength(2);
      expect(dto.security?.oauth2Scopes).toHaveLength(2);
      expect(dto.serviceDependencies?.internalServices).toHaveLength(2);
    });

    it('should handle partial updates consistently across all validation methods', async () => {
      const updateData = {
        title: 'Updated Patient Management System',
        priority: Priority.CRITICAL,
        status: Status.APPROVED,
        metadata: {
          targetRelease: 'v2.1.0',
        },
      };

      // 1. TypeScript type checking
      const typedUpdate: CreateTechnicalRequirementInputType = {
        ...sampleRequirementData,
        ...updateData,
        metadata: { ...sampleRequirementData.metadata, ...updateData.metadata },
      };
      expect(typedUpdate.title).toBe('Updated Patient Management System');
      expect(typedUpdate.priority).toBe(Priority.CRITICAL);

      // 2. Zod schema validation
      const zodResult = UpdateTechnicalRequirementSchema.safeParse(updateData);
      expect(zodResult.success).toBe(true);
      if (zodResult.success) {
        expect(zodResult.data.title).toBe('Updated Patient Management System');
        expect(zodResult.data.priority).toBe(Priority.CRITICAL);
      }

      // 3. Class-validator DTO validation
      const dto = plainToClass(UpdateTechnicalRequirementDto, updateData);
      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);
      expect(dto.title).toBe('Updated Patient Management System');
      expect(dto.priority).toBe(Priority.CRITICAL);
    });
  });

  describe('Enum consistency across all components', () => {
    it('should use consistent enum values in all validation layers', () => {
      const enumTestData = {
        title: 'Enum Test',
        description: 'Testing enum consistency',
        priority: Priority.MEDIUM,
        status: Status.DRAFT,
        metadata: {
          requirementStatus: RequirementStatus.PENDING,
        },
        assumptions: [
          {
            category: AssumptionCategory.TECHNICAL,
            riskLevel: RiskLevel.LOW,
          },
        ],
        security: {
          roleBasedAccess: [
            {
              accessLevel: AccessLevel.read,
            },
          ],
        },
      };

      // Zod validation
      const zodResult =
        CreateTechnicalRequirementSchema.safeParse(enumTestData);
      expect(zodResult.success).toBe(true);

      // All enum values should be lowercase/camelCase for API consistency
      expect(Priority.MEDIUM).toBe('medium');
      expect(Status.DRAFT).toBe('draft');
      expect(RequirementStatus.PENDING).toBe('pending');
      expect(AssumptionCategory.TECHNICAL).toBe('technical');
      expect(RiskLevel.LOW).toBe('low');
      expect(AccessLevel.READ).toBe('read');
    });
  });

  describe('Backward compatibility support', () => {
    it('should support both naming conventions for problem context', async () => {
      const dataWithBothContexts = {
        ...sampleRequirementData,
        problemSolutionContext: {
          businessProblem: 'Alternative problem definition',
          technicalApproach: 'Alternative technical approach',
        },
      };

      // Zod validation
      const zodResult =
        CreateTechnicalRequirementSchema.safeParse(dataWithBothContexts);
      expect(zodResult.success).toBe(true);
      if (zodResult.success) {
        expect(zodResult.data.problemContext?.businessProblem).toBeDefined();
        expect(
          zodResult.data.problemSolutionContext?.businessProblem
        ).toBeDefined();
      }

      // DTO validation
      const dto = plainToClass(
        CreateTechnicalRequirementDto,
        dataWithBothContexts
      );
      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);
      expect(dto.problemContext?.businessProblem).toBeDefined();
      expect(dto.problemSolutionContext?.businessProblem).toBeDefined();
    });

    it('should support both naming conventions for security', async () => {
      const dataWithBothSecurity = {
        ...sampleRequirementData,
        securityAuthentication: {
          oauth2Scopes: [
            {
              scope: 'admin:all',
              purpose: 'Administrative access',
            },
          ],
        },
      };

      // Zod validation
      const zodResult =
        CreateTechnicalRequirementSchema.safeParse(dataWithBothSecurity);
      expect(zodResult.success).toBe(true);
      if (zodResult.success) {
        expect(zodResult.data.security?.oauth2Scopes).toHaveLength(2);
        expect(
          zodResult.data.securityAuthentication?.oauth2Scopes
        ).toHaveLength(1);
      }

      // DTO validation
      const dto = plainToClass(
        CreateTechnicalRequirementDto,
        dataWithBothSecurity
      );
      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);
      expect(dto.security?.oauth2Scopes).toHaveLength(2);
      expect(dto.securityAuthentication?.oauth2Scopes).toHaveLength(1);
    });

    it('should support both simple and structured assumptions', async () => {
      const dataWithBothAssumptions = {
        ...sampleRequirementData,
        assumptionsSimple: ['Simple assumption 1', 'Simple assumption 2'],
        assumptions: [
          {
            description: 'Structured assumption',
            category: AssumptionCategory.BUSINESS,
            riskLevel: RiskLevel.MEDIUM,
          },
        ],
      };

      // Zod validation
      const zodResult = CreateTechnicalRequirementSchema.safeParse(
        dataWithBothAssumptions
      );
      expect(zodResult.success).toBe(true);
      if (zodResult.success) {
        expect(zodResult.data.assumptionsSimple).toHaveLength(2);
        expect(zodResult.data.assumptions).toHaveLength(1);
      }

      // DTO validation
      const dto = plainToClass(
        CreateTechnicalRequirementDto,
        dataWithBothAssumptions
      );
      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);
      expect(dto.assumptionsSimple).toHaveLength(2);
      expect(dto.assumptions).toHaveLength(1);
    });
  });

  describe('Comprehensive field support', () => {
    it('should handle all comprehensive fields in flexible format', async () => {
      const comprehensiveData = {
        ...sampleRequirementData,
        eventsNotifications: {
          events: [
            {
              eventName: 'patient-created',
              triggers: ['POST /api/patients'],
              subscribers: ['audit-service', 'notification-service'],
            },
          ],
          notifications: {
            email: ['admin@hospital.com'],
            slack: ['#patient-alerts'],
          },
        },
        uiTechnicalRequirements: {
          framework: 'React 18',
          stateManagement: 'Redux Toolkit',
          styling: 'Styled Components',
          accessibility: 'WCAG 2.1 AA',
          responsiveDesign: true,
        },
        risksMitigations: {
          risks: [
            {
              risk: 'Data breach during migration',
              probability: 'low',
              impact: 'critical',
              mitigation: 'Encrypted migration with limited access',
              owner: 'Security Team',
            },
          ],
          mitigations: [
            'Regular security audits',
            'Penetration testing',
            'Staff training',
          ],
        },
      };

      // Zod validation - flexible fields should accept any object
      const zodResult =
        CreateTechnicalRequirementSchema.safeParse(comprehensiveData);
      expect(zodResult.success).toBe(true);
      if (zodResult.success) {
        expect(zodResult.data.eventsNotifications).toBeDefined();
        expect(zodResult.data.uiTechnicalRequirements).toBeDefined();
        expect(zodResult.data.risksMitigations).toBeDefined();
      }

      // DTO validation - flexible fields should be accepted
      const dto = plainToClass(
        CreateTechnicalRequirementDto,
        comprehensiveData
      );
      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);
      expect(dto.eventsNotifications).toBeDefined();
      expect(dto.uiTechnicalRequirements).toBeDefined();
      expect(dto.risksMitigations).toBeDefined();
    });
  });

  describe('Error handling consistency', () => {
    it('should provide consistent error messages across validation methods', async () => {
      const invalidData = {
        title: '', // Invalid: empty string
        description: 'A'.repeat(1001), // Invalid: exceeds max length
        priority: 'invalid-priority', // Invalid: not in enum
        status: 'invalid-status', // Invalid: not in enum
        metadata: {
          requirementStatus: 'invalid-status', // Invalid: not in enum
        },
      };

      // Zod validation errors
      const zodResult = CreateTechnicalRequirementSchema.safeParse(invalidData);
      expect(zodResult.success).toBe(false);
      if (!zodResult.success) {
        expect(zodResult.error.issues.length).toBeGreaterThan(0);
      }

      // Class-validator errors
      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const validationErrors = await validate(dto);
      expect(validationErrors.length).toBeGreaterThan(0);

      // Both should catch similar categories of errors
      expect(zodResult.success).toBe(false);
      expect(validationErrors.length).toBeGreaterThan(0);
    });
  });
});
