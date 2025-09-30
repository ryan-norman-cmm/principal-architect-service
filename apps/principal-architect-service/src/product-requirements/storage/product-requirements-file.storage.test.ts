import { vi } from 'vitest';
import { ProductRequirementsFileStorage } from './product-requirements-file.storage';
import type { ProductRequirementsDocument } from '@principal-architect-service/product-requirements-models';
import * as fs from 'fs/promises';
import * as path from 'path';

vi.mock('fs/promises');

describe('ProductRequirementsFileStorage', () => {
  let storage: ProductRequirementsFileStorage;
  const mockFs = fs as any;

  const mockProductRequirement: ProductRequirementsDocument & { _id: string } =
    {
      _id: 'test-id',
      project_metadata: {
        project_name: 'Test Product',
        document_version: '1.0',
        created_date: '2024-01-01',
        last_modified: '2024-01-01',
        author: 'Test Owner',
      },
      feature_summary: {},
      requirement_open_items: [],
      problem_and_solution: {},
      users_and_stakeholders: {},
      workflows: [],
      ui_requirements: {},
      notifications: {},
      access_permissions: {},
      services_integrations: {},
      requirements_priority: {},
      open_questions_risks: {},
      appendix: {},
    };

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new ProductRequirementsFileStorage();
  });

  describe('save', () => {
    it('should save a product requirement to file', async () => {
      mockFs.writeFile.mockResolvedValue(undefined);

      const result = await storage.save(mockProductRequirement);

      expect(result).toEqual(mockProductRequirement);
      expect(mockFs.writeFile).toHaveBeenCalledWith(
        path.join('/tmp/product-requirements', 'test-id.json'),
        JSON.stringify(mockProductRequirement, null, 2)
      );
    });
  });

  describe('findById', () => {
    it('should find a product requirement by id', async () => {
      mockFs.readFile.mockResolvedValue(JSON.stringify(mockProductRequirement));

      const result = await storage.findById('test-id');

      expect(result).toEqual(mockProductRequirement);
      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join('/tmp/product-requirements', 'test-id.json'),
        'utf-8'
      );
    });

    it('should return null when file not found', async () => {
      const error = new Error('File not found') as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockFs.readFile.mockRejectedValue(error);

      const result = await storage.findById('non-existent-id');

      expect(result).toBeNull();
    });

    it('should throw error for other file system errors', async () => {
      const error = new Error('Permission denied');
      mockFs.readFile.mockRejectedValue(error);

      await expect(storage.findById('test-id')).rejects.toThrow(
        'Permission denied'
      );
    });
  });

  describe('findAll', () => {
    it('should return all product requirements', async () => {
      mockFs.readdir.mockResolvedValue([
        'test-id.json',
        'test-id-2.json',
      ] as any);
      mockFs.readFile
        .mockResolvedValueOnce(
          JSON.stringify({ ...mockProductRequirement, _id: 'test-id' })
        )
        .mockResolvedValueOnce(
          JSON.stringify({ ...mockProductRequirement, _id: 'test-id-2' })
        );

      const result = await storage.findAll();

      expect(result).toHaveLength(2);
      expect((result[0] as any)._id).toBe('test-id');
      expect((result[1] as any)._id).toBe('test-id-2');
    });

    it('should return empty array when directory not found', async () => {
      const error = new Error('Directory not found') as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockFs.readdir.mockRejectedValue(error);

      const result = await storage.findAll();

      expect(result).toEqual([]);
    });

    it('should filter non-JSON files', async () => {
      mockFs.readdir.mockResolvedValue([
        'test-id.json',
        'readme.txt',
        'test-id-2.json',
      ] as any);
      mockFs.readFile
        .mockResolvedValueOnce(JSON.stringify(mockProductRequirement))
        .mockResolvedValueOnce(JSON.stringify(mockProductRequirement));

      const result = await storage.findAll();

      expect(result).toHaveLength(2);
      expect(mockFs.readFile).toHaveBeenCalledTimes(2);
    });
  });

  describe('delete', () => {
    it('should delete a product requirement file', async () => {
      mockFs.unlink.mockResolvedValue(undefined);

      const result = await storage.delete('test-id');

      expect(result).toBe(true);
      expect(mockFs.unlink).toHaveBeenCalledWith(
        path.join('/tmp/product-requirements', 'test-id.json')
      );
    });

    it('should return false when file not found', async () => {
      const error = new Error('File not found') as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockFs.unlink.mockRejectedValue(error);

      const result = await storage.delete('non-existent-id');

      expect(result).toBe(false);
    });

    it('should throw error for other file system errors', async () => {
      const error = new Error('Permission denied');
      mockFs.unlink.mockRejectedValue(error);

      await expect(storage.delete('test-id')).rejects.toThrow(
        'Permission denied'
      );
    });
  });

  describe('update', () => {
    it('should update an existing product requirement', async () => {
      const updates = {
        project_metadata: {
          project_name: 'Updated Product',
          document_version: '1.0',
          created_date: '2024-01-01',
        },
      };

      mockFs.readFile.mockResolvedValue(JSON.stringify(mockProductRequirement));
      mockFs.writeFile.mockResolvedValue(undefined);

      const result = await storage.update('test-id', updates);

      expect(result).toEqual(
        expect.objectContaining({
          ...mockProductRequirement,
          project_metadata: expect.objectContaining({
            ...mockProductRequirement.project_metadata,
            project_name: 'Updated Product',
            last_modified: expect.any(String),
          }),
        })
      );
      expect(mockFs.writeFile).toHaveBeenCalledWith(
        path.join('/tmp/product-requirements', 'test-id.json'),
        expect.any(String)
      );
    });

    it('should return null when product requirement not found', async () => {
      const error = new Error('File not found') as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockFs.readFile.mockRejectedValue(error);

      const result = await storage.update('non-existent-id', {});

      expect(result).toBeNull();
    });

    it('should preserve the original ID', async () => {
      const updates = {
        _id: 'different-id',
        project_metadata: {
          project_name: 'Updated Product',
          document_version: '1.0',
          created_date: '2024-01-01',
        },
      };

      mockFs.readFile.mockResolvedValue(JSON.stringify(mockProductRequirement));
      mockFs.writeFile.mockResolvedValue(undefined);

      const result = await storage.update('test-id', updates);

      expect((result as any)?._id).toBe('test-id'); // Original ID should be preserved
    });
  });
});
