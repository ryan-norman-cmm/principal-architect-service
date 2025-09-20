import * as fs from 'fs/promises';
import * as path from 'path';
import { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';

export interface DTOGenerationOptions {
  outputDir: string;
  dryRun: boolean;
  verbose: boolean;
}

export interface DTOGenerationResult {
  success: boolean;
  dryRun: boolean;
  generatedFiles: DTOFileInfo[];
  errors: DTOGenerationError[];
  duration: number;
}

export interface DTOFileInfo {
  schemaName: string;
  fileName: string;
  filePath: string;
  className: string;
  properties: number;
  imports: number;
}

export interface DTOGenerationError {
  schemaName: string;
  error: string;
}

/**
 * DTO File Generator - Generates TypeScript DTO files from schemas
 */
export class DTOFileGenerator {
  /**
   * Generate DTO files for all available schemas
   */
  async generateDTOFiles(
    options: DTOGenerationOptions
  ): Promise<DTOGenerationResult> {
    const startTime = Date.now();
    const result: DTOGenerationResult = {
      success: false,
      dryRun: options.dryRun,
      generatedFiles: [],
      errors: [],
      duration: 0,
    };

    try {
      // Initialize schema registry
      await SchemaRegistry.initialize();

      // Get all available schemas
      const schemaNames = SchemaRegistry.getAvailableSchemas();

      if (schemaNames.length === 0) {
        result.success = true;
        result.duration = Date.now() - startTime;
        return result;
      }

      // Ensure output directory exists (unless dry run)
      if (!options.dryRun) {
        await this.ensureOutputDirectory(options.outputDir);
      }

      // Generate DTO for each schema
      for (const schemaName of schemaNames) {
        try {
          const fileInfo = await this.generateDTOForSchema(schemaName, options);
          result.generatedFiles.push(fileInfo);
        } catch (error) {
          result.errors.push({
            schemaName,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }

      result.success = true;
      result.duration = Date.now() - startTime;
      return result;
    } catch (error) {
      result.errors.push({
        schemaName: 'GENERAL',
        error: error instanceof Error ? error.message : String(error),
      });
      result.duration = Date.now() - startTime;
      throw error;
    }
  }

  /**
   * Generate DTO file for a specific schema
   */
  private async generateDTOForSchema(
    schemaName: string,
    options: DTOGenerationOptions
  ): Promise<DTOFileInfo> {
    // Get DTO definition from schema registry
    const dtoDefinition = SchemaRegistry.getDTODefinition(schemaName);

    // Generate TypeScript code
    const dtoCode = SchemaRegistry.generateDTOCode(schemaName);

    // Prepare file info
    const fileName = this.convertSchemaNameToFileName(schemaName);
    const filePath = path.join(options.outputDir, fileName);

    const fileInfo: DTOFileInfo = {
      schemaName,
      fileName,
      filePath,
      className: dtoDefinition.className,
      properties: dtoDefinition.properties.length,
      imports: dtoDefinition.imports.length,
    };

    // Write file (unless dry run)
    if (!options.dryRun) {
      await fs.writeFile(filePath, dtoCode, 'utf-8');
    }

    return fileInfo;
  }

  /**
   * Convert schema name to file name (PascalCase to kebab-case)
   */
  convertSchemaNameToFileName(schemaName: string): string {
    return `${schemaName
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2') // Handle consecutive uppercase letters
      .replace(/([a-z\d])([A-Z])/g, '$1-$2') // Handle normal camelCase
      .toLowerCase()}.dto.ts`;
  }

  /**
   * Ensure output directory exists
   */
  private async ensureOutputDirectory(outputDir: string): Promise<void> {
    try {
      await fs.access(outputDir);
    } catch {
      await fs.mkdir(outputDir, { recursive: true });
    }
  }

  /**
   * Validate if output directory is accessible
   */
  async validateOutputDirectory(outputDir: string): Promise<boolean> {
    try {
      await fs.access(outputDir);
      return true;
    } catch {
      return false;
    }
  }
}
