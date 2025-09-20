// Schema Registry - Central hub for all generated schemas

// Temporarily commenting out for NX migration
// import type { z } from 'zod';
// import { ZodGenerator } from './generators/zod-generator';
import { JSONSchemaParser } from './generators/json-schema-parser';
// import {
//   DTOGenerator,
//   type DTOClassDefinition,
// } from './generators/dto-generator';

// Temporary type definitions for migration
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ZodSchema = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DTOClassDefinition = any;

export class SchemaRegistry {
  private static initialized = false;
  private static zodSchemas: Map<string, ZodSchema> = new Map();
  private static dtoDefinitions: Map<string, DTOClassDefinition> = new Map();

  /**
   * Initialize the schema registry by generating all schemas
   */
  static async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    // Parse the JSON schema
    JSONSchemaParser.getAllSchemaDefinitions();

    // Generate all Zod schemas (temporarily disabled for NX migration)
    // const zodSchemas = ZodGenerator.generateAllSchemas();
    // for (const [name, schema] of Object.entries(zodSchemas)) {
    //   this.zodSchemas.set(name, schema);
    // }

    // Generate all DTO definitions (temporarily disabled for NX migration)
    // const dtoDefinitions = DTOGenerator.generateAllDTOs();
    // for (const [name, definition] of Object.entries(dtoDefinitions)) {
    //   this.dtoDefinitions.set(name, definition);
    // }

    this.initialized = true;
    // SchemaRegistry initialized successfully
  }

  /**
   * Get a Zod schema by name
   */
  static getZodSchema(name: string): ZodSchema {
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
   * Generate TypeScript code for a DTO class
   */
  static generateDTOCode(name: string): string {
    const _definition = this.getDTODefinition(name);
    // return DTOGenerator.generateClassCode(definition);
    throw new Error('DTOGenerator temporarily disabled for NX migration');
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
  static getSafeValidator<T>(name: string): (
    data: unknown
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ) => { success: true; data: T } | { success: false; error: any } {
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

    // Clear generator caches (temporarily disabled for NX migration)
    // ZodGenerator.clearCache();
    // DTOGenerator.clearCache();

    this.initialized = false;

    // Reinitialize
    await this.initialize();
  }

  /**
   * Get Mongoose schema definition from parsed JSON schema
   */
  static getMongooseDefinition(schemaName: string): Record<string, unknown> {
    const schemas = JSONSchemaParser.getAllSchemaDefinitions();
    const schema = schemas[schemaName];

    if (!schema) {
      throw new Error(`Schema not found: ${schemaName}`);
    }

    const mongooseDefinition: Record<string, unknown> = {};

    // Convert parsed schema to Mongoose schema definition
    for (const [fieldName, field] of Object.entries(schema.fields)) {
      const mongooseField: Record<string, unknown> = {};

      // Map field types
      switch (field.type) {
        case 'string':
          mongooseField['type'] = String;
          if (field.enum) {
            mongooseField['enum'] = field.enum;
          }
          break;
        case 'number':
          mongooseField['type'] = Number;
          break;
        case 'boolean':
          mongooseField['type'] = Boolean;
          break;
        case 'array':
          mongooseField['type'] = [String]; // Default to string array
          break;
        case 'object':
          mongooseField['type'] = Object;
          break;
        default:
          mongooseField['type'] = String; // Default fallback
      }

      // Set required field
      mongooseField['required'] = field.required;

      // Add validation constraints
      if (field.minLength) {
        mongooseField['minlength'] = field.minLength;
      }
      if (field.maxLength) {
        mongooseField['maxlength'] = field.maxLength;
      }

      mongooseDefinition[fieldName] = mongooseField;
    }

    return mongooseDefinition;
  }

  /**
   * Get registry statistics
   */
  static getStats(): {
    initialized: boolean;
    zodSchemasCount: number;
    dtoDefinitionsCount: number;
    availableSchemas: string[];
  } {
    return {
      initialized: this.initialized,
      zodSchemasCount: this.zodSchemas.size,
      dtoDefinitionsCount: this.dtoDefinitions.size,
      availableSchemas: this.initialized ? this.getAvailableSchemas() : [],
    };
  }
}

// Type exports - Get types from generated Zod schemas
// Use SchemaRegistry.getZodSchema('SchemaName') and z.infer<> to get TypeScript types

// Note: Initialize the registry explicitly at application startup using:
// SchemaRegistry.initialize().catch(error => console.error('Failed to initialize SchemaRegistry:', error));
