import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SchemaRegistry } from './schema-registry';
import { SchemaLoadError } from '../types/mcp-tool.types';
import * as fs from 'fs';
import * as path from 'path';

// Mock fs module
vi.mock('fs');
vi.mock('path');

describe('SchemaRegistry', () => {
  let registry: SchemaRegistry;

  beforeEach(() => {
    // Reset singleton instance
    (SchemaRegistry as any).instance = undefined;
    registry = SchemaRegistry.getInstance();
    vi.clearAllMocks();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = SchemaRegistry.getInstance();
      const instance2 = SchemaRegistry.getInstance();

      expect(instance1).toBe(instance2);
    });

    it('should not allow direct instantiation', () => {
      expect(() => new (SchemaRegistry as any)()).toThrow();
    });
  });

  describe('loadSchema', () => {
    const mockSchema = {
      type: 'object' as const,
      properties: {
        name: { type: 'string' as const },
      },
      required: ['name'],
    };

    it('should load a valid JSON schema', async () => {
      const schemaPath = '/mock/schema.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);
      vi.mocked(fs.existsSync).mockReturnValue(true);
      vi.mocked(fs.readFileSync).mockReturnValue(JSON.stringify(mockSchema));

      const schema = await registry.loadSchema(schemaPath);

      expect(schema).toEqual(mockSchema);
      expect(fs.readFileSync).toHaveBeenCalledWith(schemaPath, 'utf8');
    });

    it('should cache loaded schemas', async () => {
      const schemaPath = '/mock/schema.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);
      vi.mocked(fs.existsSync).mockReturnValue(true);
      vi.mocked(fs.readFileSync).mockReturnValue(JSON.stringify(mockSchema));

      // Load twice
      await registry.loadSchema(schemaPath);
      await registry.loadSchema(schemaPath);

      // Should only read file once due to caching
      expect(fs.readFileSync).toHaveBeenCalledTimes(1);
    });

    it('should throw SchemaLoadError if file does not exist', async () => {
      const schemaPath = '/mock/nonexistent.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);
      vi.mocked(fs.existsSync).mockReturnValue(false);

      await expect(registry.loadSchema(schemaPath)).rejects.toThrow(
        SchemaLoadError
      );
      await expect(registry.loadSchema(schemaPath)).rejects.toThrow(
        'does not exist'
      );
    });

    it('should throw SchemaLoadError if JSON is invalid', async () => {
      const schemaPath = '/mock/invalid.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);
      vi.mocked(fs.existsSync).mockReturnValue(true);
      vi.mocked(fs.readFileSync).mockReturnValue('{ invalid json }');

      await expect(registry.loadSchema(schemaPath)).rejects.toThrow(
        SchemaLoadError
      );
    });

    it('should support relative paths', async () => {
      const relativePath = './schemas/test.json';
      const absolutePath = '/absolute/schemas/test.json';
      vi.mocked(path.resolve).mockReturnValue(absolutePath);
      vi.mocked(fs.existsSync).mockReturnValue(true);
      vi.mocked(fs.readFileSync).mockReturnValue(JSON.stringify(mockSchema));

      await registry.loadSchema(relativePath);

      expect(path.resolve).toHaveBeenCalledWith(relativePath);
      expect(fs.readFileSync).toHaveBeenCalledWith(absolutePath, 'utf8');
    });
  });

  describe('getSchema', () => {
    const mockSchema = {
      type: 'object' as const,
      properties: {
        name: { type: 'string' as const },
      },
    };

    it('should return cached schema if available', () => {
      const schemaPath = '/mock/schema.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);

      // Manually add to cache
      (registry as any).schemaCache.set(schemaPath, {
        schema: mockSchema,
        loadedAt: new Date(),
        filePath: schemaPath,
      });

      const schema = registry.getSchema(schemaPath);

      expect(schema).toEqual(mockSchema);
    });

    it('should return null if schema not in cache', () => {
      const schemaPath = '/mock/uncached.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);

      const schema = registry.getSchema(schemaPath);

      expect(schema).toBeNull();
    });
  });

  describe('clearCache', () => {
    it('should clear all cached schemas', async () => {
      const schemaPath = '/mock/schema.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);
      vi.mocked(fs.existsSync).mockReturnValue(true);
      vi.mocked(fs.readFileSync).mockReturnValue(
        JSON.stringify({ type: 'object' })
      );

      // Load schema to cache it
      await registry.loadSchema(schemaPath);
      expect(registry.getSchema(schemaPath)).not.toBeNull();

      // Clear cache
      registry.clearCache();
      expect(registry.getSchema(schemaPath)).toBeNull();
    });

    it('should clear specific schema from cache', async () => {
      const schema1Path = '/mock/schema1.json';
      const schema2Path = '/mock/schema2.json';

      vi.mocked(path.resolve).mockImplementation(p =>
        p === schema1Path ? schema1Path : schema2Path
      );
      vi.mocked(fs.existsSync).mockReturnValue(true);
      vi.mocked(fs.readFileSync).mockReturnValue(
        JSON.stringify({ type: 'object' })
      );

      // Load both schemas
      await registry.loadSchema(schema1Path);
      await registry.loadSchema(schema2Path);

      // Clear only schema1
      registry.clearCache(schema1Path);

      expect(registry.getSchema(schema1Path)).toBeNull();
      expect(registry.getSchema(schema2Path)).not.toBeNull();
    });
  });

  describe('getCacheStats', () => {
    it('should return cache statistics', async () => {
      const schemaPath = '/mock/schema.json';
      vi.mocked(path.resolve).mockReturnValue(schemaPath);
      vi.mocked(fs.existsSync).mockReturnValue(true);
      vi.mocked(fs.readFileSync).mockReturnValue(
        JSON.stringify({ type: 'object' })
      );

      // Initially empty
      expect(registry.getCacheStats()).toEqual({
        size: 0,
        schemas: [],
      });

      // After loading
      await registry.loadSchema(schemaPath);
      const stats = registry.getCacheStats();

      expect(stats.size).toBe(1);
      expect(stats.schemas).toHaveLength(1);
      expect(stats.schemas[0].filePath).toBe(schemaPath);
      expect(stats.schemas[0].loadedAt).toBeInstanceOf(Date);
    });
  });
});
