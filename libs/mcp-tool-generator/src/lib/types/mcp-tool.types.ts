/**
 * MCP Tool Generator - Core Type Definitions
 *
 * This module defines the core TypeScript types for MCP tool generation.
 * These types ensure type safety and consistency across all generated tools.
 */

/**
 * CRUD operations supported by the tool generator
 */
export type CrudOperation = 'create' | 'list' | 'get' | 'update';

/**
 * JSON Schema Draft 7 compatible input schema for MCP tools
 * Allows both string literals and string types from JSON imports
 */
export interface ToolInputSchema {
  type: 'object' | 'string' | 'number' | 'boolean' | 'array' | 'null' | string;
  $schema?: string;
  title?: string;
  description?: string;
  properties?: Record<string, ToolInputSchema | unknown>;
  required?: string[];
  items?: ToolInputSchema | unknown;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  enum?: unknown[];
  additionalProperties?: boolean | ToolInputSchema | unknown;
  [key: string]: unknown; // Allow additional JSON Schema properties
}

/**
 * Content block in an MCP tool response
 */
export interface ToolResponseContent {
  type: 'text' | 'image' | 'resource';
  text: string;
  mimeType?: string;
}

/**
 * Response format for MCP tool handlers
 */
export interface ToolHandlerResponse {
  content: ToolResponseContent[];
  isError?: boolean;
}

/**
 * Tool handler function signature
 * Accepts arbitrary arguments and returns a promise of the response
 */
export type ToolHandler = (
  args: Record<string, unknown>
) => Promise<ToolHandlerResponse>;

/**
 * Complete MCP tool definition
 * This is the structure expected by the MCP SDK
 */
export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
}

/**
 * Configuration for generating CRUD tools for a resource
 */
export interface CrudToolsConfig {
  resourceName: string;
  resourceNamePlural?: string;

  /**
   * Schema object imported from @principal-architect-service/resource-schemas
   * This is used for update operations and as fallback for create if createSchema not provided
   */
  schema: ToolInputSchema;

  /**
   * Optional minimal schema for create operations
   * When provided, create tool will use this minimal schema and encourage using update for details
   */
  createSchema?: ToolInputSchema;

  apiEndpoint?: string;
  operations?: CrudOperation[];
}

/**
 * Result of CRUD tools generation
 */
export interface CrudToolsResult {
  tools: McpToolDefinition[];
  handlers: Record<string, ToolHandler>;
}

/**
 * Schema cache entry with metadata
 */
export interface SchemaCacheEntry {
  schema: ToolInputSchema;
  loadedAt: Date;
  filePath: string;
}

/**
 * Error thrown when a schema fails to load or parse
 */
export class SchemaLoadError extends Error {
  public readonly filePath: string;

  constructor(message: string, filePath: string, cause?: Error) {
    super(message, { cause });
    this.name = 'SchemaLoadError';
    this.filePath = filePath;
  }
}

/**
 * Error thrown when a tool definition is invalid
 */
export class ToolDefinitionError extends Error {
  constructor(message: string, public readonly toolName?: string) {
    super(message);
    this.name = 'ToolDefinitionError';
  }
}
