// Zod Generator Tests - Comprehensive TDD coverage

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { z } from 'zod';
import { ZodGenerator } from './zod-generator';
import {
  JSONSchemaParser,
  type ParsedSchema,
  type ParsedField,
} from './json-schema-parser';

// Mock the JSONSchemaParser
vi.mock('./json-schema-parser');
const mockJSONSchemaParser = JSONSchemaParser as any;

describe('ZodGenerator', () => {
  const mockParsedSchemas: Record<string, ParsedSchema> = {
    TestSchema: {
      name: 'TestSchema',
      fields: {
        stringField: {
          name: 'stringField',
          type: 'string',
          required: true,
          nullable: false,
          minLength: 1,
          maxLength: 100,
        },
        enumField: {
          name: 'enumField',
          type: 'string',
          required: true,
          nullable: false,
          enum: ['Option1', 'Option2', 'Option3'],
        },
        optionalField: {
          name: 'optionalField',
          type: 'string',
          required: false,
          nullable: true,
        },
        numberField: {
          name: 'numberField',
          type: 'number',
          required: true,
          nullable: false,
        },
        booleanField: {
          name: 'booleanField',
          type: 'boolean',
          required: false,
          nullable: false,
        },
        arrayField: {
          name: 'arrayField',
          type: 'array',
          required: true,
          nullable: false,
          items: {
            name: 'item',
            type: 'string',
            required: false,
            nullable: false,
          },
        },
        objectField: {
          name: 'objectField',
          type: 'object',
          required: true,
          nullable: false,
          properties: {
            nestedString: {
              name: 'nestedString',
              type: 'string',
              required: true,
              nullable: false,
            },
            nestedOptional: {
              name: 'nestedOptional',
              type: 'number',
              required: false,
              nullable: false,
            },
          },
        },
        patternField: {
          name: 'patternField',
          type: 'string',
          required: true,
          nullable: false,
          pattern: new RegExp('^[A-Z][a-z]+$'),
        },
      },
    },
    SimpleSchema: {
      name: 'SimpleSchema',
      fields: {
        id: {
          name: 'id',
          type: 'string',
          required: true,
          nullable: false,
        },
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    ZodGenerator.clearCache();
    mockJSONSchemaParser.getAllSchemaDefinitions.mockReturnValue(
      mockParsedSchemas
    );
  });

  describe('generateAllSchemas', () => {
    it('should generate Zod schemas for all parsed definitions', () => {
      const result = ZodGenerator.generateAllSchemas();

      expect(result).toHaveProperty('TestSchema');
      expect(result).toHaveProperty('SimpleSchema');
      expect(result.TestSchema).toBeInstanceOf(z.ZodSchema);
      expect(result.SimpleSchema).toBeInstanceOf(z.ZodSchema);
    });

    it('should cache generated schemas', () => {
      const result1 = ZodGenerator.generateAllSchemas();
      const result2 = ZodGenerator.generateAllSchemas();

      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(1);
      expect(result1).toBe(result2);
    });

    it('should return empty object when no schemas available', () => {
      mockJSONSchemaParser.getAllSchemaDefinitions.mockReturnValue({});

      const result = ZodGenerator.generateAllSchemas();

      expect(result).toEqual({});
    });
  });

  describe('generateZodSchema', () => {
    it('should generate valid Zod schema from parsed definition', () => {
      const schema = ZodGenerator.generateZodSchema(
        mockParsedSchemas.TestSchema
      );

      expect(schema).toBeInstanceOf(z.ZodSchema);

      // Test that generated schema validates correct data
      const validData = {
        stringField: 'test',
        enumField: 'Option1',
        optionalField: null,
        numberField: 42,
        booleanField: true,
        arrayField: ['item1', 'item2'],
        objectField: {
          nestedString: 'nested',
          nestedOptional: 123,
        },
        patternField: 'Valid',
      };

      expect(() => schema.parse(validData)).not.toThrow();
    });

    it('should reject invalid data', () => {
      const schema = ZodGenerator.generateZodSchema(
        mockParsedSchemas.TestSchema
      );

      const invalidData = {
        stringField: '', // violates minLength
        enumField: 'InvalidOption', // not in enum
        numberField: 'not a number', // wrong type
        arrayField: 'not an array', // wrong type
        objectField: 'not an object', // wrong type
        patternField: 'invalid pattern', // violates pattern
      };

      expect(() => schema.parse(invalidData)).toThrow();
    });

    it('should handle optional fields correctly', () => {
      const schema = ZodGenerator.generateZodSchema(
        mockParsedSchemas.TestSchema
      );

      const dataWithoutOptional = {
        stringField: 'test',
        enumField: 'Option1',
        numberField: 42,
        arrayField: ['item1'],
        objectField: {
          nestedString: 'nested',
        },
        patternField: 'Valid',
      };

      expect(() => schema.parse(dataWithoutOptional)).not.toThrow();
    });
  });

  describe('buildStringSchema', () => {
    it('should build string schema with length constraints', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        minLength: 5,
        maxLength: 10,
      };

      const schema = (ZodGenerator as any).buildStringSchema(field);

      expect(schema.parse('12345')).toBe('12345'); // valid
      expect(schema.parse('1234567890')).toBe('1234567890'); // valid
      expect(() => schema.parse('1234')).toThrow(); // too short
      expect(() => schema.parse('12345678901')).toThrow(); // too long
    });

    it('should build enum schema from string enum values', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        enum: ['A', 'B', 'C'],
      };

      const schema = (ZodGenerator as any).buildStringSchema(field);

      expect(schema.parse('A')).toBe('A');
      expect(schema.parse('B')).toBe('B');
      expect(() => schema.parse('D')).toThrow();
    });

    it('should build regex pattern schema', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        pattern: new RegExp('^[A-Z][a-z]+$'),
      };

      const schema = (ZodGenerator as any).buildStringSchema(field);

      expect(schema.parse('Hello')).toBe('Hello');
      expect(() => schema.parse('hello')).toThrow(); // doesn't start with capital
      expect(() => schema.parse('HELLO')).toThrow(); // all caps
    });
  });

  describe('buildArraySchema', () => {
    it('should build array schema with string items', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'array',
        required: true,
        nullable: false,
        items: {
          name: 'item',
          type: 'string',
          required: false,
          nullable: false,
        },
      };

      const schema = (ZodGenerator as any).buildArraySchema(field);

      expect(schema.parse(['a', 'b', 'c'])).toEqual(['a', 'b', 'c']);
      expect(() => schema.parse([1, 2, 3])).toThrow(); // wrong item type
    });

    it('should build array schema with object items', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'array',
        required: true,
        nullable: false,
        items: {
          name: 'item',
          type: 'object',
          required: false,
          nullable: false,
          properties: {
            id: {
              name: 'id',
              type: 'string',
              required: true,
              nullable: false,
            },
          },
        },
      };

      const schema = (ZodGenerator as any).buildArraySchema(field);

      expect(schema.parse([{ id: 'test' }])).toEqual([{ id: 'test' }]);
      expect(() => schema.parse([{ name: 'invalid' }])).toThrow(); // missing required field
    });

    it('should handle array without items definition', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'array',
        required: true,
        nullable: false,
      };

      const schema = (ZodGenerator as any).buildArraySchema(field);

      expect(schema.parse([1, 'string', true])).toEqual([1, 'string', true]);
    });
  });

  describe('buildObjectSchema', () => {
    it('should build object schema with nested properties', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'object',
        required: true,
        nullable: false,
        properties: {
          requiredField: {
            name: 'requiredField',
            type: 'string',
            required: true,
            nullable: false,
          },
          optionalField: {
            name: 'optionalField',
            type: 'number',
            required: false,
            nullable: false,
          },
        },
      };

      const schema = (ZodGenerator as any).buildObjectSchema(field);

      expect(schema.parse({ requiredField: 'test' })).toEqual({
        requiredField: 'test',
      });
      expect(
        schema.parse({ requiredField: 'test', optionalField: 42 })
      ).toEqual({
        requiredField: 'test',
        optionalField: 42,
      });
      expect(() => schema.parse({ optionalField: 42 })).toThrow(); // missing required field
    });

    it('should handle object without properties definition', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'object',
        required: true,
        nullable: false,
      };

      const schema = (ZodGenerator as any).buildObjectSchema(field);

      expect(schema.parse({ any: 'value' })).toEqual({ any: 'value' });
    });
  });

  describe('wrapWithNullable', () => {
    it('should wrap schema with nullable when field is nullable', () => {
      const baseSchema = z.string();
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: true,
      };

      const result = (ZodGenerator as any).wrapWithNullable(baseSchema, field);

      expect(result.parse('test')).toBe('test');
      expect(result.parse(null)).toBe(null);
    });

    it('should not wrap schema when field is not nullable', () => {
      const baseSchema = z.string();
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
      };

      const result = (ZodGenerator as any).wrapWithNullable(baseSchema, field);

      expect(result.parse('test')).toBe('test');
      expect(() => result.parse(null)).toThrow();
    });
  });

  describe('wrapWithOptional', () => {
    it('should wrap schema with optional when field is not required', () => {
      const baseSchema = z.string();
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: false,
        nullable: false,
      };

      const result = (ZodGenerator as any).wrapWithOptional(baseSchema, field);

      expect(result.parse('test')).toBe('test');
      expect(result.parse(undefined)).toBe(undefined);
    });

    it('should not wrap schema when field is required', () => {
      const baseSchema = z.string();
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
      };

      const result = (ZodGenerator as any).wrapWithOptional(baseSchema, field);

      expect(result.parse('test')).toBe('test');
      expect(() => result.parse(undefined)).toThrow();
    });
  });

  describe('clearCache', () => {
    it('should clear the schema cache', () => {
      ZodGenerator.generateAllSchemas();
      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(1);

      ZodGenerator.clearCache();
      ZodGenerator.generateAllSchemas();

      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(2);
    });
  });

  describe('edge cases', () => {
    it('should handle unknown field types', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'unknown' as any,
        required: true,
        nullable: false,
      };

      const schema = ZodGenerator.generateZodSchema({
        name: 'TestSchema',
        fields: { test: field },
      });

      // Should default to z.unknown()
      expect(() => schema.parse({ test: 'anything' })).not.toThrow();
      expect(() => schema.parse({ test: 123 })).not.toThrow();
      expect(() => schema.parse({ test: null })).not.toThrow();
    });

    it('should handle deeply nested objects', () => {
      const deepField: ParsedField = {
        name: 'deep',
        type: 'object',
        required: true,
        nullable: false,
        properties: {
          level1: {
            name: 'level1',
            type: 'object',
            required: true,
            nullable: false,
            properties: {
              level2: {
                name: 'level2',
                type: 'string',
                required: true,
                nullable: false,
              },
            },
          },
        },
      };

      const schema = ZodGenerator.generateZodSchema({
        name: 'DeepSchema',
        fields: { deep: deepField },
      });

      const validData = { deep: { level1: { level2: 'test' } } };
      expect(() => schema.parse(validData)).not.toThrow();
    });

    it('should handle complex array of objects', () => {
      const complexArrayField: ParsedField = {
        name: 'complexArray',
        type: 'array',
        required: true,
        nullable: false,
        items: {
          name: 'item',
          type: 'object',
          required: false,
          nullable: false,
          properties: {
            id: {
              name: 'id',
              type: 'string',
              required: true,
              nullable: false,
            },
            tags: {
              name: 'tags',
              type: 'array',
              required: false,
              nullable: false,
              items: {
                name: 'tag',
                type: 'string',
                required: false,
                nullable: false,
              },
            },
          },
        },
      };

      const schema = ZodGenerator.generateZodSchema({
        name: 'ComplexSchema',
        fields: { complexArray: complexArrayField },
      });

      const validData = {
        complexArray: [
          { id: 'item1', tags: ['tag1', 'tag2'] },
          { id: 'item2' },
        ],
      };

      expect(() => schema.parse(validData)).not.toThrow();
    });
  });
});
