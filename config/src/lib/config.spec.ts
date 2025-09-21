import { createConfigService, ConfigSchema } from './config';

describe('ConfigService', () => {
  const originalEnv = process.env;

  beforeAll(() => {
    // Clear environment and set test values
    process.env = {};
    process.env.NODE_ENV = 'test';
    process.env.ANTHROPIC_API_KEY = 'test-api-key';
  });

  afterAll(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  it('should create config service with default values', () => {
    const configService = createConfigService();

    expect(configService.nodeEnv).toBe('test');
    expect(configService.claudeApiKey).toBe('test-api-key');
    expect(configService.mongoUri).toBe(
      'mongodb://localhost:27017/principal-architect-service'
    );
    expect(configService.apiUrl).toBe('http://localhost:3000/api');
    expect(configService.port).toBe(3000);
  });

  it('should validate configuration schema', () => {
    const validConfig = {
      NODE_ENV: 'test',
      ANTHROPIC_API_KEY: 'test-key',
      MONGODB_URI: 'mongodb://localhost:27017/test',
      API_URL: 'http://localhost:3001/api',
      PORT: '3001',
    };

    const result = ConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('should fail validation with invalid config', () => {
    const invalidConfig = {
      NODE_ENV: 'invalid',
      ANTHROPIC_API_KEY: '', // Empty string should fail
      API_URL: 'not-a-url',
      PORT: 'not-a-number',
    };

    const result = ConfigSchema.safeParse(invalidConfig);
    expect(result.success).toBe(false);
  });

  it('should provide convenience getters', () => {
    const configService = createConfigService();

    expect(configService.isTest).toBe(true);
    expect(configService.isDevelopment).toBe(false);
    expect(configService.isProduction).toBe(false);
  });
});
