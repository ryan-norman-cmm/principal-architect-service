import { describe, it, expect } from 'vitest';
import type {
  McpToolDefinition,
  CrudOperation,
  ToolInputSchema,
  ToolHandler,
  ToolHandlerResponse,
} from './mcp-tool.types';

describe('MCP Tool Types', () => {
  describe('McpToolDefinition', () => {
    it('should define a valid create tool', () => {
      const createTool: McpToolDefinition = {
        name: 'create_product_requirements',
        description: 'Create a new product requirements document',
        inputSchema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
          },
          required: ['name'],
        },
      };

      expect(createTool.name).toBe('create_product_requirements');
      expect(createTool.inputSchema.type).toBe('object');
      expect(createTool.inputSchema.required).toContain('name');
    });

    it('should define a valid list tool', () => {
      const listTool: McpToolDefinition = {
        name: 'list_product_requirements',
        description: 'List all product requirements',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      };

      expect(listTool.name).toBe('list_product_requirements');
      expect(listTool.inputSchema.properties).toEqual({});
    });

    it('should define a valid get tool', () => {
      const getTool: McpToolDefinition = {
        name: 'get_product_requirements',
        description: 'Get product requirements by ID',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Product requirements ID' },
          },
          required: ['id'],
        },
      };

      expect(getTool.name).toBe('get_product_requirements');
      expect(getTool.inputSchema.required).toContain('id');
    });

    it('should define a valid update tool', () => {
      const updateTool: McpToolDefinition = {
        name: 'update_product_requirements',
        description: 'Update product requirements',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            updates: { type: 'object' },
          },
          required: ['id', 'updates'],
        },
      };

      expect(updateTool.name).toBe('update_product_requirements');
      expect(updateTool.inputSchema.required).toContain('id');
      expect(updateTool.inputSchema.required).toContain('updates');
    });
  });

  describe('CrudOperation', () => {
    it('should accept valid CRUD operations', () => {
      const operations: CrudOperation[] = ['create', 'list', 'get', 'update'];

      expect(operations).toHaveLength(4);
      expect(operations).toContain('create');
      expect(operations).toContain('list');
      expect(operations).toContain('get');
      expect(operations).toContain('update');
    });
  });

  describe('ToolHandler', () => {
    it('should define a valid tool handler', async () => {
      const handler: ToolHandler = async (args: Record<string, unknown>) => {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, data: args }),
            },
          ],
        };
      };

      const result = await handler({ id: '123' });

      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(JSON.parse(result.content[0].text)).toEqual({
        success: true,
        data: { id: '123' },
      });
    });

    it('should handle errors in tool handler', async () => {
      const handler: ToolHandler = async () => {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: 'Not found' }),
            },
          ],
          isError: true,
        };
      };

      const result = await handler({});

      expect(result.isError).toBe(true);
      expect(JSON.parse(result.content[0].text)).toEqual({
        error: 'Not found',
      });
    });
  });

  describe('ToolInputSchema', () => {
    it('should support complex nested schemas', () => {
      const schema: ToolInputSchema = {
        type: 'object',
        properties: {
          metadata: {
            type: 'object',
            properties: {
              version: { type: 'string' },
              author: { type: 'string' },
            },
            required: ['version'],
          },
          features: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['metadata'],
      };

      expect(schema.properties.metadata).toBeDefined();
      expect(schema.properties.features).toBeDefined();
      expect(schema.required).toContain('metadata');
    });

    it('should support JSON Schema Draft 7 properties', () => {
      const schema: ToolInputSchema = {
        type: 'object',
        $schema: 'http://json-schema.org/draft-07/schema#',
        title: 'Test Schema',
        description: 'A test schema',
        properties: {
          name: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
          },
        },
      };

      expect(schema.$schema).toBe('http://json-schema.org/draft-07/schema#');
      expect(schema.title).toBe('Test Schema');
      expect(schema.properties.name.minLength).toBe(1);
    });
  });

  describe('ToolHandlerResponse', () => {
    it('should create a success response', () => {
      const response: ToolHandlerResponse = {
        content: [
          {
            type: 'text',
            text: 'Operation successful',
          },
        ],
      };

      expect(response.content[0].text).toBe('Operation successful');
      expect(response.isError).toBeUndefined();
    });

    it('should create an error response', () => {
      const response: ToolHandlerResponse = {
        content: [
          {
            type: 'text',
            text: 'Operation failed',
          },
        ],
        isError: true,
      };

      expect(response.isError).toBe(true);
      expect(response.content[0].text).toBe('Operation failed');
    });
  });
});
