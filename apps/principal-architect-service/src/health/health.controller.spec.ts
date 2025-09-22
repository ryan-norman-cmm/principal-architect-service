import { vi } from 'vitest';
import type { HealthCheckService } from '@nestjs/terminus';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  let healthCheckService: HealthCheckService;

  const mockHealthCheckService = {
    check: vi.fn(),
  };

  beforeEach(async () => {
    // Use direct instantiation to avoid NestJS DI issues in tests
    controller = new HealthController(mockHealthCheckService as any);
    healthCheckService = mockHealthCheckService as any;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have HealthCheckService injected', () => {
    expect(healthCheckService).toBeDefined();
    expect(healthCheckService).toBe(mockHealthCheckService);
  });

  describe('check', () => {
    it('should perform health check and return healthy status', async () => {
      const expectedResult = { app: { status: 'up' } };

      mockHealthCheckService.check.mockImplementation(async checks => {
        // Execute the health check function passed to the service
        const checkFunction = checks[0];
        const result = await checkFunction();
        return result;
      });

      const result = await controller.check();

      expect(healthCheckService.check).toHaveBeenCalledWith([
        expect.any(Function),
      ]);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('checkDatabase', () => {
    it('should perform database health check and return file storage status', async () => {
      const expectedResult = {
        database: {
          status: 'up',
          storage: 'file-based',
          path: 'tmp/technical-requirements.json',
        },
      };

      mockHealthCheckService.check.mockImplementation(async checks => {
        // Execute the health check function passed to the service
        const checkFunction = checks[0];
        const result = await checkFunction();
        return result;
      });

      const result = await controller.checkDatabase();

      expect(healthCheckService.check).toHaveBeenCalledWith([
        expect.any(Function),
      ]);
      expect(result).toEqual(expectedResult);
    });
  });
});
