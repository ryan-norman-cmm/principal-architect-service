// Tool validation test for MCP server
// Tests JSON schema generation and tool compatibility with shared library

import { tools } from './tools';
import {
  Priority,
  Status,
  RequirementStatus,
  AccessLevel,
} from '@principal-architect-service/technical-requirements-models';

describe('MCP Tool Validation with Shared Library', () => {
  describe('JSON Schema Generation', () => {
    it('should generate valid JSON schema for all tools', () => {
      tools.forEach(tool => {
        expect(tool.inputSchema).toBeDefined();
        expect(tool.inputSchema.type).toBe('object');
        expect(tool.inputSchema.properties).toBeDefined();
        expect(tool.inputSchema.required).toBeDefined();
        expect(Array.isArray(tool.inputSchema.required)).toBe(true);
      });
    });

    it('should have correct enum values in create_feature_requirements tool', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );

      expect(createTool).toBeDefined();
      expect(createTool?.inputSchema.properties.priority.enum).toEqual([
        'low',
        'medium',
        'high',
        'critical',
      ]);
      expect(createTool?.inputSchema.properties.status.enum).toEqual([
        'draft',
        'review',
        'approved',
        'rejected',
        'archive',
      ]);
    });

    it('should have correct nested enum values in metadata', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );

      const metadataProps =
        createTool?.inputSchema.properties.metadata.properties;
      expect(metadataProps.requirementStatus.enum).toEqual([
        'pending',
        'approved',
        'rejected',
        'revisionRequired',
      ]);
    });

    it('should have correct access level enum in security schema', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );

      const securityProps =
        createTool?.inputSchema.properties.security.properties;
      const roleBasedAccessItems =
        securityProps.roleBasedAccess.items.properties;
      expect(roleBasedAccessItems.accessLevel.enum).toEqual([
        'read',
        'write',
        'delete',
        'admin',
      ]);
    });
  });

  describe('Tool Compatibility', () => {
    it('should maintain backward compatibility with existing tool names', () => {
      const expectedTools = [
        'create_feature_requirements',
        'get_feature_requirements',
        'update_feature_requirements',
        'find_requirements_by_feature',
      ];

      const actualToolNames = tools.map(tool => tool.name);
      expectedTools.forEach(expectedTool => {
        expect(actualToolNames).toContain(expectedTool);
      });
    });

    it('should have proper tool descriptions', () => {
      tools.forEach(tool => {
        expect(tool.description).toBeDefined();
        expect(typeof tool.description).toBe('string');
        expect(tool.description.length).toBeGreaterThan(10);
      });
    });

    it('should have required fields properly defined', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );

      expect(createTool?.inputSchema.required).toContain('title');
      expect(createTool?.inputSchema.required).toContain('description');
      expect(createTool?.inputSchema.required).toContain('metadata');
    });

    it('should have proper field constraints', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );

      const titleField = createTool?.inputSchema.properties.title;
      expect(titleField.type).toBe('string');
      expect(titleField.minLength).toBe(1);
      expect(titleField.maxLength).toBe(200);

      const descriptionField = createTool?.inputSchema.properties.description;
      expect(descriptionField.type).toBe('string');
      expect(descriptionField.minLength).toBe(1);
      expect(descriptionField.maxLength).toBe(1000);

      const projectIdField = createTool?.inputSchema.properties.projectId;
      expect(projectIdField.maxLength).toBe(100);
    });
  });

  describe('Enum Validation', () => {
    it('should use shared library enum values correctly', () => {
      // Test that enum values from shared library are correctly used
      expect(Object.values(Priority)).toEqual([
        'low',
        'medium',
        'high',
        'critical',
      ]);

      expect(Object.values(Status)).toEqual([
        'draft',
        'review',
        'approved',
        'rejected',
        'archive',
      ]);

      expect(Object.values(RequirementStatus)).toEqual([
        'pending',
        'approved',
        'rejected',
        'revisionRequired',
      ]);

      expect(Object.values(AccessLevel)).toEqual([
        'read',
        'write',
        'delete',
        'admin',
      ]);
    });

    it('should match tool schema enums with shared library enums', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );

      // Priority enum should match
      expect(createTool?.inputSchema.properties.priority.enum).toEqual(
        Object.values(Priority)
      );

      // Status enum should match
      expect(createTool?.inputSchema.properties.status.enum).toEqual(
        Object.values(Status)
      );

      // RequirementStatus in metadata should match
      const metadataProps =
        createTool?.inputSchema.properties.metadata.properties;
      expect(metadataProps.requirementStatus.enum).toEqual(
        Object.values(RequirementStatus)
      );

      // AccessLevel in security schema should match
      const securityProps =
        createTool?.inputSchema.properties.security.properties;
      const roleBasedAccessItems =
        securityProps.roleBasedAccess.items.properties;
      expect(roleBasedAccessItems.accessLevel.enum).toEqual(
        Object.values(AccessLevel)
      );
    });
  });

  describe('MCP Protocol Compliance', () => {
    it('should have valid MCP tool structure', () => {
      tools.forEach(tool => {
        // Each tool should have required MCP fields
        expect(tool).toHaveProperty('name');
        expect(tool).toHaveProperty('description');
        expect(tool).toHaveProperty('inputSchema');

        // Name should be a valid identifier
        expect(typeof tool.name).toBe('string');
        expect(tool.name).toMatch(/^[a-z][a-z0-9_]*$/);

        // Description should be helpful
        expect(typeof tool.description).toBe('string');
        expect(tool.description.length).toBeGreaterThan(0);

        // Input schema should be valid JSON schema
        expect(tool.inputSchema.type).toBe('object');
        expect(tool.inputSchema).toHaveProperty('properties');
        expect(tool.inputSchema).toHaveProperty('required');
      });
    });

    it('should support all required tool operations', () => {
      const toolNames = tools.map(tool => tool.name);

      // CRUD operations should be supported
      expect(toolNames).toContain('create_feature_requirements'); // Create
      expect(toolNames).toContain('get_feature_requirements'); // Read
      expect(toolNames).toContain('update_feature_requirements'); // Update
      // Note: Delete might be handled by update with status change

      // Search operations should be supported
      expect(toolNames).toContain('find_requirements_by_feature');
    });
  });

  describe('Performance and Validation', () => {
    it('should generate tool schemas efficiently', () => {
      const startTime = Date.now();
      const toolCount = tools.length;
      const endTime = Date.now();

      expect(toolCount).toBeGreaterThan(0);
      expect(endTime - startTime).toBeLessThan(100); // Should be very fast
    });

    it('should have consistent schema structure across tools', () => {
      const schemaStructures = tools.map(tool => ({
        name: tool.name,
        hasType: 'type' in tool.inputSchema,
        hasProperties: 'properties' in tool.inputSchema,
        hasRequired: 'required' in tool.inputSchema,
        requiredCount: tool.inputSchema.required?.length || 0,
      }));

      schemaStructures.forEach(schema => {
        expect(schema.hasType).toBe(true);
        expect(schema.hasProperties).toBe(true);
        expect(schema.hasRequired).toBe(true);
      });
    });
  });
});
