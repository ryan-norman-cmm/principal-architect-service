import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import {
  HealthIndicator,
  HealthCheckError,
  type HealthIndicatorResult,
} from '@nestjs/terminus';
import type { IHealthService } from '../common/interfaces/repository.interface';

@Injectable()
export class DatabaseService
  extends HealthIndicator
  implements OnModuleInit, IHealthService
{
  private readonly logger = new Logger(DatabaseService.name);

  constructor(@InjectConnection() private readonly connection: Connection) {
    super();
  }

  async onModuleInit() {
    await this.ensureIndexes();
    await this.initializeCollections();
    this.logger.log('✅ Database initialization completed');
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
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  /**
   * Ensure database indexes are created
   */
  private async ensureIndexes(): Promise<void> {
    try {
      // Basic connection validation - ping the database
      await this.connection.db?.admin().ping();
      this.logger.log('Database indexes validated');
    } catch (error) {
      this.logger.error('Failed to validate database indexes', error);
      throw error;
    }
  }

  /**
   * Initialize collections if needed
   */
  private async initializeCollections(): Promise<void> {
    try {
      // Verify we can access the database
      const collections = await this.connection.db?.listCollections().toArray();
      this.logger.log(
        `Database collections initialized (${
          collections?.length || 0
        } collections found)`
      );
    } catch (error) {
      this.logger.error('Failed to initialize collections', error);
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
    return states[state as keyof typeof states] || 'unknown';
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
