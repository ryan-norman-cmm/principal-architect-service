import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import {
  HealthIndicator,
  HealthIndicatorResult,
  HealthCheckError,
} from '@nestjs/terminus';

@Injectable()
export class DatabaseService extends HealthIndicator implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(@InjectConnection() private readonly connection: Connection) {
    super();
  }

  async onModuleInit() {
    // Temporarily disabled for testing - re-enable when MongoDB is properly configured
    // await this.ensureIndexes();
    // await this.initializeCollections();
    this.logger.log('⚠️  Database initialization skipped for testing');
  }

  /**
   * Health check for MongoDB connection
   */
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      const state = this.connection.readyState;
      const isHealthy = state === 1; // 1 = connected

      const result = this.getStatus(key, isHealthy, {
        state: this.getConnectionStateString(state),
        database: this.connection.db?.databaseName,
      });

      if (isHealthy) {
        return result;
      }

      throw new HealthCheckError('MongoDB check failed', result);
    } catch (error) {
      this.logger.error('Database health check failed', error);
      throw new HealthCheckError('MongoDB check failed', {
        [key]: {
          status: 'down',
          message: error.message,
        },
      });
    }
  }

  /**
   * Ensure database indexes are created
   */
  private async ensureIndexes(): Promise<void> {
    try {
      const {db} = this.connection;

      // Get the technical requirements collection
      const collection = db.collection('technicalrequirements');

      // Create indexes
      await Promise.all([
        collection.createIndex({ title: 1 }),
        collection.createIndex({ status: 1 }),
        collection.createIndex({ priority: 1 }),
        collection.createIndex({ projectId: 1 }),
        collection.createIndex({ 'metadata.feature': 1 }),
        collection.createIndex({ createdAt: -1 }),
        collection.createIndex({ updatedAt: -1 }),
        collection.createIndex({
          title: 'text',
          description: 'text',
          'metadata.feature': 'text',
        }),
      ]);

      this.logger.log('✅ Database indexes ensured');
    } catch (error) {
      this.logger.error('❌ Failed to ensure database indexes', error);
      throw error;
    }
  }

  /**
   * Initialize collections with validation if they don't exist
   */
  private async initializeCollections(): Promise<void> {
    try {
      const {db} = this.connection;
      const collections = await db.listCollections().toArray();
      const collectionNames = collections.map(c => c.name);

      // Only create collection if it doesn't exist
      if (!collectionNames.includes('technicalrequirements')) {
        await db.createCollection('technicalrequirements', {
          validator: {
            $jsonSchema: {
              bsonType: 'object',
              required: ['title', 'description', 'metadata'],
              properties: {
                title: {
                  bsonType: 'string',
                  minLength: 1,
                  maxLength: 200,
                  description: 'Title is required and must be a string',
                },
                description: {
                  bsonType: 'string',
                  minLength: 1,
                  maxLength: 1000,
                  description: 'Description is required and must be a string',
                },
                priority: {
                  enum: ['low', 'medium', 'high', 'critical'],
                  description:
                    'Priority must be one of: low, medium, high, critical',
                },
                status: {
                  enum: ['draft', 'active', 'completed', 'deprecated'],
                  description:
                    'Status must be one of: draft, active, completed, deprecated',
                },
                projectId: {
                  bsonType: 'string',
                  maxLength: 100,
                  description:
                    'Project ID must be a string with max 100 characters',
                },
                metadata: {
                  bsonType: 'object',
                  description: 'Metadata object for feature information',
                },
                problemContext: {
                  bsonType: 'object',
                  description: 'Problem context for technical requirements',
                },
                security: {
                  bsonType: 'object',
                  description:
                    'Security configuration including OAuth2 scopes and role-based access',
                },
              },
            },
          },
        });

        this.logger.log('✅ Collections initialized with validation');
      } else {
        this.logger.log('✅ Collections already exist');
      }
    } catch (error) {
      this.logger.error('❌ Failed to initialize collections', error);
      throw error;
    }
  }

  /**
   * Get human-readable connection state
   */
  private getConnectionStateString(state: number): string {
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    return states[state] || 'unknown';
  }

  /**
   * Get connection info for debugging
   */
  getConnectionInfo() {
    return {
      state: this.getConnectionStateString(this.connection.readyState),
      database: this.connection.db?.databaseName,
      host: this.connection.host,
      port: this.connection.port,
    };
  }
}
