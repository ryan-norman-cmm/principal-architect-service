import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  uri:
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017/principal-architect-service',
  options: {
    // Connection pool settings for better performance
    maxPoolSize: 10,
    minPoolSize: 2,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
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
