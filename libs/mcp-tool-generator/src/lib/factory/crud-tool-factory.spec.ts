import { describe, it, expect } from 'vitest';
import { createCRUDTools } from './crud-tool-factory';
import type { ToolInputSchema } from '../types/mcp-tool.types';

describe('CrudToolFactory', () => {
  const mockSchema: ToolInputSchema = {
    type: 'object',
    properties: {
      name: { type: 'string' },
      description: { type: 'string' },
    },
    required: ['name'],
  };

  describe('createCRUDTools', () => {
    it('should generate all 4 CRUD tool definitions', async () => {
      const config = {
        resourceName: 'product_requirements',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);

      expect(result.tools).toHaveLength(4);
      expect(result.tools[0].name).toBe('create_product_requirements');
      expect(result.tools[1].name).toBe('list_product_requirements');
      expect(result.tools[2].name).toBe('get_product_requirements');
      expect(result.tools[3].name).toBe('update_product_requirements');
    });

    it('should generate create tool with full schema', async () => {
      const config = {
        resourceName: 'product_requirements',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);
      const createTool = result.tools.find(t => t.name.startsWith('create_'));

      expect(createTool).toBeDefined();
      expect(createTool?.description).toContain('Create');
      expect(createTool?.description).toContain('product requirements');
      expect(createTool?.inputSchema).toEqual(mockSchema);
    });

    it('should generate list tool with empty schema', async () => {
      const config = {
        resourceName: 'product_requirements',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);
      const listTool = result.tools.find(t => t.name.startsWith('list_'));

      expect(listTool).toBeDefined();
      expect(listTool?.description).toContain('List all');
      expect(listTool?.inputSchema.type).toBe('object');
      expect(listTool?.inputSchema.properties).toEqual({});
    });

    it('should generate get tool with id parameter', async () => {
      const config = {
        resourceName: 'product_requirements',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);
      const getTool = result.tools.find(t => t.name.startsWith('get_'));

      expect(getTool).toBeDefined();
      expect(getTool?.description).toContain('Get');
      expect(getTool?.description).toContain('by ID');
      expect(getTool?.inputSchema.required).toContain('id');
      expect(getTool?.inputSchema.properties?.id).toBeDefined();
    });

    it('should generate update tool with id and updates parameters', async () => {
      const config = {
        resourceName: 'product_requirements',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);
      const updateTool = result.tools.find(t => t.name.startsWith('update_'));

      expect(updateTool).toBeDefined();
      expect(updateTool?.description).toContain('Update');
      expect(updateTool?.inputSchema.required).toContain('id');
      expect(updateTool?.inputSchema.required).toContain('updates');
      expect(updateTool?.inputSchema.properties?.id).toBeDefined();
      expect(updateTool?.inputSchema.properties?.updates).toBeDefined();
    });

    it('should support custom resource name plural', async () => {
      const config = {
        resourceName: 'business_rule_document',
        resourceNamePlural: 'business_rule_documents',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);
      const listTool = result.tools.find(t => t.name.startsWith('list_'));

      expect(listTool?.description).toContain('business rule documents');
    });

    it('should use automatic pluralization when not provided', async () => {
      const config = {
        resourceName: 'product_requirement',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);
      const listTool = result.tools.find(t => t.name.startsWith('list_'));

      expect(listTool?.description).toContain('product requirements');
    });

    it('should support filtering operations', async () => {
      const config = {
        resourceName: 'product_requirements',
        schema: mockSchema,
        operations: ['create', 'get'] as const,
      };

      const result = await createCRUDTools(config);

      expect(result.tools).toHaveLength(2);
      expect(result.tools.map(t => t.name)).toEqual([
        'create_product_requirements',
        'get_product_requirements',
      ]);
    });

    it('should handle schema with nested properties', async () => {
      const complexSchema: ToolInputSchema = {
        type: 'object',
        properties: {
          metadata: {
            type: 'object',
            properties: {
              version: { type: 'string' },
            },
          },
        },
      };

      const config = {
        resourceName: 'complex_resource',
        schema: complexSchema,
      };

      const result = await createCRUDTools(config);
      const createTool = result.tools.find(t => t.name.startsWith('create_'));

      expect(createTool?.inputSchema).toEqual(complexSchema);
    });

    it('should format resource names for human-readable descriptions', async () => {
      const config = {
        resourceName: 'technical_estimates',
        schema: mockSchema,
      };

      const result = await createCRUDTools(config);
      const createTool = result.tools.find(t => t.name.startsWith('create_'));

      expect(createTool?.description).toContain('technical estimates');
      expect(createTool?.description).not.toContain('technical_estimates');
    });
  });
});
