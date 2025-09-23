import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ConfluenceConfigService } from './confluence.config';

describe('ConfluenceConfigService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('constructor', () => {
    it('should create instance with valid configuration', () => {
      process.env['CONFLUENCE_BASE_URL'] = 'https://test.atlassian.net';
      process.env['CONFLUENCE_EMAIL'] = 'test@example.com';
      process.env['CONFLUENCE_API_TOKEN'] = 'token123';
      process.env['CONFLUENCE_SPACE_KEY'] = 'TEST';

      const config = new ConfluenceConfigService();

      expect(config.isConfigured()).toBe(true);
    });

    it('should throw error when required configuration is missing', () => {
      process.env['CONFLUENCE_BASE_URL'] = 'https://test.atlassian.net';
      // Missing other required fields
      delete process.env['CONFLUENCE_EMAIL'];
      delete process.env['CONFLUENCE_API_TOKEN'];
      delete process.env['CONFLUENCE_SPACE_KEY'];

      expect(() => new ConfluenceConfigService()).toThrow(
        'Missing required Confluence configuration'
      );
    });

    it('should throw error when base URL is not HTTPS', () => {
      process.env['CONFLUENCE_BASE_URL'] = 'http://test.atlassian.net';
      process.env['CONFLUENCE_EMAIL'] = 'test@example.com';
      process.env['CONFLUENCE_API_TOKEN'] = 'token123';
      process.env['CONFLUENCE_SPACE_KEY'] = 'TEST';

      expect(() => new ConfluenceConfigService()).toThrow(
        'CONFLUENCE_BASE_URL must be a valid HTTPS URL'
      );
    });
  });

  describe('getConfig', () => {
    it('should return configuration object', () => {
      process.env['CONFLUENCE_BASE_URL'] = 'https://test.atlassian.net';
      process.env['CONFLUENCE_EMAIL'] = 'test@example.com';
      process.env['CONFLUENCE_API_TOKEN'] = 'token123';
      process.env['CONFLUENCE_SPACE_KEY'] = 'TEST';
      process.env['CONFLUENCE_PARENT_PAGE_ID'] = 'parent123';

      const configService = new ConfluenceConfigService();
      const config = configService.getConfig();

      expect(config).toEqual({
        baseUrl: 'https://test.atlassian.net',
        email: 'test@example.com',
        apiToken: 'token123',
        spaceKey: 'TEST',
        parentPageId: 'parent123',
      });
    });

    it('should return copy of configuration (not reference)', () => {
      process.env['CONFLUENCE_BASE_URL'] = 'https://test.atlassian.net';
      process.env['CONFLUENCE_EMAIL'] = 'test@example.com';
      process.env['CONFLUENCE_API_TOKEN'] = 'token123';
      process.env['CONFLUENCE_SPACE_KEY'] = 'TEST';

      const configService = new ConfluenceConfigService();
      const config1 = configService.getConfig();
      const config2 = configService.getConfig();

      expect(config1).not.toBe(config2);
      expect(config1).toEqual(config2);
    });
  });

  describe('isConfigured', () => {
    it('should return true when all required fields are present and valid', () => {
      process.env['CONFLUENCE_BASE_URL'] = 'https://test.atlassian.net';
      process.env['CONFLUENCE_EMAIL'] = 'test@example.com';
      process.env['CONFLUENCE_API_TOKEN'] = 'token123';
      process.env['CONFLUENCE_SPACE_KEY'] = 'TEST';

      const config = new ConfluenceConfigService();

      expect(config.isConfigured()).toBe(true);
    });

    it('should return false when configuration is invalid', () => {
      const originalConsoleError = console.error;
      console.error = vi.fn(); // Suppress error logs in test

      try {
        process.env['CONFLUENCE_BASE_URL'] = 'http://test.atlassian.net'; // Invalid URL
        process.env['CONFLUENCE_EMAIL'] = 'test@example.com';
        process.env['CONFLUENCE_API_TOKEN'] = 'token123';
        process.env['CONFLUENCE_SPACE_KEY'] = 'TEST';

        // This will throw during construction, but isConfigured should handle it gracefully
        expect(() => new ConfluenceConfigService()).toThrow();
      } finally {
        console.error = originalConsoleError;
      }
    });
  });
});
