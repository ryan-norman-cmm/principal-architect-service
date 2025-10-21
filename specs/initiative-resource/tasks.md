# Implementation Tasks: Initiative Resources API

## Overview

Implement REST API and MCP tools for managing initiative resources with SQLite database storage. This is the FIRST resource in the codebase using SQLite/TypeORM, establishing patterns for future database-backed resources.

**Total Estimated Time:** 24-30 hours (4-5 days at 6h/day)
**Approach:** Test-Driven Development (Red-Green-Refactor)
**Critical Dependencies:** Sequential execution required

---

## Task 1: SQLite Infrastructure Setup

**Status:** [ ] Not Started
**Estimated Time:** 2-3 hours
**Dependencies:** None
**Priority:** Critical (Foundation for all subsequent tasks)

### Description

Set up SQLite development and test databases using file-based and in-memory storage, configure environment variables, and create data directory structure. This establishes the database infrastructure foundation for the codebase.

### Acceptance Criteria

- [ ] Data directory created at `data/` with proper .gitignore
  - Directory exists and is tracked in git
  - `.gitignore` ignores `*.db`, `*.db-journal`, `*.db-shm`, `*.db-wal` files
- [ ] Environment variables configured in `.env` and `.env.example`
  - `DATABASE_URL=sqlite:data/initiative_resources_dev.db` for development
  - `DATABASE_TEST_URL=sqlite::memory:` for test (in-memory)
- [ ] Dev database file path configured (file will be auto-created by TypeORM)
- [ ] Test database uses in-memory SQLite for fastest test execution
- [ ] No Docker containers or port management needed
- [ ] Documentation updated with SQLite setup instructions

### Files to Create

- [ ] Create: `data/.gitignore` (ignore database files)
- [ ] Update: `.env` (add DATABASE_URL and DATABASE_TEST_URL)
- [ ] Update: `.env.example` (add database URL templates)
- [ ] Create: `docs/database-setup.md` (SQLite setup and usage guide)

### TDD Approach

- Write verification script to test environment variables are set
- Run script - should fail (env vars don't exist yet)
- Add environment variables to .env and .env.example
- Run script - should pass (env vars accessible)
- Refactor: Add documentation and .gitignore entries

### Validation Commands

```bash
# Create data directory
mkdir -p data

# Create .gitignore
cat > data/.gitignore << EOF
# Ignore SQLite database files
*.db
*.db-journal
*.db-shm
*.db-wal
EOF

# Verify environment variables
grep DATABASE_URL .env
grep DATABASE_TEST_URL .env

# Verify .env.example has templates
grep DATABASE_URL .env.example
```

---

## Task 2: TypeORM Configuration and Database Module

**Status:** [ ] Not Started
**Estimated Time:** 3-4 hours
**Dependencies:** Task 1 (Environment variables must be configured)
**Priority:** Critical (Required for entity and service layers)

### Description

Configure TypeORM for NestJS with SQLite, implement database configuration module with environment-based database selection (dev vs test), and set up proper test database isolation with schema dropping.

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Unit tests for `getDatabaseConfig()` function
  - Tests verify correct database URL selection based on NODE_ENV
  - Tests verify error thrown when DATABASE_URL missing
  - Tests verify TypeORM options (synchronize, dropSchema, logging)
  - Tests verify SQLite-specific configuration
- [ ] Implementation passes tests (Green)
  - `getDatabaseConfig()` returns proper TypeORM configuration
  - Environment-based database selection working (dev vs test)
  - Error handling for missing environment variables
  - Parses SQLite URL format (sqlite:path or sqlite::memory:)
- [ ] Code refactored (Refactor)
  - Clear separation of concerns
  - Well-documented configuration options
  - Type-safe TypeORM options
- [ ] TypeORM successfully connects to dev database (file-based)
- [ ] TypeORM successfully connects to test database (in-memory)
- [ ] Test database drops schema on connection (for test isolation)
- [ ] Dev database persists data between restarts

### Files to Create

- [ ] Create: `apps/principal-architect-service/src/config/database.config.ts`
- [ ] Create: `apps/principal-architect-service/src/config/database.config.spec.ts`
- [ ] Update: `apps/principal-architect-service/src/app.module.ts` (add TypeORM.forRoot)
- [ ] Update: `package.json` (add typeorm, @nestjs/typeorm, sqlite3 dependencies)

### TDD Approach

```typescript
// Red: Write failing tests
describe('getDatabaseConfig', () => {
  it('should return dev database config when NODE_ENV is not test', () => {
    process.env.NODE_ENV = 'development';
    process.env.DATABASE_URL = 'sqlite:data/initiative_resources_dev.db';
    const config = getDatabaseConfig();
    expect(config.type).toBe('sqlite');
    expect(config.database).toBe('data/initiative_resources_dev.db');
    expect(config.dropSchema).toBe(false);
  });

  it('should return test database config when NODE_ENV is test', () => {
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_TEST_URL = 'sqlite::memory:';
    const config = getDatabaseConfig();
    expect(config.type).toBe('sqlite');
    expect(config.database).toBe(':memory:');
    expect(config.dropSchema).toBe(true);
  });

  it('should throw error when DATABASE_URL is missing', () => {
    delete process.env.DATABASE_URL;
    expect(() => getDatabaseConfig()).toThrow();
  });

  it('should parse SQLite URL format correctly', () => {
    process.env.DATABASE_URL = 'sqlite:data/test.db';
    const config = getDatabaseConfig();
    expect(config.database).toBe('data/test.db');
  });
});

// Green: Implement to pass tests
// Refactor: Extract constants, improve error messages
```

### Validation Commands

```bash
# Install dependencies
npm install typeorm @nestjs/typeorm sqlite3

# Run unit tests
npm test database.config.spec.ts

# Start NestJS app and verify connection
npm run start:dev
# Check logs for "Database connection established" message

# Verify dev database file is created
ls -la data/initiative_resources_dev.db
```

---

## Task 3: Initiative Resource Entity and Repository

**Status:** [ ] Not Started
**Estimated Time:** 4-5 hours
**Dependencies:** Task 2 (TypeORM configuration must be complete)
**Priority:** High (Core data model)

### Description

Create TypeORM entity for initiative resources with UUID primary key, auto-generated timestamps, and proper column definitions. Implement repository pattern and write comprehensive unit tests.

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Unit tests for entity creation
  - Tests verify UUID generation for id field
  - Tests verify automatic timestamp generation (createdAt, updatedAt)
  - Tests verify column constraints (name required, description optional)
  - Repository tests for basic CRUD operations
- [ ] Implementation passes tests (Green)
  - InitiativeResource entity with proper TypeORM decorators
  - UUID v4 generation working correctly
  - Timestamps auto-generated and auto-updated
  - Repository injected via TypeORM
  - SQLite-compatible column types
- [ ] Code refactored (Refactor)
  - Clean entity definition with clear column types
  - Proper TypeScript types for all fields
  - Well-documented decorators
- [ ] Database table `initiative_resources` auto-created with correct schema
- [ ] Can insert, select, update, delete records via repository
- [ ] createdAt set on insert, updatedAt set on insert and update
- [ ] Index on updatedAt for list query optimization

### Files to Create

- [ ] Create: `apps/principal-architect-service/src/initiative-resources/entities/initiative-resource.entity.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/entities/initiative-resource.entity.spec.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/dto/create-initiative-resource.dto.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/initiative-resources.module.ts`
- [ ] Update: `apps/principal-architect-service/src/app.module.ts` (import InitiativeResourcesModule)
- [ ] Update: `apps/principal-architect-service/src/config/database.config.ts` (add entity to entities array)

### TDD Approach

```typescript
// Red: Write failing tests
describe('InitiativeResource Entity', () => {
  it('should generate UUID v4 for id field', async () => {
    const resource = repository.create({ name: 'Test' });
    const saved = await repository.save(resource);
    expect(saved.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  it('should auto-generate createdAt timestamp', async () => {
    const resource = repository.create({ name: 'Test' });
    const saved = await repository.save(resource);
    expect(saved.createdAt).toBeInstanceOf(Date);
  });

  it('should auto-update updatedAt timestamp on save', async () => {
    const resource = await repository.save({ name: 'Test' });
    const originalUpdatedAt = resource.updatedAt;

    await new Promise(resolve => setTimeout(resolve, 100)); // Wait 100ms
    resource.name = 'Updated';
    const updated = await repository.save(resource);

    expect(updated.updatedAt.getTime()).toBeGreaterThan(
      originalUpdatedAt.getTime()
    );
  });

  it('should use SQLite-compatible column types', async () => {
    const resource = await repository.save({
      name: 'Test',
      description: 'Long description text...',
    });
    expect(resource.description).toBe('Long description text...');
  });
});

// Green: Implement entity with decorators
// Refactor: Add proper column types, constraints, indexes
```

### Validation Commands

```bash
# Run unit tests
npm test initiative-resource.entity.spec.ts

# Check database schema (SQLite)
sqlite3 data/initiative_resources_dev.db "PRAGMA table_info(initiative_resources);"

# Verify indexes
sqlite3 data/initiative_resources_dev.db ".indexes initiative_resources"

# Query sample data
sqlite3 data/initiative_resources_dev.db "SELECT * FROM initiative_resources;"
```

---

## Task 4: REST API Implementation (Controller + Service)

**Status:** [ ] Not Started
**Estimated Time:** 6-7 hours
**Dependencies:** Task 3 (Entity and repository must exist)
**Priority:** High (Core API functionality)

### Description

Implement NestJS controller with 5 REST endpoints (POST, GET list, GET by id, PATCH, DELETE) and service layer with business logic. Apply JSON schema validation pipe to create and update operations.

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Controller unit tests for all 5 endpoints
  - Service unit tests for all CRUD operations
  - Tests verify proper status codes (201, 200, 204, 404, 400)
  - Tests verify NotFoundException for non-existent resources
  - Tests verify JSON schema validation on create/update
  - Tests verify partial update semantics for PATCH
  - Tests verify list sorting by updatedAt DESC
- [ ] Implementation passes tests (Green)
  - All 5 endpoints functional and returning correct responses
  - Service methods properly interact with repository
  - Error handling with appropriate exceptions
  - Validation pipe applied to create/update endpoints
- [ ] Code refactored (Refactor)
  - Clean separation: Controller → Service → Repository
  - Consistent error handling
  - Proper DTOs for request/response
  - Well-documented endpoint behaviors
- [ ] JSON schema file created at `schemas/initiative-resources.schema.json`
- [ ] Can create resource and receive 201 with created resource
- [ ] Can list all resources sorted by most recently updated first
- [ ] Can get resource by ID and receive 200 or 404
- [ ] Can update resource and receive 200 with updated resource
- [ ] Can delete resource and receive 204 or 404
- [ ] Validation rejects missing name with 400 error

### Files to Create

- [ ] Create: `apps/principal-architect-service/src/initiative-resources/controllers/initiative-resources.controller.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/controllers/initiative-resources.controller.spec.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/services/initiative-resources.service.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/services/initiative-resources.service.spec.ts`
- [ ] Create: `schemas/initiative-resources.schema.json`
- [ ] Update: `apps/principal-architect-service/src/initiative-resources/initiative-resources.module.ts` (register controller and service)

### TDD Approach

```typescript
// Red: Write failing controller tests
describe('InitiativeResourcesController', () => {
  describe('POST /initiative-resources', () => {
    it('should create resource and return 201', async () => {
      const dto = { name: 'Test Resource', description: 'Test' };
      const result = await controller.create(dto);
      expect(result).toHaveProperty('id');
      expect(result.name).toBe('Test Resource');
    });

    it('should reject missing name with 400', async () => {
      const dto = { description: 'Test' };
      await expect(controller.create(dto as any)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('GET /initiative-resources', () => {
    it('should return all resources sorted by updatedAt DESC', async () => {
      const resources = await controller.findAll();
      expect(Array.isArray(resources)).toBe(true);
      // Verify sorting
    });
  });

  describe('GET /initiative-resources/:id', () => {
    it('should return resource by id', async () => {
      const resource = await controller.findOne('valid-uuid');
      expect(resource).toHaveProperty('id');
    });

    it('should return 404 for non-existent id', async () => {
      await expect(controller.findOne('non-existent')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('PATCH /initiative-resources/:id', () => {
    it('should update resource and return updated resource', async () => {
      const dto = { name: 'Updated Name' };
      const result = await controller.update('valid-uuid', dto);
      expect(result.name).toBe('Updated Name');
    });
  });

  describe('DELETE /initiative-resources/:id', () => {
    it('should delete resource and return 204', async () => {
      await expect(controller.remove('valid-uuid')).resolves.toBeUndefined();
    });
  });
});

// Green: Implement controller and service
// Refactor: Extract validation logic, improve error messages
```

### Validation Commands

```bash
# Run unit tests
npm test initiative-resources.controller.spec.ts
npm test initiative-resources.service.spec.ts

# Start app and test endpoints manually
npm run start:dev

# Create resource
curl -X POST http://localhost:3000/initiative-resources \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Resource","description":"Test"}'

# List resources
curl http://localhost:3000/initiative-resources

# Get by ID
curl http://localhost:3000/initiative-resources/{id}

# Update resource
curl -X PATCH http://localhost:3000/initiative-resources/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name"}'

# Delete resource
curl -X DELETE http://localhost:3000/initiative-resources/{id}
```

---

## Task 5: MCP Tools Implementation

**Status:** [ ] Not Started
**Estimated Time:** 5-6 hours
**Dependencies:** Task 4 (REST API must be functional)
**Priority:** High (MCP integration)

### Description

Implement 4 MCP tools (create, list, get, update) that proxy to REST API endpoints. Handle Claude Desktop's stringified "data" field wrapper and ensure proper error handling and response formatting.

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Unit tests for all 4 MCP tool handlers
  - Tests verify proper API client calls
  - Tests verify Claude Desktop data wrapper handling
  - Tests verify error response formatting
  - Tests verify successful response transformation
- [ ] Implementation passes tests (Green)
  - All 4 tools properly defined with input schemas
  - Tool handler correctly routes to appropriate API endpoints
  - Claude Desktop data wrapper parsed correctly
  - Errors formatted with clear messages
- [ ] Code refactored (Refactor)
  - DRY principle applied to common API call patterns
  - Consistent error handling across tools
  - Clear tool descriptions and input schemas
- [ ] Tool definitions registered in tools/index.ts
- [ ] create_initiative_resource tool successfully creates resources
- [ ] list_initiative_resources tool returns all resources
- [ ] get_initiative_resource tool retrieves by ID
- [ ] update_initiative_resource tool updates resources
- [ ] All tools handle validation errors and return clear messages
- [ ] Tools can be invoked from Claude Desktop successfully

### Files to Create

- [ ] Create: `apps/principal-architect-mcp/src/tools/initiative-resources.tools.ts`
- [ ] Create: `apps/principal-architect-mcp/src/tools/initiative-resources.tools.spec.ts`
- [ ] Update: `apps/principal-architect-mcp/src/tools/index.ts` (register tools and handler)

### TDD Approach

```typescript
// Red: Write failing tests
describe('Initiative Resources MCP Tools', () => {
  describe('create_initiative_resource', () => {
    it('should call POST /initiative-resources with correct payload', async () => {
      const args = { name: 'Test', description: 'Test' };
      const result = await handleInitiativeResourcesToolCall(
        'create_initiative_resource',
        args
      );
      expect(apiClient.post).toHaveBeenCalledWith(
        '/initiative-resources',
        args
      );
      expect(result.content[0].text).toContain('Test');
    });

    it('should handle Claude Desktop data wrapper', async () => {
      const args = { data: JSON.stringify({ name: 'Test' }) };
      const result = await handleInitiativeResourcesToolCall(
        'create_initiative_resource',
        args
      );
      expect(result).toBeDefined();
    });
  });

  describe('list_initiative_resources', () => {
    it('should call GET /initiative-resources', async () => {
      const result = await handleInitiativeResourcesToolCall(
        'list_initiative_resources',
        {}
      );
      expect(apiClient.get).toHaveBeenCalledWith('/initiative-resources');
    });
  });

  describe('get_initiative_resource', () => {
    it('should call GET /initiative-resources/:id', async () => {
      const args = { id: 'test-uuid' };
      const result = await handleInitiativeResourcesToolCall(
        'get_initiative_resource',
        args
      );
      expect(apiClient.get).toHaveBeenCalledWith(
        '/initiative-resources/test-uuid'
      );
    });
  });

  describe('update_initiative_resource', () => {
    it('should call PATCH /initiative-resources/:id', async () => {
      const args = { id: 'test-uuid', updates: { name: 'Updated' } };
      const result = await handleInitiativeResourcesToolCall(
        'update_initiative_resource',
        args
      );
      expect(apiClient.patch).toHaveBeenCalledWith(
        '/initiative-resources/test-uuid',
        { name: 'Updated' }
      );
    });
  });
});

// Green: Implement tools and handler
// Refactor: Extract common patterns, improve error messages
```

### Validation Commands

```bash
# Run unit tests
npm test initiative-resources.tools.spec.ts

# Build MCP server
npm run build

# Test with MCP inspector (if available)
npx @modelcontextprotocol/inspector apps/principal-architect-mcp/dist/index.js

# Or test via Claude Desktop:
# 1. Build and link MCP server
# 2. Add to Claude Desktop config
# 3. Test each tool through conversational interface
```

---

## Task 6: E2E Tests with Real Database

**Status:** [ ] Not Started
**Estimated Time:** 4-5 hours
**Dependencies:** Task 5 (All components must be implemented)
**Priority:** High (Validation of complete system)

### Description

Write comprehensive E2E tests using real in-memory SQLite test database covering full CRUD workflows, MCP tool integration, validation scenarios, and error handling. Tests should use TypeScript/Jest with real database and NestJS application.

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - E2E test suite for complete CRUD workflow
  - Tests for all user stories from requirements
  - MCP tool integration tests
  - Validation failure scenarios
  - Error handling scenarios (404, 400)
- [ ] Implementation passes tests (Green)
  - All CRUD operations work end-to-end
  - MCP tools successfully create and retrieve resources
  - Validation properly rejects invalid payloads
  - Error responses are clear and actionable
- [ ] Code refactored (Refactor)
  - Test utilities for database setup/teardown
  - Reusable fixtures for test data
  - Clear test organization and naming
- [ ] Test database isolation working (clean state per test run via dropSchema)
- [ ] Happy path: Create → List → Get → Update → Delete workflow passes
- [ ] Validation tests: Missing name, empty name, invalid types rejected
- [ ] Error tests: 404 for non-existent IDs, 400 for validation failures
- [ ] MCP tool tests: All 4 tools work end-to-end
- [ ] Performance: Read operations < 200ms, write operations < 500ms
- [ ] Test coverage: 80%+ for service and controller logic

### Files to Create

- [ ] Create: `apps/principal-architect-service/src/initiative-resources/initiative-resources.e2e.spec.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/test-utils/test-helpers.ts`
- [ ] Create: `apps/principal-architect-service/src/initiative-resources/test-utils/fixtures.ts`

### TDD Approach

```typescript
// Red: Write comprehensive E2E tests
describe('Initiative Resources E2E', () => {
  describe('Full CRUD Workflow', () => {
    it('should complete full resource lifecycle', async () => {
      // Create
      const createResponse = await request(app.getHttpServer())
        .post('/initiative-resources')
        .send({ name: 'Test Resource', description: 'Test' })
        .expect(201);

      const resourceId = createResponse.body.id;
      expect(resourceId).toBeDefined();

      // List
      const listResponse = await request(app.getHttpServer())
        .get('/initiative-resources')
        .expect(200);
      expect(listResponse.body).toContainEqual(
        expect.objectContaining({ id: resourceId })
      );

      // Get
      const getResponse = await request(app.getHttpServer())
        .get(`/initiative-resources/${resourceId}`)
        .expect(200);
      expect(getResponse.body.name).toBe('Test Resource');

      // Update
      const updateResponse = await request(app.getHttpServer())
        .patch(`/initiative-resources/${resourceId}`)
        .send({ name: 'Updated Resource' })
        .expect(200);
      expect(updateResponse.body.name).toBe('Updated Resource');

      // Delete
      await request(app.getHttpServer())
        .delete(`/initiative-resources/${resourceId}`)
        .expect(204);

      // Verify deletion
      await request(app.getHttpServer())
        .get(`/initiative-resources/${resourceId}`)
        .expect(404);
    });
  });

  describe('Validation Scenarios', () => {
    it('should reject resource without name', async () => {
      await request(app.getHttpServer())
        .post('/initiative-resources')
        .send({ description: 'Test' })
        .expect(400);
    });

    it('should reject empty name', async () => {
      await request(app.getHttpServer())
        .post('/initiative-resources')
        .send({ name: '', description: 'Test' })
        .expect(400);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent resource', async () => {
      await request(app.getHttpServer())
        .get('/initiative-resources/non-existent-id')
        .expect(404);
    });
  });

  describe('MCP Tool Integration', () => {
    it('should create resource via MCP tool', async () => {
      const result = await handleInitiativeResourcesToolCall(
        'create_initiative_resource',
        { name: 'MCP Test', description: 'Test' }
      );
      expect(result.content[0].text).toContain('MCP Test');
    });

    it('should list resources via MCP tool', async () => {
      const result = await handleInitiativeResourcesToolCall(
        'list_initiative_resources',
        {}
      );
      expect(result.isError).toBe(false);
    });
  });

  describe('SQLite-specific Tests', () => {
    it('should use in-memory database for tests', () => {
      const config = getDatabaseConfig();
      expect(config.database).toBe(':memory:');
    });

    it('should drop schema between test runs', () => {
      const config = getDatabaseConfig();
      expect(config.dropSchema).toBe(true);
    });
  });
});

// Green: Ensure all components work together
// Refactor: Extract test utilities, improve test data management
```

### Validation Commands

```bash
# Run E2E tests
npm run test:e2e initiative-resources.e2e.spec.ts

# Run with coverage
npm run test:cov

# Verify in-memory database (no files created)
ls -la data/*.db
# Should not show test database files

# Performance check (optional)
npm run test:e2e -- --verbose
```

---

## Task 7: Documentation and Polish

**Status:** [ ] Not Started
**Estimated Time:** 2-3 hours
**Dependencies:** Task 6 (All functionality must be complete and tested)
**Priority:** Medium (Polish and documentation)

### Description

Add comprehensive error messages, improve validation feedback, create API documentation, and document the SQLite/TypeORM patterns established for future resource migrations. Update README with setup instructions.

### Acceptance Criteria

- [ ] Clear error messages for all validation failures
  - Missing required fields (e.g., "name is required")
  - Invalid data types (e.g., "name must be a string")
  - Resource not found (e.g., "Resource with id {id} not found")
- [ ] API documentation created (OpenAPI/Swagger or Markdown)
  - All 5 REST endpoints documented
  - Request/response examples provided
  - Error response formats documented
- [ ] MCP tools documentation updated
  - Tool usage examples added
  - Claude Desktop data wrapper handling documented
- [ ] Database migration guide created for future resources
  - Step-by-step TypeORM entity creation
  - Repository pattern implementation
  - SQLite vs in-memory test database configuration
  - Advantages of SQLite over MySQL for MVP
- [ ] README updated with:
  - SQLite setup instructions (no Docker needed)
  - Environment variable requirements
  - Data directory structure
  - Testing instructions
  - Migration path to PostgreSQL/MySQL if needed
- [ ] Code comments added to complex logic
- [ ] All TODO/FIXME comments resolved or tracked

### Files to Create/Update

- [ ] Create: `docs/api/initiative-resources.md` (API documentation)
- [ ] Create: `docs/guides/sqlite-migration-guide.md` (for future migrations)
- [ ] Update: `README.md` (add SQLite setup section)
- [ ] Update: `apps/principal-architect-mcp/README.md` (add initiative resources tools)
- [ ] Update: `apps/principal-architect-service/src/initiative-resources/controllers/initiative-resources.controller.ts` (add Swagger decorators)
- [ ] Update: Error messages in service and validation pipe for clarity

### TDD Approach

- Write tests for improved error messages
- Run tests - should fail (generic errors currently)
- Improve error message formatting
- Run tests - should pass (specific, actionable errors)
- Refactor: Centralize error message constants

### Validation Commands

```bash
# Verify error messages are clear
curl -X POST http://localhost:3000/initiative-resources \
  -H "Content-Type: application/json" \
  -d '{}'
# Should return: {"error": "name is required and must be a non-empty string"}

# Check documentation exists
ls docs/api/initiative-resources.md
ls docs/guides/sqlite-migration-guide.md

# Verify code has no TODO/FIXME
grep -r "TODO\|FIXME" apps/principal-architect-service/src/initiative-resources/
# Should return empty or only tracked items

# Verify data directory structure
tree data/
# Should show .gitignore and potentially dev.db file
```

---

## Testing Strategy

### Unit Tests

- **Location:** Co-located with implementation files (\*.spec.ts)
- **Scope:** Individual components (entity, service, controller, tools)
- **Approach:** Mock dependencies, test logic in isolation
- **Coverage Target:** 80%+ for service and controller

### E2E Tests

- **Location:** `initiative-resources.e2e.spec.ts`
- **Scope:** Full request-to-database workflows
- **Environment:** In-memory SQLite test database (`:memory:`)
- **Isolation:** Database schema dropped between test runs (via `dropSchema: true`)

### Manual Testing Checklist

- [ ] All 5 REST endpoints work via curl/Postman
- [ ] All 4 MCP tools work via Claude Desktop
- [ ] Validation properly rejects invalid payloads
- [ ] Error messages are clear and actionable
- [ ] Dev database file persists data correctly
- [ ] Test database uses in-memory storage (no files created)

---

## Definition of Done

A task is considered complete when:

1. All tests pass (unit + E2E where applicable)
2. Code coverage meets targets (80%+ for service/controller)
3. Manual testing completed successfully
4. Code reviewed for best practices
5. Documentation updated (code comments, README, API docs)
6. No console errors or warnings
7. Performance meets NFRs (<200ms reads, <500ms writes)
8. Database schema matches design specification

---

## Rollback Plan

If issues arise during implementation:

1. **Task 1 Issues (Environment Setup):** Remove env variables, delete data directory
2. **Task 2 Issues (TypeORM Config):** Revert database.config.ts, remove from app.module.ts
3. **Task 3 Issues (Entity):** Remove entity file, revert database.config changes
4. **Task 4 Issues (REST API):** Comment out controller/service registration in module
5. **Task 5 Issues (MCP Tools):** Remove tools registration from tools/index.ts
6. **Task 6 Issues (E2E Tests):** Skip E2E tests temporarily, focus on unit tests

**Note:** Each task should be committed separately to enable easy rollback to last known good state.

---

## Dependencies and Prerequisites

### Required Software

- Node.js 18+ (for NestJS and TypeScript)
- npm or yarn (package manager)
- **No Docker needed** (SQLite is file-based and in-memory)

### Required Environment Variables

- `DATABASE_URL` - SQLite dev database file path
- `DATABASE_TEST_URL` - SQLite test database (in-memory)

### Required NPM Packages (Added in Task 2)

- `typeorm` - ORM for database interactions
- `@nestjs/typeorm` - NestJS TypeORM integration
- `sqlite3` - SQLite driver for Node.js (instead of mysql2)

---

## Success Metrics

- **Functionality:** All 5 REST endpoints + 4 MCP tools working
- **Performance:** <200ms read ops, <500ms write ops
- **Reliability:** 99%+ uptime for endpoints
- **Testing:** 80%+ code coverage, all E2E scenarios passing
- **Error Rate:** <1% 5xx errors on valid requests
- **Database:** Separate dev/test databases with proper isolation
- **Developer Experience:** Zero configuration setup (no Docker or external services)

---

## Notes

- This is the FIRST resource using SQLite/TypeORM in the codebase
- Patterns established here will be used for future resource migrations
- SQLite provides simpler setup than MySQL (no Docker containers)
- In-memory test database is faster and simpler than Docker MySQL test instance
- Sequential execution required - each task builds on previous
- Focus on TDD throughout: Red → Green → Refactor
- Migration path to PostgreSQL/MySQL documented for production scaling if needed

---

## SQLite Advantages Over MySQL for MVP

1. **Zero Configuration:** No Docker containers, port management, or external services
2. **Faster Tests:** In-memory database is significantly faster than Docker MySQL
3. **Simpler Setup:** Single file for dev database, environment-only for tests
4. **Developer Experience:** Works immediately without additional infrastructure
5. **Portability:** Database is a single file, easy to backup/restore
6. **Migration Path:** TypeORM abstracts database, can switch to PostgreSQL/MySQL later
