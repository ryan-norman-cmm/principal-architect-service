import {
  HttpException,
  HttpStatus,
  BadRequestException,
  type Logger,
} from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';
import type { Request, Response } from 'express';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let mockLogger: MockedObject<Logger>;
  let mockResponse: MockedObject<Response>;
  let mockRequest: MockedObject<Request>;
  let mockArgumentsHost: any;

  beforeEach(() => {
    mockLogger = {
      warn: vi.fn(),
      error: vi.fn(),
      log: vi.fn(),
      debug: vi.fn(),
      verbose: vi.fn(),
    } as any;

    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as any;

    mockRequest = {
      method: 'POST',
      url: '/api/technical-requirements',
      headers: {
        'user-agent': 'Mozilla/5.0 test browser',
      },
      ip: '127.0.0.1',
    } as any;

    mockArgumentsHost = {
      switchToHttp: vi.fn().mockReturnValue({
        getResponse: vi.fn().mockReturnValue(mockResponse),
        getRequest: vi.fn().mockReturnValue(mockRequest),
      }),
    };

    filter = new AllExceptionsFilter();
    (filter as any).logger = mockLogger;

    // Mock generateCorrelationId to return consistent value for testing
    vi.spyOn(filter as any, 'generateCorrelationId').mockReturnValue(
      'test-correlation-id'
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('catch', () => {
    it('should handle validation errors with detailed logging', () => {
      const validationException = new BadRequestException({
        message: [
          'metadata.feature: feature must be longer than 1 characters',
          'basicInfo.description: description must be longer than 20 characters',
        ],
        error: 'Validation failed',
        statusCode: 400,
      });

      filter.catch(validationException, mockArgumentsHost);

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Validation error [test-correlation-id]: POST /api/technical-requirements',
        {
          validationErrors: [
            'metadata.feature: feature must be longer than 1 characters',
            'basicInfo.description: description must be longer than 20 characters',
          ],
          userAgent: 'Mozilla/5.0 test browser',
          ip: '127.0.0.1',
        }
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: 400,
        timestamp: expect.any(String),
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Validation failed',
        error: 'Bad Request',
        details: [
          {
            field: 'metadata.feature:',
            message: 'feature must be longer than 1 characters',
          },
          {
            field: 'basicInfo.description:',
            message: 'description must be longer than 20 characters',
          },
        ],
        correlationId: 'test-correlation-id',
      });
    });

    it('should handle non-validation BadRequestException with error logging', () => {
      const badRequestException = new BadRequestException(
        'Invalid request data'
      );

      filter.catch(badRequestException, mockArgumentsHost);

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Bad Request [test-correlation-id]: Invalid request data',
        expect.any(String) // stack trace
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: 400,
        timestamp: expect.any(String),
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Invalid request data',
        error: 'BadRequestException',
        correlationId: 'test-correlation-id',
      });
    });

    it('should handle other HttpExceptions', () => {
      const notFoundException = new HttpException(
        'Resource not found',
        HttpStatus.NOT_FOUND
      );

      filter.catch(notFoundException, mockArgumentsHost);

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Exception caught [test-correlation-id]: HttpException: Resource not found',
        expect.any(String)
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: 404,
        timestamp: expect.any(String),
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Resource not found',
        error: 'HttpException',
        correlationId: 'test-correlation-id',
      });
    });

    it('should handle non-HTTP exceptions', () => {
      const genericError = new Error('Database connection failed');

      filter.catch(genericError, mockArgumentsHost);

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Exception caught [test-correlation-id]: Error: Database connection failed',
        expect.any(String)
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: 500,
        timestamp: expect.any(String),
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Database connection failed',
        error: 'Internal Server Error',
        correlationId: 'test-correlation-id',
      });
    });

    it('should handle non-Error exceptions', () => {
      const stringException = 'Something went wrong';

      filter.catch(stringException, mockArgumentsHost);

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Exception caught [test-correlation-id]: Something went wrong',
        undefined // no stack trace for non-Error objects
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: 500,
        timestamp: expect.any(String),
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Internal server error',
        error: 'Internal Server Error',
        correlationId: 'test-correlation-id',
      });
    });

    it('should handle HttpException with object response', () => {
      const complexException = new HttpException(
        {
          message: 'Custom error message',
          details: 'Additional error details',
        },
        HttpStatus.FORBIDDEN
      );

      filter.catch(complexException, mockArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: 403,
        timestamp: expect.any(String),
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Custom error message',
        error: 'HttpException',
        correlationId: 'test-correlation-id',
      });
    });

    it('should handle HttpException with string response', () => {
      const stringException = new HttpException(
        'Simple error message',
        HttpStatus.UNAUTHORIZED
      );

      filter.catch(stringException, mockArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: 401,
        timestamp: expect.any(String),
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Simple error message',
        error: 'HttpException',
        correlationId: 'test-correlation-id',
      });
    });
  });

  describe('parseValidationErrors', () => {
    it('should parse class-validator error format correctly', () => {
      const validationErrors = [
        'metadata.feature feature must be longer than 1 characters',
        'basicInfo.priority priority must be a valid enum value',
      ];

      const result = (filter as any).parseValidationErrors(validationErrors);

      expect(result).toEqual([
        {
          field: 'metadata.feature',
          message: 'feature must be longer than 1 characters',
        },
        {
          field: 'basicInfo.priority',
          message: 'priority must be a valid enum value',
        },
      ]);
    });

    it('should handle unparseable error format gracefully', () => {
      const validationErrors = ['Invalid error format without field'];

      const result = (filter as any).parseValidationErrors(validationErrors);

      expect(result).toEqual([
        {
          field: 'Invalid',
          message: 'error format without field',
        },
      ]);
    });

    it('should handle empty field matches', () => {
      const validationErrors = [' some error message'];

      const result = (filter as any).parseValidationErrors(validationErrors);

      expect(result).toEqual([
        {
          field: ' some',
          message: 'error message',
        },
      ]);
    });
  });

  describe('generateCorrelationId', () => {
    it('should generate a correlation ID', () => {
      // Restore the actual implementation
      (filter as any).generateCorrelationId.mockRestore();

      const correlationId = (filter as any).generateCorrelationId();

      expect(typeof correlationId).toBe('string');
      expect(correlationId.length).toBeGreaterThan(0);
    });

    it('should generate different correlation IDs', () => {
      // Restore the actual implementation
      (filter as any).generateCorrelationId.mockRestore();

      const id1 = (filter as any).generateCorrelationId();
      const id2 = (filter as any).generateCorrelationId();

      expect(id1).not.toBe(id2);
    });
  });

  describe('buildErrorResponse', () => {
    beforeEach(() => {
      // Mock Date.toISOString for consistent testing
      vi.spyOn(Date.prototype, 'toISOString').mockReturnValue(
        '2023-12-01T10:00:00.000Z'
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should build error response for validation errors', () => {
      const validationException = new BadRequestException({
        message: ['field error message'],
        error: 'Validation failed',
        statusCode: 400,
      });

      const result = (filter as any).buildErrorResponse(
        validationException,
        mockRequest,
        'test-correlation-id'
      );

      expect(result).toEqual({
        statusCode: 400,
        timestamp: '2023-12-01T10:00:00.000Z',
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Validation failed',
        error: 'Bad Request',
        details: [
          {
            field: 'field',
            message: 'error message',
          },
        ],
        correlationId: 'test-correlation-id',
      });
    });

    it('should build error response for HttpException', () => {
      const httpException = new HttpException(
        'Not found',
        HttpStatus.NOT_FOUND
      );

      const result = (filter as any).buildErrorResponse(
        httpException,
        mockRequest,
        'test-correlation-id'
      );

      expect(result).toEqual({
        statusCode: 404,
        timestamp: '2023-12-01T10:00:00.000Z',
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Not found',
        error: 'HttpException',
        correlationId: 'test-correlation-id',
      });
    });

    it('should build error response for generic Error', () => {
      const genericError = new Error('Database error');

      const result = (filter as any).buildErrorResponse(
        genericError,
        mockRequest,
        'test-correlation-id'
      );

      expect(result).toEqual({
        statusCode: 500,
        timestamp: '2023-12-01T10:00:00.000Z',
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Database error',
        error: 'Internal Server Error',
        correlationId: 'test-correlation-id',
      });
    });

    it('should build error response for unknown exception type', () => {
      const unknownException = 'string error';

      const result = (filter as any).buildErrorResponse(
        unknownException,
        mockRequest,
        'test-correlation-id'
      );

      expect(result).toEqual({
        statusCode: 500,
        timestamp: '2023-12-01T10:00:00.000Z',
        path: '/api/technical-requirements',
        method: 'POST',
        message: 'Internal server error',
        error: 'Internal Server Error',
        correlationId: 'test-correlation-id',
      });
    });
  });
});
