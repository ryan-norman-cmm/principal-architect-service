/**
 * MCP Tool Generator Library
 *
 * A library for generating MCP (Model Context Protocol) tool definitions
 * from JSON schemas with support for CRUD operations.
 *
 * @packageDocumentation
 */

// Core types
export * from './lib/types/mcp-tool.types';

// Schema Registry
/**
 * @deprecated Use direct schema imports from @principal-architect-service/resource-schemas instead.
 * SchemaRegistry is no longer needed with the new centralized schema library approach.
 * This will be removed in v2.0.0.
 *
 * @example
 * ```typescript
 * // Old approach (deprecated)
 * const schema = await SchemaRegistry.getInstance().loadSchema('./path/to/schema.json');
 *
 * // New approach (recommended)
 * import { productRequirementsSchema } from '@principal-architect-service/resource-schemas';
 * const result = await createCRUDTools({
 *   resourceName: 'product_requirements',
 *   schema: productRequirementsSchema
 * });
 * ```
 */
export { SchemaRegistry } from './lib/schema-registry/schema-registry';

/**
 * @deprecated Use direct schema imports instead. This will be removed in v2.0.0.
 */
export type { CacheStats } from './lib/schema-registry/schema-registry';

// CRUD Tool Factory
export {
  createCRUDTools,
  generateCRUDTools,
} from './lib/factory/crud-tool-factory';
export type { CrudToolsResult } from './lib/factory/crud-tool-factory';

// Re-export for convenience
export type {
  McpToolDefinition,
  CrudOperation,
  ToolInputSchema,
  ToolHandler,
  ToolHandlerResponse,
  CrudToolsConfig,
  SchemaCacheEntry,
} from './lib/types/mcp-tool.types';

export {
  SchemaLoadError,
  ToolDefinitionError,
} from './lib/types/mcp-tool.types';
