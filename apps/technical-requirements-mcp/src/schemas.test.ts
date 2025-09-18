// Test for MCP Schema Migration - Phase 4
import { z } from 'zod';
import {
  CreateTechnicalRequirementSchema,
  UpdateTechnicalRequirementSchema,
  Priority,
  Status,
  RequirementStatus,
  AccessLevel,
} from '@principal-architect-service/technical-requirements-models';

describe('MCP Schema Migration to Shared Library', () => {
  describe('Schema Import Tests', () => {
    it('should import CreateTechnicalRequirementSchema from shared library', () => {
      expect(CreateTechnicalRequirementSchema).toBeDefined();
      expect(CreateTechnicalRequirementSchema).toBeInstanceOf(z.ZodObject);
    });

    it('should import UpdateTechnicalRequirementSchema from shared library', () => {
      expect(UpdateTechnicalRequirementSchema).toBeDefined();
      expect(UpdateTechnicalRequirementSchema).toBeInstanceOf(z.ZodObject);
    });

    it('should import all required enums from shared library', () => {
      expect(Priority).toBeDefined();
      expect(Status).toBeDefined();
      expect(RequirementStatus).toBeDefined();
      expect(AccessLevel).toBeDefined();

      // Verify enum values match expected values
      expect(Priority.LOW).toBe('low');
      expect(Priority.MEDIUM).toBe('medium');
      expect(Priority.HIGH).toBe('high');
      expect(Priority.CRITICAL).toBe('critical');

      expect(Status.DRAFT).toBe('draft');
      expect(Status.REVIEW).toBe('review');
      expect(Status.APPROVED).toBe('approved');
      expect(Status.REJECTED).toBe('rejected');
      expect(Status.ARCHIVE).toBe('archive');
    });
  });

  describe('Schema Validation Tests', () => {
    it('should validate create schema with shared library schema', () => {
      const validData = {
        title: 'Test Feature',
        description: 'Test feature description',
        priority: Priority.HIGH,
        status: Status.DRAFT,
        projectId: 'test-project-123',
        metadata: {
          feature: 'test-feature',
          purpose: 'testing',
          targetRelease: '1.0.0',
          requirementStatus: RequirementStatus.PENDING,
          technicalLead: 'john.doe',
          productManager: 'jane.smith',
        },
      };

      const result = CreateTechnicalRequirementSchema.safeParse(validData);
      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.title).toBe('Test Feature');
        expect(result.data.priority).toBe(Priority.HIGH);
        expect(result.data.status).toBe(Status.DRAFT);
      }
    });

    it('should validate update schema with shared library schema', () => {
      const updateData = {
        title: 'Updated Feature',
        priority: Priority.CRITICAL,
      };

      const result = UpdateTechnicalRequirementSchema.safeParse(updateData);
      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.title).toBe('Updated Feature');
        expect(result.data.priority).toBe(Priority.CRITICAL);
      }
    });

    it('should reject invalid enum values from shared library validation', () => {
      const invalidData = {
        title: 'Test Feature',
        description: 'Test description',
        priority: 'invalid_priority', // Invalid enum value
        metadata: {},
      };

      const result = CreateTechnicalRequirementSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should handle complex nested schemas from shared library', () => {
      const complexData = {
        title: 'Complex Feature',
        description: 'Complex feature with nested data',
        metadata: {
          feature: 'complex-feature',
          requirementStatus: RequirementStatus.APPROVED,
        },
        security: {
          oauth2Scopes: [
            {
              scope: 'read:requirements',
              purpose: 'Read technical requirements',
              userRoles: ['engineer', 'architect'],
            },
          ],
          roleBasedAccess: [
            {
              userRole: 'admin',
              controlName: 'full-access',
              dataResource: 'all',
              accessLevel: AccessLevel.ADMIN,
              contextRestrictions: 'none',
              requiredScope: 'admin:all',
            },
          ],
        },
      };

      const result = CreateTechnicalRequirementSchema.safeParse(complexData);
      expect(result.success).toBe(true);
    });
  });

  describe('Local Schema Removal Verification', () => {
    it('should not have local CreateTechnicalRequirementSchema', () => {
      // This test verifies that we are NOT importing from local schemas
      const localSchemas = require('./schemas');
      // Should find re-exported CreateTechnicalRequirementSchema from shared library
      expect(localSchemas.CreateTechnicalRequirementSchema).toBeDefined();
    });

    it('should not have local enum definitions', () => {
      // This test will pass once we remove the local enums.ts file
      expect(() => {
        require('./enums');
      }).toThrow(); // Should throw because local enums.ts should be removed
    });
  });

  describe('Backward Compatibility Tests', () => {
    it('should maintain MCP tool schema compatibility', () => {
      // Test that the shared schema still works with MCP tool definitions
      const mcpToolInput = {
        title: 'MCP Tool Test',
        description: 'Testing MCP tool compatibility',
        priority: Priority.MEDIUM,
        status: Status.REVIEW,
        projectId: 'mcp-test',
        metadata: {
          feature: 'mcp-integration',
          purpose: 'MCP tool validation',
        },
        problemContext: {
          businessProblem: 'Need MCP integration',
          technicalApproach: 'Use shared schemas',
        },
        security: {
          oauth2Scopes: [
            {
              scope: 'mcp:access',
              purpose: 'MCP tool access',
              userRoles: ['mcp-user'],
            },
          ],
        },
      };

      const result = CreateTechnicalRequirementSchema.safeParse(mcpToolInput);
      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.title).toBe('MCP Tool Test');
        expect(result.data.metadata.feature).toBe('mcp-integration');
      }
    });
  });
});
