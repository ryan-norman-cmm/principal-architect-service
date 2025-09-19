import {
  Injectable,
  BadRequestException,
  type PipeTransform,
  type ArgumentMetadata,
} from '@nestjs/common';
import { validate, type ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class ValidationPipe implements PipeTransform<unknown> {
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
}
