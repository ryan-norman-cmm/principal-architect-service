import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DTOGenerator, DTOFileGenerator } from './dto-generator';
import type { ParsedSchema } from './json-schema-parser';

// Mock JSONSchemaParser
vi.mock('./json-schema-parser', () => ({
  JSONSchemaParser: {
    getAllSchemaDefinitions: vi.fn(() => ({
      'test-schema': {
        name: 'test-schema',
        fields: {
          name: {
            name: 'name',
            type: 'string',
            required: true,
            nullable: false,
            minLength: 1,
            maxLength: 100,
          },
          status: {
            name: 'status',
            type: 'string',
            required: true,
            nullable: false,
            enum: ['active', 'inactive'],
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
    })),
  },
}));

// Mock fs
vi.mock('fs', () => ({
  promises: {
    mkdir: vi.fn(),
    writeFile: vi.fn(),
  },
}));

describe('DTOGenerator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    DTOGenerator.clearCache();
  });

  describe('generateAllDTOs', () => {
    it('should generate DTOs for all schemas', () => {
      const dtos = DTOGenerator.generateAllDTOs();

      expect(dtos).toBeDefined();
      expect(Object.keys(dtos)).toContain('test-schema');
      expect(dtos['test-schema']).toHaveProperty('className', 'TestSchemaDto');
      expect(dtos['test-schema']).toHaveProperty('properties');
      expect(dtos['test-schema'].properties).toHaveLength(3);
    });
  });

  describe('generateDTOFromSchema', () => {
    it('should generate DTO class definition from schema', () => {
      const mockSchema: ParsedSchema = {
        name: 'user',
        fields: {
          email: {
            name: 'email',
            type: 'string',
            required: true,
            nullable: false,
            minLength: 5,
            maxLength: 255,
          },
          role: {
            name: 'role',
            type: 'string',
            required: true,
            nullable: false,
            enum: ['admin', 'user', 'guest'],
          },
        },
      };

      const dto = DTOGenerator.generateDTOFromSchema('user', mockSchema);

      expect(dto.className).toBe('UserDto');
      expect(dto.properties).toHaveLength(2);

      // Check email property
      const emailProp = dto.properties.find(p => p.name === 'email');
      expect(emailProp).toBeDefined();
      expect(emailProp?.type).toBe('string');
      expect(emailProp?.isOptional).toBe(false);
      expect(emailProp?.decorators).toContain('@IsNotEmpty()');
      expect(emailProp?.decorators).toContain('@IsString()');
      expect(emailProp?.decorators).toContain('@MinLength(5)');
      expect(emailProp?.decorators).toContain('@MaxLength(255)');

      // Check role property
      const roleProp = dto.properties.find(p => p.name === 'role');
      expect(roleProp).toBeDefined();
      expect(roleProp?.type).toBe("'admin' | 'user' | 'guest'");
      expect(roleProp?.decorators).toContain(
        "@IsIn(['admin', 'user', 'guest'])"
      );
    });

    it('should handle optional fields', () => {
      const mockSchema: ParsedSchema = {
        name: 'product',
        fields: {
          name: {
            name: 'name',
            type: 'string',
            required: true,
            nullable: false,
          },
          description: {
            name: 'description',
            type: 'string',
            required: false,
            nullable: false,
          },
        },
      };

      const dto = DTOGenerator.generateDTOFromSchema('product', mockSchema);

      const nameProp = dto.properties.find(p => p.name === 'name');
      expect(nameProp?.isOptional).toBe(false);
      expect(nameProp?.decorators).toContain('@IsNotEmpty()');

      const descProp = dto.properties.find(p => p.name === 'description');
      expect(descProp?.isOptional).toBe(true);
      expect(descProp?.decorators).toContain('@IsOptional()');
    });

    it('should handle array fields', () => {
      const mockSchema: ParsedSchema = {
        name: 'article',
        fields: {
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
      };

      const dto = DTOGenerator.generateDTOFromSchema('article', mockSchema);

      const tagsProp = dto.properties.find(p => p.name === 'tags');
      expect(tagsProp?.type).toBe('string[]');
      expect(tagsProp?.decorators).toContain('@IsArray()');
      expect(tagsProp?.decorators).toContain('@IsString({ each: true })');
    });
  });

  describe('generateClassCode', () => {
    it('should generate valid TypeScript class code', () => {
      const definition = {
        className: 'TestDto',
        imports: ["import { IsNotEmpty, IsString } from 'class-validator';"],
        decorators: [],
        properties: [
          {
            name: 'title',
            type: 'string',
            decorators: ['@IsNotEmpty()', '@IsString()'],
            isOptional: false,
            comment: 'The title field',
          },
          {
            name: 'description',
            type: 'string',
            decorators: ['@IsOptional()', '@IsString()'],
            isOptional: true,
          },
        ],
      };

      const code = DTOGenerator.generateClassCode(definition);

      expect(code).toContain(
        "import { IsNotEmpty, IsString } from 'class-validator';"
      );
      expect(code).toContain('export class TestDto {');
      expect(code).toContain('/**');
      expect(code).toContain('* The title field');
      expect(code).toContain('*/');
      expect(code).toContain('@IsNotEmpty()');
      expect(code).toContain('@IsString()');
      expect(code).toContain('title: string;');
      expect(code).toContain('description?: string;');
      expect(code).toContain('}');
    });

    it('should handle properties without comments', () => {
      const definition = {
        className: 'SimpleDto',
        imports: ["import { IsString } from 'class-validator';"],
        decorators: [],
        properties: [
          {
            name: 'name',
            type: 'string',
            decorators: ['@IsString()'],
            isOptional: false,
          },
        ],
      };

      const code = DTOGenerator.generateClassCode(definition);

      expect(code).toContain('name: string;');
      expect(code).not.toContain('/**');
    });
  });

  describe('utility methods', () => {
    it('should convert strings to PascalCase', () => {
      expect(DTOGenerator['toPascalCase']('hello-world')).toBe('HelloWorld');
      expect(DTOGenerator['toPascalCase']('user_profile')).toBe('UserProfile');
      expect(DTOGenerator['toPascalCase']('simple')).toBe('Simple');
    });

    it('should convert strings to kebab-case', () => {
      expect(DTOGenerator['toKebabCase']('HelloWorld')).toBe('hello-world');
      expect(DTOGenerator['toKebabCase']('UserProfile')).toBe('user-profile');
      expect(DTOGenerator['toKebabCase']('simple')).toBe('simple');
    });
  });
});

describe('DTOFileGenerator', () => {
  let generator: DTOFileGenerator;

  beforeEach(() => {
    vi.clearAllMocks();
    generator = new DTOFileGenerator();
  });

  describe('generateDTOFiles', () => {
    it('should generate files in dry run mode', async () => {
      const result = await generator.generateDTOFiles({
        dryRun: true,
        verbose: false,
      });

      expect(result.success).toBe(true);
      expect(result.generatedFiles).toHaveLength(1);
      expect(result.generatedFiles[0].fileName).toBe('test-schema.dto.ts');
      expect(result.duration).toBeGreaterThanOrEqual(0);
    });

    it('should write files when not in dry run mode', async () => {
      const fs = await import('fs');

      const result = await generator.generateDTOFiles({
        outputDir: '/tmp/test-dtos',
        dryRun: false,
        verbose: true,
      });

      expect(result.success).toBe(true);
      expect(fs.promises.mkdir).toHaveBeenCalledWith('/tmp/test-dtos', {
        recursive: true,
      });
      expect(fs.promises.writeFile).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      const fs = await import('fs');
      vi.mocked(fs.promises.writeFile).mockRejectedValue(
        new Error('Write failed')
      );

      const result = await generator.generateDTOFiles({
        outputDir: '/invalid/path',
        dryRun: false,
      });

      expect(result.success).toBe(true); // Still succeeds but with errors
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toBe('Write failed');
    });
  });
});
