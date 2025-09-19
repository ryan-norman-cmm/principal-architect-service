// JSON Schema Parser Tests - Comprehensive TDD coverage

import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
  JSONSchemaParser,
  type JSONSchema,
  type JSONSchemaProperty,
} from './json-schema-parser';

// Mock fs module for testing
vi.mock('fs');
const mockFs = fs as any;

describe('JSONSchemaParser', () => {
  const mockSchema: JSONSchema = {
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'Test Schema',
    description: 'Test description',
    type: 'object',
    required: ['metadata', 'requiredField'],
    properties: {
      metadata: {
        type: 'object',
        required: ['feature', 'status'],
        properties: {
          feature: {
            type: 'string',
            description: 'Feature name',
            minLength: 1,
            maxLength: 100,
          },
          status: {
            type: 'string',
            enum: ['Draft', 'Review', 'Approved'],
            description: 'Document status',
          },
          optional: {
            type: ['string', 'null'],
            description: 'Optional field',
          },
        },
      },
      arrayField: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            value: { type: 'number' },
          },
          required: ['name'],
        },
      },
      requiredField: {
        type: 'string',
        pattern: '^[A-Z][a-z]+$',
      },
      enumField: {
        type: 'string',
        enum: ['Option1', 'Option2', 'Option3'],
      },
      booleanField: {
        type: 'boolean',
      },
      numberField: {
        type: 'number',
      },
    },
    additionalProperties: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Clear any cached schema
    (JSONSchemaParser as any).schemaCache = null;
  });

  describe('loadSchema', () => {
    it('should load and parse JSON schema from file', () => {
      const schemaPath = path.join(
        __dirname,
        '..',
        '..',
        'config',
        'technical-requirements.schema.json'
      );
      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockSchema));

      const result = JSONSchemaParser.loadSchema();

      expect(mockFs.readFileSync).toHaveBeenCalledWith(schemaPath, 'utf-8');
      expect(result).toEqual(mockSchema);
    });

    it('should cache schema after first load', () => {
      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockSchema));

      const result1 = JSONSchemaParser.loadSchema();
      const result2 = JSONSchemaParser.loadSchema();

      expect(mockFs.readFileSync).toHaveBeenCalledTimes(1);
      expect(result1).toBe(result2);
    });

    it('should throw error if schema file cannot be read', () => {
      mockFs.readFileSync.mockImplementation(() => {
        throw new Error('File not found');
      });

      expect(() => JSONSchemaParser.loadSchema()).toThrow(
        /Failed to load JSON schema/
      );
    });

    it('should throw error if schema file contains invalid JSON', () => {
      mockFs.readFileSync.mockReturnValue('invalid json');

      expect(() => JSONSchemaParser.loadSchema()).toThrow(
        /Failed to load JSON schema/
      );
    });
  });

  describe('parseProperty', () => {
    it('should parse string property correctly', () => {
      const property: JSONSchemaProperty = {
        type: 'string',
        description: 'Test string field',
        minLength: 5,
        maxLength: 50,
      };

      const result = JSONSchemaParser.parseProperty('testField', property, [
        'testField',
      ]);

      expect(result).toEqual({
        name: 'testField',
        type: 'string',
        required: true,
        nullable: false,
        minLength: 5,
        maxLength: 50,
      });
    });

    it('should parse nullable string property correctly', () => {
      const property: JSONSchemaProperty = {
        type: ['string', 'null'],
        description: 'Nullable string field',
      };

      const result = JSONSchemaParser.parseProperty(
        'nullableField',
        property,
        []
      );

      expect(result).toEqual({
        name: 'nullableField',
        type: 'string',
        required: false,
        nullable: true,
      });
    });

    it('should parse enum property correctly', () => {
      const property: JSONSchemaProperty = {
        type: 'string',
        enum: ['Option1', 'Option2', 'Option3'],
        description: 'Enum field',
      };

      const result = JSONSchemaParser.parseProperty('enumField', property, []);

      expect(result).toEqual({
        name: 'enumField',
        type: 'string',
        required: false,
        nullable: false,
        enum: ['Option1', 'Option2', 'Option3'],
      });
    });

    it('should parse pattern property correctly', () => {
      const property: JSONSchemaProperty = {
        type: 'string',
        pattern: '^[A-Z][a-z]+$',
      };

      const result = JSONSchemaParser.parseProperty(
        'patternField',
        property,
        []
      );

      expect(result.pattern).toEqual(new RegExp('^[A-Z][a-z]+$'));
    });

    it('should parse array property correctly', () => {
      const property: JSONSchemaProperty = {
        type: 'array',
        items: {
          type: 'string',
        },
      };

      const result = JSONSchemaParser.parseProperty('arrayField', property, []);

      expect(result.type).toBe('array');
      expect(result.items).toEqual({
        name: 'item',
        type: 'string',
        required: false,
        nullable: false,
      });
    });

    it('should parse object property correctly', () => {
      const property: JSONSchemaProperty = {
        type: 'object',
        properties: {
          subField1: { type: 'string' },
          subField2: { type: 'number' },
        },
        required: ['subField1'],
      };

      const result = JSONSchemaParser.parseProperty(
        'objectField',
        property,
        []
      );

      expect(result.type).toBe('object');
      expect(result.properties).toBeDefined();
      expect(result.properties!['subField1'].required).toBe(true);
      expect(result.properties!['subField2'].required).toBe(false);
    });

    it('should handle all supported JSON Schema types', () => {
      const testCases = [
        { jsonType: 'string', expectedType: 'string' },
        { jsonType: 'number', expectedType: 'number' },
        { jsonType: 'integer', expectedType: 'number' },
        { jsonType: 'boolean', expectedType: 'boolean' },
        { jsonType: 'array', expectedType: 'array' },
        { jsonType: 'object', expectedType: 'object' },
        { jsonType: 'unknown', expectedType: 'string' }, // fallback
      ];

      testCases.forEach(({ jsonType, expectedType }) => {
        const property: JSONSchemaProperty = { type: jsonType };
        const result = JSONSchemaParser.parseProperty('test', property, []);
        expect(result.type).toBe(expectedType);
      });
    });
  });

  describe('parseSchema', () => {
    beforeEach(() => {
      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockSchema));
    });

    it('should parse complete schema into structured definitions', () => {
      const result = JSONSchemaParser.parseSchema();

      expect(result).toHaveProperty('TechnicalRequirement');
      expect(result.TechnicalRequirement.name).toBe('TechnicalRequirement');
      expect(result.TechnicalRequirement.fields).toBeDefined();
    });

    it('should extract nested object schemas', () => {
      const result = JSONSchemaParser.parseSchema();

      expect(result).toHaveProperty('Metadata');
      expect(result.Metadata.fields).toHaveProperty('feature');
      expect(result.Metadata.fields).toHaveProperty('status');
    });

    it('should extract array item schemas', () => {
      const result = JSONSchemaParser.parseSchema();

      expect(result).toHaveProperty('ArrayField'); // singularized from arrayField
    });

    it('should handle required fields correctly', () => {
      const result = JSONSchemaParser.parseSchema();

      expect(result.TechnicalRequirement.fields.metadata.required).toBe(true);
      expect(result.TechnicalRequirement.fields.requiredField.required).toBe(
        true
      );
      expect(result.TechnicalRequirement.fields.arrayField.required).toBe(
        false
      );
    });
  });

  describe('getSchemaDefinition', () => {
    beforeEach(() => {
      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockSchema));
    });

    it('should return specific schema definition by name', () => {
      const result = JSONSchemaParser.getSchemaDefinition('Metadata');

      expect(result).toBeDefined();
      expect(result!.name).toBe('Metadata');
      expect(result!.fields).toHaveProperty('feature');
    });

    it('should return undefined for non-existent schema', () => {
      const result = JSONSchemaParser.getSchemaDefinition('NonExistent');

      expect(result).toBeUndefined();
    });
  });

  describe('getAllSchemaDefinitions', () => {
    beforeEach(() => {
      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockSchema));
    });

    it('should return all parsed schema definitions', () => {
      const result = JSONSchemaParser.getAllSchemaDefinitions();

      expect(typeof result).toBe('object');
      expect(result).toHaveProperty('TechnicalRequirement');
      expect(result).toHaveProperty('Metadata');
      expect(Object.keys(result).length).toBeGreaterThan(1);
    });
  });

  describe('capitalizeFirst', () => {
    it('should capitalize first letter of string', () => {
      const { capitalizeFirst } = JSONSchemaParser as any;

      expect(capitalizeFirst('hello')).toBe('Hello');
      expect(capitalizeFirst('HELLO')).toBe('HELLO');
      expect(capitalizeFirst('h')).toBe('H');
      expect(capitalizeFirst('')).toBe('');
    });
  });

  describe('singularize', () => {
    it('should singularize plural words correctly', () => {
      const { singularize } = JSONSchemaParser as any;

      expect(singularize('items')).toBe('item');
      expect(singularize('categories')).toBe('category');
      expect(singularize('dogs')).toBe('dog');
      expect(singularize('child')).toBe('child'); // no change for singular
    });
  });

  describe('mapJsonSchemaType', () => {
    it('should map all JSON Schema types correctly', () => {
      const { mapJsonSchemaType } = JSONSchemaParser as any;

      expect(mapJsonSchemaType('string')).toBe('string');
      expect(mapJsonSchemaType('number')).toBe('number');
      expect(mapJsonSchemaType('integer')).toBe('number');
      expect(mapJsonSchemaType('boolean')).toBe('boolean');
      expect(mapJsonSchemaType('array')).toBe('array');
      expect(mapJsonSchemaType('object')).toBe('object');
      expect(mapJsonSchemaType('unknown')).toBe('string'); // fallback
    });
  });

  describe('extractNestedSchemas', () => {
    it('should handle deeply nested object structures', () => {
      const complexSchema: JSONSchema = {
        ...mockSchema,
        properties: {
          ...mockSchema.properties,
          deepNested: {
            type: 'object',
            properties: {
              level1: {
                type: 'object',
                properties: {
                  level2: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        deepField: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      };

      mockFs.readFileSync.mockReturnValue(JSON.stringify(complexSchema));

      const result = JSONSchemaParser.parseSchema();

      expect(result).toHaveProperty('DeepNested');
      expect(result).toHaveProperty('Level1');
      expect(result).toHaveProperty('Level2'); // from array items
    });
  });

  describe('error handling', () => {
    it('should handle schema with missing properties gracefully', () => {
      const incompleteSchema = {
        ...mockSchema,
        properties: {
          incompleteField: {
            type: 'object',
            // missing properties
          },
        },
      };

      mockFs.readFileSync.mockReturnValue(JSON.stringify(incompleteSchema));

      expect(() => JSONSchemaParser.parseSchema()).not.toThrow();
    });

    it('should handle array items with missing properties', () => {
      const schemaWithIncompleteArray = {
        ...mockSchema,
        properties: {
          incompleteArray: {
            type: 'array',
            items: {
              type: 'object',
              // missing properties
            },
          },
        },
      };

      mockFs.readFileSync.mockReturnValue(
        JSON.stringify(schemaWithIncompleteArray)
      );

      expect(() => JSONSchemaParser.parseSchema()).not.toThrow();
    });
  });
});
