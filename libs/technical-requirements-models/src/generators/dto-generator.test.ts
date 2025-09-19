// DTO Generator Tests - Comprehensive TDD coverage

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DTOGenerator, type DTOClassDefinition } from './dto-generator';
import {
  JSONSchemaParser,
  type ParsedSchema,
  type ParsedField,
} from './json-schema-parser';

// Mock the JSONSchemaParser
vi.mock('./json-schema-parser');
const mockJSONSchemaParser = JSONSchemaParser as any;

describe('DTOGenerator', () => {
  const mockParsedSchemas: Record<string, ParsedSchema> = {
    UserSchema: {
      name: 'UserSchema',
      fields: {
        id: {
          name: 'id',
          type: 'string',
          required: true,
          nullable: false,
          minLength: 1,
          maxLength: 50,
        },
        email: {
          name: 'email',
          type: 'string',
          required: true,
          nullable: false,
          pattern: new RegExp('^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$'),
        },
        age: {
          name: 'age',
          type: 'number',
          required: false,
          nullable: false,
        },
        isActive: {
          name: 'isActive',
          type: 'boolean',
          required: true,
          nullable: false,
        },
        role: {
          name: 'role',
          type: 'string',
          required: true,
          nullable: false,
          enum: ['admin', 'user', 'guest'],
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
        profile: {
          name: 'profile',
          type: 'object',
          required: false,
          nullable: true,
          properties: {
            firstName: {
              name: 'firstName',
              type: 'string',
              required: true,
              nullable: false,
            },
            lastName: {
              name: 'lastName',
              type: 'string',
              required: false,
              nullable: false,
            },
          },
        },
      },
    },
    SimpleSchema: {
      name: 'SimpleSchema',
      fields: {
        name: {
          name: 'name',
          type: 'string',
          required: true,
          nullable: false,
        },
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    DTOGenerator.clearCache();
    mockJSONSchemaParser.getAllSchemaDefinitions.mockReturnValue(
      mockParsedSchemas
    );
  });

  describe('generateAllDTOs', () => {
    it('should generate DTO definitions for all parsed schemas', () => {
      const result = DTOGenerator.generateAllDTOs();

      expect(result).toHaveProperty('UserSchema');
      expect(result).toHaveProperty('SimpleSchema');
      expect(result.UserSchema.className).toBe('UserSchemaDto');
      expect(result.SimpleSchema.className).toBe('SimpleSchemaDto');
    });

    it('should cache generated DTOs', () => {
      const result1 = DTOGenerator.generateAllDTOs();
      const result2 = DTOGenerator.generateAllDTOs();

      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(1);
      expect(result1).toBe(result2);
    });

    it('should return empty object when no schemas available', () => {
      mockJSONSchemaParser.getAllSchemaDefinitions.mockReturnValue({});

      const result = DTOGenerator.generateAllDTOs();

      expect(result).toEqual({});
    });
  });

  describe('convertSchemaToDTO', () => {
    it('should convert parsed schema to DTO definition', () => {
      const result = DTOGenerator.convertSchemaToDTO(
        mockParsedSchemas.UserSchema
      );

      expect(result.className).toBe('UserSchemaDto');
      expect(result.properties).toHaveProperty('id');
      expect(result.properties).toHaveProperty('email');
      expect(result.properties).toHaveProperty('age');
      expect(result.properties).toHaveProperty('isActive');
      expect(result.properties).toHaveProperty('role');
      expect(result.properties).toHaveProperty('tags');
      expect(result.properties).toHaveProperty('profile');
    });

    it('should handle simple schema correctly', () => {
      const result = DTOGenerator.convertSchemaToDTO(
        mockParsedSchemas.SimpleSchema
      );

      expect(result.className).toBe('SimpleSchemaDto');
      expect(result.properties).toHaveProperty('name');
      expect(Object.keys(result.properties)).toHaveLength(1);
    });
  });

  describe('convertFieldToProperty', () => {
    it('should convert string field with constraints', () => {
      const field: ParsedField = {
        name: 'username',
        type: 'string',
        required: true,
        nullable: false,
        minLength: 3,
        maxLength: 20,
      };

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.name).toBe('username');
      expect(result.type).toBe('string');
      expect(result.isOptional).toBe(false);
      expect(result.isNullable).toBe(false);
      expect(result.decorators).toContain('@IsString()');
      expect(result.decorators).toContain('@Length(3, 20)');
    });

    it('should convert enum field correctly', () => {
      const field: ParsedField = {
        name: 'status',
        type: 'string',
        required: true,
        nullable: false,
        enum: ['active', 'inactive', 'pending'],
      };

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('string');
      expect(result.decorators).toContain('@IsString()');
      expect(result.decorators).toContain(
        "@IsIn(['active', 'inactive', 'pending'])"
      );
    });

    it('should convert number field correctly', () => {
      const field: ParsedField = {
        name: 'count',
        type: 'number',
        required: true,
        nullable: false,
      };

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('number');
      expect(result.decorators).toContain('@IsNumber()');
    });

    it('should convert boolean field correctly', () => {
      const field: ParsedField = {
        name: 'isEnabled',
        type: 'boolean',
        required: false,
        nullable: false,
      };

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('boolean');
      expect(result.isOptional).toBe(true);
      expect(result.decorators).toContain('@IsBoolean()');
      expect(result.decorators).toContain('@IsOptional()');
    });

    it('should convert array field correctly', () => {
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

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('string[]');
      expect(result.decorators).toContain('@IsArray()');
      expect(result.decorators).toContain('@IsString({ each: true })');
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

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('Metadata');
      expect(result.decorators).toContain('@IsObject()');
      expect(result.decorators).toContain('@ValidateNested()');
      expect(result.decorators).toContain('@Type(() => Metadata)');
    });

    it('should handle nullable field correctly', () => {
      const field: ParsedField = {
        name: 'nullableField',
        type: 'string',
        required: true,
        nullable: true,
      };

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.type).toBe('string | null');
      expect(result.isNullable).toBe(true);
    });

    it('should handle pattern field correctly', () => {
      const field: ParsedField = {
        name: 'code',
        type: 'string',
        required: true,
        nullable: false,
        pattern: new RegExp('^[A-Z]{3}[0-9]{3}$'),
      };

      const result = (DTOGenerator as any).convertFieldToProperty(field);

      expect(result.decorators).toContain('@Matches(/^[A-Z]{3}[0-9]{3}$/)');
    });
  });

  describe('getTypeScriptType', () => {
    it('should return correct TypeScript types', () => {
      const { getTypeScriptType } = DTOGenerator as any;

      expect(getTypeScriptType('string')).toBe('string');
      expect(getTypeScriptType('number')).toBe('number');
      expect(getTypeScriptType('boolean')).toBe('boolean');
      expect(getTypeScriptType('array')).toBe('unknown[]');
      expect(getTypeScriptType('object')).toBe('Record<string, unknown>');
      expect(getTypeScriptType('unknown')).toBe('unknown');
    });
  });

  describe('generateValidationDecorators', () => {
    it('should generate string validation decorators', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        minLength: 5,
        maxLength: 10,
      };

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsString()');
      expect(result).toContain('@Length(5, 10)');
    });

    it('should generate enum validation decorators', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        enum: ['A', 'B', 'C'],
      };

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsString()');
      expect(result).toContain("@IsIn(['A', 'B', 'C'])");
    });

    it('should generate pattern validation decorators', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: true,
        nullable: false,
        pattern: new RegExp('^test$'),
      };

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsString()');
      expect(result).toContain('@Matches(/^test$/)');
    });

    it('should generate number validation decorators', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'number',
        required: true,
        nullable: false,
      };

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsNumber()');
    });

    it('should generate boolean validation decorators', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'boolean',
        required: true,
        nullable: false,
      };

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsBoolean()');
    });

    it('should generate array validation decorators', () => {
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

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsArray()');
      expect(result).toContain('@IsString({ each: true })');
    });

    it('should generate object validation decorators', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'object',
        required: true,
        nullable: false,
      };

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsObject()');
      expect(result).toContain('@ValidateNested()');
    });

    it('should generate optional validation decorators', () => {
      const field: ParsedField = {
        name: 'test',
        type: 'string',
        required: false,
        nullable: false,
      };

      const result = (DTOGenerator as any).generateValidationDecorators(field);

      expect(result).toContain('@IsOptional()');
    });
  });

  describe('generateClassCode', () => {
    it('should generate complete DTO class code', () => {
      const definition: DTOClassDefinition = {
        className: 'TestDto',
        properties: {
          name: {
            name: 'name',
            type: 'string',
            isOptional: false,
            isNullable: false,
            decorators: ['@IsString()'],
          },
          age: {
            name: 'age',
            type: 'number',
            isOptional: true,
            isNullable: false,
            decorators: ['@IsNumber()', '@IsOptional()'],
          },
        },
      };

      const result = DTOGenerator.generateClassCode(definition);

      expect(result).toContain('export class TestDto {');
      expect(result).toContain('@IsString()');
      expect(result).toContain('name: string;');
      expect(result).toContain('@IsNumber()');
      expect(result).toContain('@IsOptional()');
      expect(result).toContain('age?: number;');
      expect(result).toContain('}');
    });

    it('should include proper imports in generated code', () => {
      const definition: DTOClassDefinition = {
        className: 'TestDto',
        properties: {
          email: {
            name: 'email',
            type: 'string',
            isOptional: false,
            isNullable: false,
            decorators: ['@IsString()', '@IsEmail()'],
          },
        },
      };

      const result = DTOGenerator.generateClassCode(definition);

      expect(result).toContain(
        "import { IsString, IsEmail } from 'class-validator';"
      );
    });

    it('should handle nullable properties in generated code', () => {
      const definition: DTOClassDefinition = {
        className: 'TestDto',
        properties: {
          optionalField: {
            name: 'optionalField',
            type: 'string | null',
            isOptional: false,
            isNullable: true,
            decorators: ['@IsString()'],
          },
        },
      };

      const result = DTOGenerator.generateClassCode(definition);

      expect(result).toContain('optionalField: string | null;');
    });
  });

  describe('clearCache', () => {
    it('should clear the DTO cache', () => {
      DTOGenerator.generateAllDTOs();
      expect(
        mockJSONSchemaParser.getAllSchemaDefinitions
      ).toHaveBeenCalledTimes(1);

      DTOGenerator.clearCache();
      DTOGenerator.generateAllDTOs();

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

      const result = DTOGenerator.convertSchemaToDTO(emptySchema);

      expect(result.className).toBe('EmptySchemaDto');
      expect(result.properties).toEqual({});
    });

    it('should handle unknown field types gracefully', () => {
      const unknownField: ParsedField = {
        name: 'unknown',
        type: 'unknown' as any,
        required: true,
        nullable: false,
      };

      const result = (DTOGenerator as any).convertFieldToProperty(unknownField);

      expect(result.type).toBe('unknown');
      expect(result.decorators).toHaveLength(0); // No decorators for unknown type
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

      const result = (DTOGenerator as any).convertFieldToProperty(arrayField);

      expect(result.type).toBe('unknown[]');
      expect(result.decorators).toContain('@IsArray()');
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

      const result = (DTOGenerator as any).convertFieldToProperty(deepField);

      expect(result.type).toBe('Deep');
      expect(result.decorators).toContain('@ValidateNested()');
    });
  });

  describe('capitalizeFirst', () => {
    it('should capitalize first letter correctly', () => {
      const { capitalizeFirst } = DTOGenerator as any;

      expect(capitalizeFirst('hello')).toBe('Hello');
      expect(capitalizeFirst('WORLD')).toBe('WORLD');
      expect(capitalizeFirst('a')).toBe('A');
      expect(capitalizeFirst('')).toBe('');
    });
  });

  describe('extractImports', () => {
    it('should extract unique imports from decorators', () => {
      const decorators = [
        '@IsString()',
        '@IsEmail()',
        '@IsOptional()',
        '@IsString()', // duplicate
        '@ValidateNested()',
        '@Type(() => Profile)',
      ];

      const result = (DTOGenerator as any).extractImports(decorators);

      expect(result).toContain('IsString');
      expect(result).toContain('IsEmail');
      expect(result).toContain('IsOptional');
      expect(result).toContain('ValidateNested');
      expect(result).toContain('Type');
      expect(result.filter((imp: string) => imp === 'IsString')).toHaveLength(
        1
      ); // no duplicates
    });
  });
});
