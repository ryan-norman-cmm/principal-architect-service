import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  uri:
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017/principal-architect-service',
  options: {},
  development: {
    debug: process.env.NODE_ENV === 'development',
  },
  test: {
    uri:
      process.env.MONGODB_TEST_URI ||
      'mongodb://localhost:27017/principal-architect-service-test',
  },
}));
