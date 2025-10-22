import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ExceptionFilter,
  type ArgumentsHost,
} from '@nestjs/common';
import type { Request, Response } from 'express';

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
    if (
      exception instanceof HttpException &&
      exception.getStatus() === HttpStatus.BAD_REQUEST
    ) {
      const exceptionResponse = exception.getResponse();

      // Log validation errors with more detail
      if (
        typeof exceptionResponse === 'object' &&
        'message' in (exceptionResponse as Record<string, unknown>) &&
        Array.isArray((exceptionResponse as Record<string, unknown>).message)
      ) {
        this.logger.warn(
          `Validation error [${correlationId}]: ${request.method} ${request.url}`,
          {
            validationErrors: (exceptionResponse as Record<string, unknown>)
              .message,
            userAgent: request.headers['user-agent'],
            ip: request.ip,
          }
        );
      } else {
        this.logger.error(
          `Bad Request [${correlationId}]: ${exception.message}`,
          exception.stack
        );
      }
    } else {
      this.logger.error(
        `Exception caught [${correlationId}]: ${exception}`,
        exception instanceof Error ? exception.stack : undefined
      );
    }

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

  private generateCorrelationId(): string {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  }
}
