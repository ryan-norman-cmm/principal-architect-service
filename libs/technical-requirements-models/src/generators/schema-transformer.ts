// Schema Transformer - Dynamic schema handling with intelligent defaults

import { z } from 'zod';
import { SchemaRegistry } from '../schema-registry';
import { JSONSchemaParser, type ParsedField } from './json-schema-parser';

export class SchemaTransformer {
  private static defaultsCache: Map<string, unknown> = new Map();

  /**
   * Generate default values for all required fields in a schema
   */
  static generateDefaultsForSchema(schemaName: string): unknown {
    // Check cache first
    if (this.defaultsCache.has(schemaName)) {
      return {
        ...(this.defaultsCache.get(schemaName) as Record<string, unknown>),
      };
    }

    const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
    if (!schemaDef) {
      throw new Error(`Schema definition not found: ${schemaName}`);
    }

    const defaults = this.generateFieldDefaults(schemaDef.fields);
    this.defaultsCache.set(schemaName, defaults);

    return { ...defaults };
  }

  /**
   * Generate defaults for a set of fields
   */
  private static generateFieldDefaults(
    fields: Record<string, ParsedField>
  ): Record<string, unknown> {
    const defaults: Record<string, unknown> = {};

    for (const [fieldName, fieldDef] of Object.entries(fields)) {
      defaults[fieldName] = this.generateSingleFieldDefault(fieldDef);
    }

    return defaults;
  }

  /**
   * Generate a default value for a single field based on its type and constraints
   */
  private static generateSingleFieldDefault(field: ParsedField): unknown {
    // Handle nullable fields
    if (field.nullable && !field.required) {
      return null;
    }

    switch (field.type) {
      case 'string':
        if (field.enum) {
          return field.enum[0]; // Use first enum value as default
        }
        if (field.name === 'created') {
          return new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
        }
        if (field.name.includes('Date') || field.name.includes('date')) {
          return new Date().toISOString().split('T')[0];
        }
        if (field.name.includes('email') || field.name.includes('Email')) {
          return 'user@example.com';
        }

        // Handle pattern-specific defaults
        if (field.pattern) {
          return this.generatePatternAwareDefault(field);
        }

        // Generate context-aware defaults that respect minLength constraints
        return this.generateContextualStringDefault(field);

      case 'array':
        // Generate array with default items to meet validation requirements
        return this.generateArrayWithDefaults(field);

      case 'object':
        if (field.properties) {
          return this.generateFieldDefaults(field.properties);
        }
        return {}; // Empty object

      case 'boolean':
        return false;

      case 'number':
        return 0;

      default:
        return null;
    }
  }

  /**
   * Generate contextual string defaults based on field name and constraints
   */
  private static generateContextualStringDefault(field: ParsedField): string {
    const minLength = field.minLength || 0;
    let baseDefault = 'TBD';

    // Handle event name patterns: ^[a-z]+\.[a-z]+(\.[a-z]+)?$
    if (field.name.includes('eventName') || field.name.includes('event_name')) {
      baseDefault = 'patient.created';
    }
    // Handle storage growth rate fields specifically
    else if (
      field.name.includes('storageGrowthRate') ||
      field.name.includes('storage_growth_rate')
    ) {
      baseDefault = '100 MB per month';
    }
    // Generate contextual defaults based on field name
    else if (field.name.includes('Problem') || field.name.includes('problem')) {
      baseDefault =
        'Technical problem to be defined and analyzed during requirements gathering';
    } else if (
      field.name.includes('Approach') ||
      field.name.includes('approach')
    ) {
      baseDefault =
        'Technical approach to be determined based on problem analysis and requirements';
    } else if (
      field.name.includes('Challenge') ||
      field.name.includes('challenge')
    ) {
      baseDefault =
        'Key technical challenges to be identified and documented during design phase';
    } else if (
      field.name.includes('Architecture') ||
      field.name.includes('architecture')
    ) {
      baseDefault =
        'Solution architecture to be designed based on requirements and technical constraints';
    } else if (
      field.name.includes('Description') ||
      field.name.includes('description')
    ) {
      baseDefault =
        'Detailed description to be provided during requirements analysis';
    } else if (
      field.name.includes('Purpose') ||
      field.name.includes('purpose')
    ) {
      baseDefault =
        'Purpose and objectives to be defined during project planning';
    } else if (
      field.name.includes('Feature') ||
      field.name.includes('feature')
    ) {
      baseDefault = 'Feature name and scope to be determined';
    } else if (field.name.includes('Lead') || field.name.includes('Manager')) {
      baseDefault = 'Team member to be assigned';
    } else if (
      field.name.includes('Release') ||
      field.name.includes('release')
    ) {
      baseDefault = 'Release version to be determined';
    }

    // Ensure the default meets minimum length requirements
    if (minLength > 0 && baseDefault.length < minLength) {
      const padding =
        ' - Additional details and specifications will be provided during the requirements analysis and design phases to ensure comprehensive coverage of all technical aspects and considerations.';

      // Keep adding padding until we meet the minimum length
      while (baseDefault.length < minLength) {
        const remainingLength = minLength - baseDefault.length;
        if (remainingLength < padding.length) {
          baseDefault += padding.substring(0, remainingLength);
        } else {
          baseDefault += padding;
        }
      }
    }

    return baseDefault;
  }

  /**
   * Generate pattern-aware defaults for fields with regex constraints
   */
  private static generatePatternAwareDefault(field: ParsedField): string {
    if (!field.pattern) {
      return this.generateContextualStringDefault(field);
    }

    const patternStr = field.pattern.source;

    // Handle event name patterns: ^[a-z]+\.[a-z]+(\.[a-z]+)?$
    if (patternStr.includes('[a-z]+\\.[a-z]+')) {
      return 'patient.created';
    }

    // Handle OAuth scope patterns: ^(patient|user|system)\/[A-Za-z]+\.(read|write|rs|cruds|\*)$
    if (
      patternStr.includes('patient|user|system') &&
      patternStr.includes('read|write|rs|cruds')
    ) {
      return 'patient/Patient.read';
    }

    // Handle performance target patterns: ^<\s*\d+(\.\d+)?\s*(ms|seconds?|minutes?)$
    if (
      patternStr.includes('<\\s*\\d+') &&
      patternStr.includes('ms|seconds?|minutes?')
    ) {
      return '< 200 ms';
    }

    // Handle storage patterns: ^\d+(\.\d+)?\s*(KB|MB|GB|TB)$
    if (
      patternStr.includes('KB|MB|GB|TB') &&
      !patternStr.includes('day|week|month|year')
    ) {
      return '10 GB';
    }

    // Handle storage growth rate patterns: ^\d+(\.\d+)?\s*(KB|MB|GB|TB)\s+per\s+(day|week|month|year)$
    if (
      patternStr.includes('KB|MB|GB|TB') &&
      (patternStr.includes('day|week|month|year') || patternStr.includes('per'))
    ) {
      return '100 MB per month';
    }

    // Handle concurrent users patterns: ^\d+\s+concurrent\s+users?$
    if (patternStr.includes('concurrent\\s+users?')) {
      return '1000 concurrent users';
    }

    // Handle requests per second patterns: ^\d+\s+requests?\s+per\s+second$
    if (patternStr.includes('requests?\\s+per\\s+second')) {
      return '5000 requests per second';
    }

    // Handle percentage patterns with specific format: ^\d+(\.\d+)?%$
    if (patternStr.includes('%') && patternStr.includes('\\d+')) {
      return '99.9%';
    }

    // Handle time patterns: ^\d+(\.\d+)?\s*(seconds?|minutes?|hours?)$
    if (patternStr.includes('seconds?|minutes?|hours?')) {
      return '5 minutes';
    }

    // Handle version patterns
    if (patternStr.includes('\\d+\\.\\d+\\.\\d+')) {
      return '1.0.0';
    }

    // Handle URL patterns
    if (patternStr.includes('http') || patternStr.includes('://')) {
      return 'https://example.com';
    }

    // Handle email patterns
    if (patternStr.includes('@') || patternStr.includes('email')) {
      return 'user@example.com';
    }

    // Handle phone patterns
    if (
      patternStr.includes('\\d') &&
      (patternStr.includes('\\(') || patternStr.includes('-'))
    ) {
      return '(555) 123-4567';
    }

    // Handle file extension patterns
    if (patternStr.includes('\\.')) {
      return 'example.txt';
    }

    // Default fallback with contextual content
    return this.generateContextualStringDefault(field);
  }

  /**
   * Generate array with appropriate default items
   */
  private static generateArrayWithDefaults(field: ParsedField): unknown[] {
    if (!field.items) {
      return []; // Empty array if no item definition
    }

    // Generate 3 default items to ensure arrays have meaningful content
    // This helps with validation of array item constraints
    const defaultItems = [];
    for (let i = 0; i < 3; i++) {
      const itemDefault = this.generateSingleFieldDefault(field.items);

      // If the item is an object, modify some fields to create variety
      if (
        typeof itemDefault === 'object' &&
        itemDefault !== null &&
        !Array.isArray(itemDefault)
      ) {
        const variedItem = { ...itemDefault } as Record<string, unknown>;

        // Add variation to string fields for better testing
        Object.keys(variedItem).forEach(key => {
          if (
            typeof variedItem[key] === 'string' &&
            variedItem[key].length > 10
          ) {
            variedItem[key] = `${variedItem[key]} (Item ${i + 1})`;
          }
        });

        defaultItems.push(variedItem);
      } else {
        defaultItems.push(itemDefault);
      }
    }

    return defaultItems;
  }

  /**
   * Transform simple input with generated defaults to create complete schema-compliant object
   */
  static transformInputWithDefaults(
    schemaName: string,
    input: unknown
  ): unknown {
    const defaults = this.generateDefaultsForSchema(schemaName);
    return this.mergeWithDefaults(defaults, input);
  }

  /**
   * Intelligently merge input with defaults, preserving provided values
   */
  private static mergeWithDefaults(defaults: unknown, input: unknown): unknown {
    if (typeof input !== 'object' || input === null) {
      return defaults;
    }

    const result = { ...(defaults as Record<string, unknown>) };

    for (const [key, value] of Object.entries(input)) {
      if (value !== undefined && value !== null) {
        if (
          typeof value === 'object' &&
          !Array.isArray(value) &&
          typeof (defaults as Record<string, unknown>)[key] === 'object' &&
          !Array.isArray((defaults as Record<string, unknown>)[key])
        ) {
          // Recursively merge nested objects
          result[key] = this.mergeWithDefaults(
            (defaults as Record<string, unknown>)[key] || {},
            value
          );
        } else {
          // Direct assignment for primitives, arrays, and explicit nulls
          (result as Record<string, unknown>)[key] = value;
        }
      }
    }

    // Handle special mapping for common MCP input fields
    if (
      (input as Record<string, unknown>).title &&
      !((result as Record<string, unknown>).metadata as Record<string, unknown>)
        ?.feature
    ) {
      if (!(result as Record<string, unknown>).metadata)
        (result as Record<string, unknown>).metadata = {};
      (
        (result as Record<string, unknown>).metadata as Record<string, unknown>
      ).feature = (input as Record<string, unknown>).title;
    }

    if (
      (input as Record<string, unknown>).description &&
      !((result as Record<string, unknown>).metadata as Record<string, unknown>)
        ?.purpose
    ) {
      if (!(result as Record<string, unknown>).metadata)
        (result as Record<string, unknown>).metadata = {};
      (
        (result as Record<string, unknown>).metadata as Record<string, unknown>
      ).purpose = (input as Record<string, unknown>).description;
    }

    if (
      (input as Record<string, unknown>).status &&
      (result as Record<string, unknown>).metadata
    ) {
      (
        (result as Record<string, unknown>).metadata as Record<string, unknown>
      ).status = (input as Record<string, unknown>).status;
    }

    return result;
  }

  /**
   * Validate transformed data against the full schema
   */
  static validateTransformedData(
    schemaName: string,
    data: unknown
  ): { success: true; data: unknown } | { success: false; error: z.ZodError } {
    const schema = SchemaRegistry.getZodSchema(schemaName);
    const result = schema.safeParse(data);

    if (result.success) {
      return { success: true, data: result.data };
    } else {
      return { success: false, error: result.error };
    }
  }

  /**
   * Get a flexible schema that accepts partial input for MCP tools
   */
  static getFlexibleSchema(schemaName: string): z.ZodSchema {
    const fullSchema = SchemaRegistry.getZodSchema(schemaName);

    // Create a partial schema that makes most fields optional
    if (fullSchema instanceof z.ZodObject) {
      const { shape } = fullSchema;
      const flexibleShape: Record<string, z.ZodSchema> = {};

      // Create flexible versions of each field
      for (const [key, fieldSchema] of Object.entries(shape)) {
        if (key === 'title' || key === 'description') {
          // Keep some basic fields required for MCP input validation
          flexibleShape[key] = fieldSchema as z.ZodSchema;
        } else {
          // Make other fields optional
          flexibleShape[key] = (fieldSchema as z.ZodSchema).optional();
        }
      }

      return z.object(flexibleShape);
    }

    // Fallback for non-object schemas - make it optional
    return fullSchema.optional();
  }

  /**
   * Transform and validate input in one step
   */
  static transformAndValidate(
    schemaName: string,
    input: unknown
  ): { success: true; data: unknown } | { success: false; error: z.ZodError } {
    try {
      const transformed = this.transformInputWithDefaults(schemaName, input);
      return this.validateTransformedData(schemaName, transformed);
    } catch (error) {
      // Create a ZodError-like object for consistency
      return {
        success: false,
        error: new z.ZodError([
          {
            code: 'custom',
            message: `Transformation failed: ${
              error instanceof Error ? error.message : 'Unknown error'
            }`,
            path: [],
          },
        ]),
      };
    }
  }

  /**
   * Generate MCP input schema that allows flexible input while supporting the full technical requirements structure
   */
  static generateMCPInputSchema(schemaName: string): Record<string, unknown> {
    const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
    if (!schemaDef) {
      throw new Error(`Schema definition not found: ${schemaName}`);
    }

    return {
      type: 'object',
      properties: {
        // Basic fields for simple input
        title: {
          type: 'string',
          description: 'Feature title (will map to metadata.feature)',
          minLength: 1,
          maxLength: 200,
        },
        description: {
          type: 'string',
          description: 'Feature description (will map to metadata.purpose)',
          minLength: 1,
          maxLength: 1000,
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Review', 'Approved', 'Final'],
          description: 'Current status',
        },
        // Include the full schema structure as optional for advanced users
        ...this.generateFlexibleProperties(schemaDef.fields),
      },
      required: ['title', 'description'],
    };
  }

  /**
   * Generate flexible properties that make all fields optional for MCP input
   */
  private static generateFlexibleProperties(
    fields: Record<string, ParsedField>
  ): Record<string, unknown> {
    const properties: Record<string, unknown> = {};

    for (const [fieldName, fieldDef] of Object.entries(fields)) {
      properties[fieldName] = this.generateFlexibleFieldSchema(fieldDef);
    }

    return properties;
  }

  /**
   * Generate a flexible field schema for MCP input (optional but preserves validation constraints)
   */
  private static generateFlexibleFieldSchema(
    field: ParsedField
  ): Record<string, unknown> {
    switch (field.type) {
      case 'string': {
        const stringSchema: Record<string, unknown> = {
          type: 'string',
          description: this.generateFieldDescription(field),
        };

        // Preserve validation constraints for better MCP client guidance
        if (field.enum) {
          stringSchema.enum = field.enum;
        }
        if (field.minLength !== undefined) {
          stringSchema.minLength = field.minLength;
        }
        if (field.maxLength !== undefined) {
          stringSchema.maxLength = field.maxLength;
        }
        if (field.pattern) {
          stringSchema.pattern = field.pattern.source;
        }

        return stringSchema;
      }

      case 'array': {
        const arraySchema: Record<string, unknown> = {
          type: 'array',
          description: this.generateFieldDescription(field),
          items: field.items
            ? this.generateFlexibleFieldSchema(field.items)
            : { type: 'string' },
        };

        // Add array constraint guidance
        if (field.items) {
          arraySchema.description += ` Each item should meet the requirements specified in the items schema.`;
        }

        return arraySchema;
      }

      case 'object':
        if (field.properties) {
          return {
            type: 'object',
            description: this.generateFieldDescription(field),
            properties: this.generateFlexibleProperties(field.properties),
            required: [], // Make all nested fields optional for input, but show structure
          };
        }
        return {
          type: 'object',
          description: this.generateFieldDescription(field),
        };

      case 'boolean':
        return {
          type: 'boolean',
          description: this.generateFieldDescription(field),
        };

      case 'number':
        return {
          type: 'number',
          description: this.generateFieldDescription(field),
        };

      default:
        return {
          type: 'string',
          description: this.generateFieldDescription(field),
        };
    }
  }

  /**
   * Generate descriptive field descriptions that include validation guidance
   */
  private static generateFieldDescription(field: ParsedField): string {
    let description = `Optional: ${field.name}`;

    // Add validation guidance to description
    const constraints = [];

    if (field.minLength !== undefined) {
      constraints.push(`minimum ${field.minLength} characters`);
    }
    if (field.maxLength !== undefined) {
      constraints.push(`maximum ${field.maxLength} characters`);
    }
    if (field.pattern) {
      const pattern = field.pattern.source;
      if (
        pattern.includes('patient|user|system') &&
        pattern.includes('read|write|rs|cruds')
      ) {
        constraints.push(`format: OAuth scope (e.g., "patient/Patient.read")`);
      } else if (
        pattern.includes('<\\s*\\d+') &&
        pattern.includes('ms|seconds?|minutes?')
      ) {
        constraints.push(`format: performance target (e.g., "< 200 ms")`);
      } else if (
        pattern.includes('KB|MB|GB|TB') &&
        !pattern.includes('day|week|month|year')
      ) {
        constraints.push(`format: storage size (e.g., "10 GB")`);
      } else if (
        pattern.includes('KB|MB|GB|TB') &&
        pattern.includes('day|week|month|year')
      ) {
        constraints.push(
          `format: "number unit per timeframe" (e.g., "100 MB per month")`
        );
      } else if (pattern.includes('concurrent\\s+users?')) {
        constraints.push(
          `format: concurrent users (e.g., "1000 concurrent users")`
        );
      } else if (pattern.includes('requests?\\s+per\\s+second')) {
        constraints.push(
          `format: requests per second (e.g., "5000 requests per second")`
        );
      } else if (pattern.includes('%') && pattern.includes('\\d+')) {
        constraints.push(`format: percentage (e.g., "99.9%")`);
      } else if (pattern.includes('seconds?|minutes?|hours?')) {
        constraints.push(`format: time duration (e.g., "5 minutes")`);
      } else if (pattern.includes('\\d+\\.\\d+\\.\\d+')) {
        constraints.push(`format: version number (e.g., "1.0.0")`);
      } else {
        constraints.push(`must match pattern: ${pattern}`);
      }
    }
    if (field.enum) {
      constraints.push(`allowed values: ${field.enum.join(', ')}`);
    }

    if (constraints.length > 0) {
      description += ` (${constraints.join(', ')})`;
    }

    return description;
  }

  /**
   * Clear the defaults cache (useful for testing or schema updates)
   */
  static clearCache(): void {
    this.defaultsCache.clear();
  }
}
