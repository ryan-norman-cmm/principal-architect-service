export interface MongoosePropertyDefinition {
  type: string;
  required?: boolean;
  enum?: string[];
  match?: string;
  minLength?: number;
  maxLength?: number;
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
export declare class MongooseGenerator {
  private static generatedSchemas;
  /**
   * Generate a Mongoose schema class definition from a parsed schema
   */
  static generateSchema(schemaName: string): MongooseClassDefinition;
  /**
   * Build a Mongoose class definition from parsed schema
   */
  private static buildMongooseClass;
  /**
   * Build property definition with @Prop decorator config
   */
  private static buildPropertyDefinition;
  /**
   * Build string property with validations
   */
  private static buildStringProperty;
  /**
   * Build number property with validations
   */
  private static buildNumberProperty;
  /**
   * Build boolean property with validations
   */
  private static buildBooleanProperty;
  /**
   * Build array property with validations
   */
  private static buildArrayProperty;
  /**
   * Build object property with validations
   */
  private static buildObjectProperty;
  /**
   * Get Mongoose type string for a field
   */
  private static getMongooseType;
  /**
   * Format @Prop decorator configuration
   */
  private static formatPropConfig;
  /**
   * Generate TypeScript class code from Mongoose definition
   */
  static generateClassCode(schemaDef: MongooseClassDefinition): string;
  /**
   * Generate all Mongoose schemas from JSON schema definitions
   */
  static generateAllSchemas(): Record<string, MongooseClassDefinition>;
  /**
   * Clear the schema cache
   */
  static clearCache(): void;
  /**
   * Get a cached schema
   */
  static getCachedSchema(
    schemaName: string
  ): MongooseClassDefinition | undefined;
}
//# sourceMappingURL=mongoose-generator.d.ts.map
