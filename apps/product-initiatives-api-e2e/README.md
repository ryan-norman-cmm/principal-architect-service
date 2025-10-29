# Principal Architect Service E2E Tests

This directory contains end-to-end tests for the Principal Architect Service that validate the complete functionality through HTTP requests against a running service instance.

## Status

**Known Issues**: E2E tests are currently excluded from pre-commit hooks because they require running services. See [Troubleshooting](#known-issues) section below for details.

## Prerequisites

### Running Service

The e2e tests require the product-initiatives-api to be running locally with a separate E2E test database. Start the service:

```bash
# Start the service with E2E test database
E2E_TEST=true npx nx serve product-initiatives-api
```

This will:

- Use the E2E database (`data/initiative_resources_e2e.db`)
- Keep test data separate from development database
- Allow the database to be cleared between test runs

The service will be available at `http://localhost:3001/api`.

### Environment Variables

- `PORT`: Service port (default: 3001)
- `E2E_TEST`: Set to `true` to use the E2E database configuration
- `DATABASE_E2E_URL`: E2E database path (configured in `.env`)

## Running Tests

**Important**: The service must be running with E2E database configuration before executing tests.

```bash
# 1. Start the service with E2E database (in one terminal)
E2E_TEST=true npx nx serve product-initiatives-api

# 2. Run tests (in another terminal)
npx nx test product-initiatives-api-e2e

# Or run specific test file
npx nx test product-initiatives-api-e2e -- architecture-decision-records.e2e
```

### Test Modes

```bash
# Watch mode
npx nx test product-initiatives-api-e2e --watch

# Run with coverage
npx nx test product-initiatives-api-e2e --coverage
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

### Known Issues

**Pre-commit Hook Exclusion**: E2E tests are excluded from `.husky/pre-commit` hooks because:

1. They require a running service instance (MongoDB + API server)
2. NX project.json has `dependsOn: [build]` but not `serve`
3. Running services during commit hooks is not practical

**Workaround**: Run E2E tests manually before pushing:

```bash
# Terminal 1: Start service with E2E database
E2E_TEST=true npx nx serve product-initiatives-api

# Terminal 2: Run E2E tests
npx nx test product-initiatives-api-e2e
```

**Future Fix**: Consider one of these approaches:

1. Add service startup automation to E2E test setup
2. Move E2E tests to separate CI/CD workflow
3. Use testcontainers to manage service lifecycle

### Database Issues

If you see database errors:

1. Ensure the E2E database is properly configured in `.env`:
   ```
   DATABASE_E2E_URL=sqlite:data/initiative_resources_e2e.db
   ```
2. The E2E database file will be created automatically
3. To reset the E2E database, delete `data/initiative_resources_e2e.db`

### Port Conflicts

The tests automatically find available ports to avoid conflicts with running services.

### Timeout Issues

If tests timeout:

1. Increase timeout in `vitest.config.ts`
2. Check if the service is starting correctly
3. Verify all dependencies are built: `npx nx build product-initiatives-api`
