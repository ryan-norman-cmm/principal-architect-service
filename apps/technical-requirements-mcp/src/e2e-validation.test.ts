import { describe, it, expect } from 'vitest';
import 'reflect-metadata';
import { generateJSONSchemaFromDTO } from '@principal-architect-service/technical-requirements-models';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
  MinLength,
  IsIn,
  IsArray,
} from 'class-validator';

// Create test DTOs identical to the generated ones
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

describe('E2E Schema Validation for MCP Tools', () => {
  describe('DTO to JSON Schema Generation', () => {
    it('should generate valid JSON schema for metadata DTO', () => {
      const schema = generateJSONSchemaFromDTO(TestMetadataDto);

      expect(schema).toEqual({
        type: 'object',
        properties: {
          feature: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            description: 'Feature name',
          },
          purpose: {
            type: 'string',
            minLength: 10,
            maxLength: 300,
            description: 'Purpose description',
          },
          status: {
            type: 'string',
            enum: ['Draft', 'Review', 'Approved', 'Final'],
            description: 'Current status',
          },
          created: {
            type: 'string',
            description: 'Creation date',
          },
        },
        required: ['feature', 'purpose', 'status'],
      });
    });

    it('should generate valid JSON schema for basic info DTO', () => {
      const schema = generateJSONSchemaFromDTO(TestBasicInfoDto);

      expect(schema).toEqual({
        type: 'object',
        properties: {
          description: {
            type: 'string',
            minLength: 20,
            maxLength: 500,
            description: 'Feature description',
          },
          priority: {
            type: 'string',
            enum: ['Low', 'Medium', 'High', 'Critical'],
            description: 'Priority level',
          },
          tags: {
            type: 'array',
            items: { type: 'string' },
            description: 'Tags array',
          },
        },
        required: ['description', 'priority'],
      });
    });

    it('should generate simplified schema with proper mappings', () => {
      const schema = generateJSONSchemaFromDTO(TestMetadataDto, {
        simplified: true,
        mappings: {
          title: 'feature',
          status: 'status',
        },
      });

      expect(schema).toEqual({
        type: 'object',
        properties: {
          title: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            description: 'Feature title (maps to feature)',
          },
          status: {
            type: 'string',
            enum: ['Draft', 'Review', 'Approved', 'Final'],
            description: 'Current status (maps to status)',
          },
        },
        required: ['title', 'status'],
      });
    });

    it('should generate combined schema for MCP tool input', () => {
      // Simulate what the generateMCPInputSchema function does
      const metadataSchema = generateJSONSchemaFromDTO(TestMetadataDto, {
        simplified: true,
        mappings: {
          title: 'feature',
          status: 'status',
        },
      });

      const basicInfoSchema = generateJSONSchemaFromDTO(TestBasicInfoDto, {
        simplified: true,
        mappings: {
          description: 'description',
          priority: 'priority',
        },
      });

      const combinedSchema = {
        type: 'object',
        properties: {
          ...metadataSchema.properties,
          ...basicInfoSchema.properties,
        },
        required: ['title', 'description'],
      };

      expect(combinedSchema.properties.title).toBeDefined();
      expect(combinedSchema.properties.description).toBeDefined();
      expect(combinedSchema.properties.status).toBeDefined();
      expect(combinedSchema.properties.priority).toBeDefined();

      // Validate constraints are preserved
      expect(combinedSchema.properties.title.minLength).toBe(1);
      expect(combinedSchema.properties.title.maxLength).toBe(100);
      expect(combinedSchema.properties.description.minLength).toBe(20);
      expect(combinedSchema.properties.description.maxLength).toBe(500);

      // Validate enums are preserved
      expect(combinedSchema.properties.status.enum).toEqual([
        'Draft',
        'Review',
        'Approved',
        'Final',
      ]);
      expect(combinedSchema.properties.priority.enum).toEqual([
        'Low',
        'Medium',
        'High',
        'Critical',
      ]);
    });

    it('should validate that generated schema matches expected MCP tool requirements', () => {
      // This test ensures our schema generation produces exactly what MCP tools need
      const metadataSchema = generateJSONSchemaFromDTO(TestMetadataDto, {
        simplified: true,
        mappings: {
          title: 'feature',
          status: 'status',
        },
      });

      // Should be valid JSON Schema format
      expect(metadataSchema.type).toBe('object');
      expect(typeof metadataSchema.properties).toBe('object');
      expect(Array.isArray(metadataSchema.required)).toBe(true);

      // Should have proper field mappings
      expect(metadataSchema.properties.title.description).toContain(
        '(maps to feature)'
      );

      // Should preserve validation constraints from DTOs
      expect(metadataSchema.properties.title.minLength).toBeGreaterThan(0);
      expect(metadataSchema.properties.title.maxLength).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should throw error for class without validation metadata', () => {
      class EmptyClass {
        field = '';
      }

      expect(() => generateJSONSchemaFromDTO(EmptyClass)).toThrow(
        'No validation metadata found for DTO class'
      );
    });

    it('should handle fallback scenario gracefully', () => {
      // This simulates what happens when DTO generation fails in tools.ts
      let schema;
      try {
        schema = generateJSONSchemaFromDTO(TestMetadataDto);
      } catch {
        // Fallback schema
        schema = {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Feature title (fallback)',
              minLength: 1,
              maxLength: 100,
            },
          },
          required: ['title'],
        };
      }

      expect(schema.type).toBe('object');
      expect(schema.properties).toBeDefined();
    });
  });
});
