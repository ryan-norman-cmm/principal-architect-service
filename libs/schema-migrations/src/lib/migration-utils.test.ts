import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient, ObjectId, type Db } from 'mongodb';
import { MigrationUtils } from './migration-utils';

describe('MigrationUtils', () => {
  let mongoServer: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let migrationUtils: MigrationUtils;

  beforeEach(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    client = new MongoClient(uri);
    await client.connect();
    db = client.db('test-migration-db');
    migrationUtils = new MigrationUtils(db);
  });

  afterEach(async () => {
    if (client) {
      await client.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  describe('createBackup', () => {
    it('should create a backup of a collection', async () => {
      // Arrange
      const collectionName = 'test-collection';
      const testData = [
        { _id: new ObjectId(), name: 'Test 1', value: 'Value 1' },
        { _id: new ObjectId(), name: 'Test 2', value: 'Value 2' },
      ];

      await db.collection(collectionName).insertMany(testData);

      // Act
      const backupId = await migrationUtils.createBackup(collectionName);

      // Assert
      expect(backupId).toBeDefined();
      expect(typeof backupId).toBe('string');
      expect(backupId).toMatch(
        /^backup_test-collection_\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}/
      );

      // Verify backup collection exists
      const backupCollections = await db
        .listCollections({ name: backupId })
        .toArray();
      expect(backupCollections).toHaveLength(1);

      // Verify backup data
      const backupData = await db.collection(backupId).find({}).toArray();
      expect(backupData).toHaveLength(2);
      expect(backupData[0].name).toBe('Test 1');
    });

    it('should handle empty collections', async () => {
      // Arrange
      const collectionName = 'empty-collection';
      await db.createCollection(collectionName);

      // Act
      const backupId = await migrationUtils.createBackup(collectionName);

      // Assert
      expect(backupId).toBeDefined();
      const backupData = await db.collection(backupId).find({}).toArray();
      expect(backupData).toHaveLength(0);
    });
  });

  describe('restoreBackup', () => {
    it('should restore a backup to the original collection', async () => {
      // Arrange
      const collectionName = 'restore-test';
      const originalData = [{ _id: new ObjectId(), name: 'Original' }];
      const newData = [{ _id: new ObjectId(), name: 'Modified' }];

      await db.collection(collectionName).insertMany(originalData);
      const backupId = await migrationUtils.createBackup(collectionName);

      // Modify original collection
      await db.collection(collectionName).deleteMany({});
      await db.collection(collectionName).insertMany(newData);

      // Act
      await migrationUtils.restoreBackup(backupId, collectionName);

      // Assert
      const restoredData = await db
        .collection(collectionName)
        .find({})
        .toArray();
      expect(restoredData).toHaveLength(1);
      expect(restoredData[0].name).toBe('Original');
    });

    it('should throw error for non-existent backup', async () => {
      // Act & Assert
      await expect(
        migrationUtils.restoreBackup('non-existent-backup', 'test-collection')
      ).rejects.toThrow('Backup collection not found');
    });
  });

  describe('validateDocuments', () => {
    it('should validate documents using schema validator', async () => {
      // Arrange
      const mockValidator = vi
        .fn()
        .mockReturnValueOnce({ success: true, data: {} })
        .mockReturnValueOnce({
          success: false,
          error: { errors: ['Invalid field'] },
        });

      const testData = [
        { _id: new ObjectId(), valid: true },
        { _id: new ObjectId(), valid: false },
      ];

      await db.collection('validation-test').insertMany(testData);

      // Act
      const result = await migrationUtils.validateDocuments(
        'validation-test',
        mockValidator
      );

      // Assert
      expect(result.totalDocuments).toBe(2);
      expect(result.validDocuments).toBe(1);
      expect(result.invalidDocuments).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(mockValidator).toHaveBeenCalledTimes(2);
    });

    it('should handle empty collections in validation', async () => {
      // Arrange
      const mockValidator = vi.fn();
      await db.createCollection('empty-validation-test');

      // Act
      const result = await migrationUtils.validateDocuments(
        'empty-validation-test',
        mockValidator
      );

      // Assert
      expect(result.totalDocuments).toBe(0);
      expect(result.validDocuments).toBe(0);
      expect(result.invalidDocuments).toBe(0);
      expect(result.errors).toHaveLength(0);
      expect(mockValidator).not.toHaveBeenCalled();
    });
  });

  describe('migrateDocumentsBatch', () => {
    it('should migrate documents in batches', async () => {
      // Arrange
      const collectionName = 'batch-migration-test';
      const testData = Array.from({ length: 15 }, (_, i) => ({
        _id: new ObjectId(),
        value: `value-${i + 1}`,
        needsMigration: true,
      }));

      await db.collection(collectionName).insertMany(testData);

      const migrationTransform = vi.fn((doc: any) => ({
        ...doc,
        value: doc.value.toUpperCase(),
        needsMigration: false,
        migrated: true,
      }));

      // Act
      const result = await migrationUtils.migrateDocumentsBatch(
        collectionName,
        migrationTransform,
        { batchSize: 5 }
      );

      // Assert
      expect(result.totalProcessed).toBe(15);
      expect(result.batches).toBe(3);
      expect(migrationTransform).toHaveBeenCalledTimes(15);

      // Verify all documents were migrated
      const migratedDocs = await db
        .collection(collectionName)
        .find({})
        .toArray();
      expect(migratedDocs).toHaveLength(15);
      expect(migratedDocs.every(doc => doc.migrated)).toBe(true);
      expect(migratedDocs.every(doc => !doc.needsMigration)).toBe(true);
      expect(migratedDocs[0].value).toBe('VALUE-1');
    });

    it('should handle dry run mode', async () => {
      // Arrange
      const collectionName = 'dry-run-test';
      const testId = new ObjectId();
      const testData = [{ _id: testId, value: 'original' }];

      await db.collection(collectionName).insertMany(testData);

      const migrationTransform = vi.fn((doc: any) => ({
        ...doc,
        value: 'modified',
      }));

      // Act
      const result = await migrationUtils.migrateDocumentsBatch(
        collectionName,
        migrationTransform,
        { dryRun: true }
      );

      // Assert
      expect(result.totalProcessed).toBe(1);
      expect(migrationTransform).toHaveBeenCalledTimes(1);

      // Verify original data unchanged
      const originalDoc = await db
        .collection(collectionName)
        .findOne({ _id: testId });
      expect(originalDoc?.value).toBe('original');
    });
  });

  describe('listBackups', () => {
    it('should list all backup collections', async () => {
      // Arrange
      await db.collection('test-collection-1').insertOne({ test: 'data1' });
      await db.collection('test-collection-2').insertOne({ test: 'data2' });

      await migrationUtils.createBackup('test-collection-1');
      await migrationUtils.createBackup('test-collection-2');

      // Create a non-backup collection
      await db.createCollection('regular-collection');

      // Act
      const backups = await migrationUtils.listBackups();

      // Assert
      expect(backups).toHaveLength(2);
      expect(backups.every(backup => backup.startsWith('backup_'))).toBe(true);
    });

    it('should return empty array when no backups exist', async () => {
      // Act
      const backups = await migrationUtils.listBackups();

      // Assert
      expect(backups).toHaveLength(0);
    });
  });
});
