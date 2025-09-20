// Schema Registry - Central hub for all generated schemas

import type { z } from 'zod';
import { ZodGenerator } from './generators/zod-generator';
import { JSONSchemaParser } from './generators/json-schema-parser';

export class SchemaRegistry {
  private static initialized = false;
  private static zodSchemas: Map<string, z.ZodSchema> = new Map();

  /**
   * Initialize the schema registry by generating all schemas
   */
  static async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    // Parse the JSON schema
    JSONSchemaParser.getAllSchemaDefinitions();

    // Generate all Zod schemas
    const zodSchemas = ZodGenerator.generateAllSchemas();
    for (const [name, schema] of Object.entries(zodSchemas)) {
      this.zodSchemas.set(name, schema);
    }

    this.initialized = true;
    // SchemaRegistry initialized successfully
  }

  /**
   * Get a Zod schema by name
   */
  static getZodSchema(name: string): z.ZodSchema {
    if (!this.initialized) {
      throw new Error(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    }

    const schema = this.zodSchemas.get(name);
    if (!schema) {
      throw new Error(`Zod schema not found: ${name}`);
    }

    return schema;
  }

  /**
   * Get all available schema names
   */
  static getAvailableSchemas(): string[] {
    if (!this.initialized) {
      throw new Error(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    }

    return Array.from(this.zodSchemas.keys());
  }

  /**
   * Check if a schema exists
   */
  static hasSchema(name: string): boolean {
    if (!this.initialized) {
      return false;
    }

    return this.zodSchemas.has(name);
  }

  /**
   * Get validation function using Zod schema
   */
  static getValidator<T>(name: string): (data: unknown) => T {
    const schema = this.getZodSchema(name);
    return (data: unknown): T => {
      return schema.parse(data) as T;
    };
  }

  /**
   * Get safe validation function using Zod schema (returns success/error result)
   */
  static getSafeValidator<T>(
    name: string
  ): (
    data: unknown
  ) => { success: true; data: T } | { success: false; error: z.ZodError } {
    const schema = this.getZodSchema(name);
    return (data: unknown) => {
      const result = schema.safeParse(data);
      if (result.success) {
        return { success: true, data: result.data as T };
      } else {
        return { success: false, error: result.error };
      }
    };
  }

  /**
   * Clear all cached schemas and reinitialize
   */
  static async reset(): Promise<void> {
    // Clear all caches
    this.zodSchemas.clear();

    // Clear generator caches
    ZodGenerator.clearCache();

    this.initialized = false;

    // Reinitialize
    await this.initialize();
  }

  /**
   * Get registry statistics
   */
  static getStats(): {
    initialized: boolean;
    zodSchemasCount: number;
    availableSchemas: string[];
  } {
    return {
      initialized: this.initialized,
      zodSchemasCount: this.zodSchemas.size,
      availableSchemas: this.initialized ? this.getAvailableSchemas() : [],
    };
  }
}

// Type exports - Get types from generated Zod schemas
// Use SchemaRegistry.getZodSchema('SchemaName') and z.infer<> to get TypeScript types

// Note: Initialize the registry explicitly at application startup using:
// SchemaRegistry.initialize().catch(error => console.error('Failed to initialize SchemaRegistry:', error));
