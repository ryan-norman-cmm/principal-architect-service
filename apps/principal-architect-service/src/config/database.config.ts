import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  uri:
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017/principal-architect-service',
  options: {
    // Specify database name in options instead of URI to avoid auth issues
    dbName: 'principal-architect-service',
    // Connection pool settings for better performance
    maxPoolSize: 10,
    minPoolSize: 2,
    maxIdleTimeMS: 30000,
    // Timeout configurations to fix buffering issues
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    // Explicitly disable authentication for development
    auth: undefined,
    authSource: undefined,
    // Fix buffering timeout issues
    bufferCommands: false, // Disable command buffering
    // Additional connection options
    useNewUrlParser: true,
    useUnifiedTopology: true,
    retryWrites: true,
  },
  development: {
    debug: process.env.DATABASE_DEBUG === 'true',
  },
  test: {
    uri:
      process.env.MONGODB_TEST_URI ||
      'mongodb://localhost:27018/principal-architect-service-test',
  },
}));
