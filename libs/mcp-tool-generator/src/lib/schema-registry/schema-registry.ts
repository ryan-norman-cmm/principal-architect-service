/**
 * Schema Registry - Singleton for loading and caching JSON schemas
 *
 * Provides centralized schema management with caching to avoid
 * repeated file I/O operations. Implements the Singleton pattern
 * to ensure a single instance across the application.
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  SchemaLoadError,
  type ToolInputSchema,
  type SchemaCacheEntry,
} from '../types/mcp-tool.types';

/**
 * Cache statistics for monitoring
 */
export interface CacheStats {
  size: number;
  schemas: Array<{
    filePath: string;
    loadedAt: Date;
  }>;
}

/**
 * SchemaRegistry - Singleton class for loading and caching JSON schemas
 *
 * Features:
 * - Lazy loading of schemas
 * - In-memory caching to reduce file I/O
 * - Support for relative and absolute paths
 * - Thread-safe singleton pattern
 * - Cache management utilities
 *
 * @example
 * ```typescript
 * const registry = SchemaRegistry.getInstance();
 * const schema = await registry.loadSchema('./schemas/my-schema.json');
 * ```
 */
export class SchemaRegistry {
  private static instance: SchemaRegistry | undefined;
  private schemaCache: Map<string, SchemaCacheEntry> = new Map();

  /**
   * Private constructor to enforce singleton pattern
   */
  private constructor() {
    if (SchemaRegistry.instance) {
      throw new Error(
        'Cannot instantiate SchemaRegistry directly. Use getInstance() instead.'
      );
    }
  }

  /**
   * Get the singleton instance of SchemaRegistry
   *
   * @returns The SchemaRegistry instance
   */
  public static getInstance(): SchemaRegistry {
    if (!SchemaRegistry.instance) {
      SchemaRegistry.instance = new SchemaRegistry();
    }
    return SchemaRegistry.instance;
  }

  /**
   * Load a JSON schema from the file system
   *
   * If the schema has already been loaded, returns the cached version.
   * Supports both relative and absolute file paths.
   *
   * @param schemaPath - Path to the JSON schema file
   * @returns Promise resolving to the parsed schema
   * @throws {SchemaLoadError} If the file doesn't exist or JSON is invalid
   *
   * @example
   * ```typescript
   * const schema = await registry.loadSchema('./schemas/product.json');
   * ```
   */
  public async loadSchema(schemaPath: string): Promise<ToolInputSchema> {
    // Resolve to absolute path
    const resolvedPath = path.resolve(schemaPath);

    // Check cache first
    const cached = this.schemaCache.get(resolvedPath);
    if (cached) {
      return cached.schema;
    }

    // Check if file exists
    if (!fs.existsSync(resolvedPath)) {
      throw new SchemaLoadError(
        `Schema file does not exist: ${resolvedPath}`,
        resolvedPath
      );
    }

    try {
      // Read and parse JSON
      const fileContent = fs.readFileSync(resolvedPath, 'utf8');
      const schema = JSON.parse(fileContent) as ToolInputSchema;

      // Cache the schema
      this.schemaCache.set(resolvedPath, {
        schema,
        loadedAt: new Date(),
        filePath: resolvedPath,
      });

      return schema;
    } catch (error) {
      throw new SchemaLoadError(
        `Failed to parse schema file: ${resolvedPath}`,
        resolvedPath,
        error as Error
      );
    }
  }

  /**
   * Get a cached schema without loading from disk
   *
   * Returns null if the schema is not in cache.
   *
   * @param schemaPath - Path to the schema file
   * @returns The cached schema or null if not cached
   *
   * @example
   * ```typescript
   * const schema = registry.getSchema('./schemas/product.json');
   * if (schema) {
   *   // Use cached schema
   * }
   * ```
   */
  public getSchema(schemaPath: string): ToolInputSchema | null {
    const resolvedPath = path.resolve(schemaPath);
    const cached = this.schemaCache.get(resolvedPath);
    return cached ? cached.schema : null;
  }

  /**
   * Clear the schema cache
   *
   * If schemaPath is provided, only that schema is cleared.
   * Otherwise, the entire cache is cleared.
   *
   * @param schemaPath - Optional path to specific schema to clear
   *
   * @example
   * ```typescript
   * // Clear entire cache
   * registry.clearCache();
   *
   * // Clear specific schema
   * registry.clearCache('./schemas/product.json');
   * ```
   */
  public clearCache(schemaPath?: string): void {
    if (schemaPath) {
      const resolvedPath = path.resolve(schemaPath);
      this.schemaCache.delete(resolvedPath);
    } else {
      this.schemaCache.clear();
    }
  }

  /**
   * Get cache statistics
   *
   * Returns information about cached schemas for monitoring
   * and debugging purposes.
   *
   * @returns Cache statistics including size and schema metadata
   *
   * @example
   * ```typescript
   * const stats = registry.getCacheStats();
   * console.log(`Cached schemas: ${stats.size}`);
   * ```
   */
  public getCacheStats(): CacheStats {
    const schemas = Array.from(this.schemaCache.values()).map(entry => ({
      filePath: entry.filePath,
      loadedAt: entry.loadedAt,
    }));

    return {
      size: this.schemaCache.size,
      schemas,
    };
  }
}
