/* eslint-disable @typescript-eslint/no-unused-vars, prefer-destructuring */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Db } from 'mongodb';
import { MongoClient } from 'mongodb';
import { SchemaMigrator } from './schema-migrator';
import { SchemaRegistry } from '../../../technical-requirements-models/src/schema-registry';

// Mock SchemaRegistry
vi.mock('../../../technical-requirements-models/src/schema-registry', () => ({
  SchemaRegistry: {
    initialize: vi.fn(),
    getMongooseDefinition: vi.fn(),
    getSafeValidator: vi.fn(),
  },
}));

describe('SchemaMigrator', () => {
  let mongoServer: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let migrator: SchemaMigrator;

  beforeEach(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    client = new MongoClient(uri);
    await client.connect();
    db = client.db('test-migration-db');
    migrator = new SchemaMigrator();

    // Setup mocks
    vi.mocked(SchemaRegistry.initialize).mockResolvedValue();
    vi.mocked(SchemaRegistry.getMongooseDefinition).mockReturnValue({
      className: 'TechnicalRequirementSchema',
      imports: [],
      decorators: [],
      properties: [],
    });
    vi.mocked(SchemaRegistry.getSafeValidator).mockReturnValue((doc: any) => ({
      success: true,
      data: doc,
    }));
  });

  afterEach(async () => {
    if (client) {
      await client.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
    vi.clearAllMocks();
  });

  describe('connect and disconnect', () => {
    it('should connect to MongoDB successfully', async () => {
      // Act
      await migrator.connect(mongoServer.getUri(), 'test-db');

      // Assert
      expect(migrator.isConnected()).toBe(true);
    });

    it('should disconnect from MongoDB successfully', async () => {
      // Arrange
      await migrator.connect(mongoServer.getUri(), 'test-db');

      // Act
      await migrator.disconnect();

      // Assert
      expect(migrator.isConnected()).toBe(false);
    });

    it('should throw error when connecting with invalid URI', async () => {
      // Act & Assert
      await expect(
        migrator.connect('invalid-uri', 'test-db')
      ).rejects.toThrow();
    });
  });

  describe('runMigration', () => {
    beforeEach(async () => {
      await migrator.connect(mongoServer.getUri(), 'test-migration-db');
    });

    afterEach(async () => {
      await migrator.disconnect();
    });

    it('should run migration in dry-run mode', async () => {
      // Arrange
      const options = {
        dryRun: true,
        backup: false,
        verbose: false,
        environment: 'test' as const,
        batchSize: 100,
      };

      // Act
      const result = await migrator.runMigration(options);

      // Assert
      expect(result.success).toBe(true);
      expect(result.dryRun).toBe(true);
      expect(SchemaRegistry.initialize).toHaveBeenCalled();
    });

    it('should create backup when requested', async () => {
      // Arrange
      const collectionName = 'technical-requirements';
      const testData = [
        {
          _id: 1,
          metadata: {
            feature: 'test',
            purpose: 'testing purposes',
            status: 'Draft',
          },
        },
      ];

      await db.collection(collectionName).insertMany(testData);

      const options = {
        dryRun: false,
        backup: true,
        verbose: false,
        environment: 'test' as const,
        batchSize: 100,
      };

      // Act
      const result = await migrator.runMigration(options);

      // Assert
      expect(result.success).toBe(true);
      expect(result.backupId).toBeDefined();

      // Verify backup was created
      const backups = await migrator.listBackups();
      expect(backups.length).toBeGreaterThan(0);
    });

    it('should handle migration with existing documents', async () => {
      // Arrange
      const collectionName = 'technical-requirements';
      const testData = [
        {
          _id: 1,
          metadata: {
            feature: 'test',
            purpose: 'testing migration',
            status: 'Draft',
          },
          basicInfo: {
            description: 'A test technical requirement',
            priority: 'Medium',
          },
        },
      ];

      await db.collection(collectionName).insertMany(testData);

      const options = {
        dryRun: false,
        backup: false,
        verbose: true,
        environment: 'test' as const,
        batchSize: 1,
      };

      // Act
      const result = await migrator.runMigration(options);

      // Assert
      expect(result.success).toBe(true);
      expect(result.documentsProcessed).toBe(1);
    });

    it('should validate existing documents during migration', async () => {
      // Arrange
      const mockValidator = vi
        .fn()
        .mockReturnValueOnce({ success: true, data: {} })
        .mockReturnValueOnce({
          success: false,
          error: { errors: ['Invalid status'] },
        });

      vi.mocked(SchemaRegistry.getSafeValidator).mockReturnValue(mockValidator);

      const collectionName = 'technical-requirements';
      const testData = [
        { _id: 1, metadata: { status: 'Draft' } },
        { _id: 2, metadata: { status: 'InvalidStatus' } },
      ];

      await db.collection(collectionName).insertMany(testData);

      const options = {
        dryRun: true,
        backup: false,
        verbose: true,
        environment: 'test' as const,
        batchSize: 100,
      };

      // Act
      const result = await migrator.runMigration(options);

      // Assert
      expect(result.success).toBe(true);
      expect(result.validationResult?.validDocuments).toBe(1);
      expect(result.validationResult?.invalidDocuments).toBe(1);
    });
  });

  describe('rollback', () => {
    beforeEach(async () => {
      await migrator.connect(mongoServer.getUri(), 'test-migration-db');
    });

    afterEach(async () => {
      await migrator.disconnect();
    });

    it('should rollback to a previous backup', async () => {
      // Arrange
      const collectionName = 'technical-requirements';
      const originalData = [
        {
          _id: 1,
          metadata: {
            feature: 'original',
            purpose: 'testing rollback functionality',
            status: 'Draft',
          },
          basicInfo: {
            description: 'A test technical requirement for rollback',
            priority: 'Medium',
          },
        },
      ];

      await db.collection(collectionName).insertMany(originalData);

      // Create backup
      const migrationOptions = {
        dryRun: false,
        backup: true,
        verbose: false,
        environment: 'test' as const,
        batchSize: 100,
      };

      const migrationResult = await migrator.runMigration(migrationOptions);
      const backupId = migrationResult.backupId!;

      // Modify data
      await db
        .collection(collectionName)
        .updateOne({ _id: 1 }, { $set: { 'metadata.feature': 'modified' } });

      // Act
      const rollbackResult = await migrator.rollback(backupId);

      // Assert
      expect(rollbackResult.success).toBe(true);

      const restoredDoc = await db
        .collection(collectionName)
        .findOne({ _id: 1 });
      expect(restoredDoc?.metadata.feature).toBe('original');
    });

    it('should throw error for invalid backup ID', async () => {
      // Act & Assert
      await expect(migrator.rollback('invalid-backup-id')).rejects.toThrow(
        'Invalid backup ID format'
      );
    });
  });

  describe('listBackups', () => {
    beforeEach(async () => {
      await migrator.connect(mongoServer.getUri(), 'test-migration-db');
    });

    afterEach(async () => {
      await migrator.disconnect();
    });

    it('should list all available backups', async () => {
      // Arrange
      const collectionName = 'technical-requirements';
      await db.collection(collectionName).insertOne({
        metadata: {
          feature: 'test',
          purpose: 'testing backup functionality',
          status: 'Draft',
        },
        basicInfo: {
          description: 'A test technical requirement for backup',
          priority: 'Medium',
        },
      });

      // Create backup using utils directly to avoid duplicate key errors
      const utils = migrator['utils'];
      const backupId1 = await utils.createBackup(collectionName);

      // Wait a moment to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 1100));

      const backupId2 = await utils.createBackup(collectionName);

      // Act
      const backups = await migrator.listBackups();

      // Assert
      expect(backups.length).toBeGreaterThanOrEqual(2);
      backups.forEach(backup => {
        expect(backup.id).toMatch(/^backup_technical-requirements_/);
        expect(backup.documentCount).toBeDefined();
        expect(backup.createdAt).toBeInstanceOf(Date);
      });
    });
  });
});
