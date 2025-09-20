// Mongoose Schema Generator - Generates Mongoose schemas from Zod schemas

/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */

import { z } from 'zod';
import { ZodGenerator } from './zod-generator';
import {
  JSONSchemaParser,
  type ParsedField,
  type ParsedSchema,
} from './json-schema-parser';

export interface MongoosePropertyDefinition {
  type: string;
  required?: boolean;
  enum?: string[];
  match?: string;
  minLength?: number;
  maxLength?: number;
}

interface MongoosePropertyConfig {
  type: string;
  required?: boolean;
  enum?: string[];
  match?: string | RegExp;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  default?: unknown;
  ref?: string;
}

export interface MongooseClassDefinition {
  className: string;
  imports: string[];
  decorators: string[];
  properties: Array<{
    name: string;
    propConfig: string;
    type: string;
    required: boolean;
  }>;
}

export class MongooseGenerator {
  private static generatedSchemas: Map<string, MongooseClassDefinition> =
    new Map();

  /**
   * Generate a Mongoose schema class definition from a Zod schema
   */
  static generateSchema(schemaName: string): MongooseClassDefinition {
    // Check cache first
    const cached = this.generatedSchemas.get(schemaName);
    if (cached) {
      return cached;
    }

    // Try to get Zod schema first (new approach)
    try {
      const zodSchema = ZodGenerator.generateSchema(schemaName);
      const mongooseClass = this.buildMongooseFromZodSchema(
        schemaName,
        zodSchema
      );
      this.generatedSchemas.set(schemaName, mongooseClass);
      return mongooseClass;
    } catch (error) {
      // Fallback to parsed schema (legacy approach)
      const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
      if (!schemaDef) {
        throw new Error(`Schema definition not found: ${schemaName}`);
      }

      const mongooseClass = this.buildMongooseClass(schemaDef);
      this.generatedSchemas.set(schemaName, mongooseClass);
      return mongooseClass;
    }
  }

  /**
   * Generate a Mongoose schema class definition from a parsed schema (legacy)
   */
  static generateSchemaFromParsedSchema(
    schemaName: string
  ): MongooseClassDefinition {
    const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
    if (!schemaDef) {
      throw new Error(`Schema definition not found: ${schemaName}`);
    }

    return this.buildMongooseClass(schemaDef);
  }

  /**
   * Build a Mongoose class definition from a Zod schema
   */
  private static buildMongooseFromZodSchema(
    schemaName: string,
    zodSchema: z.ZodSchema
  ): MongooseClassDefinition {
    const className = `${schemaName}Schema`;
    const imports = new Set<string>();
    const classDecorators: string[] = [];
    const properties: MongooseClassDefinition['properties'] = [];

    // Add base imports
    imports.add("import { Prop, Schema } from '@nestjs/mongoose';");

    // Add class decorator
    classDecorators.push('@Schema()');

    // Extract properties from Zod schema
    if (zodSchema instanceof z.ZodObject) {
      const shape = zodSchema.shape;
      for (const [fieldName, fieldSchema] of Object.entries(shape)) {
        const propertyDef = this.buildPropertyFromZodSchema(
          fieldName,
          fieldSchema as z.ZodSchema,
          imports
        );
        properties.push(propertyDef);
      }
    }

    return {
      className,
      imports: Array.from(imports),
      decorators: classDecorators,
      properties,
    };
  }

  /**
   * Build property definition from Zod schema
   */
  private static buildPropertyFromZodSchema(
    fieldName: string,
    fieldSchema: z.ZodSchema,
    imports: Set<string>
  ): MongooseClassDefinition['properties'][0] {
    let type = 'Object';
    let required = true;
    let config: MongoosePropertyConfig = { type };

    // Handle optional fields
    if (fieldSchema instanceof z.ZodOptional) {
      required = false;
      fieldSchema = (fieldSchema as any)._def.innerType;
    }

    // Handle nullable fields
    if (fieldSchema instanceof z.ZodNullable) {
      fieldSchema = (fieldSchema as any)._def.innerType;
    }

    // Handle different Zod types
    if (fieldSchema instanceof z.ZodString) {
      config = { type: 'String' };
      type = 'string';

      // Handle enum (check for ZodEnum after unwrapping)
      const def = (fieldSchema as any)._def;
      if (def && def.typeName === 'ZodEnum') {
        config.enum = def.values;
        type = def.values.map((v: string) => `'${v}'`).join(' | ');
      }

      // Handle string validations (basic support)
      const checks = (fieldSchema as any)._def?.checks || [];
      for (const check of checks) {
        if (check.kind === 'min') {
          config.minLength = check.value;
        }
        if (check.kind === 'max') {
          config.maxLength = check.value;
        }
        if (check.kind === 'regex') {
          config.match = check.regex;
        }
      }
    } else if (fieldSchema instanceof z.ZodNumber) {
      config = { type: 'Number' };
      type = 'number';
    } else if (fieldSchema instanceof z.ZodBoolean) {
      config = { type: 'Boolean' };
      type = 'boolean';
    } else if (fieldSchema instanceof z.ZodArray) {
      const elementType = fieldSchema.element;
      if (elementType instanceof z.ZodString) {
        config = { type: '[String]' };
        type = 'string[]';
      } else if (elementType instanceof z.ZodNumber) {
        config = { type: '[Number]' };
        type = 'number[]';
      } else if (elementType instanceof z.ZodBoolean) {
        config = { type: '[Boolean]' };
        type = 'boolean[]';
      } else if (elementType instanceof z.ZodObject) {
        config = { type: '[Object]' };
        type = 'object[]';
      } else {
        config = { type: '[Object]' };
        type = 'unknown[]';
      }
    } else if (fieldSchema instanceof z.ZodObject) {
      config = { type: 'Object' };
      type = 'object';
    } else if (fieldSchema instanceof z.ZodEnum) {
      const def = (fieldSchema as any)._def;
      config = {
        type: 'String',
        enum: def.values,
      };
      type = def.values.map((v: string) => `'${v}'`).join(' | ');
    }

    if (required) {
      config.required = true;
    }

    const propConfig = this.formatPropConfig(config);

    return {
      name: fieldName,
      propConfig,
      type,
      required,
    };
  }

  /**
   * Build a Mongoose class definition from parsed schema (legacy)
   */
  private static buildMongooseClass(
    schema: ParsedSchema
  ): MongooseClassDefinition {
    const className = `${schema.name}Schema`;
    const imports = new Set<string>();
    const classDecorators: string[] = [];
    const properties: MongooseClassDefinition['properties'] = [];

    // Add base imports
    imports.add("import { Prop, Schema } from '@nestjs/mongoose';");

    // Add class decorator
    classDecorators.push('@Schema()');

    for (const [fieldName, fieldDef] of Object.entries(schema.fields)) {
      const propertyDef = this.buildPropertyDefinition(fieldDef, imports);
      properties.push({
        name: fieldName,
        propConfig: propertyDef.propConfig,
        type: propertyDef.type,
        required: fieldDef.required,
      });
    }

    return {
      className,
      imports: Array.from(imports),
      decorators: classDecorators,
      properties,
    };
  }

  /**
   * Build property definition with @Prop decorator config
   */
  private static buildPropertyDefinition(
    field: ParsedField,
    imports: Set<string>
  ): { propConfig: string; type: string } {
    switch (field.type) {
      case 'string':
        return this.buildStringProperty(field);

      case 'number':
        return this.buildNumberProperty(field);

      case 'boolean':
        return this.buildBooleanProperty(field);

      case 'array':
        return this.buildArrayProperty(field, imports);

      case 'object':
        return this.buildObjectProperty(field, imports);

      default:
        return { propConfig: '{ type: Object }', type: 'unknown' };
    }
  }

  /**
   * Build string property with validations
   */
  private static buildStringProperty(field: ParsedField): {
    propConfig: string;
    type: string;
  } {
    const config: MongoosePropertyConfig = {
      type: 'String',
    };

    if (field.required) {
      config.required = true;
    }

    if (field.enum && field.enum.length > 0) {
      config.enum = field.enum;
    }

    if (field.pattern) {
      config.match = field.pattern;
    }

    if (field.minLength !== undefined) {
      config.minLength = field.minLength;
    }

    if (field.maxLength !== undefined) {
      config.maxLength = field.maxLength;
    }

    const propConfig = this.formatPropConfig(config);
    const type = field.nullable ? 'string | null' : 'string';

    return { propConfig, type };
  }

  /**
   * Build number property with validations
   */
  private static buildNumberProperty(field: ParsedField): {
    propConfig: string;
    type: string;
  } {
    const config: MongoosePropertyConfig = {
      type: 'Number',
    };

    if (field.required) {
      config.required = true;
    }

    const propConfig = this.formatPropConfig(config);
    const type = field.nullable ? 'number | null' : 'number';

    return { propConfig, type };
  }

  /**
   * Build boolean property with validations
   */
  private static buildBooleanProperty(field: ParsedField): {
    propConfig: string;
    type: string;
  } {
    const config: MongoosePropertyConfig = {
      type: 'Boolean',
    };

    if (field.required) {
      config.required = true;
    }

    const propConfig = this.formatPropConfig(config);
    const type = field.nullable ? 'boolean | null' : 'boolean';

    return { propConfig, type };
  }

  /**
   * Build array property with validations
   */
  private static buildArrayProperty(
    field: ParsedField,
    _imports: Set<string>
  ): { propConfig: string; type: string } {
    const config: MongoosePropertyConfig = {
      type: 'Array',
    };

    if (field.required) {
      config.required = true;
    }

    if (field.items) {
      switch (field.items.type) {
        case 'string':
          config.type = '[String]';
          break;
        case 'number':
          config.type = '[Number]';
          break;
        case 'boolean':
          config.type = '[Boolean]';
          break;
        case 'object':
          // For nested objects, we'd reference the schema class
          config.type = '[Object]'; // This would need refinement for specific object schemas
          break;
        default:
          config.type = '[Object]';
      }

      const itemType = this.getMongooseType(field.items);
      const arrayType = field.nullable
        ? `${itemType}[] | null`
        : `${itemType}[]`;
      const propConfig = this.formatPropConfig(config);

      return { propConfig, type: arrayType };
    }

    config.type = '[Object]';
    const propConfig = this.formatPropConfig(config);
    const type = field.nullable ? 'unknown[] | null' : 'unknown[]';

    return { propConfig, type };
  }

  /**
   * Build object property with validations
   */
  private static buildObjectProperty(
    field: ParsedField,
    _imports: Set<string>
  ): { propConfig: string; type: string } {
    const config: MongoosePropertyConfig = {
      type: 'Object',
    };

    if (field.required) {
      config.required = true;
    }

    const propConfig = this.formatPropConfig(config);
    const type = field.nullable ? 'object | null' : 'object';

    return { propConfig, type };
  }

  /**
   * Get Mongoose type string for a field
   */
  private static getMongooseType(field: ParsedField): string {
    switch (field.type) {
      case 'string':
        return 'string';
      case 'number':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'array':
        if (field.items) {
          const itemType = this.getMongooseType(field.items);
          return `${itemType}[]`;
        }
        return 'unknown[]';
      case 'object':
        return 'object';
      default:
        return 'unknown';
    }
  }

  /**
   * Format @Prop decorator configuration
   */
  private static formatPropConfig(config: MongoosePropertyConfig): string {
    const entries = Object.entries(config);

    if (entries.length === 0) {
      return '{}';
    }

    const formattedEntries = entries.map(([key, value]) => {
      if (typeof value === 'string') {
        return `${key}: ${value}`;
      } else if (Array.isArray(value)) {
        if (value.every(v => typeof v === 'string')) {
          return `${key}: [${value.map(v => `'${v}'`).join(', ')}]`;
        } else {
          return `${key}: ${JSON.stringify(value)}`;
        }
      } else if (value instanceof RegExp) {
        return `${key}: ${value}`;
      } else {
        return `${key}: ${JSON.stringify(value)}`;
      }
    });

    return `{ ${formattedEntries.join(', ')} }`;
  }

  /**
   * Generate TypeScript class code from Mongoose definition
   */
  static generateClassCode(schemaDef: MongooseClassDefinition): string {
    let code = '';

    // Add imports
    code += `${schemaDef.imports.join('\n')}\n\n`;

    // Add class decorators
    if (schemaDef.decorators.length > 0) {
      code += `${schemaDef.decorators.join('\n')}\n`;
    }

    // Add class declaration
    code += `export class ${schemaDef.className} {\n`;

    // Add properties
    for (const prop of schemaDef.properties) {
      // Add @Prop decorator
      code += `  @Prop(${prop.propConfig})\n`;

      // Add property declaration
      const required = prop.required ? '!' : '?';
      code += `  ${prop.name}${required}: ${prop.type};\n\n`;
    }

    code += '}\n';

    return code;
  }

  /**
   * Generate all Mongoose schemas from JSON schema definitions
   */
  static generateAllSchemas(): Record<string, MongooseClassDefinition> {
    const allSchemas = JSONSchemaParser.getAllSchemaDefinitions();
    const generatedSchemas: Record<string, MongooseClassDefinition> = {};

    for (const schemaName of Object.keys(allSchemas)) {
      generatedSchemas[schemaName] = this.generateSchema(schemaName);
    }

    return generatedSchemas;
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
  static getCachedSchema(
    schemaName: string
  ): MongooseClassDefinition | undefined {
    return this.generatedSchemas.get(schemaName);
  }
}
