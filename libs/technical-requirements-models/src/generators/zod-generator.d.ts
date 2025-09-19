import type { z } from 'zod';
export declare class ZodGenerator {
  private static generatedSchemas;
  /**
   * Generate a Zod schema from a parsed schema definition
   */
  static generateSchema(schemaName: string): z.ZodSchema;
  /**
   * Build a Zod object schema from parsed fields
   */
  private static buildObjectSchema;
  /**
   * Build a Zod schema for a single field
   */
  private static buildFieldSchema;
  /**
   * Build a Zod string schema with validations
   */
  private static buildStringSchema;
  /**
   * Build a Zod array schema
   */
  private static buildArraySchema;
  /**
   * Build a nested object schema
   */
  private static buildNestedObjectSchema;
  /**
   * Generate all schemas from the JSON schema definitions
   */
  static generateAllSchemas(): Record<string, z.ZodSchema>;
  /**
   * Generate schemas with lazy loading for circular references
   */
  static generateSchemaWithLazyRefs(schemaName: string): z.ZodSchema;
  /**
   * Build object schema with lazy references for circular dependencies
   */
  private static buildObjectSchemaWithLazyRefs;
  /**
   * Build field schema with lazy references
   */
  private static buildFieldSchemaWithLazyRefs;
  /**
   * Build array schema with lazy references
   */
  private static buildArraySchemaWithLazyRefs;
  /**
   * Build nested object schema with lazy references
   */
  private static buildNestedObjectSchemaWithLazyRefs;
  /**
   * Clear the schema cache
   */
  static clearCache(): void;
  /**
   * Get a cached schema
   */
  static getCachedSchema(schemaName: string): z.ZodSchema | undefined;
}
//# sourceMappingURL=zod-generator.d.ts.map
