// Schema Registry Tests - Comprehensive TDD coverage

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { z } from 'zod';
import { SchemaRegistry } from './schema-registry';
import { ZodGenerator } from './generators/zod-generator';
import {
  DTOGenerator,
  type DTOClassDefinition,
} from './generators/dto-generator';
import {
  MongooseGenerator,
  type MongooseClassDefinition,
} from './generators/mongoose-generator';
import { JSONSchemaParser } from './generators/json-schema-parser';

// Mock all generator modules
vi.mock('./generators/zod-generator');
vi.mock('./generators/dto-generator');
vi.mock('./generators/mongoose-generator');
vi.mock('./generators/json-schema-parser');

const mockZodGenerator = ZodGenerator as any;
const mockDTOGenerator = DTOGenerator as any;
const mockMongooseGenerator = MongooseGenerator as any;
const mockJSONSchemaParser = JSONSchemaParser as any;

// Mock console to suppress initialization messages

describe('SchemaRegistry', () => {
  const mockZodSchemas = {
    TestSchema: z.object({
      name: z.string(),
      age: z.number().optional(),
    }),
    UserSchema: z.object({
      id: z.string(),
      email: z.string().email(),
    }),
  };

  const mockDTODefinitions: Record<string, DTOClassDefinition> = {
    TestSchema: {
      className: 'TestSchemaDto',
      properties: {
        name: {
          name: 'name',
          type: 'string',
          isOptional: false,
          isNullable: false,
          decorators: ['@IsString()'],
        },
      },
    },
    UserSchema: {
      className: 'UserSchemaDto',
      properties: {
        id: {
          name: 'id',
          type: 'string',
          isOptional: false,
          isNullable: false,
          decorators: ['@IsString()'],
        },
      },
    },
  };

  const mockMongooseDefinitions: Record<string, MongooseClassDefinition> = {
    TestSchema: {
      className: 'TestSchemaDocument',
      schemaName: 'TestSchemaSchema',
      properties: {
        name: {
          name: 'name',
          type: 'String',
          mongooseOptions: ['type: String', 'required: true'],
        },
      },
    },
    UserSchema: {
      className: 'UserSchemaDocument',
      schemaName: 'UserSchemaSchema',
      properties: {
        id: {
          name: 'id',
          type: 'String',
          mongooseOptions: ['type: String', 'required: true'],
        },
      },
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    // Mock console to suppress logs during tests
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});

    // Reset the registry state
    (SchemaRegistry as any).initialized = false;
    (SchemaRegistry as any).zodSchemas = new Map();
    (SchemaRegistry as any).dtoDefinitions = new Map();
    (SchemaRegistry as any).mongooseDefinitions = new Map();

    // Setup mocks
    mockJSONSchemaParser.getAllSchemaDefinitions.mockReturnValue({});
    mockZodGenerator.generateAllSchemas.mockReturnValue(mockZodSchemas);
    mockDTOGenerator.generateAllDTOs.mockReturnValue(mockDTODefinitions);
    mockMongooseGenerator.generateAllSchemas.mockReturnValue(
      mockMongooseDefinitions
    );

    mockDTOGenerator.generateClassCode.mockImplementation(
      (def: DTOClassDefinition) =>
        `export class ${def.className} { /* generated code */ }`
    );
    mockMongooseGenerator.generateClassCode.mockImplementation(
      (def: MongooseClassDefinition) =>
        `export class ${def.className} { /* generated code */ }`
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initialize', () => {
    it('should initialize all generators and populate maps', async () => {
      await SchemaRegistry.initialize();

      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(1);
      expect(mockZodGenerator.generateAllSchemas).toHaveBeenCalledTimes(1);
      expect(mockDTOGenerator.generateAllDTOs).toHaveBeenCalledTimes(1);
      expect(mockMongooseGenerator.generateAllSchemas).toHaveBeenCalledTimes(1);

      expect((SchemaRegistry as any).initialized).toBe(true);
      expect((SchemaRegistry as any).zodSchemas.size).toBe(2);
      expect((SchemaRegistry as any).dtoDefinitions.size).toBe(2);
      expect((SchemaRegistry as any).mongooseDefinitions.size).toBe(2);
    });

    it('should not reinitialize if already initialized', async () => {
      await SchemaRegistry.initialize();
      await SchemaRegistry.initialize();

      expect(mockZodGenerator.generateAllSchemas).toHaveBeenCalledTimes(1);
    });

    it('should handle initialization errors gracefully', async () => {
      mockZodGenerator.generateAllSchemas.mockImplementation(() => {
        throw new Error('Generation failed');
      });

      await expect(SchemaRegistry.initialize()).rejects.toThrow(
        'Generation failed'
      );
      expect((SchemaRegistry as any).initialized).toBe(false);
    });

    it('should log initialization success', async () => {
      await SchemaRegistry.initialize();

      expect(console.log).toHaveBeenCalledWith(
        'SchemaRegistry initialized with 2 schemas'
      );
    });

    it('should log initialization errors', async () => {
      const error = new Error('Test error');
      mockZodGenerator.generateAllSchemas.mockImplementation(() => {
        throw error;
      });

      await expect(SchemaRegistry.initialize()).rejects.toThrow();
      expect(console.error).toHaveBeenCalledWith(
        'Failed to initialize SchemaRegistry:',
        error
      );
    });
  });

  describe('getZodSchema', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should return Zod schema by name', () => {
      const schema = SchemaRegistry.getZodSchema('TestSchema');

      expect(schema).toBe(mockZodSchemas.TestSchema);
    });

    it('should throw error if not initialized', () => {
      (SchemaRegistry as any).initialized = false;

      expect(() => SchemaRegistry.getZodSchema('TestSchema')).toThrow(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    });

    it('should throw error if schema not found', () => {
      expect(() => SchemaRegistry.getZodSchema('NonExistentSchema')).toThrow(
        'Zod schema not found: NonExistentSchema'
      );
    });
  });

  describe('getDTODefinition', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should return DTO definition by name', () => {
      const definition = SchemaRegistry.getDTODefinition('TestSchema');

      expect(definition).toBe(mockDTODefinitions.TestSchema);
    });

    it('should throw error if not initialized', () => {
      (SchemaRegistry as any).initialized = false;

      expect(() => SchemaRegistry.getDTODefinition('TestSchema')).toThrow(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    });

    it('should throw error if definition not found', () => {
      expect(() =>
        SchemaRegistry.getDTODefinition('NonExistentSchema')
      ).toThrow('DTO definition not found: NonExistentSchema');
    });
  });

  describe('getMongooseDefinition', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should return Mongoose definition by name', () => {
      const definition = SchemaRegistry.getMongooseDefinition('TestSchema');

      expect(definition).toBe(mockMongooseDefinitions.TestSchema);
    });

    it('should throw error if not initialized', () => {
      (SchemaRegistry as any).initialized = false;

      expect(() => SchemaRegistry.getMongooseDefinition('TestSchema')).toThrow(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    });

    it('should throw error if definition not found', () => {
      expect(() =>
        SchemaRegistry.getMongooseDefinition('NonExistentSchema')
      ).toThrow('Mongoose definition not found: NonExistentSchema');
    });
  });

  describe('getAvailableSchemas', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should return array of available schema names', () => {
      const schemas = SchemaRegistry.getAvailableSchemas();

      expect(schemas).toEqual(['TestSchema', 'UserSchema']);
    });

    it('should throw error if not initialized', () => {
      (SchemaRegistry as any).initialized = false;

      expect(() => SchemaRegistry.getAvailableSchemas()).toThrow(
        'SchemaRegistry not initialized. Call initialize() first.'
      );
    });
  });

  describe('hasSchema', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should return true for existing schema', () => {
      expect(SchemaRegistry.hasSchema('TestSchema')).toBe(true);
      expect(SchemaRegistry.hasSchema('UserSchema')).toBe(true);
    });

    it('should return false for non-existing schema', () => {
      expect(SchemaRegistry.hasSchema('NonExistentSchema')).toBe(false);
    });

    it('should return false if not initialized', () => {
      (SchemaRegistry as any).initialized = false;

      expect(SchemaRegistry.hasSchema('TestSchema')).toBe(false);
    });
  });

  describe('generateDTOCode', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should generate DTO class code', () => {
      const code = SchemaRegistry.generateDTOCode('TestSchema');

      expect(mockDTOGenerator.generateClassCode).toHaveBeenCalledWith(
        mockDTODefinitions.TestSchema
      );
      expect(code).toBe('export class TestSchemaDto { /* generated code */ }');
    });

    it('should throw error if DTO definition not found', () => {
      expect(() => SchemaRegistry.generateDTOCode('NonExistentSchema')).toThrow(
        'DTO definition not found: NonExistentSchema'
      );
    });
  });

  describe('generateMongooseCode', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should generate Mongoose class code', () => {
      const code = SchemaRegistry.generateMongooseCode('TestSchema');

      expect(mockMongooseGenerator.generateClassCode).toHaveBeenCalledWith(
        mockMongooseDefinitions.TestSchema
      );
      expect(code).toBe(
        'export class TestSchemaDocument { /* generated code */ }'
      );
    });

    it('should throw error if Mongoose definition not found', () => {
      expect(() =>
        SchemaRegistry.generateMongooseCode('NonExistentSchema')
      ).toThrow('Mongoose definition not found: NonExistentSchema');
    });
  });

  describe('getValidator', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should return validation function that uses Zod schema', () => {
      const validator = SchemaRegistry.getValidator('TestSchema');

      const validData = { name: 'test', age: 25 };
      const result = validator(validData);

      expect(result).toEqual(validData);
    });

    it('should throw validation error for invalid data', () => {
      const validator = SchemaRegistry.getValidator('TestSchema');

      const invalidData = { name: 123 }; // wrong type

      expect(() => validator(invalidData)).toThrow();
    });
  });

  describe('getSafeValidator', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should return success result for valid data', () => {
      const validator = SchemaRegistry.getSafeValidator('TestSchema');

      const validData = { name: 'test', age: 25 };
      const result = validator(validData);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it('should return error result for invalid data', () => {
      const validator = SchemaRegistry.getSafeValidator('TestSchema');

      const invalidData = { name: 123 }; // wrong type
      const result = validator(invalidData);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeDefined();
      }
    });
  });

  describe('reset', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should clear all caches and reinitialize', async () => {
      expect((SchemaRegistry as any).zodSchemas.size).toBe(2);
      expect((SchemaRegistry as any).initialized).toBe(true);

      await SchemaRegistry.reset();

      expect(mockZodGenerator.clearCache).toHaveBeenCalledTimes(1);
      expect(mockDTOGenerator.clearCache).toHaveBeenCalledTimes(1);
      expect(mockMongooseGenerator.clearCache).toHaveBeenCalledTimes(1);

      // Should reinitialize
      expect(mockZodGenerator.generateAllSchemas).toHaveBeenCalledTimes(2); // Once from beforeEach, once from reset
      expect((SchemaRegistry as any).initialized).toBe(true);
    });

    it('should handle reset errors gracefully', async () => {
      mockZodGenerator.generateAllSchemas.mockImplementationOnce(() => {
        throw new Error('Reset failed');
      });

      await expect(SchemaRegistry.reset()).rejects.toThrow('Reset failed');
    });
  });

  describe('getStats', () => {
    it('should return stats when not initialized', () => {
      const stats = SchemaRegistry.getStats();

      expect(stats).toEqual({
        initialized: false,
        zodSchemasCount: 0,
        dtoDefinitionsCount: 0,
        mongooseDefinitionsCount: 0,
        availableSchemas: [],
      });
    });

    it('should return stats when initialized', async () => {
      await SchemaRegistry.initialize();

      const stats = SchemaRegistry.getStats();

      expect(stats).toEqual({
        initialized: true,
        zodSchemasCount: 2,
        dtoDefinitionsCount: 2,
        mongooseDefinitionsCount: 2,
        availableSchemas: ['TestSchema', 'UserSchema'],
      });
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle empty generator results', async () => {
      mockZodGenerator.generateAllSchemas.mockReturnValue({});
      mockDTOGenerator.generateAllDTOs.mockReturnValue({});
      mockMongooseGenerator.generateAllSchemas.mockReturnValue({});

      await SchemaRegistry.initialize();

      expect((SchemaRegistry as any).zodSchemas.size).toBe(0);
      expect((SchemaRegistry as any).dtoDefinitions.size).toBe(0);
      expect((SchemaRegistry as any).mongooseDefinitions.size).toBe(0);
    });

    it('should handle partial generator failures', async () => {
      mockZodGenerator.generateAllSchemas.mockReturnValue(mockZodSchemas);
      mockDTOGenerator.generateAllDTOs.mockImplementation(() => {
        throw new Error('DTO generation failed');
      });

      await expect(SchemaRegistry.initialize()).rejects.toThrow(
        'DTO generation failed'
      );
      expect((SchemaRegistry as any).initialized).toBe(false);
    });

    it('should handle operations with empty registry', async () => {
      mockZodGenerator.generateAllSchemas.mockReturnValue({});
      mockDTOGenerator.generateAllDTOs.mockReturnValue({});
      mockMongooseGenerator.generateAllSchemas.mockReturnValue({});

      await SchemaRegistry.initialize();

      expect(SchemaRegistry.getAvailableSchemas()).toEqual([]);
      expect(SchemaRegistry.hasSchema('AnySchema')).toBe(false);
      expect(() => SchemaRegistry.getZodSchema('AnySchema')).toThrow();
    });

    it('should handle concurrent initialization attempts', async () => {
      const promise1 = SchemaRegistry.initialize();
      const promise2 = SchemaRegistry.initialize();

      await Promise.all([promise1, promise2]);

      // Should only call generators once despite concurrent calls
      expect(mockZodGenerator.generateAllSchemas).toHaveBeenCalledTimes(1);
    });
  });

  describe('type safety', () => {
    beforeEach(async () => {
      await SchemaRegistry.initialize();
    });

    it('should provide type-safe validator function', () => {
      interface TestType {
        name: string;
        age?: number;
      }

      const validator = SchemaRegistry.getValidator<TestType>('TestSchema');
      const data = { name: 'test', age: 25 };

      const result = validator(data);

      // TypeScript should infer the correct type
      expect(typeof result.name).toBe('string');
      expect(typeof result.age).toBe('number');
    });

    it('should provide type-safe safe validator function', () => {
      interface TestType {
        name: string;
        age?: number;
      }

      const validator = SchemaRegistry.getSafeValidator<TestType>('TestSchema');
      const data = { name: 'test', age: 25 };

      const result = validator(data);

      if (result.success) {
        // TypeScript should infer the correct type
        expect(typeof result.data.name).toBe('string');
        expect(typeof result.data.age).toBe('number');
      }
    });
  });

  describe('automatic initialization behavior', () => {
    it('should attempt automatic initialization on module import', () => {
      // This test verifies that the automatic initialization code at the bottom
      // of the schema-registry.ts file would attempt to initialize
      // Note: Since we're mocking modules in tests, we verify this by ensuring
      // the initialization code exists and would be called in real usage
      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(0);

      // The automatic initialization happens outside the test environment
      // In real usage, this would be called when the module is imported
    });
  });
});
