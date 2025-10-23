/**
 * CRUD Tool Factory - Generate MCP tool definitions for CRUD operations
 *
 * This module provides the main factory function for generating
 * standardized CRUD (Create, Read, Update, Delete) tool definitions
 * from JSON schemas.
 */

import { SchemaRegistry } from '../schema-registry/schema-registry';
import type {
  CrudToolsConfig,
  McpToolDefinition,
  ToolInputSchema,
  CrudOperation,
} from '../types/mcp-tool.types';

/**
 * Result of CRUD tool generation
 */
export interface CrudToolsResult {
  tools: McpToolDefinition[];
}

/**
 * Format a resource name for human-readable display
 * Converts snake_case to space-separated words
 *
 * @param resourceName - The snake_case resource name
 * @returns Human-readable format
 * @example formatResourceName('product_requirements') // "product requirements"
 */
function formatResourceName(resourceName: string): string {
  return resourceName.replace(/_/g, ' ');
}

/**
 * Automatically pluralize a resource name
 * Simple pluralization: adds 's' if not already ending in 's'
 *
 * @param resourceName - The singular resource name
 * @returns Pluralized resource name
 * @example pluralize('product_requirement') // "product_requirements"
 */
function pluralize(resourceName: string): string {
  if (resourceName.endsWith('s')) {
    return resourceName;
  }
  return `${resourceName}s`;
}

/**
 * Generate a CREATE tool definition
 */
function generateCreateTool(
  resourceName: string,
  schema: ToolInputSchema
): McpToolDefinition {
  const formattedName = formatResourceName(resourceName);

  return {
    name: `create_${resourceName}`,
    description: `Create a new ${formattedName}`,
    inputSchema: schema,
  };
}

/**
 * Generate a LIST tool definition
 */
function generateListTool(
  resourceName: string,
  resourceNamePlural?: string
): McpToolDefinition {
  const plural = resourceNamePlural || pluralize(resourceName);
  const formattedName = formatResourceName(plural);

  return {
    name: `list_${resourceName}`,
    description: `List all ${formattedName}`,
    inputSchema: {
      type: 'object',
      properties: {},
    },
  };
}

/**
 * Generate a GET tool definition
 */
function generateGetTool(resourceName: string): McpToolDefinition {
  const formattedName = formatResourceName(resourceName);

  return {
    name: `get_${resourceName}`,
    description: `Get ${formattedName} by ID`,
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: `${formattedName} ID`,
        },
      },
      required: ['id'],
    },
  };
}

/**
 * Generate an UPDATE tool definition
 */
function generateUpdateTool(
  resourceName: string,
  schema: ToolInputSchema
): McpToolDefinition {
  const formattedName = formatResourceName(resourceName);

  // Create update schema with optional fields
  const updateSchema: ToolInputSchema = {
    ...schema,
    required: [], // Make all fields optional for updates
  };

  return {
    name: `update_${resourceName}`,
    description: `Update an existing ${formattedName}`,
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: `${formattedName} ID to update`,
        },
        updates: {
          ...updateSchema,
          description: 'Partial updates to apply',
        },
      },
      required: ['id', 'updates'],
    },
  };
}

/**
 * Create CRUD tool definitions from a configuration
 *
 * Generates standardized MCP tool definitions for CRUD operations
 * based on a JSON schema. Supports filtering operations and custom
 * resource name pluralization.
 *
 * @param config - Configuration for CRUD tool generation
 * @returns Promise resolving to generated tools and handlers
 * @throws {SchemaLoadError} If schema fails to load
 *
 * @example
 * ```typescript
 * const result = await createCRUDTools({
 *   resourceName: 'product_requirements',
 *   schemaPath: './schemas/product-requirements.schema.json'
 * });
 *
 * console.log(result.tools); // 4 tool definitions
 * ```
 *
 * @example
 * // With custom plural and filtered operations
 * ```typescript
 * const result = await createCRUDTools({
 *   resourceName: 'business_rule_document',
 *   resourceNamePlural: 'business_rule_documents',
 *   schemaPath: './schemas/business-rules.json',
 *   operations: ['create', 'list']
 * });
 *
 * console.log(result.tools); // Only 2 tools: create and list
 * ```
 */
export async function createCRUDTools(
  config: CrudToolsConfig
): Promise<CrudToolsResult> {
  const { resourceName, resourceNamePlural, schemaPath, operations } = config;

  // Load schema using SchemaRegistry
  const registry = SchemaRegistry.getInstance();
  const schema = await registry.loadSchema(schemaPath);

  // Define which operations to generate
  const operationsToGenerate: CrudOperation[] = operations || [
    'create',
    'list',
    'get',
    'update',
  ];

  // Generate tool definitions for each operation
  const tools: McpToolDefinition[] = [];

  for (const operation of operationsToGenerate) {
    switch (operation) {
      case 'create':
        tools.push(generateCreateTool(resourceName, schema));
        break;
      case 'list':
        tools.push(generateListTool(resourceName, resourceNamePlural));
        break;
      case 'get':
        tools.push(generateGetTool(resourceName));
        break;
      case 'update':
        tools.push(generateUpdateTool(resourceName, schema));
        break;
    }
  }

  return { tools };
}

/**
 * Simple export alias for backwards compatibility
 */
export { createCRUDTools as generateCRUDTools };
