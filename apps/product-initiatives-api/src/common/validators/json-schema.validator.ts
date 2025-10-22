import Ajv, { type ErrorObject } from 'ajv';
import addFormats from 'ajv-formats';
import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface ValidationResult {
  isValid: boolean;
  errors?: string[];
}

@Injectable()
export class JsonSchemaValidator {
  private readonly logger = new Logger(JsonSchemaValidator.name);
  private readonly ajv: Ajv;
  private schemaCache = new Map<string, unknown>();

  constructor() {
    this.ajv = new Ajv({
      allErrors: true, // Return all errors, not just the first one
      verbose: true, // Include information about the data path
      strict: false, // Allow some non-strict schema features
    });
    addFormats(this.ajv); // Add support for formats like 'date', 'email', etc.
  }

  /**
   * Load a JSON schema from a file path
   */
  private loadSchema(schemaPath: string): unknown {
    if (this.schemaCache.has(schemaPath)) {
      return this.schemaCache.get(schemaPath);
    }

    try {
      const absolutePath = path.isAbsolute(schemaPath)
        ? schemaPath
        : path.resolve(process.cwd(), schemaPath);

      const schemaContent = fs.readFileSync(absolutePath, 'utf8');
      const schema = JSON.parse(schemaContent);
      this.schemaCache.set(schemaPath, schema);
      return schema;
    } catch (error) {
      this.logger.error(`Failed to load schema from ${schemaPath}:`, error);
      throw new Error(
        `Failed to load JSON schema: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  /**
   * Validate data against a JSON schema
   */
  validate(data: unknown, schemaPath: string): ValidationResult {
    const schema = this.loadSchema(schemaPath);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const validate = this.ajv.compile(schema as any);
    const isValid = validate(data);

    if (!isValid && validate.errors) {
      const errors = this.formatErrors(validate.errors);
      this.logger.debug('Validation failed:', {
        errors,
        data: this.sanitizeData(data),
      });
      return { isValid: false, errors };
    }

    return { isValid: true };
  }

  /**
   * Format AJV errors into human-readable messages
   */
  private formatErrors(errors: ErrorObject[]): string[] {
    return errors.map(error => {
      const path = error.instancePath || 'root';
      const field = path.replace(/^\//, '').replace(/\//g, '.');

      switch (error.keyword) {
        case 'required':
          return `${field ? `${field}.` : ''}${
            error.params.missingProperty
          }: is required`;
        case 'type':
          return `${field}: must be ${error.params.type}`;
        case 'enum':
          return `${field}: must be one of: ${error.params.allowedValues.join(
            ', '
          )}`;
        case 'pattern':
          return `${field}: does not match required pattern ${error.params.pattern}`;
        case 'minLength':
          return `${field}: must be at least ${error.params.limit} characters`;
        case 'maxLength':
          return `${field}: must be at most ${error.params.limit} characters`;
        case 'minimum':
          return `${field}: must be >= ${error.params.limit}`;
        case 'maximum':
          return `${field}: must be <= ${error.params.limit}`;
        case 'minItems':
          return `${field}: must contain at least ${error.params.limit} items`;
        case 'additionalProperties':
          return `${field}: unknown property '${error.params.additionalProperty}'`;
        default:
          return `${field}: ${error.message || 'validation failed'}`;
      }
    });
  }

  /**
   * Sanitize data for logging (remove sensitive fields)
   */
  private sanitizeData(data: unknown): unknown {
    if (data === null || data === undefined) {
      return data;
    }

    if (typeof data !== 'object') {
      return data;
    }

    try {
      const sanitized = JSON.parse(JSON.stringify(data));
      const sensitiveFields = [
        'password',
        'token',
        'secret',
        'key',
        'credentials',
      ];
      this.removeSensitiveFields(sanitized, sensitiveFields);
      return sanitized;
    } catch {
      return '[Unparseable object]';
    }
  }

  private removeSensitiveFields(
    obj: Record<string, unknown>,
    sensitiveFields: string[]
  ): void {
    if (obj && typeof obj === 'object') {
      for (const key in obj) {
        if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
          obj[key] = '[REDACTED]';
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          this.removeSensitiveFields(
            obj[key] as Record<string, unknown>,
            sensitiveFields
          );
        }
      }
    }
  }
}
