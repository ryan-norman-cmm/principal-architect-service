import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { DatabaseService } from './database.service';
import databaseConfig from '../config/database.config';

@Module({
  imports: [
    ConfigModule.forFeature(databaseConfig),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const dbConfig = configService.get('database');
        const isTest = process.env.NODE_ENV === 'test';

        return {
          uri: isTest ? dbConfig.test.uri : dbConfig.uri,
          ...dbConfig.options,
          // Enable debugging in development
          ...(dbConfig.development.debug && {
            connectionFactory: connection => {
              connection.on('connected', () => {
                console.log('✅ Connected to MongoDB');
              });
              connection.on('error', error => {
                console.error('❌ MongoDB connection error:', error);
              });
              connection.on('disconnected', () => {
                console.log('📤 Disconnected from MongoDB');
              });
              return connection;
            },
          }),
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
