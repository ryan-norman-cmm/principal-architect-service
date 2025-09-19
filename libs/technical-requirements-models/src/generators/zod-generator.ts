// Zod Schema Generator - Generates Zod schemas from parsed JSON Schema definitions

import { z } from 'zod';
import { JSONSchemaParser, type ParsedField } from './json-schema-parser';

export class ZodGenerator {
  private static generatedSchemas: Map<string, z.ZodSchema> = new Map();

  /**
   * Generate a Zod schema from a parsed schema definition
   */
  static generateSchema(schemaName: string): z.ZodSchema {
    // Check cache first
    if (this.generatedSchemas.has(schemaName)) {
      const cached = this.generatedSchemas.get(schemaName);
      if (!cached) throw new Error(`Schema not found: ${schemaName}`);
      return cached;
    }

    const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
    if (!schemaDef) {
      throw new Error(`Schema definition not found: ${schemaName}`);
    }

    const zodSchema = this.buildObjectSchema(schemaDef.fields);
    this.generatedSchemas.set(schemaName, zodSchema);

    return zodSchema;
  }

  /**
   * Build a Zod object schema from parsed fields
   */
  private static buildObjectSchema(
    fields: Record<string, ParsedField>
  ): z.ZodObject<z.ZodRawShape> {
    const shape: Record<string, z.ZodSchema> = {};

    for (const [fieldName, fieldDef] of Object.entries(fields)) {
      shape[fieldName] = this.buildFieldSchema(fieldDef);
    }

    return z.object(shape);
  }

  /**
   * Build a Zod schema for a single field
   */
  private static buildFieldSchema(field: ParsedField): z.ZodSchema {
    let schema: z.ZodSchema;

    switch (field.type) {
      case 'string':
        schema = this.buildStringSchema(field);
        break;

      case 'number':
        schema = z.number();
        break;

      case 'boolean':
        schema = z.boolean();
        break;

      case 'array':
        schema = this.buildArraySchema(field);
        break;

      case 'object':
        schema = this.buildNestedObjectSchema(field);
        break;

      default:
        schema = z.unknown();
    }

    // Apply nullable and optional modifiers
    if (field.nullable) {
      schema = schema.nullable();
    }

    if (!field.required) {
      schema = schema.optional();
    }

    return schema;
  }

  /**
   * Build a Zod string schema with validations
   */
  private static buildStringSchema(field: ParsedField): z.ZodTypeAny {
    // Apply enum constraint first
    if (field.enum && field.enum.length > 0) {
      // Ensure we have at least one enum value
      const enumArray = Array.isArray(field.enum) ? field.enum : [field.enum];
      if (enumArray.length === 0) {
        throw new Error('Enum field must have at least one value');
      }
      // Cast to proper enum format for z.enum
      return z.enum(enumArray as [string, ...string[]]);
    }

    let schema = z.string();

    // Apply pattern constraint
    if (field.pattern) {
      schema = schema.regex(field.pattern);
    }

    // Apply length constraints
    if (field.minLength !== undefined) {
      schema = schema.min(field.minLength);
    }

    if (field.maxLength !== undefined) {
      schema = schema.max(field.maxLength);
    }

    return schema;
  }

  /**
   * Build a Zod array schema
   */
  private static buildArraySchema(field: ParsedField): z.ZodArray<z.ZodSchema> {
    if (!field.items) {
      return z.array(z.unknown());
    }

    const itemSchema = this.buildFieldSchema(field.items);
    return z.array(itemSchema);
  }

  /**
   * Build a nested object schema
   */
  private static buildNestedObjectSchema(field: ParsedField): z.ZodSchema {
    if (!field.properties) {
      return z.object({});
    }

    return this.buildObjectSchema(field.properties);
  }

  /**
   * Generate all schemas from the JSON schema definitions
   */
  static generateAllSchemas(): Record<string, z.ZodSchema> {
    const allSchemas = JSONSchemaParser.getAllSchemaDefinitions();
    const generatedSchemas: Record<string, z.ZodSchema> = {};

    // Generate schemas in dependency order (simple approach - may need refinement)
    const schemaNames = Object.keys(allSchemas);

    for (const schemaName of schemaNames) {
      generatedSchemas[schemaName] = this.generateSchema(schemaName);
    }

    return generatedSchemas;
  }

  /**
   * Generate schemas with lazy loading for circular references
   */
  static generateSchemaWithLazyRefs(schemaName: string): z.ZodSchema {
    const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
    if (!schemaDef) {
      throw new Error(`Schema definition not found: ${schemaName}`);
    }

    return this.buildObjectSchemaWithLazyRefs(schemaDef.fields);
  }

  /**
   * Build object schema with lazy references for circular dependencies
   */
  private static buildObjectSchemaWithLazyRefs(
    fields: Record<string, ParsedField>
  ): z.ZodObject<z.ZodRawShape> {
    const shape: Record<string, z.ZodSchema> = {};

    for (const [fieldName, fieldDef] of Object.entries(fields)) {
      shape[fieldName] = this.buildFieldSchemaWithLazyRefs(fieldDef);
    }

    return z.object(shape);
  }

  /**
   * Build field schema with lazy references
   */
  private static buildFieldSchemaWithLazyRefs(field: ParsedField): z.ZodSchema {
    let schema: z.ZodSchema;

    switch (field.type) {
      case 'string':
        schema = this.buildStringSchema(field);
        break;

      case 'number':
        schema = z.number();
        break;

      case 'boolean':
        schema = z.boolean();
        break;

      case 'array':
        schema = this.buildArraySchemaWithLazyRefs(field);
        break;

      case 'object':
        schema = this.buildNestedObjectSchemaWithLazyRefs(field);
        break;

      default:
        schema = z.unknown();
    }

    // Apply nullable and optional modifiers
    if (field.nullable) {
      schema = schema.nullable();
    }

    if (!field.required) {
      schema = schema.optional();
    }

    return schema;
  }

  /**
   * Build array schema with lazy references
   */
  private static buildArraySchemaWithLazyRefs(
    field: ParsedField
  ): z.ZodArray<z.ZodSchema> {
    if (!field.items) {
      return z.array(z.unknown());
    }

    const itemSchema = this.buildFieldSchemaWithLazyRefs(field.items);
    return z.array(itemSchema);
  }

  /**
   * Build nested object schema with lazy references
   */
  private static buildNestedObjectSchemaWithLazyRefs(
    field: ParsedField
  ): z.ZodSchema {
    if (!field.properties) {
      return z.object({});
    }

    // For nested objects that might be circular references, use lazy loading
    const { properties } = field;
    return z.lazy(() => this.buildObjectSchemaWithLazyRefs(properties));
  }

  /**
   * Clear the schema cache
   */
  static clearCache(): void {
    this.generatedSchemas.clear();
  }

  /**
   * Get a cached schema
   */
  static getCachedSchema(schemaName: string): z.ZodSchema | undefined {
    return this.generatedSchemas.get(schemaName);
  }
}
