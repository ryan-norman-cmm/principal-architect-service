import { getDatabaseConfig } from './database.config';

describe('getDatabaseConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment before each test
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe('Development Environment', () => {
    it('should return SQLite configuration with file-based database for development', () => {
      process.env.NODE_ENV = 'development';
      process.env.DATABASE_URL = 'sqlite:data/test_dev.db';

      const config = getDatabaseConfig();

      expect(config.type).toBe('sqlite');
      expect(config.database).toBe('data/test_dev.db');
      expect(config.synchronize).toBe(true);
      expect(config.dropSchema).toBe(false);
      expect(config.logging).toBe(true);
    });

    it('should parse sqlite URL format correctly (file path)', () => {
      process.env.NODE_ENV = 'development';
      process.env.DATABASE_URL = 'sqlite:data/initiative_resources_dev.db';

      const config = getDatabaseConfig();

      expect(config.database).toBe('data/initiative_resources_dev.db');
    });
  });

  describe('Test Environment', () => {
    it('should return SQLite configuration with in-memory database for tests', () => {
      process.env.NODE_ENV = 'test';
      process.env.DATABASE_TEST_URL = 'sqlite::memory:';

      const config = getDatabaseConfig();

      expect(config.type).toBe('sqlite');
      expect(config.database).toBe(':memory:');
      expect(config.synchronize).toBe(true);
      expect(config.dropSchema).toBe(true);
      expect(config.logging).toBe(false);
    });

    it('should parse sqlite :memory: URL format correctly', () => {
      process.env.NODE_ENV = 'test';
      process.env.DATABASE_TEST_URL = 'sqlite::memory:';

      const config = getDatabaseConfig();

      expect(config.database).toBe(':memory:');
    });

    it('should use DATABASE_TEST_URL when NODE_ENV is test', () => {
      process.env.NODE_ENV = 'test';
      process.env.DATABASE_URL = 'sqlite:data/dev.db';
      process.env.DATABASE_TEST_URL = 'sqlite::memory:';

      const config = getDatabaseConfig();

      // Should use TEST_URL, not DATABASE_URL
      expect(config.database).toBe(':memory:');
      expect(config.dropSchema).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should throw error when DATABASE_URL is missing in development', () => {
      process.env.NODE_ENV = 'development';
      delete process.env.DATABASE_URL;

      expect(() => getDatabaseConfig()).toThrow(
        'Missing database configuration: DATABASE_URL'
      );
    });

    it('should throw error when DATABASE_TEST_URL is missing in test', () => {
      process.env.NODE_ENV = 'test';
      delete process.env.DATABASE_TEST_URL;

      expect(() => getDatabaseConfig()).toThrow(
        'Missing database configuration: DATABASE_TEST_URL'
      );
    });
  });

  describe('TypeORM Options', () => {
    beforeEach(() => {
      process.env.DATABASE_URL = 'sqlite:data/test.db';
    });

    it('should include entities array in configuration', () => {
      const config = getDatabaseConfig();

      expect(config.entities).toBeDefined();
      expect(Array.isArray(config.entities)).toBe(true);
    });

    it('should enable synchronize for dev/test (auto-create tables)', () => {
      process.env.NODE_ENV = 'development';
      const config = getDatabaseConfig();

      expect(config.synchronize).toBe(true);
    });

    it('should enable dropSchema only for test environment', () => {
      process.env.NODE_ENV = 'development';
      const devConfig = getDatabaseConfig();
      expect(devConfig.dropSchema).toBe(false);

      process.env.NODE_ENV = 'test';
      process.env.DATABASE_TEST_URL = 'sqlite::memory:';
      const testConfig = getDatabaseConfig();
      expect(testConfig.dropSchema).toBe(true);
    });

    it('should enable logging only in development', () => {
      process.env.NODE_ENV = 'development';
      const devConfig = getDatabaseConfig();
      expect(devConfig.logging).toBe(true);

      process.env.NODE_ENV = 'production';
      const prodConfig = getDatabaseConfig();
      expect(prodConfig.logging).toBe(false);
    });
  });
});
