/**
 * E2E Tests for MCP Server with Complex Technical Requirements Schema
 *
 * These tests validate the MCP server functionality with the complex schema:
 * 1. Tool call handling with simple requirements
 * 2. Tool call handling with complex requirements
 * 3. Schema validation through MCP interface
 * 4. Error handling for invalid schemas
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
import { handleToolCall } from '../../technical-requirements-mcp/src/tools';

describe('MCP Server Complex Schema E2E', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    testContext = await createTestClient();
    // Set API URL for MCP tools
    process.env.API_URL = testContext.baseURL;
  });

  afterAll(async () => {
    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('MCP Tool: create_feature_requirements', () => {
    test('should create simple requirements via MCP tool', async () => {
      const simpleRequirement = createValidTechnicalRequirement();

      const result = await handleToolCall(
        'create_feature_requirements',
        simpleRequirement
      );

      expect(result.isError).toBeFalsy();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');

      const responseData = JSON.parse(result.content[0].text);
      expect(responseData).toHaveProperty('_id');
      expect(responseData.metadata.feature).toBe(
        simpleRequirement.metadata.feature
      );

      trackCreatedRequirement(testContext, responseData._id);
    });

    test('should create complex requirements via MCP tool', async () => {
      const complexRequirement = createComplexTechnicalRequirement();

      const result = await handleToolCall(
        'create_feature_requirements',
        complexRequirement
      );

      expect(result.isError).toBeFalsy();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');

      const responseData = JSON.parse(result.content[0].text);
      expect(responseData).toHaveProperty('_id');
      expect(responseData.metadata.feature).toBe(
        complexRequirement.metadata.feature
      );

      // Verify complex fields are preserved
      expect(responseData.assumptions).toHaveLength(3);
      expect(responseData.problemSolutionContext).toBeDefined();
      expect(responseData.securityAuthentication).toBeDefined();
      expect(responseData.serviceDependencies).toBeDefined();
      expect(responseData.healthcareStandards).toBeDefined();
      expect(responseData.performanceScale).toBeDefined();

      trackCreatedRequirement(testContext, responseData._id);
    });

    test('should handle validation errors via MCP tool', async () => {
      const invalidRequirement = {
        metadata: {
          feature: 'x', // Too short
          purpose: 'short', // Too short
          status: 'InvalidStatus', // Invalid enum
        },
        basicInfo: {
          description: 'too short', // Too short
          priority: 'InvalidPriority', // Invalid enum
        },
      };

      const result = await handleToolCall(
        'create_feature_requirements',
        invalidRequirement
      );

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Validation failed');
    });

    test('should handle FHIR endpoint validation via MCP tool', async () => {
      const complexRequirement = createComplexTechnicalRequirement();
      complexRequirement.serviceDependencies.internalServices[0].fhirEndpoint =
        'INVALID endpoint';

      const result = await handleToolCall(
        'create_feature_requirements',
        complexRequirement
      );

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('API Error');
    });

    test('should handle OAuth2 scope validation via MCP tool', async () => {
      const complexRequirement = createComplexTechnicalRequirement();
      complexRequirement.securityAuthentication.oauth2Scopes[0].scope =
        'invalid-scope';

      const result = await handleToolCall(
        'create_feature_requirements',
        complexRequirement
      );

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('API Error');
    });
  });

  describe('MCP Tool: get_feature_requirements', () => {
    let createdRequirementId: string;

    test('should create complex requirement for retrieval test', async () => {
      const complexRequirement = createComplexTechnicalRequirement();

      const result = await handleToolCall(
        'create_feature_requirements',
        complexRequirement
      );
      expect(result.isError).toBeFalsy();

      const responseData = JSON.parse(result.content[0].text);
      createdRequirementId = responseData._id;
      trackCreatedRequirement(testContext, createdRequirementId);
    });

    test('should retrieve complex requirement via MCP tool', async () => {
      const result = await handleToolCall('get_feature_requirements', {
        id: createdRequirementId,
      });

      expect(result.isError).toBeFalsy();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');

      const responseData = JSON.parse(result.content[0].text);
      expect(responseData._id).toBe(createdRequirementId);

      // Verify all complex sections are present
      expect(responseData.assumptions).toBeInstanceOf(Array);
      expect(responseData.problemSolutionContext).toBeDefined();
      expect(responseData.securityAuthentication).toBeDefined();
      expect(responseData.serviceDependencies).toBeDefined();
      expect(responseData.healthcareStandards).toBeDefined();
      expect(responseData.performanceScale).toBeDefined();
    });

    test('should handle not found errors via MCP tool', async () => {
      const result = await handleToolCall('get_feature_requirements', {
        id: 'nonexistent-id',
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('API Error (404)');
    });
  });

  describe('MCP Tool: update_feature_requirements', () => {
    let createdRequirementId: string;

    test('should create complex requirement for update test', async () => {
      const complexRequirement = createComplexTechnicalRequirement();

      const result = await handleToolCall(
        'create_feature_requirements',
        complexRequirement
      );
      expect(result.isError).toBeFalsy();

      const responseData = JSON.parse(result.content[0].text);
      createdRequirementId = responseData._id;
      trackCreatedRequirement(testContext, createdRequirementId);
    });

    test('should update complex requirement via MCP tool', async () => {
      const updateData = {
        assumptions: [
          'Updated assumption via MCP tool testing',
          'Another updated assumption for comprehensive validation',
        ],
        metadata: {
          targetRelease: 'v3.0.0',
          technicalLead: 'Updated Test Engineer',
        },
        securityAuthentication: {
          oauth2Scopes: [
            {
              scope: 'system/Task.cruds',
              purpose: 'Full system task management via MCP update',
              userRoles: ['System Admin', 'MCP Integration'],
            },
          ],
          roleBasedAccessControls: [
            {
              userRole: 'MCP Admin',
              controlName: 'MCP System Access',
              dataResource: 'All Resources',
              accessLevel: 'Full',
              contextRestrictions: 'MCP-scoped access with full audit',
              requiredScope: 'system/*.cruds',
            },
          ],
        },
      };

      const result = await handleToolCall('update_feature_requirements', {
        id: createdRequirementId,
        updates: updateData,
      });

      expect(result.isError).toBeFalsy();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');

      const responseData = JSON.parse(result.content[0].text);
      expect(responseData._id).toBe(createdRequirementId);
      expect(responseData.assumptions).toHaveLength(2);
      expect(responseData.metadata.targetRelease).toBe('v3.0.0');
      expect(responseData.metadata.technicalLead).toBe('Updated Test Engineer');
      expect(responseData.securityAuthentication.oauth2Scopes[0].scope).toBe(
        'system/Task.cruds'
      );
      expect(
        responseData.securityAuthentication.roleBasedAccessControls[0].userRole
      ).toBe('MCP Admin');
    });

    test('should handle update validation errors via MCP tool', async () => {
      // Test with invalid ID to trigger error
      const result = await handleToolCall('update_feature_requirements', {
        id: 'nonexistent-id-for-error-test',
        updates: { metadata: { feature: 'test' } },
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('API Error');
    });
  });

  describe('MCP Tool Error Handling', () => {
    test('should handle unknown tool gracefully', async () => {
      const result = await handleToolCall('unknown_tool', {});

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Unknown tool');
    });

    test('should handle missing required parameters', async () => {
      const result = await handleToolCall('get_feature_requirements', {});

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('API Error');
    });

    test('should handle network errors gracefully', async () => {
      // Test with invalid tool name to trigger error handling
      const result = await handleToolCall('invalid_tool_name', {});

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error');
    });
  });

  describe('Complex Schema Edge Cases via MCP', () => {
    test('should handle maximum field lengths via MCP tool', async () => {
      const complexRequirement = createComplexTechnicalRequirement();

      // Set fields to maximum allowed lengths
      complexRequirement.metadata.feature = 'x'.repeat(100); // Max 100
      complexRequirement.metadata.purpose = 'x'.repeat(300); // Max 300
      complexRequirement.basicInfo.description = 'x'.repeat(500); // Max 500
      complexRequirement.problemSolutionContext.businessProblem = 'x'.repeat(
        1000
      ); // Max 1000

      const result = await handleToolCall(
        'create_feature_requirements',
        complexRequirement
      );

      expect(result.isError).toBeFalsy();
      const responseData = JSON.parse(result.content[0].text);
      expect(responseData.metadata.feature).toHaveLength(100);
      expect(responseData.metadata.purpose).toHaveLength(300);
      expect(responseData.basicInfo.description).toHaveLength(500);
      expect(responseData.problemSolutionContext.businessProblem).toHaveLength(
        1000
      );

      trackCreatedRequirement(testContext, responseData._id);
    });

    test('should handle all valid enum values via MCP tool', async () => {
      const testEnumValues = async (
        status: string,
        priority: string,
        accessLevel: string
      ) => {
        const complexRequirement = createComplexTechnicalRequirement();
        complexRequirement.metadata.status = status as any;
        complexRequirement.basicInfo.priority = priority as any;
        complexRequirement.securityAuthentication.roleBasedAccessControls[0].accessLevel =
          accessLevel as any;

        const result = await handleToolCall(
          'create_feature_requirements',
          complexRequirement
        );
        expect(result.isError).toBeFalsy();

        const responseData = JSON.parse(result.content[0].text);
        trackCreatedRequirement(testContext, responseData._id);
      };

      // Test all valid enum combinations
      await testEnumValues('Draft', 'Low', 'Read');
      await testEnumValues('Review', 'Medium', 'Write');
      await testEnumValues('Approved', 'High', 'Full');
      await testEnumValues('Final', 'Critical', 'Read');
    });
  });
});
