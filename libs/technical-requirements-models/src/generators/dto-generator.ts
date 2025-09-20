import * as fs from 'fs';
import * as path from 'path';
import {
  JSONSchemaParser,
  type ParsedSchema,
  type ParsedField,
} from './json-schema-parser';

export interface DTOClassDefinition {
  className: string;
  imports: string[];
  decorators: string[];
  properties: DTOPropertyDefinition[];
}

export interface DTOPropertyDefinition {
  name: string;
  type: string;
  decorators: string[];
  isOptional: boolean;
  comment?: string;
}

export interface DTOGenerationOptions {
  outputDir?: string;
  dryRun?: boolean;
  verbose?: boolean;
}

export interface DTOGenerationResult {
  success: boolean;
  generatedFiles: Array<{
    fileName: string;
    properties: number;
  }>;
  errors: Array<{
    schemaName: string;
    error: string;
  }>;
  duration: number;
}

/**
 * Generates TypeScript DTO classes from JSON Schema definitions
 */
export class DTOGenerator {
  private static cache: Map<string, DTOClassDefinition> = new Map();

  /**
   * Generate DTOs for all schemas in the registry
   */
  static generateAllDTOs(): Record<string, DTOClassDefinition> {
    const schemas = JSONSchemaParser.getAllSchemaDefinitions();
    const dtos: Record<string, DTOClassDefinition> = {};

    for (const [name, schema] of Object.entries(schemas)) {
      const dto = this.generateDTOFromSchema(name, schema);
      dtos[name] = dto;
      this.cache.set(name, dto);
    }

    return dtos;
  }

  /**
   * Generate a single DTO from a schema definition
   */
  static generateDTOFromSchema(
    schemaName: string,
    schema: ParsedSchema
  ): DTOClassDefinition {
    const className = `${this.toPascalCase(schemaName)}Dto`;
    const imports = new Set<string>();
    const properties: DTOPropertyDefinition[] = [];

    // Add class-validator imports
    imports.add(
      "import { IsNotEmpty, IsOptional, IsString, IsArray, IsIn, MinLength, MaxLength } from 'class-validator';"
    );

    // Process fields from ParsedSchema
    for (const [fieldName, field] of Object.entries(schema.fields)) {
      const property = this.generatePropertyFromParsedField(fieldName, field);
      properties.push(property);

      // Handle nested object types
      if (field.type === 'object') {
        const nestedClassName = `${this.toPascalCase(fieldName)}Dto`;
        imports.add(
          `import { ${nestedClassName} } from './${this.toKebabCase(
            fieldName
          )}.dto';`
        );
        property.type = nestedClassName;
      }
    }

    return {
      className,
      imports: Array.from(imports),
      decorators: [],
      properties,
    };
  }

  /**
   * Generate a property definition from parsed field
   */
  private static generatePropertyFromParsedField(
    propName: string,
    field: ParsedField
  ): DTOPropertyDefinition {
    const decorators: string[] = [];
    const isOptional = !field.required;

    // Add required/optional decorators
    if (field.required) {
      decorators.push('@IsNotEmpty()');
    } else {
      decorators.push('@IsOptional()');
    }

    // Determine TypeScript type and add validation decorators
    let tsType = 'string'; // default

    switch (field.type) {
      case 'string':
        decorators.push('@IsString()');
        if (field.enum) {
          decorators.push(
            `@IsIn([${field.enum.map(val => `'${val}'`).join(', ')}])`
          );
          tsType = field.enum.map(val => `'${val}'`).join(' | ');
        } else {
          tsType = 'string';
        }
        if (field.minLength) {
          decorators.push(`@MinLength(${field.minLength})`);
        }
        if (field.maxLength) {
          decorators.push(`@MaxLength(${field.maxLength})`);
        }
        break;

      case 'array':
        decorators.push('@IsArray()');
        if (field.items?.type === 'string') {
          decorators.push('@IsString({ each: true })');
          tsType = 'string[]';
        } else {
          tsType = 'unknown[]';
        }
        break;

      case 'object':
        // Will be handled by nested DTO class
        tsType = 'object';
        break;

      case 'boolean':
        tsType = 'boolean';
        break;

      case 'number':
        tsType = 'number';
        break;

      default:
        tsType = 'unknown';
    }

    return {
      name: propName,
      type: tsType,
      decorators,
      isOptional,
      comment: undefined, // ParsedField doesn't have description
    };
  }

  /**
   * Generate TypeScript class code from DTO definition
   */
  static generateClassCode(definition: DTOClassDefinition): string {
    const lines: string[] = [];

    // Add imports
    definition.imports.forEach(importLine => {
      lines.push(importLine);
    });
    lines.push('');

    // Add class decorators
    definition.decorators.forEach(decorator => {
      lines.push(decorator);
    });

    // Add class declaration
    lines.push(`export class ${definition.className} {`);

    // Add properties
    definition.properties.forEach((prop, index) => {
      // Add comment if available
      if (prop.comment) {
        lines.push(`  /**`);
        lines.push(`   * ${prop.comment}`);
        lines.push(`   */`);
      }

      // Add decorators
      prop.decorators.forEach(decorator => {
        lines.push(`  ${decorator}`);
      });

      // Add property declaration
      const optionalMark = prop.isOptional ? '?' : '';
      lines.push(`  ${prop.name}${optionalMark}: ${prop.type};`);

      // Add spacing between properties (except last one)
      if (index < definition.properties.length - 1) {
        lines.push('');
      }
    });

    lines.push('}');

    return lines.join('\n');
  }

  /**
   * Clear the cache
   */
  static clearCache(): void {
    this.cache.clear();
  }

  /**
   * Convert string to PascalCase
   */
  private static toPascalCase(str: string): string {
    return str
      .split(/[-_\s]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }

  /**
   * Convert string to kebab-case
   */
  private static toKebabCase(str: string): string {
    return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  }
}

/**
 * File generator for writing DTO files to disk
 */
export class DTOFileGenerator {
  /**
   * Generate DTO files from schemas
   */
  async generateDTOFiles(
    options: DTOGenerationOptions = {}
  ): Promise<DTOGenerationResult> {
    const startTime = Date.now();
    const errors: Array<{ schemaName: string; error: string }> = [];
    const generatedFiles: Array<{ fileName: string; properties: number }> = [];

    try {
      // Get all DTO definitions
      const dtoDefinitions = DTOGenerator.generateAllDTOs();

      for (const [schemaName, definition] of Object.entries(dtoDefinitions)) {
        try {
          const fileName = `${DTOGenerator['toKebabCase'](schemaName)}.dto.ts`;
          const fileContent = DTOGenerator.generateClassCode(definition);

          if (options.verbose) {
            // DTO file generated successfully
          }

          if (!options.dryRun && options.outputDir) {
            // Ensure output directory exists
            await fs.promises.mkdir(options.outputDir, { recursive: true });

            // Write file
            const filePath = path.join(options.outputDir, fileName);
            await fs.promises.writeFile(filePath, fileContent, 'utf8');
          }

          generatedFiles.push({
            fileName,
            properties: definition.properties.length,
          });
        } catch (error) {
          errors.push({
            schemaName,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }

      return {
        success: true,
        generatedFiles,
        errors,
        duration: Date.now() - startTime,
      };
    } catch (error) {
      return {
        success: false,
        generatedFiles,
        errors: [
          {
            schemaName: 'general',
            error: error instanceof Error ? error.message : String(error),
          },
        ],
        duration: Date.now() - startTime,
      };
    }
  }
}
