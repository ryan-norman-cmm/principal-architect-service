// Mongoose Generator Tests - Comprehensive TDD coverage

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  MongooseGenerator,
  type MongooseClassDefinition,
} from './mongoose-generator';
import {
  JSONSchemaParser,
  type ParsedSchema,
  type ParsedField,
} from './json-schema-parser';

// Mock the JSONSchemaParser
vi.mock('./json-schema-parser');
const mockJSONSchemaParser = JSONSchemaParser as any;

describe('MongooseGenerator', () => {
  const mockParsedSchemas: Record<string, ParsedSchema> = {
    ProductSchema: {
      name: 'ProductSchema',
      fields: {
        _id: {
          name: '_id',
          type: 'string',
          required: false,
          nullable: false,
        },
        name: {
          name: 'name',
          type: 'string',
          required: true,
          nullable: false,
          minLength: 1,
          maxLength: 100,
        },
        description: {
          name: 'description',
          type: 'string',
          required: false,
          nullable: true,
          maxLength: 500,
        },
        price: {
          name: 'price',
          type: 'number',
          required: true,
          nullable: false,
        },
        isActive: {
          name: 'isActive',
          type: 'boolean',
          required: true,
          nullable: false,
        },
        category: {
          name: 'category',
          type: 'string',
          required: true,
          nullable: false,
          enum: ['electronics', 'clothing', 'books'],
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
        metadata: {
          name: 'metadata',
          type: 'object',
          required: false,
          nullable: false,
          properties: {
            createdBy: {
              name: 'createdBy',
              type: 'string',
              required: true,
              nullable: false,
            },
            updatedAt: {
              name: 'updatedAt',
              type: 'string',
              required: false,
              nullable: false,
            },
          },
        },
        reviews: {
          name: 'reviews',
          type: 'array',
          required: false,
          nullable: false,
          items: {
            name: 'review',
            type: 'object',
            required: false,
            nullable: false,
            properties: {
              rating: {
                name: 'rating',
                type: 'number',
                required: true,
                nullable: false,
              },
              comment: {
                name: 'comment',
                type: 'string',
                required: false,
                nullable: false,
              },
            },
          },
        },
      },
    },
    SimpleSchema: {
      name: 'SimpleSchema',
      fields: {
        title: {
          name: 'title',
          type: 'string',
          required: true,
          nullable: false,
        },
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    MongooseGenerator.clearCache();
    mockJSONSchemaParser.getAllSchemaDefinitions.mockReturnValue(
      mockParsedSchemas
    );
  });

  describe('generateAllSchemas', () => {
    it('should generate Mongoose definitions for all parsed schemas', () => {
      const result = MongooseGenerator.generateAllSchemas();

      expect(result).toHaveProperty('ProductSchema');
      expect(result).toHaveProperty('SimpleSchema');
      expect(result.ProductSchema.className).toBe('ProductSchemaDocument');
      expect(result.SimpleSchema.className).toBe('SimpleSchemaDocument');
    });

    it('should cache generated schemas', () => {
      const result1 = MongooseGenerator.generateAllSchemas();
      const result2 = MongooseGenerator.generateAllSchemas();

      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(1);
      expect(result1).toBe(result2);
    });

    it('should return empty object when no schemas available', () => {
      mockJSONSchemaParser.getAllSchemaDefinitions.mockReturnValue({});

      const result = MongooseGenerator.generateAllSchemas();

      expect(result).toEqual({});
    });
  });

  describe('convertSchemaToMongoose', () => {
    it('should convert parsed schema to Mongoose definition', () => {
      const result = MongooseGenerator.convertSchemaToMongoose(
        mockParsedSchemas.ProductSchema
      );

      expect(result.className).toBe('ProductSchemaDocument');
      expect(result.schemaName).toBe('ProductSchemaSchema');
      expect(result.properties).toHaveProperty('name');
      expect(result.properties).toHaveProperty('description');
      expect(result.properties).toHaveProperty('price');
      expect(result.properties).toHaveProperty('isActive');
      expect(result.properties).toHaveProperty('category');
      expect(result.properties).toHaveProperty('tags');
      expect(result.properties).toHaveProperty('metadata');
      expect(result.properties).toHaveProperty('reviews');
      expect(result.properties).not.toHaveProperty('_id'); // Should be excluded
    });

    it('should handle simple schema correctly', () => {
      const result = MongooseGenerator.convertSchemaToMongoose(
        mockParsedSchemas.SimpleSchema
      );

      expect(result.className).toBe('SimpleSchemaDocument');
      expect(result.schemaName).toBe('SimpleSchemaSchema');
      expect(result.properties).toHaveProperty('title');
      expect(Object.keys(result.properties)).toHaveLength(1);
    });

    it('should exclude _id field from properties', () => {
      const result = MongooseGenerator.convertSchemaToMongoose(
        mockParsedSchemas.ProductSchema
      );

      expect(result.properties).not.toHaveProperty('_id');
    });
  });

  describe('convertFieldToProperty', () => {
    it('should convert string field with constraints', () => {
      const field: ParsedField = {
        name: 'title',
        type: 'string',
        required: true,
        nullable: false,
        minLength: 5,
        maxLength: 50,
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.name).toBe('title');
      expect(result.type).toBe('String');
      expect(result.mongooseOptions).toContain('type: String');
      expect(result.mongooseOptions).toContain('required: true');
      expect(result.mongooseOptions).toContain('minlength: 5');
      expect(result.mongooseOptions).toContain('maxlength: 50');
    });

    it('should convert enum field correctly', () => {
      const field: ParsedField = {
        name: 'status',
        type: 'string',
        required: true,
        nullable: false,
        enum: ['active', 'inactive', 'pending'],
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('String');
      expect(result.mongooseOptions).toContain(
        "enum: ['active', 'inactive', 'pending']"
      );
    });

    it('should convert number field correctly', () => {
      const field: ParsedField = {
        name: 'count',
        type: 'number',
        required: true,
        nullable: false,
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('Number');
      expect(result.mongooseOptions).toContain('type: Number');
      expect(result.mongooseOptions).toContain('required: true');
    });

    it('should convert boolean field correctly', () => {
      const field: ParsedField = {
        name: 'isEnabled',
        type: 'boolean',
        required: false,
        nullable: false,
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('Boolean');
      expect(result.mongooseOptions).toContain('type: Boolean');
      expect(result.mongooseOptions).toContain('required: false');
    });

    it('should convert array field with string items', () => {
      const field: ParsedField = {
        name: 'items',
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

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('[String]');
      expect(result.mongooseOptions).toContain('type: [String]');
      expect(result.mongooseOptions).toContain('required: true');
    });

    it('should convert array field with object items', () => {
      const field: ParsedField = {
        name: 'items',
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

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('[ItemSchema]');
      expect(result.mongooseOptions).toContain('type: [ItemSchema]');
    });

    it('should convert object field correctly', () => {
      const field: ParsedField = {
        name: 'metadata',
        type: 'object',
        required: true,
        nullable: false,
        properties: {
          key: {
            name: 'key',
            type: 'string',
            required: true,
            nullable: false,
          },
        },
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('MetadataSchema');
      expect(result.mongooseOptions).toContain('type: MetadataSchema');
      expect(result.mongooseOptions).toContain('required: true');
    });

    it('should handle optional field correctly', () => {
      const field: ParsedField = {
        name: 'optionalField',
        type: 'string',
        required: false,
        nullable: false,
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.mongooseOptions).toContain('required: false');
    });

    it('should handle nullable field correctly', () => {
      const field: ParsedField = {
        name: 'nullableField',
        type: 'string',
        required: true,
        nullable: true,
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(field);

      expect(result.mongooseOptions).toContain('default: null');
    });
  });

  describe('getMongooseType', () => {
    it('should return correct Mongoose types', () => {
      const { getMongooseType } = MongooseGenerator as any;

      expect(getMongooseType('string')).toBe('String');
      expect(getMongooseType('number')).toBe('Number');
      expect(getMongooseType('boolean')).toBe('Boolean');
      expect(getMongooseType('array')).toBe('Array');
      expect(getMongooseType('object')).toBe('Object');
      expect(getMongooseType('unknown')).toBe('Schema.Types.Mixed');
    });
  });

  describe('generateMongooseOptions', () => {
    it('should generate string options with constraints', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        minLength: 3,
        maxLength: 10,
      };

      const result = (MongooseGenerator as any).generateMongooseOptions(field);

      expect(result).toContain('type: String');
      expect(result).toContain('required: true');
      expect(result).toContain('minlength: 3');
      expect(result).toContain('maxlength: 10');
    });

    it('should generate enum options', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        enum: ['A', 'B', 'C'],
      };

      const result = (MongooseGenerator as any).generateMongooseOptions(field);

      expect(result).toContain('type: String');
      expect(result).toContain("enum: ['A', 'B', 'C']");
    });

    it('should generate number options', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'number',
        required: true,
        nullable: false,
      };

      const result = (MongooseGenerator as any).generateMongooseOptions(field);

      expect(result).toContain('type: Number');
      expect(result).toContain('required: true');
    });

    it('should generate boolean options', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'boolean',
        required: false,
        nullable: false,
      };

      const result = (MongooseGenerator as any).generateMongooseOptions(field);

      expect(result).toContain('type: Boolean');
      expect(result).toContain('required: false');
    });

    it('should generate array options', () => {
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

      const result = (MongooseGenerator as any).generateMongooseOptions(field);

      expect(result).toContain('type: [String]');
      expect(result).toContain('required: true');
    });

    it('should generate object options', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'object',
        required: true,
        nullable: false,
      };

      const result = (MongooseGenerator as any).generateMongooseOptions(field);

      expect(result).toContain('type: TestSchema');
      expect(result).toContain('required: true');
    });

    it('should handle nullable fields', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: true,
      };

      const result = (MongooseGenerator as any).generateMongooseOptions(field);

      expect(result).toContain('default: null');
    });
  });

  describe('generateClassCode', () => {
    it('should generate complete Mongoose schema class code', () => {
      const definition: MongooseClassDefinition = {
        className: 'TestDocument',
        schemaName: 'TestSchema',
        properties: {
          name: {
            name: 'name',
            type: 'String',
            mongooseOptions: ['type: String', 'required: true'],
          },
          age: {
            name: 'age',
            type: 'Number',
            mongooseOptions: ['type: Number', 'required: false'],
          },
        },
      };

      const result = MongooseGenerator.generateClassCode(definition);

      expect(result).toContain('export class TestDocument {');
      expect(result).toContain('@Prop({ type: String, required: true })');
      expect(result).toContain('name: string;');
      expect(result).toContain('@Prop({ type: Number, required: false })');
      expect(result).toContain('age: number;');
      expect(result).toContain(
        'export const TestSchema = SchemaFactory.createForClass(TestDocument);'
      );
    });

    it('should include proper imports in generated code', () => {
      const definition: MongooseClassDefinition = {
        className: 'TestDocument',
        schemaName: 'TestSchema',
        properties: {
          field: {
            name: 'field',
            type: 'String',
            mongooseOptions: ['type: String'],
          },
        },
      };

      const result = MongooseGenerator.generateClassCode(definition);

      expect(result).toContain(
        "import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';"
      );
      expect(result).toContain("import { Document } from 'mongoose';");
    });

    it('should handle array properties correctly in generated code', () => {
      const definition: MongooseClassDefinition = {
        className: 'TestDocument',
        schemaName: 'TestSchema',
        properties: {
          tags: {
            name: 'tags',
            type: '[String]',
            mongooseOptions: ['type: [String]', 'required: false'],
          },
        },
      };

      const result = MongooseGenerator.generateClassCode(definition);

      expect(result).toContain('tags: string[];');
    });

    it('should handle object properties correctly in generated code', () => {
      const definition: MongooseClassDefinition = {
        className: 'TestDocument',
        schemaName: 'TestSchema',
        properties: {
          metadata: {
            name: 'metadata',
            type: 'MetadataSchema',
            mongooseOptions: ['type: MetadataSchema'],
          },
        },
      };

      const result = MongooseGenerator.generateClassCode(definition);

      expect(result).toContain('metadata: Metadata;');
    });
  });

  describe('getTypeScriptType', () => {
    it('should convert Mongoose types to TypeScript types', () => {
      const { getTypeScriptType } = MongooseGenerator as any;

      expect(getTypeScriptType('String')).toBe('string');
      expect(getTypeScriptType('Number')).toBe('number');
      expect(getTypeScriptType('Boolean')).toBe('boolean');
      expect(getTypeScriptType('[String]')).toBe('string[]');
      expect(getTypeScriptType('[Number]')).toBe('number[]');
      expect(getTypeScriptType('MetadataSchema')).toBe('Metadata');
      expect(getTypeScriptType('[MetadataSchema]')).toBe('Metadata[]');
      expect(getTypeScriptType('Schema.Types.Mixed')).toBe('any');
    });
  });

  describe('clearCache', () => {
    it('should clear the schema cache', () => {
      MongooseGenerator.generateAllSchemas();
      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(1);

      MongooseGenerator.clearCache();
      MongooseGenerator.generateAllSchemas();

      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(2);
    });
  });

  describe('edge cases', () => {
    it('should handle schema with no fields', () => {
      const emptySchema: ParsedSchema = {
        name: 'EmptySchema',
        fields: {},
      };

      const result = MongooseGenerator.convertSchemaToMongoose(emptySchema);

      expect(result.className).toBe('EmptySchemaDocument');
      expect(result.properties).toEqual({});
    });

    it('should handle unknown field types gracefully', () => {
      const unknownField: ParsedField = {
        name: 'unknown',
        type: 'unknown' as any,
        required: true,
        nullable: false,
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(
        unknownField
      );

      expect(result.type).toBe('Schema.Types.Mixed');
      expect(result.mongooseOptions).toContain('type: Schema.Types.Mixed');
    });

    it('should handle array with unknown item type', () => {
      const arrayField: ParsedField = {
        name: 'unknownArray',
        type: 'array',
        required: true,
        nullable: false,
        items: {
          name: 'item',
          type: 'unknown' as any,
          required: false,
          nullable: false,
        },
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(
        arrayField
      );

      expect(result.type).toBe('[Schema.Types.Mixed]');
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
              value: {
                name: 'value',
                type: 'string',
                required: true,
                nullable: false,
              },
            },
          },
        },
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(
        deepField
      );

      expect(result.type).toBe('DeepSchema');
      expect(result.mongooseOptions).toContain('type: DeepSchema');
    });

    it('should handle complex nested arrays', () => {
      const complexArrayField: ParsedField = {
        name: 'complexArray',
        type: 'array',
        required: true,
        nullable: false,
        items: {
          name: 'item',
          type: 'array',
          required: false,
          nullable: false,
          items: {
            name: 'nestedItem',
            type: 'string',
            required: false,
            nullable: false,
          },
        },
      };

      const result = (MongooseGenerator as any).convertFieldToProperty(
        complexArrayField
      );

      expect(result.type).toBe('[[String]]');
    });
  });

  describe('capitalizeFirst', () => {
    it('should capitalize first letter correctly', () => {
      const { capitalizeFirst } = MongooseGenerator as any;

      expect(capitalizeFirst('hello')).toBe('Hello');
      expect(capitalizeFirst('WORLD')).toBe('WORLD');
      expect(capitalizeFirst('a')).toBe('A');
      expect(capitalizeFirst('')).toBe('');
    });
  });

  describe('getArrayItemType', () => {
    it('should determine correct array item types', () => {
      const { getArrayItemType } = MongooseGenerator as any;

      const stringItemField: ParsedField = {
        name: 'item',
        type: 'string',
        required: false,
        nullable: false,
      };

      const objectItemField: ParsedField = {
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
      };

      expect(getArrayItemType(stringItemField)).toBe('String');
      expect(getArrayItemType(objectItemField)).toBe('ItemSchema');
    });
  });
});
