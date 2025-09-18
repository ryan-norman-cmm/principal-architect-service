// Functional test for MCP server with shared schemas
// This test validates that the MCP server works correctly with shared library schemas

import { CreateTechnicalRequirementSchema } from './schemas';
import {
  Priority,
  Status,
  RequirementStatus,
  AccessLevel,
} from '@principal-architect-service/technical-requirements-models';
import { tools } from './tools';

describe('MCP Server Functional Tests with Shared Schemas', () => {
  describe('Schema Validation', () => {
    it('should validate create technical requirement data using shared schema', () => {
      const validData = {
        title: 'Test Feature Implementation',
        description: 'Implement a new test feature for the application',
        priority: Priority.HIGH,
        status: Status.DRAFT,
        projectId: 'test-project-123',
        metadata: {
          feature: 'test-feature',
          purpose: 'Integration testing',
          targetRelease: '2025.1',
          requirementStatus: RequirementStatus.PENDING,
          technicalLead: 'john.doe@example.com',
          productManager: 'jane.smith@example.com',
        },
        problemContext: {
          businessProblem: 'Need to validate shared schema integration',
          technicalApproach: 'Use shared technical requirements models',
          keyChallenges: 'Ensuring compatibility across MCP and API layers',
          solutionArchitecture: 'Centralized schema library with Zod validation',
        },
        security: {
          oauth2Scopes: [
            {
              scope: 'read:technical-requirements',
              purpose: 'Read access to technical requirements',
              userRoles: ['engineer', 'architect', 'product-manager'],
            },
          ],
          roleBasedAccess: [
            {
              userRole: 'technical-lead',
              controlName: 'requirement-management',
              dataResource: 'technical-requirements',
              accessLevel: AccessLevel.WRITE,
              contextRestrictions: 'project-specific',
              requiredScope: 'write:technical-requirements',
            },
          ],
        },
      };

      const result = CreateTechnicalRequirementSchema.safeParse(validData);
      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.title).toBe('Test Feature Implementation');
        expect(result.data.priority).toBe(Priority.HIGH);
        expect(result.data.status).toBe(Status.DRAFT);
        expect(result.data.metadata.requirementStatus).toBe(
          RequirementStatus.PENDING
        );
        expect(result.data.security?.roleBasedAccess?.[0]?.accessLevel).toBe(
          AccessLevel.WRITE
        );
      }
    });

    it('should reject invalid data with appropriate error messages', () => {
      const invalidData = {
        title: '', // Empty title should fail
        description: 'Valid description',
        priority: 'invalid_priority', // Invalid enum value
        metadata: {}, // Missing required metadata fields
      };

      const result = CreateTechnicalRequirementSchema.safeParse(invalidData);
      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues.length).toBeGreaterThan(0);
        // Should have validation errors for title and priority
        const titleError = result.error.issues.find(
          issue => issue.path.includes('title')
        );
        expect(titleError).toBeDefined();
      }
    });
  });

  describe('Tool Definition Validation', () => {
    it('should have all expected MCP tools defined', () => {
      expect(tools).toBeDefined();
      expect(Array.isArray(tools)).toBe(true);
      expect(tools.length).toBeGreaterThan(0);

      const toolNames = tools.map(tool => tool.name);
      expect(toolNames).toContain('create_feature_requirements');
      expect(toolNames).toContain('get_feature_requirements');
      expect(toolNames).toContain('update_feature_requirements');
      expect(toolNames).toContain('find_requirements_by_feature');
    });

    it('should use shared library enum values in tool schemas', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );
      expect(createTool).toBeDefined();
      expect(createTool?.inputSchema.properties.priority.enum).toEqual(
        Object.values(Priority)
      );
      expect(createTool?.inputSchema.properties.status.enum).toEqual(
        Object.values(Status)
      );

      // Check that nested enum values are also from shared library
      const metadataProperties =
        createTool?.inputSchema.properties.metadata.properties;
      expect(
        metadataProperties.requirementStatus.enum
      ).toEqual(Object.values(RequirementStatus));

      const securityProperties =
        createTool?.inputSchema.properties.security.properties;
      const roleBasedAccessProperties =
        securityProperties.roleBasedAccess.items.properties;
      expect(
        roleBasedAccessProperties.accessLevel.enum
      ).toEqual(Object.values(AccessLevel));
    });
  });

  describe('Tool Handler Integration', () => {
    // Mock axios for testing without actual API calls
    const mockAxios = {
      post: jest.fn(),
      get: jest.fn(),
      patch: jest.fn(),
    };

    beforeEach(() => {
      jest.resetAllMocks();
      // Mock successful API responses
      mockAxios.post.mockResolvedValue({
        data: {
          id: 'test-req-123',
          title: 'Test Feature',
          status: Status.DRAFT,
          priority: Priority.HIGH,
        },
      });
      mockAxios.get.mockResolvedValue({
        data: {
          id: 'test-req-123',
          title: 'Test Feature',
          status: Status.APPROVED,
        },
      });
      mockAxios.patch.mockResolvedValue({
        data: {
          id: 'test-req-123',
          title: 'Updated Feature',
          status: Status.APPROVED,
        },
      });
    });

    it('should handle create_feature_requirements with shared schema validation', async () => {
      const validInput = {
        title: 'Test MCP Feature',
        description: 'Testing MCP integration with shared schemas',
        priority: Priority.MEDIUM,
        status: Status.REVIEW,
        metadata: {
          feature: 'mcp-integration',
          purpose: 'Validation testing',
          requirementStatus: RequirementStatus.APPROVED,
        },
      };

      // Test that the schema validation works before the tool call
      const schemaResult = CreateTechnicalRequirementSchema.safeParse(
        validInput
      );
      expect(schemaResult.success).toBe(true);

      // Note: Actual tool call testing would require mocking axios
      // For now, we verify that the schema validation passes
      if (schemaResult.success) {
        expect(schemaResult.data.priority).toBe(Priority.MEDIUM);
        expect(schemaResult.data.status).toBe(Status.REVIEW);
        expect(schemaResult.data.metadata.requirementStatus).toBe(
          RequirementStatus.APPROVED
        );
      }
    });

    it('should reject tool calls with invalid enum values', async () => {
      const invalidInput = {
        title: 'Test Feature',
        description: 'Valid description',
        priority: 'invalid_priority_value',
        status: 'invalid_status_value',
        metadata: {
          requirementStatus: 'invalid_requirement_status',
        },
      };

      const schemaResult = CreateTechnicalRequirementSchema.safeParse(
        invalidInput
      );
      expect(schemaResult.success).toBe(false);

      if (!schemaResult.success) {
        const errors = schemaResult.error.issues;
        expect(errors.some(error => error.path.includes('priority'))).toBe(
          true
        );
        expect(errors.some(error => error.path.includes('status'))).toBe(true);
      }
    });
  });

  describe('Backward Compatibility', () => {
    it('should maintain compatibility with existing MCP tool interface', () => {
      // Verify that the tools structure hasn't changed
      tools.forEach(tool => {
        expect(tool).toHaveProperty('name');
        expect(tool).toHaveProperty('description');
        expect(tool).toHaveProperty('inputSchema');
        expect(tool.inputSchema).toHaveProperty('type');
        expect(tool.inputSchema).toHaveProperty('properties');
        expect(tool.inputSchema).toHaveProperty('required');
      });
    });

    it('should export same schema functions for backward compatibility', () => {
      expect(CreateTechnicalRequirementSchema).toBeDefined();
      expect(typeof CreateTechnicalRequirementSchema.parse).toBe('function');
      expect(typeof CreateTechnicalRequirementSchema.safeParse).toBe(
        'function'
      );
    });
  });

  describe('Schema Migration Validation', () => {
    it('should validate that local enums are no longer accessible', () => {
      // This test ensures we successfully removed local enum definitions
      expect(() => {
         
        require('./enums');
      }).toThrow();
    });

    it('should confirm all enums come from shared library', () => {
      // Validate enum values match shared library
      expect(Priority.LOW).toBe('low');
      expect(Priority.MEDIUM).toBe('medium');
      expect(Priority.HIGH).toBe('high');
      expect(Priority.CRITICAL).toBe('critical');

      expect(Status.DRAFT).toBe('draft');
      expect(Status.REVIEW).toBe('review');
      expect(Status.APPROVED).toBe('approved');
      expect(Status.REJECTED).toBe('rejected');
      expect(Status.ARCHIVE).toBe('archive');

      expect(RequirementStatus.PENDING).toBe('pending');
      expect(RequirementStatus.APPROVED).toBe('approved');
      expect(RequirementStatus.REJECTED).toBe('rejected');
      expect(RequirementStatus.REVISION_REQUIRED).toBe('revisionRequired');

      expect(AccessLevel.READ).toBe('read');
      expect(AccessLevel.WRITE).toBe('write');
      expect(AccessLevel.DELETE).toBe('delete');
      expect(AccessLevel.ADMIN).toBe('admin');
    });
  });
});
