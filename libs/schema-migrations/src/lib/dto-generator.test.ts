import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DTOFileGenerator } from './dto-generator';
import { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';
import * as fs from 'fs/promises';

// Mock dependencies
vi.mock('@principal-architect-service/technical-requirements-models', () => ({
  SchemaRegistry: {
    initialize: vi.fn(),
    getAvailableSchemas: vi.fn(),
    getDTODefinition: vi.fn(),
    generateDTOCode: vi.fn(),
  },
}));

vi.mock('fs/promises', () => ({
  writeFile: vi.fn(),
  mkdir: vi.fn(),
  access: vi.fn(),
}));

describe('DTOFileGenerator', () => {
  let generator: DTOFileGenerator;

  beforeEach(() => {
    vi.clearAllMocks();
    generator = new DTOFileGenerator();
  });

  describe('generateDTOFiles', () => {
    it('should initialize schema registry before generation', async () => {
      // Arrange
      vi.mocked(SchemaRegistry.initialize).mockResolvedValue();
      vi.mocked(SchemaRegistry.getAvailableSchemas).mockReturnValue([]);

      // Act
      await generator.generateDTOFiles({
        outputDir: '/test/output',
        dryRun: true,
        verbose: false,
      });

      // Assert
      expect(SchemaRegistry.initialize).toHaveBeenCalledTimes(1);
    });

    it('should generate DTO files for all available schemas', async () => {
      // Arrange
      const mockSchemas = ['TechnicalRequirement', 'AnotherSchema'];
      const mockDTODefinition = {
        className: 'CreateTechnicalRequirementDto',
        imports: ["import { IsString, IsEnum } from 'class-validator';"],
        decorators: [],
        properties: [
          {
            name: 'feature',
            type: 'string',
            decorators: ['@IsString()'],
            optional: false,
          },
        ],
      };

      vi.mocked(SchemaRegistry.initialize).mockResolvedValue();
      vi.mocked(SchemaRegistry.getAvailableSchemas).mockReturnValue(
        mockSchemas
      );
      vi.mocked(SchemaRegistry.getDTODefinition).mockReturnValue(
        mockDTODefinition
      );
      vi.mocked(SchemaRegistry.generateDTOCode).mockReturnValue(
        'export class CreateTechnicalRequirementDto {}'
      );
      vi.mocked(fs.access).mockRejectedValue(new Error('Directory not found'));
      vi.mocked(fs.mkdir).mockResolvedValue(undefined);
      vi.mocked(fs.writeFile).mockResolvedValue();

      // Act
      const result = await generator.generateDTOFiles({
        outputDir: '/test/output',
        dryRun: false,
        verbose: false,
      });

      // Assert
      expect(result.success).toBe(true);
      expect(result.generatedFiles).toHaveLength(2);
      expect(result.generatedFiles[0].schemaName).toBe('TechnicalRequirement');
      expect(result.generatedFiles[0].fileName).toBe(
        'technical-requirement.dto.ts'
      );
      expect(result.errors).toHaveLength(0);
    });

    it('should handle dry run mode without writing files', async () => {
      // Arrange
      const mockSchemas = ['TechnicalRequirement'];
      const mockDTODefinition = {
        className: 'CreateTechnicalRequirementDto',
        imports: [],
        decorators: [],
        properties: [],
      };

      vi.mocked(SchemaRegistry.initialize).mockResolvedValue();
      vi.mocked(SchemaRegistry.getAvailableSchemas).mockReturnValue(
        mockSchemas
      );
      vi.mocked(SchemaRegistry.getDTODefinition).mockReturnValue(
        mockDTODefinition
      );
      vi.mocked(SchemaRegistry.generateDTOCode).mockReturnValue(
        'export class CreateTechnicalRequirementDto {}'
      );

      // Act
      const result = await generator.generateDTOFiles({
        outputDir: '/test/output',
        dryRun: true,
        verbose: false,
      });

      // Assert
      expect(result.success).toBe(true);
      expect(result.dryRun).toBe(true);
      expect(fs.writeFile).not.toHaveBeenCalled();
      expect(fs.mkdir).not.toHaveBeenCalled();
    });

    it('should create output directory if it does not exist', async () => {
      // Arrange
      vi.mocked(SchemaRegistry.initialize).mockResolvedValue();
      vi.mocked(SchemaRegistry.getAvailableSchemas).mockReturnValue([
        'TechnicalRequirement',
      ]);
      vi.mocked(SchemaRegistry.getDTODefinition).mockReturnValue({
        className: 'CreateTechnicalRequirementDto',
        imports: [],
        decorators: [],
        properties: [],
      });
      vi.mocked(SchemaRegistry.generateDTOCode).mockReturnValue(
        'export class CreateTechnicalRequirementDto {}'
      );
      vi.mocked(fs.access).mockRejectedValue(new Error('Directory not found'));
      vi.mocked(fs.mkdir).mockResolvedValue(undefined);
      vi.mocked(fs.writeFile).mockResolvedValue();

      // Act
      await generator.generateDTOFiles({
        outputDir: '/test/output',
        dryRun: false,
        verbose: false,
      });

      // Assert
      expect(fs.mkdir).toHaveBeenCalledWith('/test/output', {
        recursive: true,
      });
    });

    it('should handle errors gracefully and continue with other schemas', async () => {
      // Arrange
      const mockSchemas = ['ValidSchema', 'InvalidSchema'];

      vi.mocked(SchemaRegistry.initialize).mockResolvedValue();
      vi.mocked(SchemaRegistry.getAvailableSchemas).mockReturnValue(
        mockSchemas
      );
      vi.mocked(SchemaRegistry.getDTODefinition)
        .mockReturnValueOnce({
          className: 'ValidDto',
          imports: [],
          decorators: [],
          properties: [],
        })
        .mockImplementationOnce(() => {
          throw new Error('Schema not found');
        });
      vi.mocked(SchemaRegistry.generateDTOCode).mockReturnValue(
        'export class ValidDto {}'
      );
      vi.mocked(fs.access).mockResolvedValue();
      vi.mocked(fs.writeFile).mockResolvedValue();

      // Act
      const result = await generator.generateDTOFiles({
        outputDir: '/test/output',
        dryRun: false,
        verbose: false,
      });

      // Assert
      expect(result.success).toBe(true);
      expect(result.generatedFiles).toHaveLength(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].schemaName).toBe('InvalidSchema');
      expect(result.errors[0].error).toContain('Schema not found');
    });

    it('should return detailed results when verbose mode is enabled', async () => {
      // Arrange
      const mockDTODefinition = {
        className: 'CreateTechnicalRequirementDto',
        imports: ["import { IsString } from 'class-validator';"],
        decorators: [],
        properties: [
          {
            name: 'feature',
            type: 'string',
            decorators: ['@IsString()'],
            optional: false,
          },
        ],
      };

      vi.mocked(SchemaRegistry.initialize).mockResolvedValue();
      vi.mocked(SchemaRegistry.getAvailableSchemas).mockReturnValue([
        'TechnicalRequirement',
      ]);
      vi.mocked(SchemaRegistry.getDTODefinition).mockReturnValue(
        mockDTODefinition
      );
      vi.mocked(SchemaRegistry.generateDTOCode).mockReturnValue(
        'export class CreateTechnicalRequirementDto {}'
      );
      vi.mocked(fs.access).mockResolvedValue();
      vi.mocked(fs.writeFile).mockResolvedValue();

      // Act
      const result = await generator.generateDTOFiles({
        outputDir: '/test/output',
        dryRun: false,
        verbose: true,
      });

      // Assert
      expect(result.generatedFiles[0].properties).toBe(1);
      expect(result.generatedFiles[0].imports).toBe(1);
    });
  });

  describe('convertSchemaNameToFileName', () => {
    it('should convert PascalCase schema names to kebab-case file names', () => {
      // Act & Assert
      expect(
        generator.convertSchemaNameToFileName('TechnicalRequirement')
      ).toBe('technical-requirement.dto.ts');
      expect(generator.convertSchemaNameToFileName('UserProfile')).toBe(
        'user-profile.dto.ts'
      );
      expect(generator.convertSchemaNameToFileName('APIConfiguration')).toBe(
        'api-configuration.dto.ts'
      );
    });

    it('should handle single word schema names', () => {
      // Act & Assert
      expect(generator.convertSchemaNameToFileName('User')).toBe('user.dto.ts');
      expect(generator.convertSchemaNameToFileName('Schema')).toBe(
        'schema.dto.ts'
      );
    });
  });

  describe('validateOutputDirectory', () => {
    it('should return true for valid directory paths', async () => {
      // Arrange
      vi.mocked(fs.access).mockResolvedValue();

      // Act
      const result = await generator.validateOutputDirectory('/valid/path');

      // Assert
      expect(result).toBe(true);
      expect(fs.access).toHaveBeenCalledWith('/valid/path');
    });

    it('should return false for invalid directory paths', async () => {
      // Arrange
      vi.mocked(fs.access).mockRejectedValue(new Error('Access denied'));

      // Act
      const result = await generator.validateOutputDirectory('/invalid/path');

      // Assert
      expect(result).toBe(false);
    });
  });
});
