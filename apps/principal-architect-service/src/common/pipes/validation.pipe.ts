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
    const errors = await validate(object, {
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error for non-whitelisted properties
      transform: true, // Transform to target type
      validateCustomDecorators: true,
    });

    if (errors.length > 0) {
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
