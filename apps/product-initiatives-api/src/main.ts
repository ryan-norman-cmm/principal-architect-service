/**
 * NestJS Application Bootstrap
 * Following NestJS best practices for dependency injection and app initialization
 */

import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  try {
    // Create NestJS application with explicit options for dependency injection
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug'],
      abortOnError: false, // Don't abort on DI errors, log them instead
    });

    // Enable CORS for development and production
    const allowedOrigins = [
      'http://localhost:4209', // Local development UI
      'http://localhost:4210', // UI fallback port
      'http://localhost:4200', // Default Vite dev port
      process.env.FRONTEND_URL, // Production frontend URL
    ].filter(Boolean);

    app.enableCors({
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
      optionsSuccessStatus: 200,
    });

    // Set global prefix
    const globalPrefix = 'api';
    app.setGlobalPrefix(globalPrefix);

    // Enable graceful shutdown
    app.enableShutdownHooks();

    // Global pipes for validation
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: false,
        forbidNonWhitelisted: false,
      })
    );

    const port = process.env.PORT || 3001;

    // Start the application
    await app.listen(port);

    Logger.log(
      `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`,
      'Bootstrap'
    );

    // Log successful DI container initialization
    Logger.log(
      '✅ Dependency injection container initialized successfully',
      'Bootstrap'
    );
  } catch (error) {
    Logger.error('❌ Failed to start application', error, 'Bootstrap');
    process.exit(1);
  }
}

bootstrap().catch(error => {
  Logger.error('❌ Unhandled error during bootstrap', error, 'Bootstrap');
  process.exit(1);
});
