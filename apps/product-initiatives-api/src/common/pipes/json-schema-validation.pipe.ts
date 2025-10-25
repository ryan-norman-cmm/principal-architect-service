import {
  Injectable,
  BadRequestException,
  Logger,
  type PipeTransform,
  type ArgumentMetadata,
} from '@nestjs/common';
import { JsonSchemaValidator } from '../validators/json-schema.validator';
import * as path from 'path';

// Map DTO class names to their corresponding JSON schema files
// Using process.cwd() is correct here because NX serve runs from project root
const SCHEMA_MAP: Record<string, string> = {
  CreateInitiativeReleaseDto: path.resolve(
    process.cwd(),
    'libs/initiative-releases-models/config/initiative-releases.schema.json'
  ),
  CreateTechnicalRequirementDto: path.resolve(
    process.cwd(),
    'libs/technical-requirements-models/config/technical-requirements.schema.json'
  ),
  CreateProductRequirementsDto: path.resolve(
    process.cwd(),
    'libs/product-requirements-models/config/product-requirements.schema.json'
  ),
  CreateBusinessRuleDocumentDto: path.resolve(
    process.cwd(),
    'libs/business-rule-documents-models/config/business-rule-documents.schema.json'
  ),
  CreateInitiativeResourceDto: path.resolve(
    process.cwd(),
    'libs/resource-schemas/src/lib/schemas/initiative-resources.schema.json'
  ),
  UpdateInitiativeResourceDto: path.resolve(
    process.cwd(),
    'libs/resource-schemas/src/lib/schemas/initiative-resources.schema.json'
  ),
  // Add more mappings as needed
};

/**
 * JSON Schema validation pipe using AJV
 * This pipe validates DTOs against JSON schemas instead of class-validator decorators
 */
@Injectable()
export class JsonSchemaValidationPipe implements PipeTransform<unknown> {
  private readonly logger = new Logger(JsonSchemaValidationPipe.name);
  private readonly validator: JsonSchemaValidator;

  constructor() {
    this.validator = new JsonSchemaValidator();
  }

  async transform(value: unknown, { metatype }: ArgumentMetadata) {
    // Skip validation for primitive types
    if (!metatype || !this.shouldValidate(metatype)) {
      return value;
    }

    const dtoName = metatype.name;
    const schemaPath = SCHEMA_MAP[dtoName];

    // If no schema is mapped, skip validation (fall back to class-validator)
    if (!schemaPath) {
      this.logger.debug(
        `No JSON schema found for ${dtoName}, skipping JSON schema validation`
      );
      return value;
    }

    // Validate against JSON schema
    const result = this.validator.validate(value, schemaPath);

    if (!result.isValid && result.errors) {
      this.logger.warn(`JSON schema validation failed for ${dtoName}:`, {
        errors: result.errors,
      });

      // Throw using the same format as class-validator for consistency
      // The global exception filter will format this properly
      throw new BadRequestException({
        message: result.errors, // Array of error messages
        error: 'Validation failed',
        statusCode: 400,
      });
    }

    return value;
  }

  private shouldValidate(
    metatype: new (...args: unknown[]) => unknown
  ): boolean {
    const types: (new (...args: unknown[]) => unknown)[] = [
      String,
      Boolean,
      Number,
      Array,
      Object,
    ];
    return !types.includes(metatype);
  }

  private extractFieldFromError(error: string): string {
    // Extract field name from error message (format: "field: message")
    const match = error.match(/^([^:]+):/);
    return match ? match[1] : 'unknown';
  }
}
