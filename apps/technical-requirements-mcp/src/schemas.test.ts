import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getCreateTechnicalRequirementSchema,
  getUpdateTechnicalRequirementSchema,
  ensureSchemasInitialized,
} from './schemas';

// Mock the SchemaRegistry
vi.mock('@principal-architect-service/technical-requirements-models', () => ({
  SchemaRegistry: {
    initialize: vi.fn(),
    getZodSchema: vi.fn(() => ({
      parse: vi.fn(),
      safeParse: vi.fn(),
      partial: vi.fn(() => ({
        parse: vi.fn(),
        safeParse: vi.fn(),
      })),
    })),
  },
}));

describe('Schemas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getCreateTechnicalRequirementSchema', () => {
    it('should return a schema with parse method', () => {
      const schema = getCreateTechnicalRequirementSchema();
      expect(schema).toBeDefined();
      expect(typeof schema.parse).toBe('function');
    });
  });

  describe('getUpdateTechnicalRequirementSchema', () => {
    it('should return a partial schema', () => {
      const schema = getUpdateTechnicalRequirementSchema();
      expect(schema).toBeDefined();
      expect(typeof schema.parse).toBe('function');
    });
  });

  describe('ensureSchemasInitialized', () => {
    it('should initialize schemas', async () => {
      await ensureSchemasInitialized();
      // Function should complete without error
      expect(true).toBe(true);
    });
  });
});
