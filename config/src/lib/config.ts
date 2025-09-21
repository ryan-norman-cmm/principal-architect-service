import { z } from 'zod';
import { readFileSync } from 'fs';
import { join } from 'path';

// Define the configuration schema using Zod
const ConfigSchema = z.object({
  // Database configuration
  MONGODB_URI: z
    .string()
    .default('mongodb://localhost:27017/principal-architect-service'),

  // API configuration
  API_URL: z.string().url().default('http://localhost:3000/api'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),

  // Claude API configuration
  ANTHROPIC_API_KEY: z.string().min(1, 'Claude API key is required'),

  // Environment
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
});

export type Config = z.infer<typeof ConfigSchema>;

class ConfigService {
  private static instance: ConfigService;
  private config: Config;

  protected constructor() {
    this.config = this.loadConfig();
  }

  static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      // Create a temporary class to instantiate ConfigService
      class TempConfigService extends ConfigService {}
      ConfigService.instance = new TempConfigService();
    }
    return ConfigService.instance;
  }

  private loadConfig(): Config {
    // Load from .env file if it exists
    const envPath = join(process.cwd(), '.env');
    const envVars: Record<string, string> = {};

    try {
      const envContent = readFileSync(envPath, 'utf8');
      envContent
        .split('\n')
        .filter(line => line.trim() && !line.startsWith('#'))
        .forEach(line => {
          const [key, ...valueParts] = line.split('=');
          if (key && valueParts.length > 0) {
            envVars[key.trim()] = valueParts.join('=').trim();
          }
        });
    } catch {
      // .env file doesn't exist or can't be read, that's ok
    }

    // Merge .env vars with process.env (process.env takes precedence)
    const combinedEnv = {
      ...envVars,
      ...process.env,
    };

    // Validate and parse the configuration
    const parseResult = ConfigSchema.safeParse(combinedEnv);

    if (!parseResult.success) {
      const errorMessages = parseResult.error.issues
        .map(err => `${err.path.join('.')}: ${err.message}`)
        .join('\n');

      throw new Error(`Configuration validation failed:\n${errorMessages}`);
    }

    return parseResult.data;
  }

  get<K extends keyof Config>(key: K): Config[K] {
    return this.config[key];
  }

  getAll(): Config {
    return { ...this.config };
  }

  // Convenience getters for commonly used values
  get mongoUri(): string {
    return this.config.MONGODB_URI;
  }

  get apiUrl(): string {
    return this.config.API_URL;
  }

  get port(): number {
    return this.config.PORT;
  }

  get claudeApiKey(): string {
    return this.config.ANTHROPIC_API_KEY;
  }

  get nodeEnv(): string {
    return this.config.NODE_ENV;
  }

  get isProduction(): boolean {
    return this.config.NODE_ENV === 'production';
  }

  get isDevelopment(): boolean {
    return this.config.NODE_ENV === 'development';
  }

  get isTest(): boolean {
    return this.config.NODE_ENV === 'test';
  }
}

// Export a singleton instance
export const configService = ConfigService.getInstance();

// Export a function to create a new instance (useful for testing)
export function createConfigService(): ConfigService {
  // Create a new class that extends ConfigService to access the private constructor
  class TestConfigService extends ConfigService {}
  return new TestConfigService();
}

// Export the schema for external validation if needed
export { ConfigSchema };
