// Class-Validator DTO Generator - Generates DTO classes from Zod schemas

/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */

import { z } from 'zod';
import { ZodGenerator } from './zod-generator';
import {
  JSONSchemaParser,
  type ParsedField,
  type ParsedSchema,
} from './json-schema-parser';

export interface DTOClassDefinition {
  className: string;
  imports: string[];
  decorators: string[];
  properties: Array<{
    name: string;
    type: string;
    decorators: string[];
    optional: boolean;
  }>;
}

export class DTOGenerator {
  private static generatedDTOs: Map<string, DTOClassDefinition> = new Map();

  /**
   * Generate a DTO class definition from a Zod schema
   */
  static generateDTO(schemaName: string): DTOClassDefinition {
    // Check cache first
    const cached = this.generatedDTOs.get(schemaName);
    if (cached) {
      return cached;
    }

    // Try to get Zod schema first (new approach)
    try {
      const zodSchema = ZodGenerator.generateSchema(schemaName);
      const dtoClass = this.buildDTOFromZodSchema(schemaName, zodSchema);
      this.generatedDTOs.set(schemaName, dtoClass);
      return dtoClass;
    } catch (error) {
      // Fallback to parsed schema (legacy approach)
      const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
      if (!schemaDef) {
        throw new Error(`Schema definition not found: ${schemaName}`);
      }

      const dtoClass = this.buildDTOClass(schemaDef);
      this.generatedDTOs.set(schemaName, dtoClass);
      return dtoClass;
    }
  }

  /**
   * Generate a DTO class definition from a parsed schema (legacy)
   */
  static generateDTOFromParsedSchema(schemaName: string): DTOClassDefinition {
    const schemaDef = JSONSchemaParser.getSchemaDefinition(schemaName);
    if (!schemaDef) {
      throw new Error(`Schema definition not found: ${schemaName}`);
    }

    return this.buildDTOClass(schemaDef);
  }

  /**
   * Build a DTO class definition from a Zod schema
   */
  private static buildDTOFromZodSchema(
    schemaName: string,
    zodSchema: z.ZodSchema
  ): DTOClassDefinition {
    const className = `${schemaName}Dto`;
    const imports = new Set<string>();
    const classDecorators: string[] = [];
    const properties: DTOClassDefinition['properties'] = [];

    // Add base imports
    imports.add("import { Type } from 'class-transformer';");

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
  ): DTOClassDefinition['properties'][0] {
    const decorators: string[] = [];
    let type = 'unknown';
    let optional = false;

    // Handle optional fields
    if (fieldSchema instanceof z.ZodOptional) {
      optional = true;
      fieldSchema = (fieldSchema as any)._def.innerType;
    }

    // Handle nullable fields
    if (fieldSchema instanceof z.ZodNullable) {
      fieldSchema = (fieldSchema as any)._def.innerType;
    }

    // Add required/optional decorators
    if (!optional) {
      decorators.push('@IsNotEmpty()');
      imports.add("import { IsNotEmpty } from 'class-validator';");
    } else {
      decorators.push('@IsOptional()');
      imports.add("import { IsOptional } from 'class-validator';");
    }

    // Handle different Zod types
    if (fieldSchema instanceof z.ZodString) {
      decorators.push('@IsString()');
      imports.add("import { IsString } from 'class-validator';");
      type = 'string';

      // Handle enum (check for ZodEnum after unwrapping)
      const def = (fieldSchema as any)._def;
      if (def && def.typeName === 'ZodEnum') {
        const enumValues = def.values.map((v: string) => `'${v}'`).join(', ');
        decorators.push(`@IsIn([${enumValues}])`);
        imports.add("import { IsIn } from 'class-validator';");
        type = def.values.map((v: string) => `'${v}'`).join(' | ');
      }

      // Handle string validations (basic support)
      const checks = (fieldSchema as any)._def?.checks || [];
      for (const check of checks) {
        if (check.kind === 'min') {
          decorators.push(`@MinLength(${check.value})`);
          imports.add("import { MinLength } from 'class-validator';");
        }
        if (check.kind === 'max') {
          decorators.push(`@MaxLength(${check.value})`);
          imports.add("import { MaxLength } from 'class-validator';");
        }
      }
    } else if (fieldSchema instanceof z.ZodNumber) {
      decorators.push('@IsNumber()');
      imports.add("import { IsNumber } from 'class-validator';");
      type = 'number';
    } else if (fieldSchema instanceof z.ZodBoolean) {
      decorators.push('@IsBoolean()');
      imports.add("import { IsBoolean } from 'class-validator';");
      type = 'boolean';
    } else if (fieldSchema instanceof z.ZodArray) {
      decorators.push('@IsArray()');
      imports.add("import { IsArray } from 'class-validator';");

      const elementType = fieldSchema.element;
      if (elementType instanceof z.ZodString) {
        decorators.push('@IsString({ each: true })');
        imports.add("import { IsString } from 'class-validator';");
        type = 'string[]';
      } else if (elementType instanceof z.ZodObject) {
        decorators.push('@ValidateNested({ each: true })');
        imports.add("import { ValidateNested } from 'class-validator';");
        type = 'object[]';
      } else {
        type = 'unknown[]';
      }
    } else if (fieldSchema instanceof z.ZodObject) {
      decorators.push('@ValidateNested()');
      imports.add("import { ValidateNested } from 'class-validator';");
      type = 'object';
    } else if (fieldSchema instanceof z.ZodEnum) {
      const def = (fieldSchema as any)._def;
      const enumValues = def.values.map((v: string) => `'${v}'`).join(', ');
      decorators.push(`@IsIn([${enumValues}])`);
      imports.add("import { IsIn } from 'class-validator';");
      type = def.values.map((v: string) => `'${v}'`).join(' | ');
    }

    return {
      name: fieldName,
      type,
      decorators,
      optional,
    };
  }

  /**
   * Build a DTO class definition from parsed schema (legacy)
   */
  private static buildDTOClass(schema: ParsedSchema): DTOClassDefinition {
    const className = `${schema.name}Dto`;
    const imports = new Set<string>();
    const classDecorators: string[] = [];
    const properties: DTOClassDefinition['properties'] = [];

    // Add base imports
    imports.add("import { Type } from 'class-transformer';");

    for (const [fieldName, fieldDef] of Object.entries(schema.fields)) {
      const propertyDef = this.buildPropertyDefinition(fieldDef, imports);
      properties.push({
        name: fieldName,
        type: propertyDef.type,
        decorators: propertyDef.decorators,
        optional: !fieldDef.required,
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
   * Build property definition with decorators and type
   */
  private static buildPropertyDefinition(
    field: ParsedField,
    imports: Set<string>
  ): { type: string; decorators: string[] } {
    const decorators: string[] = [];

    // Add required/optional decorators
    if (field.required) {
      decorators.push('@IsNotEmpty()');
      imports.add("import { IsNotEmpty } from 'class-validator';");
    } else {
      decorators.push('@IsOptional()');
      imports.add("import { IsOptional } from 'class-validator';");
    }

    // Build type-specific decorators and types
    switch (field.type) {
      case 'string':
        return this.buildStringProperty(field, decorators, imports);

      case 'number':
        return this.buildNumberProperty(field, decorators, imports);

      case 'boolean':
        return this.buildBooleanProperty(field, decorators, imports);

      case 'array':
        return this.buildArrayProperty(field, decorators, imports);

      case 'object':
        return this.buildObjectProperty(field, decorators, imports);

      default:
        decorators.push('@IsOptional()');
        return { type: 'unknown', decorators };
    }
  }

  /**
   * Build string property with validations
   */
  private static buildStringProperty(
    field: ParsedField,
    decorators: string[],
    imports: Set<string>
  ): { type: string; decorators: string[] } {
    decorators.push('@IsString()');
    imports.add("import { IsString } from 'class-validator';");

    // Add enum constraint
    if (field.enum && field.enum.length > 0) {
      const enumValues = field.enum.map(v => `'${v}'`).join(', ');
      decorators.push(`@IsIn([${enumValues}])`);
      imports.add("import { IsIn } from 'class-validator';");

      return {
        type: field.enum.map(v => `'${v}'`).join(' | '),
        decorators,
      };
    }

    // Add pattern constraint
    if (field.pattern) {
      decorators.push(`@Matches(${field.pattern})`);
      imports.add("import { Matches } from 'class-validator';");
    }

    // Add length constraints
    if (field.maxLength !== undefined) {
      decorators.push(`@MaxLength(${field.maxLength})`);
      imports.add("import { MaxLength } from 'class-validator';");
    }

    if (field.minLength !== undefined) {
      decorators.push(`@MinLength(${field.minLength})`);
      imports.add("import { MinLength } from 'class-validator';");
    }

    const type = field.nullable ? 'string | null' : 'string';
    return { type, decorators };
  }

  /**
   * Build number property with validations
   */
  private static buildNumberProperty(
    field: ParsedField,
    decorators: string[],
    imports: Set<string>
  ): { type: string; decorators: string[] } {
    decorators.push('@IsNumber()');
    imports.add("import { IsNumber } from 'class-validator';");

    const type = field.nullable ? 'number | null' : 'number';
    return { type, decorators };
  }

  /**
   * Build boolean property with validations
   */
  private static buildBooleanProperty(
    field: ParsedField,
    decorators: string[],
    imports: Set<string>
  ): { type: string; decorators: string[] } {
    decorators.push('@IsBoolean()');
    imports.add("import { IsBoolean } from 'class-validator';");

    const type = field.nullable ? 'boolean | null' : 'boolean';
    return { type, decorators };
  }

  /**
   * Build array property with validations
   */
  private static buildArrayProperty(
    field: ParsedField,
    decorators: string[],
    imports: Set<string>
  ): { type: string; decorators: string[] } {
    decorators.push('@IsArray()');
    imports.add("import { IsArray } from 'class-validator';");

    if (field.items) {
      // Add item-level validation
      if (field.items.type === 'string') {
        decorators.push('@IsString({ each: true })');
        imports.add("import { IsString } from 'class-validator';");
      } else if (field.items.type === 'object') {
        decorators.push('@ValidateNested({ each: true })');
        imports.add("import { ValidateNested } from 'class-validator';");
        // Note: @Type decorator would need to be added manually for specific types
      }

      const itemType = this.getTypeScriptType(field.items);
      const type = field.nullable ? `${itemType}[] | null` : `${itemType}[]`;
      return { type, decorators };
    }

    const type = field.nullable ? 'unknown[] | null' : 'unknown[]';
    return { type, decorators };
  }

  /**
   * Build object property with validations
   */
  private static buildObjectProperty(
    field: ParsedField,
    decorators: string[],
    imports: Set<string>
  ): { type: string; decorators: string[] } {
    decorators.push('@ValidateNested()');
    imports.add("import { ValidateNested } from 'class-validator';");

    // Note: @Type decorator would need to be added manually for specific types
    const type = field.nullable ? 'object | null' : 'object';
    return { type, decorators };
  }

  /**
   * Get TypeScript type string for a field
   */
  private static getTypeScriptType(field: ParsedField): string {
    switch (field.type) {
      case 'string':
        if (field.enum && field.enum.length > 0) {
          return field.enum.map(v => `'${v}'`).join(' | ');
        }
        return 'string';

      case 'number':
        return 'number';

      case 'boolean':
        return 'boolean';

      case 'array':
        if (field.items) {
          const itemType = this.getTypeScriptType(field.items);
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
   * Generate TypeScript class code from DTO definition
   */
  static generateClassCode(dtoDef: DTOClassDefinition): string {
    let code = '';

    // Add imports
    code += `${dtoDef.imports.join('\n')}\n\n`;

    // Add class decorators
    if (dtoDef.decorators.length > 0) {
      code += `${dtoDef.decorators.join('\n')}\n`;
    }

    // Add class declaration
    code += `export class ${dtoDef.className} {\n`;

    // Add properties
    for (const prop of dtoDef.properties) {
      // Add property decorators
      for (const decorator of prop.decorators) {
        code += `  ${decorator}\n`;
      }

      // Add property declaration
      const optional = prop.optional ? '?' : '!';
      code += `  ${prop.name}${optional}: ${prop.type};\n\n`;
    }

    code += '}\n';

    return code;
  }

  /**
   * Generate all DTO classes from JSON schema definitions
   */
  static generateAllDTOs(): Record<string, DTOClassDefinition> {
    const allSchemas = JSONSchemaParser.getAllSchemaDefinitions();
    const generatedDTOs: Record<string, DTOClassDefinition> = {};

    for (const schemaName of Object.keys(allSchemas)) {
      generatedDTOs[schemaName] = this.generateDTO(schemaName);
    }

    return generatedDTOs;
  }

  /**
   * Clear the DTO cache
   */
  static clearCache(): void {
    this.generatedDTOs.clear();
  }

  /**
   * Get a cached DTO
   */
  static getCachedDTO(schemaName: string): DTOClassDefinition | undefined {
    return this.generatedDTOs.get(schemaName);
  }
}
