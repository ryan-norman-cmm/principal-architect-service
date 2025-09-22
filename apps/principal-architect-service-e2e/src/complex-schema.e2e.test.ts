/**
 * E2E Tests for Complex Technical Requirements Schema
 *
 * These tests validate the comprehensive schema functionality:
 * 1. Backward compatibility with simple requirements
 * 2. Complex schema validation with all optional fields
 * 3. Field validation and error handling
 * 4. Schema evolution and migration
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  createValidTechnicalRequirement,
  createComplexTechnicalRequirement,
  trackCreatedRequirement,
  type TestContext,
} from './helpers/test-utils';

describe('Complex Technical Requirements Schema E2E', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Backward Compatibility', () => {
    test('should accept simple requirements (original schema)', async () => {
      const simpleRequirement = createValidTechnicalRequirement();

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        simpleRequirement
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data.metadata.feature).toBe(
        simpleRequirement.metadata.feature
      );
      expect(response.data.basicInfo.description).toBe(
        simpleRequirement.basicInfo.description
      );

      // Verify only required fields are present, no complex fields
      expect(response.data.assumptions).toBeUndefined();
      expect(response.data.securityAuthentication).toBeUndefined();
      expect(response.data.serviceDependencies).toBeUndefined();

      trackCreatedRequirement(testContext, response.data._id);
    });

    test('should handle partial complex requirements', async () => {
      const partialComplex = {
        ...createValidTechnicalRequirement(),
        assumptions: [
          'User authentication is handled by external identity provider',
          'Database migration scripts will be executed during deployment',
        ],
        metadata: {
          ...createValidTechnicalRequirement().metadata,
          targetRelease: 'v1.5.0',
          technicalLead: 'Test Engineer',
        },
      };

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        partialComplex
      );

      expect(response.status).toBe(201);
      expect(response.data.assumptions).toHaveLength(2);
      expect(response.data.metadata.targetRelease).toBe('v1.5.0');
      expect(response.data.metadata.technicalLead).toBe('Test Engineer');

      trackCreatedRequirement(testContext, response.data._id);
    });
  });

  describe('Complex Schema Validation', () => {
    test('should accept comprehensive complex requirements', async () => {
      const complexRequirement = createComplexTechnicalRequirement();

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        complexRequirement
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');

      // Verify all complex sections are stored
      expect(response.data.assumptions).toHaveLength(3);
      expect(response.data.problemSolutionContext).toBeDefined();
      expect(response.data.securityAuthentication).toBeDefined();
      expect(response.data.serviceDependencies).toBeDefined();
      expect(response.data.healthcareStandards).toBeDefined();
      expect(response.data.performanceScale).toBeDefined();

      // Verify specific complex field structure
      expect(response.data.securityAuthentication.oauth2Scopes).toHaveLength(2);
      expect(response.data.securityAuthentication.oauth2Scopes[0].scope).toBe(
        'patient/Patient.read'
      );
      expect(response.data.serviceDependencies.internalServices).toHaveLength(
        1
      );
      expect(
        response.data.healthcareStandards.fhirResourceMapping
      ).toHaveLength(2);

      trackCreatedRequirement(testContext, response.data._id);
    });

    test('should validate FHIR endpoint patterns', async () => {
      const requirement = createComplexTechnicalRequirement();
      // Add invalid FHIR endpoint
      requirement.serviceDependencies.internalServices[0].fhirEndpoint =
        'INVALID endpoint';

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain('fhirEndpoint');
    });

    test('should validate OAuth2 scope patterns', async () => {
      const requirement = createComplexTechnicalRequirement();
      // Add invalid OAuth2 scope
      requirement.securityAuthentication.oauth2Scopes[0].scope =
        'invalid-scope-pattern';

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain('scope');
    });

    test('should validate performance target patterns', async () => {
      const requirement = createComplexTechnicalRequirement();
      // Add invalid performance target
      requirement.performanceScale.performanceTargets[0].p50Target =
        'invalid target';

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain('p50Target');
    });

    test('should validate storage growth rate patterns', async () => {
      const requirement = createComplexTechnicalRequirement();
      // Add invalid storage growth rate
      requirement.performanceScale.growthProjections[0].storageGrowthRate =
        'invalid rate';

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain(
        'storageGrowthRate'
      );
    });
  });

  describe('Field Length Validation', () => {
    test('should enforce minimum length requirements', async () => {
      const requirement = createValidTechnicalRequirement();
      requirement.basicInfo.description = 'Too short'; // Less than 20 characters

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain('description');
    });

    test('should enforce maximum length requirements', async () => {
      const requirement = createComplexTechnicalRequirement();
      requirement.problemSolutionContext.businessProblem = 'x'.repeat(1001); // More than 1000 characters

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain(
        'businessProblem'
      );
    });
  });

  describe('Enum Validation', () => {
    test('should validate status enum values', async () => {
      const requirement = createValidTechnicalRequirement();
      requirement.metadata.status = 'InvalidStatus' as any;

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain('status');
    });

    test('should validate priority enum values', async () => {
      const requirement = createValidTechnicalRequirement();
      requirement.basicInfo.priority = 'UltraHigh' as any;

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain('priority');
    });

    test('should validate access level enum values in RBAC', async () => {
      const requirement = createComplexTechnicalRequirement();
      requirement.securityAuthentication.roleBasedAccessControls[0].accessLevel =
        'SuperAdmin' as any;

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        requirement
      );

      expect(response.status).toBe(400);
      expect(response.data).toHaveProperty('details');
      expect(JSON.stringify(response.data.details)).toContain('accessLevel');
    });
  });

  describe('Update Operations with Complex Schema', () => {
    let complexRequirementId: string;

    test('should create complex requirement for update tests', async () => {
      const complexRequirement = createComplexTechnicalRequirement();

      const response = await testContext.httpClient.post(
        '/technical-requirements',
        complexRequirement
      );

      expect(response.status).toBe(201);
      complexRequirementId = response.data._id;
      trackCreatedRequirement(testContext, complexRequirementId);
    });

    test('should update complex requirements with additional fields', async () => {
      const updateData = {
        assumptions: [
          'Updated assumption for testing complex schema updates',
          'Additional assumption to verify array updates work correctly',
        ],
        metadata: {
          targetRelease: 'v2.1.0',
          approved: new Date().toISOString().split('T')[0],
        },
      };

      const response = await testContext.httpClient.patch(
        `/technical-requirements/${complexRequirementId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.assumptions).toHaveLength(2);
      expect(response.data.metadata.targetRelease).toBe('v2.1.0');
      expect(response.data.metadata.approved).toBeDefined();
    });

    test('should update nested complex objects', async () => {
      const updateData = {
        securityAuthentication: {
          oauth2Scopes: [
            {
              scope: 'system/Task.write',
              purpose: 'Create and update system-level tasks for automation',
              userRoles: ['System', 'Integration Service'],
            },
          ],
          roleBasedAccessControls: [
            {
              userRole: 'System Admin',
              controlName: 'Full System Access',
              dataResource: 'All Resources',
              accessLevel: 'Full',
              contextRestrictions: 'System-wide with audit logging',
              requiredScope: 'system/*.cruds',
            },
          ],
        },
      };

      const response = await testContext.httpClient.patch(
        `/technical-requirements/${complexRequirementId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.securityAuthentication.oauth2Scopes).toHaveLength(1);
      expect(response.data.securityAuthentication.oauth2Scopes[0].scope).toBe(
        'system/Task.write'
      );
      expect(
        response.data.securityAuthentication.roleBasedAccessControls[0].userRole
      ).toBe('System Admin');
    });
  });

  describe('Complex Data Retrieval', () => {
    test('should retrieve complex requirement with all fields intact', async () => {
      const complexRequirement = createComplexTechnicalRequirement();

      // Create the requirement
      const createResponse = await testContext.httpClient.post(
        '/technical-requirements',
        complexRequirement
      );
      const createdId = createResponse.data._id;
      trackCreatedRequirement(testContext, createdId);

      // Retrieve the requirement
      const getResponse = await testContext.httpClient.get(
        `/technical-requirements/${createdId}`
      );

      expect(getResponse.status).toBe(200);

      // Verify all complex sections are present and correct
      expect(getResponse.data.assumptions).toEqual(
        complexRequirement.assumptions
      );
      expect(getResponse.data.problemSolutionContext.businessProblem).toBe(
        complexRequirement.problemSolutionContext.businessProblem
      );
      expect(getResponse.data.securityAuthentication.oauth2Scopes).toHaveLength(
        complexRequirement.securityAuthentication.oauth2Scopes.length
      );
      expect(
        getResponse.data.serviceDependencies.internalServices[0].service
      ).toBe(
        complexRequirement.serviceDependencies.internalServices[0].service
      );
      expect(
        getResponse.data.healthcareStandards.fhirResourceMapping[0].fhirResource
      ).toBe(
        complexRequirement.healthcareStandards.fhirResourceMapping[0]
          .fhirResource
      );
      expect(
        getResponse.data.performanceScale.performanceTargets[0].userAction
      ).toBe(
        complexRequirement.performanceScale.performanceTargets[0].userAction
      );
    });
  });
});
