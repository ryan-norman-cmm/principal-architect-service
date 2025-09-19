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
export declare class DTOGenerator {
  private static generatedDTOs;
  /**
   * Generate a DTO class definition from a parsed schema
   */
  static generateDTO(schemaName: string): DTOClassDefinition;
  /**
   * Build a DTO class definition from parsed schema
   */
  private static buildDTOClass;
  /**
   * Build property definition with decorators and type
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
   * Get TypeScript type string for a field
   */
  private static getTypeScriptType;
  /**
   * Generate TypeScript class code from DTO definition
   */
  static generateClassCode(dtoDef: DTOClassDefinition): string;
  /**
   * Generate all DTO classes from JSON schema definitions
   */
  static generateAllDTOs(): Record<string, DTOClassDefinition>;
  /**
   * Clear the DTO cache
   */
  static clearCache(): void;
  /**
   * Get a cached DTO
   */
  static getCachedDTO(schemaName: string): DTOClassDefinition | undefined;
}
//# sourceMappingURL=dto-generator.d.ts.map
