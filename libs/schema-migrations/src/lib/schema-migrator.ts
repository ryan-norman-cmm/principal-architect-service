/* eslint-disable no-console, @typescript-eslint/no-non-null-assertion, @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */

import type { Db } from 'mongodb';
import { MongoClient } from 'mongodb';
import { SchemaRegistry } from '../../../technical-requirements-models/src/schema-registry';
import { MigrationUtils, type ValidationResult } from './migration-utils';

export interface MigrationOptions {
  dryRun: boolean;
  backup: boolean;
  rollback?: string;
  verbose: boolean;
  environment: 'development' | 'production' | 'test';
  batchSize: number;
}

export interface MigrationResult {
  success: boolean;
  dryRun: boolean;
  backupId?: string;
  documentsProcessed: number;
  validationResult?: ValidationResult;
  errors: string[];
  duration: number;
}

export interface RollbackResult {
  success: boolean;
  backupId: string;
  documentsRestored: number;
  errors: string[];
}

export interface BackupInfo {
  id: string;
  documentCount: number;
  createdAt: Date;
  originalCollection: string;
}

/**
 * MongoDB Schema Migrator with dynamic schema generation and TDD support
 */
export class SchemaMigrator {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private utils: MigrationUtils | null = null;

  /**
   * Connect to MongoDB database
   */
  async connect(mongoUri: string, dbName: string): Promise<void> {
    try {
      this.client = new MongoClient(mongoUri);
      await this.client.connect();
      this.db = this.client.db(dbName);
      this.utils = new MigrationUtils(this.db);
    } catch (error) {
      throw new Error(`Failed to connect to MongoDB: ${error}`);
    }
  }

  /**
   * Disconnect from MongoDB database
   */
  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      this.utils = null;
    }
  }

  /**
   * Check if migrator is connected to database
   */
  isConnected(): boolean {
    return this.client !== null && this.db !== null && this.utils !== null;
  }

  /**
   * Run schema migration with the specified options
   */
  async runMigration(options: MigrationOptions): Promise<MigrationResult> {
    if (!this.isConnected()) {
      throw new Error('Not connected to database. Call connect() first.');
    }

    const startTime = Date.now();
    const result: MigrationResult = {
      success: false,
      dryRun: options.dryRun,
      documentsProcessed: 0,
      errors: [],
      duration: 0,
    };

    try {
      // Initialize schema registry with dynamic generation
      await SchemaRegistry.initialize();

      // Get current schema definition using dynamic generation
      const schemaDefinition = SchemaRegistry.getMongooseDefinition(
        'TechnicalRequirement'
      );
      const validator = SchemaRegistry.getSafeValidator('TechnicalRequirement');

      const collectionName = 'technical-requirements';

      // Pre-migration validation
      const validationResult = await this.utils!.validateDocuments(
        collectionName,
        validator
      );
      result.validationResult = validationResult;

      if (options.verbose) {
        this.logValidationResults(validationResult);
      }

      // Create backup if requested and not in dry-run mode
      if (options.backup && !options.dryRun) {
        result.backupId = await this.utils!.createBackup(collectionName);
      }

      // Apply schema migration
      if (!options.dryRun) {
        await this.applySchemaToCollection(collectionName, schemaDefinition);
      }

      // Migrate existing documents
      const migrationResult = await this.utils!.migrateDocumentsBatch(
        collectionName,
        doc => this.transformDocument(doc, schemaDefinition),
        {
          batchSize: options.batchSize,
          dryRun: options.dryRun,
          onProgress: options.verbose
            ? (processed, total) => {
                console.log(
                  `Migration progress: ${processed}/${total} (${Math.round(
                    (processed / total) * 100
                  )}%)`
                );
              }
            : undefined,
        }
      );

      result.documentsProcessed = migrationResult.totalProcessed;
      result.errors.push(...migrationResult.errors.map(e => e.error));

      // Post-migration validation (sample)
      if (!options.dryRun) {
        const postValidation = await this.validateSampleDocuments(
          collectionName,
          validator
        );
        if (options.verbose && postValidation) {
          this.logValidationResults(postValidation);
        }
      }

      result.success = migrationResult.errors.length === 0;
      result.duration = Date.now() - startTime;

      return result;
    } catch (error) {
      result.errors.push(
        error instanceof Error ? error.message : String(error)
      );
      result.duration = Date.now() - startTime;
      throw error;
    }
  }

  /**
   * Rollback to a previous backup
   */
  async rollback(backupId: string): Promise<RollbackResult> {
    if (!this.isConnected()) {
      throw new Error('Not connected to database. Call connect() first.');
    }

    const result: RollbackResult = {
      success: false,
      backupId,
      documentsRestored: 0,
      errors: [],
    };

    try {
      // Verify backup exists
      const backupInfo = await this.utils!.getBackupInfo(backupId);

      // Restore the backup
      await this.utils!.restoreBackup(backupId, 'technical-requirements');

      result.documentsRestored = backupInfo.documentCount;
      result.success = true;

      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      result.errors.push(errorMessage);

      if (errorMessage.includes('not found')) {
        throw new Error(`Backup not found: ${backupId}`);
      }

      throw error;
    }
  }

  /**
   * List all available backups
   */
  async listBackups(): Promise<BackupInfo[]> {
    if (!this.isConnected()) {
      throw new Error('Not connected to database. Call connect() first.');
    }

    const backupIds = await this.utils!.listBackups();
    const backups: BackupInfo[] = [];

    for (const backupId of backupIds) {
      try {
        const info = await this.utils!.getBackupInfo(backupId);
        backups.push(info);
      } catch (error) {
        // Skip invalid backups
        continue;
      }
    }

    // Sort by creation date (newest first)
    return backups.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  /**
   * Clean up old backups
   */
  async cleanupBackups(olderThanDays: number = 30): Promise<string[]> {
    if (!this.isConnected()) {
      throw new Error('Not connected to database. Call connect() first.');
    }

    return await this.utils!.cleanupOldBackups(olderThanDays);
  }

  /**
   * Apply schema validation to MongoDB collection
   */
  private async applySchemaToCollection(
    collectionName: string,
    schemaDefinition: any
  ): Promise<void> {
    try {
      // Convert Mongoose schema definition to MongoDB JSON Schema
      const jsonSchema = this.convertMongooseToJSONSchema(schemaDefinition);

      // Apply schema validation to collection
      await this.db!.command({
        collMod: collectionName,
        validator: {
          $jsonSchema: jsonSchema,
        },
        validationLevel: 'moderate',
        validationAction: 'error',
      });
    } catch (error) {
      // If collection doesn't exist, create it with schema
      if (error instanceof Error && error.message.includes('not found')) {
        await this.db!.createCollection(collectionName, {
          validator: {
            $jsonSchema: this.convertMongooseToJSONSchema(schemaDefinition),
          },
          validationLevel: 'moderate',
          validationAction: 'error',
        });
      } else {
        throw error;
      }
    }
  }

  /**
   * Convert Mongoose schema definition to MongoDB JSON Schema
   */
  private convertMongooseToJSONSchema(mongooseSchema: any): any {
    // This is a basic conversion - expand based on your schema complexity
    return {
      bsonType: 'object',
      required: ['metadata', 'basicInfo'],
      properties: {
        metadata: {
          bsonType: 'object',
          required: ['feature', 'purpose', 'status'],
          properties: {
            feature: { bsonType: 'string', minLength: 1, maxLength: 100 },
            purpose: { bsonType: 'string', minLength: 10, maxLength: 300 },
            status: {
              bsonType: 'string',
              enum: ['Draft', 'Review', 'Approved', 'Final'],
            },
            created: { bsonType: 'string' },
          },
        },
        basicInfo: {
          bsonType: 'object',
          required: ['description', 'priority'],
          properties: {
            description: { bsonType: 'string', minLength: 20, maxLength: 500 },
            priority: {
              bsonType: 'string',
              enum: ['Low', 'Medium', 'High', 'Critical'],
            },
            tags: {
              bsonType: 'array',
              items: { bsonType: 'string', minLength: 1, maxLength: 50 },
            },
          },
        },
      },
    };
  }

  /**
   * Transform a document according to the new schema
   */
  private transformDocument(doc: any, schemaDefinition: any): any {
    const transformed = { ...doc };

    // Add missing required fields with defaults
    if (!transformed.metadata) {
      transformed.metadata = {};
    }

    if (!transformed.metadata.created) {
      transformed.metadata.created = new Date().toISOString().split('T')[0];
    }

    if (!transformed.basicInfo) {
      transformed.basicInfo = {};
    }

    // Normalize enum values
    if (
      transformed.metadata.status &&
      !['Draft', 'Review', 'Approved', 'Final'].includes(
        transformed.metadata.status
      )
    ) {
      transformed.metadata.status = 'Draft';
    }

    if (
      transformed.basicInfo.priority &&
      !['Low', 'Medium', 'High', 'Critical'].includes(
        transformed.basicInfo.priority
      )
    ) {
      transformed.basicInfo.priority = 'Medium';
    }

    // Ensure tags is an array
    if (
      transformed.basicInfo.tags &&
      !Array.isArray(transformed.basicInfo.tags)
    ) {
      transformed.basicInfo.tags = [];
    }

    return transformed;
  }

  /**
   * Validate a sample of documents for post-migration verification
   */
  private async validateSampleDocuments(
    collectionName: string,
    validator: any,
    sampleSize: number = 10
  ): Promise<ValidationResult | null> {
    try {
      const collection = this.db!.collection(collectionName);
      const sampleDocs = await collection.find({}).limit(sampleSize).toArray();

      if (sampleDocs.length === 0) {
        return null;
      }

      let validCount = 0;
      let invalidCount = 0;
      const errors: any[] = [];

      for (const doc of sampleDocs) {
        const result = validator(doc);
        if (result.success) {
          validCount++;
        } else {
          invalidCount++;
          errors.push({
            documentId: doc._id,
            errors: result.error.errors || [result.error],
          });
        }
      }

      return {
        totalDocuments: sampleDocs.length,
        validDocuments: validCount,
        invalidDocuments: invalidCount,
        errors,
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Log validation results to console
   */
  private logValidationResults(validationResult: ValidationResult): void {
    console.log(`Validation Results:`);
    console.log(`  Total Documents: ${validationResult.totalDocuments}`);
    console.log(`  Valid: ${validationResult.validDocuments}`);
    console.log(`  Invalid: ${validationResult.invalidDocuments}`);

    if (validationResult.errors.length > 0) {
      console.log(`  Sample Errors:`);
      validationResult.errors.slice(0, 3).forEach(error => {
        console.log(
          `    Document ${error.documentId}: ${error.errors.length} errors`
        );
      });
    }
  }
}
