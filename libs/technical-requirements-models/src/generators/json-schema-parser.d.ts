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
export declare class JSONSchemaParser {
  private static schemaCache;
  /**
   * Load the JSON schema from the config file
   */
  static loadSchema(): JSONSchema;
  /**
   * Parse a JSON Schema property into our internal format
   */
  static parseProperty(
    name: string,
    property: JSONSchemaProperty,
    requiredFields?: string[]
  ): ParsedField;
  /**
   * Map JSON Schema types to our internal type system
   */
  private static mapJsonSchemaType;
  /**
   * Parse the entire JSON schema into structured definitions
   */
  static parseSchema(): Record<string, ParsedSchema>;
  /**
   * Parse an object's properties into fields
   */
  private static parseObject;
  /**
   * Extract nested object schemas as separate schema definitions
   */
  private static extractNestedSchemas;
  /**
   * Capitalize the first letter of a string
   */
  private static capitalizeFirst;
  /**
   * Convert plural form to singular (simple implementation)
   */
  private static singularize;
  /**
   * Get schema definition by name
   */
  static getSchemaDefinition(name: string): ParsedSchema | undefined;
  /**
   * Get all schema definitions
   */
  static getAllSchemaDefinitions(): Record<string, ParsedSchema>;
}
//# sourceMappingURL=json-schema-parser.d.ts.map
