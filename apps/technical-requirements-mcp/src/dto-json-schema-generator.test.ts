import { describe, it, expect } from 'vitest';
import { generateJSONSchemaFromDTO } from './dto-json-schema-generator';
import {
  MetadataDto,
  BasicInfoDto,
} from '@principal-architect-service/technical-requirements-models';

describe('DTO JSON Schema Generator', () => {
  describe('generateJSONSchemaFromDTO', () => {
    it('should generate schema from MetadataDto', () => {
      const schema = generateJSONSchemaFromDTO(MetadataDto);

      expect(schema).toBeDefined();
      expect(schema.type).toBe('object');
      expect(schema.properties).toBeDefined();
      expect(schema.properties.feature).toBeDefined();
      expect(schema.properties.purpose).toBeDefined();
      expect(schema.properties.status).toBeDefined();
    });

    it('should generate schema from BasicInfoDto', () => {
      const schema = generateJSONSchemaFromDTO(BasicInfoDto);

      expect(schema).toBeDefined();
      expect(schema.type).toBe('object');
      expect(schema.properties).toBeDefined();
      expect(schema.properties.description).toBeDefined();
      expect(schema.properties.priority).toBeDefined();
    });

    it('should handle simplified mode with mappings', () => {
      const schema = generateJSONSchemaFromDTO(MetadataDto, {
        simplified: true,
        mappings: {
          title: 'feature',
          status: 'status',
        },
      });

      expect(schema).toBeDefined();
      expect(schema.properties.title).toBeDefined();
      expect(schema.properties.status).toBeDefined();
    });

    it('should include enum values for status field', () => {
      const schema = generateJSONSchemaFromDTO(MetadataDto);

      expect(schema.properties.status.enum).toBeDefined();
      expect(Array.isArray(schema.properties.status.enum)).toBe(true);
      expect(schema.properties.status.enum).toContain('Draft');
      expect(schema.properties.status.enum).toContain('Review');
    });

    it('should include enum values for priority field', () => {
      const schema = generateJSONSchemaFromDTO(BasicInfoDto);

      expect(schema.properties.priority.enum).toBeDefined();
      expect(Array.isArray(schema.properties.priority.enum)).toBe(true);
      expect(schema.properties.priority.enum).toContain('Low');
      expect(schema.properties.priority.enum).toContain('Medium');
      expect(schema.properties.priority.enum).toContain('High');
      expect(schema.properties.priority.enum).toContain('Critical');
    });
  });
});
