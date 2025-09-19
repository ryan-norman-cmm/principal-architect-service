import { Module, Logger } from '@nestjs/common';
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
                Logger.log('Connected to MongoDB', 'DatabaseModule');
              });
              connection.on('error', (error: Error) => {
                Logger.error(
                  'MongoDB connection error:',
                  error,
                  'DatabaseModule'
                );
              });
              connection.on('disconnected', () => {
                Logger.log('Disconnected from MongoDB', 'DatabaseModule');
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
