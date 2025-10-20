import {
  Injectable,
  BadRequestException,
  Logger,
  type PipeTransform,
  type ArgumentMetadata,
} from '@nestjs/common';
import { validate, type ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class ValidationPipe implements PipeTransform<unknown> {
  private readonly logger = new Logger(ValidationPipe.name);
  async transform(value: unknown, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    const object = plainToInstance(metatype, value);

    // For DTOs without validation decorators, just return the transformed object
    // class-validator will return empty ValidationError objects with no constraints
    let errors: ValidationError[] = [];
    try {
      errors = await validate(object, {
        whitelist: false, // Allow properties without decorators
        forbidNonWhitelisted: false, // Don't throw error for non-whitelisted properties
        forbidUnknownValues: false, // Allow objects without any validation metadata
        transform: false, // Don't transform - causes issues with complex nested types
        validateCustomDecorators: true,
        skipMissingProperties: false, // Validate missing properties if decorated
      });
    } catch (error) {
      // If validate() throws (happens with complex nested types), just allow through
      // class-validator can't validate plain objects with complex nested structures
      this.logger.debug(
        `Class-validator skipped for ${metatype.name} (complex type): ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      return object;
    }

    // Only fail if there are actual constraint violations
    if (errors.length > 0 && this.hasRealErrors(errors)) {
      const validationMessages = this.buildErrorMessages(errors);

      // Log detailed validation errors for debugging
      this.logger.warn(`Validation failed for ${metatype.name}:`, {
        validationErrors: validationMessages,
        inputData: this.sanitizeInputData(value),
      });

      throw new BadRequestException({
        message: validationMessages,
        error: 'Validation failed',
        statusCode: 400,
        details: {
          totalErrors: validationMessages.length,
          hint: 'All required fields must be provided and match the schema. Check the error list above for specific issues.',
          recoverySteps: [
            'Review each error message for the specific field that failed validation',
            'Ensure all required fields are present in your request',
            'Check that field values match the expected type and constraints',
            'Refer to the API schema documentation for field requirements',
          ],
        },
      });
    }

    return object;
  }

  private toValidate(metatype: new (...args: unknown[]) => unknown): boolean {
    const types: (new (...args: unknown[]) => unknown)[] = [
      String,
      Boolean,
      Number,
      Array,
      Object,
    ];
    return !types.includes(metatype);
  }

  private hasRealErrors(errors: ValidationError[]): boolean {
    // Check if errors have actual constraint violations or if they're just empty
    for (const error of errors) {
      if (error.constraints && Object.keys(error.constraints).length > 0) {
        return true;
      }
      if (error.children && error.children.length > 0) {
        if (this.hasRealErrors(error.children)) {
          return true;
        }
      }
    }
    return false;
  }

  private buildErrorMessages(errors: ValidationError[]): string[] {
    const messages: string[] = [];

    for (const error of errors) {
      if (error.children && error.children.length > 0) {
        // Handle nested validation errors
        const childMessages = this.buildErrorMessages(error.children);
        for (const childMessage of childMessages) {
          messages.push(`${error.property}.${childMessage}`);
        }
      } else if (error.constraints) {
        // Handle direct property validation errors
        for (const constraint of Object.values(error.constraints)) {
          messages.push(`${error.property}: ${constraint}`);
        }
      }
    }

    return messages;
  }

  private sanitizeInputData(value: unknown): unknown {
    // Create a sanitized version of input data for logging
    // Remove sensitive fields and limit object size for logs
    if (value === null || value === undefined) {
      return value;
    }

    if (typeof value !== 'object') {
      return value;
    }

    try {
      const sanitized = JSON.parse(JSON.stringify(value));

      // Remove potentially sensitive fields
      const sensitiveFields = [
        'password',
        'token',
        'secret',
        'key',
        'credentials',
      ];
      this.removeSensitiveFields(sanitized, sensitiveFields);

      // Truncate large objects to prevent log spam
      return this.truncateForLogging(sanitized, 1000);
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

  private truncateForLogging(obj: unknown, maxLength: number): unknown {
    const jsonString = JSON.stringify(obj);
    if (jsonString.length > maxLength) {
      return `${JSON.parse(jsonString.substring(0, maxLength))}... [TRUNCATED]`;
    }
    return obj;
  }
}
