// JSON Schema Parser - Loads and parses the technical requirements JSON schema

import * as fs from 'fs';
import * as path from 'path';

// JSON Schema interfaces
export interface JSONSchemaProperty {
  type: string | string[];
  description?: string;
  enum?: string[];
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  format?: string;
  properties?: Record<string, JSONSchemaProperty>;
  items?: JSONSchemaProperty;
  required?: string[];
  additionalProperties?: boolean;
  maxItems?: number;
}

export interface JSONSchema {
  $schema: string;
  title: string;
  description: string;
  type: string;
  required: string[];
  properties: Record<string, JSONSchemaProperty>;
  additionalProperties: boolean;
}

export interface ParsedField {
  name: string;
  type: 'string' | 'array' | 'object' | 'boolean' | 'number';
  required: boolean;
  nullable: boolean;
  enum?: string[];
  pattern?: RegExp;
  minLength?: number;
  maxLength?: number;
  items?: ParsedField;
  properties?: Record<string, ParsedField>;
}

export interface ParsedSchema {
  name: string;
  fields: Record<string, ParsedField>;
}

export class JSONSchemaParser {
  private static schemaCache: JSONSchema | null = null;

  /**
   * Load the JSON schema from the config file
   */
  static loadSchema(): JSONSchema {
    if (this.schemaCache) {
      return this.schemaCache;
    }

    // Try the bundled location first (for MCP server)
    let schemaPath = path.join(
      __dirname,
      'config',
      'technical-requirements.schema.json'
    );

    // Fallback to development location (for library in source)
    if (!fs.existsSync(schemaPath)) {
      schemaPath = path.join(
        __dirname,
        '..',
        '..',
        'config',
        'technical-requirements.schema.json'
      );
    }

    try {
      const schemaContent = fs.readFileSync(schemaPath, 'utf-8');
      this.schemaCache = JSON.parse(schemaContent) as JSONSchema;
      return this.schemaCache;
    } catch (error) {
      throw new Error(
        `Failed to load JSON schema from ${schemaPath}: ${error}`
      );
    }
  }

  /**
   * Parse a JSON Schema property into our internal format
   */
  static parseProperty(
    name: string,
    property: JSONSchemaProperty,
    requiredFields: string[] = []
  ): ParsedField {
    const isRequired = requiredFields.includes(name);
    const isNullable =
      Array.isArray(property.type) && property.type.includes('null');

    // Determine the primary type
    const primaryType = Array.isArray(property.type)
      ? property.type.find(t => t !== 'null') || 'string'
      : property.type;

    const parsedField: ParsedField = {
      name,
      type: this.mapJsonSchemaType(primaryType),
      required: isRequired,
      nullable: isNullable,
    };

    // Add validation constraints
    if (property.enum) {
      parsedField.enum = property.enum;
    }

    if (property.pattern) {
      parsedField.pattern = new RegExp(property.pattern);
    }

    if (property.minLength !== undefined) {
      parsedField.minLength = property.minLength;
    }

    if (property.maxLength !== undefined) {
      parsedField.maxLength = property.maxLength;
    }

    // Handle array types
    if (primaryType === 'array' && property.items) {
      parsedField.items = this.parseProperty('item', property.items, []);
    }

    // Handle object types
    if (primaryType === 'object' && property.properties) {
      parsedField.properties = {};
      const objectRequired = property.required || [];

      for (const [propName, propDef] of Object.entries(property.properties)) {
        parsedField.properties[propName] = this.parseProperty(
          propName,
          propDef,
          objectRequired
        );
      }
    }

    return parsedField;
  }

  /**
   * Map JSON Schema types to our internal type system
   */
  private static mapJsonSchemaType(jsonType: string): ParsedField['type'] {
    switch (jsonType) {
      case 'string':
        return 'string';
      case 'array':
        return 'array';
      case 'object':
        return 'object';
      case 'boolean':
        return 'boolean';
      case 'number':
      case 'integer':
        return 'number';
      default:
        return 'string'; // Default fallback
    }
  }

  /**
   * Parse the entire JSON schema into structured definitions
   */
  static parseSchema(): Record<string, ParsedSchema> {
    const schema = this.loadSchema();
    const parsedSchemas: Record<string, ParsedSchema> = {};

    // Parse the root schema
    parsedSchemas['TechnicalRequirement'] = {
      name: 'TechnicalRequirement',
      fields: this.parseObject(schema.properties, schema.required),
    };

    // Parse nested object schemas
    this.extractNestedSchemas(schema.properties, parsedSchemas);

    return parsedSchemas;
  }

  /**
   * Parse an object's properties into fields
   */
  private static parseObject(
    properties: Record<string, JSONSchemaProperty>,
    required: string[] = []
  ): Record<string, ParsedField> {
    const fields: Record<string, ParsedField> = {};

    for (const [propName, propDef] of Object.entries(properties)) {
      fields[propName] = this.parseProperty(propName, propDef, required);
    }

    return fields;
  }

  /**
   * Extract nested object schemas as separate schema definitions
   */
  private static extractNestedSchemas(
    properties: Record<string, JSONSchemaProperty>,
    parsedSchemas: Record<string, ParsedSchema>,
    _parentPath = ''
  ): void {
    for (const [propName, propDef] of Object.entries(properties)) {
      const schemaName = this.capitalizeFirst(propName);

      // Handle direct object properties
      if (propDef.type === 'object' && propDef.properties) {
        parsedSchemas[schemaName] = {
          name: schemaName,
          fields: this.parseObject(propDef.properties, propDef.required),
        };

        // Recursively extract nested schemas
        this.extractNestedSchemas(propDef.properties, parsedSchemas, propName);
      }

      // Handle array items that are objects
      if (
        propDef.type === 'array' &&
        propDef.items?.type === 'object' &&
        propDef.items.properties
      ) {
        const itemSchemaName = this.singularize(schemaName);
        parsedSchemas[itemSchemaName] = {
          name: itemSchemaName,
          fields: this.parseObject(
            propDef.items.properties,
            propDef.items.required
          ),
        };

        // Recursively extract nested schemas from array items
        this.extractNestedSchemas(
          propDef.items.properties,
          parsedSchemas,
          itemSchemaName
        );
      }
    }
  }

  /**
   * Capitalize the first letter of a string
   */
  private static capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Convert plural form to singular (simple implementation)
   */
  private static singularize(str: string): string {
    // Simple singularization rules
    if (str.endsWith('ies')) {
      return `${str.slice(0, -3)}y`;
    }
    if (str.endsWith('s')) {
      return str.slice(0, -1);
    }
    return str;
  }

  /**
   * Get schema definition by name
   */
  static getSchemaDefinition(name: string): ParsedSchema | undefined {
    const schemas = this.parseSchema();
    return schemas[name];
  }

  /**
   * Get all schema definitions
   */
  static getAllSchemaDefinitions(): Record<string, ParsedSchema> {
    return this.parseSchema();
  }
}
