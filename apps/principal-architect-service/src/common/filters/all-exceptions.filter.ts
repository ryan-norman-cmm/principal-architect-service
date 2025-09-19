import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ExceptionFilter,
  type ArgumentsHost,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { MongooseError } from 'mongoose';

interface ValidationErrorDetail {
  field: string;
  message: string;
  value?: unknown;
}

interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message: string;
  error?: string;
  details?: ValidationErrorDetail[];
  correlationId?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const correlationId = this.generateCorrelationId();

    // Log the exception for debugging
    this.logger.error(
      `Exception caught [${correlationId}]: ${exception}`,
      exception instanceof Error ? exception.stack : undefined
    );

    const errorResponse = this.buildErrorResponse(
      exception,
      request,
      correlationId
    );

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(
    exception: unknown,
    request: Request,
    correlationId: string
  ): ErrorResponse {
    const timestamp = new Date().toISOString();
    const path = request.url;
    const { method } = request;

    // Handle NestJS built-in HTTP exceptions
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Handle validation errors from class-validator
      if (
        status === HttpStatus.BAD_REQUEST &&
        typeof exceptionResponse === 'object'
      ) {
        const responseObj = exceptionResponse as Record<string, unknown>;

        if (responseObj.message && Array.isArray(responseObj.message)) {
          return {
            statusCode: status,
            timestamp,
            path,
            method,
            message: 'Validation failed',
            error: 'Bad Request',
            details: this.parseValidationErrors(responseObj.message),
            correlationId,
          };
        }
      }

      return {
        statusCode: status,
        timestamp,
        path,
        method,
        message:
          typeof exceptionResponse === 'string'
            ? exceptionResponse
            : (exceptionResponse &&
              typeof exceptionResponse === 'object' &&
              'message' in exceptionResponse
                ? ((exceptionResponse as Record<string, unknown>)
                    .message as string)
                : exception.message) || exception.message,
        error: exception.name,
        correlationId,
      };
    }

    // Handle MongoDB/Mongoose errors
    if (exception instanceof MongooseError) {
      return this.handleMongooseError(
        exception,
        timestamp,
        path,
        method,
        correlationId
      );
    }

    // Handle MongoDB duplicate key errors
    if (this.isMongoError(exception) && exception.code === 11000) {
      const duplicateField = this.extractDuplicateField(exception);
      return {
        statusCode: HttpStatus.CONFLICT,
        timestamp,
        path,
        method,
        message: `A technical requirement with this ${duplicateField} already exists`,
        error: 'Duplicate Entry',
        details: [
          {
            field: duplicateField,
            message: `This ${duplicateField} is already in use`,
            value: this.extractDuplicateValue(exception),
          },
        ],
        correlationId,
      };
    }

    // Handle unexpected errors
    const message =
      exception instanceof Error ? exception.message : 'Internal server error';

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      timestamp,
      path,
      method,
      message,
      error: 'Internal Server Error',
      correlationId,
    };
  }

  private parseValidationErrors(
    validationErrors: string[]
  ): ValidationErrorDetail[] {
    return validationErrors.map(error => {
      // Parse class-validator error format: "field constraint message"
      const match = error.match(/^(.+?)\s(.+)$/);
      if (match) {
        const [, field, message] = match;
        return { field: field ?? 'unknown', message: message ?? error };
      }

      // Fallback for unparseable errors
      return {
        field: 'unknown',
        message: error,
      };
    });
  }

  private handleMongooseError(
    error: MongooseError,
    timestamp: string,
    path: string,
    method: string,
    correlationId: string
  ): ErrorResponse {
    switch (error.name) {
      case 'ValidationError':
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          method,
          message: 'Database validation failed',
          error: 'Validation Error',
          details: this.parseMongooseValidationError(error),
          correlationId,
        };

      case 'CastError':
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          method,
          message: 'Invalid data format provided',
          error: 'Cast Error',
          details: [
            {
              field: (error as unknown as Record<string, unknown>)
                .path as string,
              message: `Invalid ${
                (error as unknown as Record<string, unknown>).kind
              }: ${(error as unknown as Record<string, unknown>).value}`,
              value: (error as unknown as Record<string, unknown>).value,
            },
          ],
          correlationId,
        };

      case 'DocumentNotFoundError':
        return {
          statusCode: HttpStatus.NOT_FOUND,
          timestamp,
          path,
          method,
          message: 'Technical requirement not found',
          error: 'Not Found',
          correlationId,
        };

      default:
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          timestamp,
          path,
          method,
          message: error.message || 'Database error occurred',
          error: 'Database Error',
          correlationId,
        };
    }
  }

  private parseMongooseValidationError(
    error: unknown
  ): ValidationErrorDetail[] {
    const details: ValidationErrorDetail[] = [];

    if (
      error &&
      typeof error === 'object' &&
      'errors' in error &&
      error.errors
    ) {
      for (const [field, fieldError] of Object.entries(
        error.errors as Record<string, unknown>
      )) {
        details.push({
          field,
          message: (fieldError as Record<string, unknown>).message as string,
          value: (fieldError as Record<string, unknown>).value,
        });
      }
    }

    return details;
  }

  private isMongoError(
    exception: unknown
  ): exception is { code: number; keyValue: Record<string, unknown> } {
    return (
      !!exception &&
      typeof exception === 'object' &&
      'code' in exception &&
      typeof (exception as Record<string, unknown>).code === 'number'
    );
  }

  private extractDuplicateField(exception: unknown): string {
    if (
      exception &&
      typeof exception === 'object' &&
      'keyValue' in exception &&
      typeof (exception as Record<string, unknown>).keyValue === 'object' &&
      (exception as Record<string, unknown>).keyValue
    ) {
      return (
        Object.keys(
          (exception as Record<string, unknown>).keyValue as Record<
            string,
            unknown
          >
        )[0] || 'field'
      );
    }
    return 'field';
  }

  private extractDuplicateValue(exception: unknown): unknown {
    if (
      exception &&
      typeof exception === 'object' &&
      'keyValue' in exception &&
      typeof (exception as Record<string, unknown>).keyValue === 'object' &&
      (exception as Record<string, unknown>).keyValue
    ) {
      const keyValue = (exception as Record<string, unknown>)
        .keyValue as Record<string, unknown>;
      const field = Object.keys(keyValue)[0];
      return field ? keyValue[field] : null;
    }
    return null;
  }

  private generateCorrelationId(): string {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  }
}
