import type { z } from 'zod';
import { type DTOClassDefinition } from './generators/dto-generator';
import { type MongooseClassDefinition } from './generators/mongoose-generator';
export declare class SchemaRegistry {
  private static initialized;
  private static zodSchemas;
  private static dtoDefinitions;
  private static mongooseDefinitions;
  /**
   * Initialize the schema registry by generating all schemas
   */
  static initialize(): Promise<void>;
  /**
   * Get a Zod schema by name
   */
  static getZodSchema(name: string): z.ZodSchema;
  /**
   * Get a DTO definition by name
   */
  static getDTODefinition(name: string): DTOClassDefinition;
  /**
   * Get a Mongoose definition by name
   */
  static getMongooseDefinition(name: string): MongooseClassDefinition;
  /**
   * Get all available schema names
   */
  static getAvailableSchemas(): string[];
  /**
   * Check if a schema exists
   */
  static hasSchema(name: string): boolean;
  /**
   * Generate TypeScript code for a DTO class
   */
  static generateDTOCode(name: string): string;
  /**
   * Generate TypeScript code for a Mongoose schema class
   */
  static generateMongooseCode(name: string): string;
  /**
   * Get validation function using Zod schema
   */
  static getValidator<T>(name: string): (data: unknown) => T;
  /**
   * Get safe validation function using Zod schema (returns success/error result)
   */
  static getSafeValidator<T>(name: string): (data: unknown) =>
    | {
        success: true;
        data: T;
      }
    | {
        success: false;
        error: z.ZodError;
      };
  /**
   * Clear all cached schemas and reinitialize
   */
  static reset(): Promise<void>;
  /**
   * Get registry statistics
   */
  static getStats(): {
    initialized: boolean;
    zodSchemasCount: number;
    dtoDefinitionsCount: number;
    mongooseDefinitionsCount: number;
    availableSchemas: string[];
  };
}
//# sourceMappingURL=schema-registry.d.ts.map
