import type { OnModuleInit } from '@nestjs/common';
import { Injectable, Logger } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import type {
  HealthIndicatorResult} from '@nestjs/terminus';
import {
  HealthIndicator,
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
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  // Note: ensureIndexes and initializeCollections methods are disabled
  // as they are not currently used and would require proper error handling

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
