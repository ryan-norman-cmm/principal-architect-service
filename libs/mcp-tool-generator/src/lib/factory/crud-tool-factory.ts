/**
 * CRUD Tool Factory - Generate MCP tool definitions for CRUD operations
 *
 * This module provides the main factory function for generating
 * standardized CRUD (Create, Read, Update, Delete) tool definitions
 * from JSON schemas.
 */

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
  schema: ToolInputSchema,
  isMinimalSchema = false
): McpToolDefinition {
  const formattedName = formatResourceName(resourceName);

  // Extract required fields from schema for description
  const requiredFields = schema.required || [];
  const requiredFieldsStr =
    requiredFields.length > 0
      ? ` Required fields: ${requiredFields.join(', ')}.`
      : '';

  // Add guidance about using update for additional details if using minimal schema
  const updateGuidance = isMinimalSchema
    ? ` This creates a ${formattedName} with basic information only. Use the update tool to add detailed requirements, integrations, workflows, and other comprehensive information after creation.`
    : '';

  return {
    name: `create_${resourceName}`,
    description: `Create a new ${formattedName} with the specified properties.${requiredFieldsStr} Returns the created ${formattedName} with generated ID and timestamps.${updateGuidance}`,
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

  // Get list of available fields for the description
  const availableFields = schema.properties
    ? Object.keys(schema.properties)
    : [];
  const fieldsStr =
    availableFields.length > 0
      ? ` Available fields to update: ${availableFields.join(', ')}.`
      : '';

  return {
    name: `update_${resourceName}`,
    description: `Update an existing ${formattedName} by ID with partial changes. Only provide the fields you want to update; all fields are optional.${fieldsStr} Returns the updated ${formattedName}.`,
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: `The UUID of the ${formattedName} to update`,
        },
        updates: {
          ...updateSchema,
          description:
            'Object containing the fields to update. Only include fields you want to change.',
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
 * @returns Promise resolving to generated tools
 *
 * @example
 * ```typescript
 * import { productRequirementsSchema } from '@principal-architect-service/resource-schemas';
 *
 * const result = await createCRUDTools({
 *   resourceName: 'product_requirements',
 *   schema: productRequirementsSchema
 * });
 *
 * console.log(result.tools); // 4 tool definitions
 * ```
 *
 * @example
 * // With custom plural and filtered operations
 * ```typescript
 * import { businessRuleDocumentsSchema } from '@principal-architect-service/resource-schemas';
 *
 * const result = await createCRUDTools({
 *   resourceName: 'business_rule_document',
 *   resourceNamePlural: 'business_rule_documents',
 *   schema: businessRuleDocumentsSchema,
 *   operations: ['create', 'list']
 * });
 *
 * console.log(result.tools); // Only 2 tools: create and list
 * ```
 */
export async function createCRUDTools(
  config: CrudToolsConfig
): Promise<CrudToolsResult> {
  const { resourceName, resourceNamePlural, schema, createSchema, operations } =
    config;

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
      case 'create': {
        // Use createSchema if provided, otherwise fall back to full schema
        const schemaForCreate = createSchema || schema;
        const isMinimal = !!createSchema;
        tools.push(
          generateCreateTool(resourceName, schemaForCreate, isMinimal)
        );
        break;
      }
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
