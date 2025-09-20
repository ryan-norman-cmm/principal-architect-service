/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */

import type { Db } from 'mongodb';

export interface ValidationResult {
  totalDocuments: number;
  validDocuments: number;
  invalidDocuments: number;
  errors: Array<{
    documentId: any;
    errors: any[];
  }>;
}

export interface MigrationBatchResult {
  totalProcessed: number;
  batches: number;
  errors: Array<{
    documentId: any;
    error: string;
  }>;
}

export interface BatchMigrationOptions {
  batchSize?: number;
  dryRun?: boolean;
  onProgress?: (processed: number, total: number) => void;
}

export type DocumentTransform<T = any> = (document: T) => T;
export type DocumentValidator<T = any> = (
  document: T
) => { success: true; data: T } | { success: false; error: any };

/**
 * Utility class for MongoDB schema migrations with backup, validation, and batch processing
 */
export class MigrationUtils {
  constructor(private db: Db) {}

  /**
   * Create a backup of a collection
   */
  async createBackup(collectionName: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const backupId = `backup_${collectionName}_${timestamp}`;

    const sourceCollection = this.db.collection(collectionName);
    const backupCollection = this.db.collection(backupId);

    // Copy all documents from source to backup
    const cursor = sourceCollection.find({});
    const documents: any[] = [];

    await cursor.forEach(doc => {
      documents.push(doc);
    });

    if (documents.length > 0) {
      await backupCollection.insertMany(documents);
    }

    return backupId;
  }

  /**
   * Restore a backup to the original collection
   */
  async restoreBackup(
    backupId: string,
    targetCollectionName: string
  ): Promise<void> {
    const backupCollection = this.db.collection(backupId);

    // Check if backup exists
    const backupExists = await this.db
      .listCollections({ name: backupId })
      .hasNext();
    if (!backupExists) {
      throw new Error(`Backup collection not found: ${backupId}`);
    }

    const targetCollection = this.db.collection(targetCollectionName);

    // Clear target collection
    await targetCollection.deleteMany({});

    // Copy all documents from backup to target
    const cursor = backupCollection.find({});
    const documents: any[] = [];

    await cursor.forEach(doc => {
      documents.push(doc);
    });

    if (documents.length > 0) {
      await targetCollection.insertMany(documents);
    }
  }

  /**
   * Validate all documents in a collection using a validator function
   */
  async validateDocuments<T>(
    collectionName: string,
    validator: DocumentValidator<T>
  ): Promise<ValidationResult> {
    const collection = this.db.collection(collectionName);
    const totalDocuments = await collection.countDocuments();

    if (totalDocuments === 0) {
      return {
        totalDocuments: 0,
        validDocuments: 0,
        invalidDocuments: 0,
        errors: [],
      };
    }

    let validDocuments = 0;
    let invalidDocuments = 0;
    const errors: ValidationResult['errors'] = [];

    const cursor = collection.find({});

    await cursor.forEach(doc => {
      const result = validator(doc as T);
      if (result.success) {
        validDocuments++;
      } else {
        invalidDocuments++;
        errors.push({
          documentId: doc._id,
          errors: result.error.errors || [result.error],
        });
      }
    });

    return {
      totalDocuments,
      validDocuments,
      invalidDocuments,
      errors,
    };
  }

  /**
   * Migrate documents in batches using a transformation function
   */
  async migrateDocumentsBatch<T>(
    collectionName: string,
    transform: DocumentTransform<T>,
    options: BatchMigrationOptions = {}
  ): Promise<MigrationBatchResult> {
    const { batchSize = 100, dryRun = false, onProgress } = options;

    const collection = this.db.collection(collectionName);
    const totalDocuments = await collection.countDocuments();

    if (totalDocuments === 0) {
      return {
        totalProcessed: 0,
        batches: 0,
        errors: [],
      };
    }

    let processed = 0;
    let batches = 0;
    const errors: MigrationBatchResult['errors'] = [];
    const docs = await collection.find({}).toArray();

    for (const doc of docs) {
      try {
        const transformedDoc = transform(doc as T);

        if (!dryRun) {
          // Update the document with transformed data
          const { _id, ...updateData } = transformedDoc as any;
          await collection.updateOne({ _id: doc._id }, { $set: updateData });
        }

        processed++;

        if (processed % batchSize === 0) {
          batches++;
          if (onProgress) {
            onProgress(processed, totalDocuments);
          }
        }
      } catch (error) {
        errors.push({
          documentId: doc._id,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    // Handle final batch
    if (processed % batchSize !== 0) {
      batches++;
    }

    if (onProgress) {
      onProgress(processed, totalDocuments);
    }

    return {
      totalProcessed: processed,
      batches,
      errors,
    };
  }

  /**
   * List all backup collections
   */
  async listBackups(): Promise<string[]> {
    const collections = await this.db.listCollections().toArray();
    return collections
      .map(col => col.name)
      .filter(name => name.startsWith('backup_'));
  }

  /**
   * Delete a backup collection
   */
  async deleteBackup(backupId: string): Promise<void> {
    if (!backupId.startsWith('backup_')) {
      throw new Error('Invalid backup ID format');
    }

    const backupExists = await this.db
      .listCollections({ name: backupId })
      .hasNext();
    if (!backupExists) {
      throw new Error(`Backup collection not found: ${backupId}`);
    }

    await this.db.collection(backupId).drop();
  }

  /**
   * Get backup metadata
   */
  async getBackupInfo(backupId: string): Promise<{
    id: string;
    documentCount: number;
    createdAt: Date;
    originalCollection: string;
  }> {
    if (!backupId.startsWith('backup_')) {
      throw new Error('Invalid backup ID format');
    }

    const backupExists = await this.db
      .listCollections({ name: backupId })
      .hasNext();
    if (!backupExists) {
      throw new Error(`Backup collection not found: ${backupId}`);
    }

    const collection = this.db.collection(backupId);
    const documentCount = await collection.countDocuments();

    // Extract original collection name and timestamp from backup ID
    const parts = backupId.split('_');
    const originalCollection = parts.slice(1, -1).join('_'); // Everything between 'backup_' and timestamp
    const timestampStr = parts[parts.length - 1];

    // Convert timestamp format from 2025-09-20T12-53-19 to proper ISO format
    const isoTimestamp = timestampStr.replace(
      /T(\d{2})-(\d{2})-(\d{2})$/,
      'T$1:$2:$3'
    );
    const createdAt = new Date(isoTimestamp);

    return {
      id: backupId,
      documentCount,
      createdAt,
      originalCollection,
    };
  }

  /**
   * Clean up old backups (older than specified days)
   */
  async cleanupOldBackups(olderThanDays = 30): Promise<string[]> {
    const backups = await this.listBackups();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    const deletedBackups: string[] = [];

    for (const backupId of backups) {
      try {
        const backupInfo = await this.getBackupInfo(backupId);
        if (backupInfo.createdAt < cutoffDate) {
          await this.deleteBackup(backupId);
          deletedBackups.push(backupId);
        }
      } catch (error) {
        // Skip backups with invalid format or other issues
        continue;
      }
    }

    return deletedBackups;
  }
}
