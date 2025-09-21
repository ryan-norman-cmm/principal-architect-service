# Principal Architect Service E2E Tests

This directory contains end-to-end tests for the Principal Architect Service that validate the complete functionality through HTTP requests against a running service instance.

## Prerequisites

### Running Service

The e2e tests require the principal-architect-service to be running locally. Start the service:

```bash
# Start MongoDB (required by the service)
brew install mongodb-community
brew services start mongodb-community

# Start the service with test database
MONGODB_URI="mongodb://localhost:27017/principal-architect-service-e2e-test" npx nx serve principal-architect-service
```

The service will be available at `http://localhost:3000/api`.

### Environment Variables

- `PORT`: Service port (default: 3000)
- `MONGODB_URI`: Used by the service (not the tests directly)

## Running Tests

**Important**: The service must be running before executing tests.

```bash
# 1. Start the service (in one terminal)
MONGODB_URI="mongodb://localhost:27017/principal-architect-service-e2e-test" npx nx serve principal-architect-service

# 2. Run tests (in another terminal)
npx nx e2e principal-architect-service-e2e

# Or run all e2e tests
npm run test:e2e
```

### Test Modes

```bash
# Watch mode
npx nx e2e principal-architect-service-e2e --configuration=watch

# Coverage
npx nx e2e principal-architect-service-e2e --configuration=coverage
```

## Test Structure

### Happy Path Tests

The e2e tests focus on successful scenarios only:

1. **Health Checks**

   - Main health endpoint returns 200
   - Database health endpoint returns connection info

2. **Technical Requirements CRUD**

   - Create new requirements
   - Retrieve requirements by ID
   - Update existing requirements
   - Search requirements by feature

3. **API Integration**
   - Concurrent request handling
   - Response format validation

### Test Data

Tests use randomly generated data to avoid conflicts:

- Unique IDs with timestamps
- Isolated test database
- Automatic cleanup after tests

## Troubleshooting

### MongoDB Connection Errors

If you see MongoDB connection errors:

1. Ensure MongoDB is running: `brew services start mongodb-community`
2. Check the connection string in environment variables
3. Verify MongoDB is listening on the correct port (default: 27017)

### Port Conflicts

The tests automatically find available ports to avoid conflicts with running services.

### Timeout Issues

If tests timeout:

1. Increase timeout in `vitest.config.ts`
2. Check if the service is starting correctly
3. Verify all dependencies are built: `npx nx build principal-architect-service`
