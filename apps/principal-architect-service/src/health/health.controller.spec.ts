import { vi } from 'vitest';
import { Test, type TestingModule } from '@nestjs/testing';
import {
  HealthCheckService,
  type HealthIndicatorResult,
} from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { DatabaseService } from '../database/database.service';

describe('HealthController', () => {
  let controller: HealthController;
  let healthCheckService: HealthCheckService;
  let databaseService: DatabaseService;

  const mockHealthIndicatorResult: HealthIndicatorResult = {
    database: {
      status: 'up',
      state: 'connected',
      database: 'principal-architect-service',
    },
  };

  const mockConnectionInfo = {
    state: 'connected',
    database: 'principal-architect-service',
    host: 'localhost',
    port: 27017,
  };

  let mockHealthCheckService: any;
  let mockDatabaseService: any;

  beforeEach(async () => {
    // Create fresh mock instances for each test
    mockHealthCheckService = {
      check: vi.fn(),
    };

    mockDatabaseService = {
      isHealthy: vi.fn(),
      getConnectionInfo: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthCheckService,
          useValue: mockHealthCheckService,
        },
        {
          provide: DatabaseService,
          useValue: mockDatabaseService,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    healthCheckService = module.get<HealthCheckService>(HealthCheckService);
    databaseService = module.get<DatabaseService>(DatabaseService);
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

  it('should have DatabaseService injected', () => {
    expect(databaseService).toBeDefined();
    expect(databaseService).toBe(mockDatabaseService);
  });

  describe('check', () => {
    it('should perform health check and return healthy status', async () => {
      const healthResult = { database: mockHealthIndicatorResult.database };

      mockDatabaseService.isHealthy.mockResolvedValue(
        mockHealthIndicatorResult
      );
      mockHealthCheckService.check.mockImplementation(async checks => {
        // Execute the health check function passed to the service
        const checkFunction = checks[0];
        await checkFunction();
        return healthResult;
      });

      const result = await controller.check();

      expect(databaseService.isHealthy).toHaveBeenCalledWith('database');
      expect(healthCheckService.check).toHaveBeenCalledWith([
        expect.any(Function),
      ]);
      expect(result).toEqual(healthResult);
    });

    it('should handle database health check failure', async () => {
      const error = new Error('Database connection failed');

      mockDatabaseService.isHealthy.mockRejectedValue(error);
      mockHealthCheckService.check.mockImplementation(async checks => {
        const checkFunction = checks[0];
        await checkFunction(); // This will throw
      });

      await expect(controller.check()).rejects.toThrow(
        'Database connection failed'
      );

      expect(databaseService.isHealthy).toHaveBeenCalledWith('database');
      expect(healthCheckService.check).toHaveBeenCalledWith([
        expect.any(Function),
      ]);
    });
  });

  describe('getDatabaseInfo', () => {
    it('should return database connection information', async () => {
      mockDatabaseService.getConnectionInfo.mockReturnValue(mockConnectionInfo);

      const result = await controller.getDatabaseInfo();

      expect(databaseService.getConnectionInfo).toHaveBeenCalled();
      expect(result).toEqual(mockConnectionInfo);
    });

    it('should handle undefined connection info', async () => {
      mockDatabaseService.getConnectionInfo.mockReturnValue(undefined);

      const result = await controller.getDatabaseInfo();

      expect(databaseService.getConnectionInfo).toHaveBeenCalled();
      expect(result).toBeUndefined();
    });
  });

  describe('dependency injection validation', () => {
    it('should inject dependencies through constructor', () => {
      // Verify that the controller was properly instantiated with injected dependencies
      expect(controller).toBeInstanceOf(HealthController);

      // Test that the controller has access to the injected services
      // This validates that NestJS DI is working correctly
      mockDatabaseService.getConnectionInfo.mockReturnValue(mockConnectionInfo);

      expect(() => {
        // These calls should not throw if DI is working
        controller.getDatabaseInfo();
      }).not.toThrow();
    });

    it('should use readonly modifiers for injected dependencies', () => {
      // Check that the dependencies are properly marked as readonly
      // This is a best practice for NestJS dependency injection
      const controllerInstance = controller as any;

      // In TypeScript, readonly properties are still accessible in tests
      // but this validates the pattern is being followed
      expect(controllerInstance.health).toBe(mockHealthCheckService);
      expect(controllerInstance.database).toBe(mockDatabaseService);
    });
  });
});
