// Schema Registry - Central hub for all generated schemas

import type { z } from 'zod';
import { ZodGenerator } from './generators/zod-generator';
import {
  DTOGenerator,
  type DTOClassDefinition,
} from './generators/dto-generator';
import {
  MongooseGenerator,
  type MongooseClassDefinition,
} from './generators/mongoose-generator';
import { JSONSchemaParser } from './generators/json-schema-parser';

export class SchemaRegistry {
  private static initialized = false;
  private static zodSchemas: Map<string, z.ZodSchema> = new Map();
  private static dtoDefinitions: Map<string, DTOClassDefinition> = new Map();
  private static mongooseDefinitions: Map<string, MongooseClassDefinition> =
    new Map();

  /**
   * Initialize the schema registry by generating all schemas
   */
  static async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      // Parse the JSON schema
      JSONSchemaParser.getAllSchemaDefinitions();

      // Generate all Zod schemas
      const zodSchemas = ZodGenerator.generateAllSchemas();
      for (const [name, schema] of Object.entries(zodSchemas)) {
        this.zodSchemas.set(name, schema);
      }

      // Generate all DTO definitions
      const dtoDefinitions = DTOGenerator.generateAllDTOs();
      for (const [name, definition] of Object.entries(dtoDefinitions)) {
        this.dtoDefinitions.set(name, definition);
      }

      // Generate all Mongoose definitions
      const mongooseDefinitions = MongooseGenerator.generateAllSchemas();
      for (const [name, definition] of Object.entries(mongooseDefinitions)) {
        this.mongooseDefinitions.set(name, definition);
      }

      this.initialized = true;
      console.log(
        `SchemaRegistry initialized with ${this.zodSchemas.size} schemas`
      );
    } catch (error) {
      console.error('Failed to initialize SchemaRegistry:', error);
      throw error;
    }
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
   * Get a DTO definition by name
   */
  static getDTODefinition(name: string): DTOClassDefinition {
    if (!this.initialized) {
      throw new Error(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    }

    const definition = this.dtoDefinitions.get(name);
    if (!definition) {
      throw new Error(`DTO definition not found: ${name}`);
    }

    return definition;
  }

  /**
   * Get a Mongoose definition by name
   */
  static getMongooseDefinition(name: string): MongooseClassDefinition {
    if (!this.initialized) {
      throw new Error(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    }

    const definition = this.mongooseDefinitions.get(name);
    if (!definition) {
      throw new Error(`Mongoose definition not found: ${name}`);
    }

    return definition;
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
   * Generate TypeScript code for a DTO class
   */
  static generateDTOCode(name: string): string {
    const definition = this.getDTODefinition(name);
    return DTOGenerator.generateClassCode(definition);
  }

  /**
   * Generate TypeScript code for a Mongoose schema class
   */
  static generateMongooseCode(name: string): string {
    const definition = this.getMongooseDefinition(name);
    return MongooseGenerator.generateClassCode(definition);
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
    this.dtoDefinitions.clear();
    this.mongooseDefinitions.clear();

    // Clear generator caches
    ZodGenerator.clearCache();
    DTOGenerator.clearCache();
    MongooseGenerator.clearCache();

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
    dtoDefinitionsCount: number;
    mongooseDefinitionsCount: number;
    availableSchemas: string[];
  } {
    return {
      initialized: this.initialized,
      zodSchemasCount: this.zodSchemas.size,
      dtoDefinitionsCount: this.dtoDefinitions.size,
      mongooseDefinitionsCount: this.mongooseDefinitions.size,
      availableSchemas: this.initialized ? this.getAvailableSchemas() : [],
    };
  }
}

// Type exports - Get types from generated Zod schemas
// Use SchemaRegistry.getZodSchema('SchemaName') and z.infer<> to get TypeScript types

// Initialize the registry automatically when this module is imported
// Note: In practice, you might want to call this explicitly at application startup
SchemaRegistry.initialize().catch(error => {
  console.error('Failed to auto-initialize SchemaRegistry:', error);
});
