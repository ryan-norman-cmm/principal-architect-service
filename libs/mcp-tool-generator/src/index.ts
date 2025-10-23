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
export { SchemaRegistry } from './lib/schema-registry/schema-registry';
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
