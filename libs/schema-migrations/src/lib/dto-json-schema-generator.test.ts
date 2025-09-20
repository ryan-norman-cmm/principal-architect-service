import { describe, it, expect } from 'vitest';
import 'reflect-metadata';
import { generateJSONSchemaFromDTO } from './dto-json-schema-generator';

// Create test DTOs with class-validator decorators
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
  MinLength,
  IsIn,
  IsArray,
} from 'class-validator';

class TestMetadataDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  @MinLength(1)
  feature!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(300)
  @MinLength(10)
  purpose!: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['Draft', 'Review', 'Approved', 'Final'])
  status!: 'Draft' | 'Review' | 'Approved' | 'Final';

  @IsOptional()
  @IsString()
  created?: string;
}

class TestBasicInfoDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  @MinLength(20)
  description!: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['Low', 'Medium', 'High', 'Critical'])
  priority!: 'Low' | 'Medium' | 'High' | 'Critical';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

describe('generateJSONSchemaFromDTO', () => {
  describe('TestMetadataDto conversion', () => {
    it('should generate JSON schema with string properties and validation rules', () => {
      const schema = generateJSONSchemaFromDTO(TestMetadataDto);

      expect(schema.type).toBe('object');
      expect(schema.properties).toBeDefined();

      // Check feature property
      expect(schema.properties.feature).toEqual({
        type: 'string',
        minLength: 1,
        maxLength: 100,
        description: 'Feature name',
      });

      // Check purpose property
      expect(schema.properties.purpose).toEqual({
        type: 'string',
        minLength: 10,
        maxLength: 300,
        description: 'Purpose description',
      });

      // Check status enum property
      expect(schema.properties.status).toEqual({
        type: 'string',
        enum: ['Draft', 'Review', 'Approved', 'Final'],
        description: 'Current status',
      });

      // Check required fields
      expect(schema.required).toEqual(['feature', 'purpose', 'status']);
    });

    it('should handle optional properties correctly', () => {
      const schema = generateJSONSchemaFromDTO(TestMetadataDto);

      // created field should not be in required array
      expect(schema.required).not.toContain('created');

      // created field should still be in properties
      expect(schema.properties.created).toEqual({
        type: 'string',
        description: 'Creation date',
      });
    });
  });

  describe('TestBasicInfoDto conversion', () => {
    it('should generate JSON schema with array properties', () => {
      const schema = generateJSONSchemaFromDTO(TestBasicInfoDto);

      // Check description property
      expect(schema.properties.description).toEqual({
        type: 'string',
        minLength: 20,
        maxLength: 500,
        description: 'Feature description',
      });

      // Check priority enum
      expect(schema.properties.priority).toEqual({
        type: 'string',
        enum: ['Low', 'Medium', 'High', 'Critical'],
        description: 'Priority level',
      });

      // Check tags array
      expect(schema.properties.tags).toEqual({
        type: 'array',
        items: { type: 'string' },
        description: 'Tags array',
      });

      expect(schema.required).toEqual(['description', 'priority']);
    });
  });

  describe('Error handling', () => {
    it('should throw error for invalid DTO class', () => {
      class InvalidDto {
        // No decorators
        field = '';
      }

      expect(() => generateJSONSchemaFromDTO(InvalidDto)).toThrow(
        'No validation metadata found for DTO class'
      );
    });
  });

  describe('Simplified input schema generation', () => {
    it('should generate simplified MCP input schema', () => {
      const schema = generateJSONSchemaFromDTO(TestMetadataDto, {
        simplified: true,
        mappings: {
          title: 'feature',
          description: 'purpose',
        },
      });

      expect(schema.properties.title).toEqual({
        type: 'string',
        minLength: 1,
        maxLength: 100,
        description: 'Feature title (maps to feature)',
      });

      expect(schema.properties.description).toEqual({
        type: 'string',
        minLength: 10,
        maxLength: 300,
        description: 'Feature description (maps to purpose)',
      });

      expect(schema.required).toEqual(['title', 'description']);
    });
  });
});
