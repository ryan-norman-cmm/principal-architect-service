# Design: Initiative Resources API

## Overview

Design for REST API and MCP (Model Context Protocol) tools to manage initiative resources through complete CRUD operations, following the established patterns in principal-architect-service.

## Architecture Approach

### Pattern Selection

**Chosen Pattern**: NestJS Controller/Service/TypeORM Repository + Unified MCP Tool Pattern

**Rationale**:

- **REST Layer**: Controller → service → TypeORM repository pattern
- **MCP Layer**: Consistent with existing MCP tools in unified server
- **Storage**: SQLite database with TypeORM for persistence (migration from file-based storage)
- **Database Separation**: Separate SQLite database files for dev and test environments
- **Validation**: JSON schema validation at both REST and MCP layers
- **Future-proof**: Positions codebase for scaling beyond file storage

### Architecture Diagram

```mermaid
graph TB
    subgraph "MCP Client (Claude)"
        CLIENT[Claude Desktop/API]
    end

    subgraph "Principal Architect MCP Server"
        MAIN[main.ts<br/>Server Entry Point]
        INDEX[tools/index.ts<br/>Tool Router]

        subgraph "Initiative Resources Tools"
            IRT[initiative-resources.tools.ts]
            TOOLS[Tool Definitions<br/>- create_initiative_resource<br/>- list_initiative_resources<br/>- get_initiative_resource<br/>- update_initiative_resource]
            HANDLER[handleInitiativeResourcesToolCall]
        end

        subgraph "Shared Utilities"
            API[api-client.ts]
            ERROR[error-handler.ts]
            LOGGER[logger.ts]
        end
    end

    subgraph "NestJS Backend Service"
        CONTROLLER[InitiativeResourcesController]
        SERVICE[InitiativeResourcesService]
        REPOSITORY[TypeORM Repository]
        VALIDATION[JsonSchemaValidationPipe]

        subgraph "SQLite Databases"
            DEV_DB[(Dev Database<br/>data/initiative_resources_dev.db)]
            TEST_DB[(Test Database<br/>:memory: or data/initiative_resources_test.db)]
        end
    end

    CLIENT -->|MCP Protocol| MAIN
    MAIN --> INDEX
    INDEX --> IRT
    IRT --> TOOLS
    IRT --> HANDLER
    HANDLER --> API
    HANDLER --> ERROR
    HANDLER --> LOGGER
    API -->|HTTP/REST| CONTROLLER
    CONTROLLER --> VALIDATION
    CONTROLLER --> SERVICE
    SERVICE --> REPOSITORY
    REPOSITORY -->|NODE_ENV=dev| DEV_DB
    REPOSITORY -->|NODE_ENV=test| TEST_DB
```

## Component Design

### 1. REST API Components

#### 1.1 Initiative Resources Controller

**Location**: `/apps/principal-architect-service/src/initiative-resources/controllers/initiative-resources.controller.ts`

**Responsibilities**:

- Define REST endpoints for CRUD operations
- Apply JSON schema validation pipe to create/update operations
- Delegate business logic to service layer
- Return appropriate HTTP status codes

**Dependencies**:

- `InitiativeResourcesService` for business logic
- `JsonSchemaValidationPipe` for input validation
- `CreateInitiativeResourceDto` for type definitions
- TypeORM decorators for routing and validation

**API Endpoints**:

```typescript
@Controller('initiative-resources')
class InitiativeResourcesController {
  @Post()           // Create: 201 Created
  @Get()            // List: 200 OK
  @Get(':id')       // Get: 200 OK, 404 Not Found
  @Patch(':id')     // Update: 200 OK, 404 Not Found
  @Delete(':id')    // Delete: 204 No Content, 404 Not Found
}
```

#### 1.2 Initiative Resources Service

**Location**: `/apps/principal-architect-service/src/initiative-resources/services/initiative-resources.service.ts`

**Responsibilities**:

- Implement business logic for CRUD operations
- Handle NotFoundException for missing resources
- Interact with TypeORM repository for data persistence
- Return strongly-typed InitiativeResource entities

**Dependencies**:

- `@InjectRepository(InitiativeResource)` TypeORM repository
- TypeORM `Repository<InitiativeResource>` for database operations

#### 1.3 Initiative Resource TypeORM Entity

**Location**: `/apps/principal-architect-service/src/initiative-resources/entities/initiative-resource.entity.ts`

**Responsibilities**:

- Define database schema using TypeORM decorators
- Generate UUID v4 for resource IDs using `@PrimaryGeneratedColumn('uuid')`
- Handle createdAt/updatedAt timestamps automatically with `@CreateDateColumn` and `@UpdateDateColumn`
- Map TypeScript types to SQLite column types

**Entity Definition**:

```typescript
@Entity('initiative_resources')
export class InitiativeResource {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### 1.4 DTOs

**Location**: `/apps/principal-architect-service/src/initiative-resources/dto/create-initiative-resource.dto.ts`

**Interface**:

```typescript
export class CreateInitiativeResourceDto {
  name!: string;
  description?: string;
}

export interface StoredInitiativeResource extends CreateInitiativeResourceDto {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### 2. MCP Tool Components

#### 2.1 Initiative Resources Tools Module

**Location**: `/apps/principal-architect-mcp/src/tools/initiative-resources.tools.ts`

**Responsibilities**:

- Define 4 MCP tool schemas (create, list, get, update - NO delete per requirements review)
- Load and parse initiative-resources JSON schema
- Implement tool call handler with proper routing
- Handle Claude Desktop's stringified "data" field wrapper
- Transform API responses to MCP format

**Dependencies**:

- `../utils/api-client` for HTTP requests
- `../utils/logger` for operational logging
- `../utils/error-handler` for error formatting
- `schemas/initiative-resources.schema.json` for validation

#### 2.2 Tool Index Integration

**Location**: `/apps/principal-architect-mcp/src/tools/index.ts`

**Modifications Required**:

- Import initiative resources tools and handler
- Add tools to aggregated tools array
- Add routing logic for `initiative_resource` tool names
- Maintain alphabetical ordering

### 3. Schema and Validation

#### 3.1 JSON Schema

**Location**: `/schemas/initiative-resources.schema.json`

**Schema Structure**:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Initiative Resource Schema v1.0",
  "type": "object",
  "required": ["name"],
  "properties": {
    "name": {
      "type": "string",
      "minLength": 1,
      "description": "Name of the initiative resource"
    },
    "description": {
      "type": "string",
      "description": "Optional description of the resource"
    }
  }
}
```

#### 3.2 Validation Pipe

**Location**: `/apps/principal-architect-service/src/common/pipes/json-schema-validation.pipe.ts` (existing)

**Usage**: Applied via `@UsePipes(new JsonSchemaValidationPipe())` decorator on create and update endpoints.

## Data Models

### Initiative Resource Entity

```typescript
interface InitiativeResource {
  // User-provided fields
  name: string; // Required, non-empty string
  description?: string; // Optional

  // System-generated fields (added by storage service)
  id: string; // UUID v4
  createdAt: Date; // Auto-generated on create
  updatedAt: Date; // Auto-updated on modify
}
```

### Field Specifications

| Field       | Type   | Required | Generated | Validation              |
| ----------- | ------ | -------- | --------- | ----------------------- |
| name        | string | Yes      | No        | Non-empty string        |
| description | string | No       | No        | Any string or undefined |
| id          | string | N/A      | Yes       | UUID v4                 |
| createdAt   | Date   | N/A      | Yes       | ISO 8601 timestamp      |
| updatedAt   | Date   | N/A      | Yes       | ISO 8601 timestamp      |

## API Design

### REST API Endpoints

| Operation | Method | Endpoint                    | Request Body                        | Response                 | Status Codes  |
| --------- | ------ | --------------------------- | ----------------------------------- | ------------------------ | ------------- |
| Create    | POST   | `/initiative-resources`     | `{ name, description? }`            | Created resource with ID | 201, 400      |
| List      | GET    | `/initiative-resources`     | None                                | Array of resources       | 200           |
| Get       | GET    | `/initiative-resources/:id` | None                                | Single resource          | 200, 404      |
| Update    | PATCH  | `/initiative-resources/:id` | `{ name?, description? }` (partial) | Updated resource         | 200, 400, 404 |
| Delete    | DELETE | `/initiative-resources/:id` | None                                | No content               | 204, 404      |

### MCP Tool Definitions

#### 1. create_initiative_resource

```typescript
{
  name: 'create_initiative_resource',
  description: 'Create a new initiative resource with name and optional description. Name is required and must be non-empty. Returns the created resource with ID and timestamps.',
  inputSchema: initiativeResourcesSchema // References JSON schema
}
```

#### 2. list_initiative_resources

```typescript
{
  name: 'list_initiative_resources',
  description: 'Retrieve all initiative resources sorted by most recently updated first. No input parameters required.',
  inputSchema: {
    type: 'object',
    properties: {}
  }
}
```

#### 3. get_initiative_resource

```typescript
{
  name: 'get_initiative_resource',
  description: 'Retrieve a single initiative resource by UUID. Returns complete resource details including id, name, description, createdAt, and updatedAt.',
  inputSchema: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'Initiative resource UUID from list or create response'
      }
    },
    required: ['id']
  }
}
```

#### 4. update_initiative_resource

```typescript
{
  name: 'update_initiative_resource',
  description: 'Update an existing initiative resource with partial changes. Can update name and/or description. All fields are optional except id.',
  inputSchema: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'Initiative resource UUID to update'
      },
      updates: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 1 },
          description: { type: 'string' }
        },
        description: 'Partial updates to apply'
      }
    },
    required: ['id']
  }
}
```

**Note**: No delete tool per requirements analysis - delete operation only available via REST API.

### Error Responses

Following the established error handling pattern:

```typescript
interface ErrorResponse {
  error: true;
  message: string;
  statusCode?: number;
  details?: unknown;
}
```

Common error scenarios:

- **400 Bad Request**: Validation errors (missing name, invalid schema)
- **404 Not Found**: Resource ID does not exist
- **500 Internal Server Error**: Unexpected server errors

## Sequence Diagrams

### Primary Flow: Create and Retrieve Initiative Resource

```mermaid
sequenceDiagram
    participant User
    participant Claude
    participant MCP Server
    participant API Client
    participant Controller
    participant Service
    participant Repository
    participant SQLite

    User->>Claude: "Create initiative resource: UI Components"
    Claude->>MCP Server: create_initiative_resource({name, description})
    MCP Server->>MCP Server: Load & validate schema
    MCP Server->>API Client: POST /initiative-resources
    API Client->>Controller: HTTP POST with data
    Controller->>Controller: JsonSchemaValidationPipe
    Controller->>Service: create(dto)
    Service->>Repository: save(entity)
    Repository->>Repository: Generate UUID, timestamps
    Repository->>SQLite: INSERT INTO initiative_resources
    SQLite-->>Repository: Success
    Repository-->>Service: InitiativeResource entity
    Service-->>Controller: Resource with ID
    Controller-->>API Client: 201 Created + data
    API Client-->>MCP Server: Response data
    MCP Server-->>Claude: Formatted JSON response
    Claude-->>User: "Resource created with ID: {uuid}"

    User->>Claude: "Show me that resource"
    Claude->>MCP Server: get_initiative_resource({id})
    MCP Server->>API Client: GET /initiative-resources/:id
    API Client->>Controller: HTTP GET
    Controller->>Service: findOne(id)
    Service->>Repository: findOne({ where: { id } })
    Repository->>SQLite: SELECT * FROM initiative_resources WHERE id = ?
    SQLite-->>Repository: Row data
    Repository-->>Service: Resource entity or null
    Service-->>Controller: Resource or NotFoundException
    Controller-->>API Client: 200 OK + data
    API Client-->>MCP Server: Response data
    MCP Server-->>Claude: Formatted JSON response
    Claude-->>User: Display resource details
```

### Update Flow

```mermaid
sequenceDiagram
    participant Claude
    participant MCP Server
    participant Controller
    participant Service
    participant Repository
    participant SQLite

    Claude->>MCP Server: update_initiative_resource(id, {name})
    MCP Server->>MCP Server: Handle Claude Desktop data wrapper
    MCP Server->>Controller: PATCH /initiative-resources/:id
    Controller->>Controller: JsonSchemaValidationPipe (partial)
    Controller->>Service: update(id, dto)
    Service->>Repository: findOne({ where: { id } })
    Repository->>SQLite: SELECT * FROM initiative_resources WHERE id = ?
    alt Resource Not Found
        SQLite-->>Repository: No rows
        Repository-->>Service: null
        Service-->>Controller: throw NotFoundException
        Controller-->>MCP Server: 404 error
    else Resource Exists
        Service->>Repository: save(mergedEntity)
        Repository->>SQLite: UPDATE initiative_resources SET ... WHERE id = ?
        Repository->>Repository: Auto-update updatedAt
        SQLite-->>Repository: Success
        Repository-->>Service: Updated entity
        Service-->>Controller: Updated resource
        Controller-->>MCP Server: 200 OK + data
    end
    MCP Server-->>Claude: Success or error response
```

### List All Resources Flow

```mermaid
sequenceDiagram
    participant Claude
    participant MCP Server
    participant Controller
    participant Service
    participant Repository
    participant SQLite

    Claude->>MCP Server: list_initiative_resources()
    MCP Server->>Controller: GET /initiative-resources
    Controller->>Service: findAll()
    Service->>Repository: find({ order: { updatedAt: 'DESC' } })
    Repository->>SQLite: SELECT * FROM initiative_resources ORDER BY updatedAt DESC
    SQLite-->>Repository: Rows
    Repository-->>Service: Array of entities
    Service-->>Controller: Array of resources
    Controller-->>MCP Server: 200 OK + array
    MCP Server-->>Claude: Formatted JSON array
    Claude->>Claude: Parse and present to user
```

## Database Configuration

### SQLite Setup with Separate Dev and Test Databases

#### 1. Database File Structure

**Development Database**: Persistent file on disk

- **Location**: `data/initiative_resources_dev.db`
- **Purpose**: Development environment with persisted data across restarts
- **Storage**: On-disk file in `data/` directory

**Test Database**: In-memory or temporary file

- **Location**: `:memory:` (recommended) or `data/initiative_resources_test.db`
- **Purpose**: Test environment with clean state for each test run
- **Storage**: In-memory for fastest test execution

**Advantages of SQLite**:

- No Docker containers or port management needed
- Simple file-based storage with ACID compliance
- Zero configuration for developers
- Excellent for development and testing
- Easy to reset (just delete the file)

#### 2. Environment Variables

**File**: `.env` (development)

```env
# Development Database (SQLite file)
DATABASE_URL=sqlite:data/initiative_resources_dev.db

# Test Database (in-memory SQLite)
DATABASE_TEST_URL=sqlite::memory:
```

**File**: `.env.example` (template)

```env
# Development Database (SQLite file)
DATABASE_URL=sqlite:data/initiative_resources_dev.db

# Test Database (in-memory SQLite)
DATABASE_TEST_URL=sqlite::memory:
```

**Note**: No Docker or external database servers required for SQLite.

#### 3. TypeORM Configuration

**File**: `apps/principal-architect-service/src/config/database.config.ts`

```typescript
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { InitiativeResource } from '../initiative-resources/entities/initiative-resource.entity';

export const getDatabaseConfig = (): TypeOrmModuleOptions => {
  const isTest = process.env.NODE_ENV === 'test';
  const databaseUrl = isTest
    ? process.env.DATABASE_TEST_URL
    : process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      `Missing database configuration: ${
        isTest ? 'DATABASE_TEST_URL' : 'DATABASE_URL'
      }`
    );
  }

  // Parse SQLite URL format: sqlite:path/to/db.db or sqlite::memory:
  const dbPath = databaseUrl.replace('sqlite:', '');

  return {
    type: 'sqlite',
    database: dbPath,
    entities: [InitiativeResource],
    synchronize: true, // Auto-create tables (dev/test only)
    logging: process.env.NODE_ENV === 'development',
    dropSchema: isTest, // Clean test database on each run
  };
};
```

**Configuration Features**:

- Environment-based database selection (dev vs test)
- Auto-synchronize schema in dev/test (migrations for production)
- Drop schema for test isolation
- Logging enabled in development only
- No connection pooling configuration needed (SQLite handles this internally)

#### 4. Module Integration

**File**: `apps/principal-architect-service/src/initiative-resources/initiative-resources.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InitiativeResource } from './entities/initiative-resource.entity';
import { InitiativeResourcesController } from './controllers/initiative-resources.controller';
import { InitiativeResourcesService } from './services/initiative-resources.service';

@Module({
  imports: [TypeOrmModule.forFeature([InitiativeResource])],
  controllers: [InitiativeResourcesController],
  providers: [InitiativeResourcesService],
  exports: [InitiativeResourcesService],
})
export class InitiativeResourcesModule {}
```

**File**: `apps/principal-architect-service/src/app.module.ts` (update)

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config/database.config';
import { InitiativeResourcesModule } from './initiative-resources/initiative-resources.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(getDatabaseConfig()),
    InitiativeResourcesModule,
    // ... other modules
  ],
})
export class AppModule {}
```

#### 5. Package Dependencies

**Add to `package.json`**:

```json
{
  "dependencies": {
    "typeorm": "^0.3.17",
    "@nestjs/typeorm": "^10.0.0",
    "sqlite3": "^5.1.6"
  }
}
```

**Note**: Use `sqlite3` package instead of `mysql2` for SQLite support.

#### 6. Test Configuration

**Best Practices for Test Database**:

1. **Isolation**: Each test suite gets a clean database (via `dropSchema: true`)
2. **Speed**: In-memory database (`:memory:`) provides fastest test execution
3. **No Port Conflicts**: No external services means no port management
4. **CI/CD**: Works seamlessly in any CI environment without Docker

**Example Test Setup**:

```typescript
// test-setup.ts
beforeAll(async () => {
  // SQLite in-memory database is ready immediately
  // No need to wait for external services
});

afterEach(async () => {
  // Optional: Clear data between tests if dropSchema is not used
  await clearDatabase();
});
```

#### 7. Database Schema

**Table**: `initiative_resources`

| Column      | Type         | Constraints                         |
| ----------- | ------------ | ----------------------------------- |
| id          | VARCHAR(36)  | PRIMARY KEY                         |
| name        | VARCHAR(255) | NOT NULL                            |
| description | TEXT         | NULL                                |
| createdAt   | DATETIME     | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updatedAt   | DATETIME     | NOT NULL, AUTO UPDATE               |

**Indexes**:

- Primary key on `id` (UUID)
- Index on `updatedAt` for list query performance

#### 8. Data Directory Setup

**Directory Structure**:

```
principal-architect-service/
├── data/
│   ├── initiative_resources_dev.db (created automatically)
│   └── .gitignore (ignore *.db files)
```

**Create `.gitignore` entry for data directory**:

```gitignore
# Ignore SQLite database files
data/*.db
data/*.db-journal
data/*.db-shm
data/*.db-wal
```

**Ensure data directory exists**:

```bash
mkdir -p data
```

TypeORM will automatically create the database file on first run.

## Technology Decisions

### 1. Storage Approach

**Decision**: SQLite database with TypeORM for persistence
**Rationale**:

- Strategic move towards database-backed persistence without operational complexity
- Supports future scaling and complex queries
- Separate dev and test databases using file paths (no port management)
- Built-in transaction support and data integrity
- Zero configuration - no Docker containers or external services needed
- Excellent for development and testing environments
- Simple migration path: can switch to MySQL/PostgreSQL in production if needed

**Migration Strategy**: This introduces SQLite/TypeORM to the codebase as a foundation for migrating other resources from file-based storage.

### 2. Validation Strategy

**Decision**: JSON schema validation with JsonSchemaValidationPipe
**Rationale**:

- Consistent with other resources in the system
- Declarative schema in separate JSON file
- Validation at both REST and MCP layers
- Clear error messages for validation failures

### 3. Update Semantics

**Decision**: PATCH with partial updates
**Rationale**:

- RESTful best practice for partial modifications
- Allows updating only name or only description
- Reduces payload size
- Matches initiative-releases pattern

### 4. MCP Tool Naming

**Decision**: Use `initiative_resource` prefix (singular)
**Rationale**:

- Consistent with existing tool naming (e.g., `initiative_release`)
- Clear and unambiguous
- Matches REST endpoint naming convention

### 5. No Delete Tool in MCP

**Decision**: Omit delete tool from MCP interface
**Rationale**:

- Delete is available via REST API for administrative use
- Reduces risk of accidental deletions from conversational interface
- Follows principle of least privilege for AI interactions

### 6. Claude Desktop Data Wrapper Handling

**Decision**: Parse stringified "data" field in MCP tools
**Rationale**:

- Claude Desktop sometimes wraps payloads in stringified "data" field
- Existing tools handle this (see initiative-releases pattern)
- Improves reliability of MCP integration

### 7. SQLite vs MySQL

**Decision**: Use SQLite instead of MySQL for MVP
**Rationale**:

- **Simplicity**: No Docker containers or database servers to manage
- **Developer Experience**: Zero configuration, just works
- **Testing**: In-memory mode provides fastest test execution
- **Portability**: Database is a single file, easy to backup/restore
- **Migration Path**: TypeORM abstracts database, can switch to MySQL/PostgreSQL later
- **Production**: Can deploy with SQLite for low-traffic applications, or migrate to PostgreSQL/MySQL if needed

**Trade-offs**:

- SQLite has some limitations for high-concurrency writes (not a concern for MVP)
- No network access to database (appropriate for this architecture)
- Limited to single server (can migrate to client-server DB later if needed)

## Test Strategy

### E2E Testing Approach

Following the established E2E testing standards:

**Test Stack**:

- TypeScript/Jest for unit and integration tests
- Cucumber for BDD scenarios (if E2E suite exists)
- SQLite in-memory database for tests
- NestJS TestingModule for controller/service tests

**Test Environment**:

```typescript
TestingModule.forRoot({
  providers: [
    InitiativeResourcesController,
    InitiativeResourcesService,
    InitiativeResourcesStorageService,
  ],
});
```

**Test Scenarios**:

1. **Happy Path CRUD Cycle**

   - Create resource with name only
   - Create resource with name and description
   - List all resources (sorted by updatedAt DESC)
   - Get resource by ID
   - Update name only
   - Update description only
   - Update both fields
   - Delete resource

2. **Validation Testing**

   - Create without name (400 error)
   - Create with empty name (400 error)
   - Update with empty name (400 error)
   - Get non-existent ID (404 error)
   - Update non-existent ID (404 error)
   - Delete non-existent ID (404 error)

3. **MCP Tool Testing**
   - Create via MCP tool
   - List via MCP tool
   - Get via MCP tool
   - Update via MCP tool
   - Handle Claude Desktop data wrapper
   - Validate error responses

**Test Data Management**:

- Use in-memory SQLite database (`:memory:`)
- `dropSchema: true` cleans database between test runs
- TypeORM fixtures for consistent test data
- Transaction rollback for test isolation

**Test Files**:

```
initiative-resources/
├── controllers/
│   └── initiative-resources.controller.spec.ts
├── services/
│   └── initiative-resources.service.spec.ts
├── entities/
│   └── initiative-resource.entity.spec.ts
└── e2e/
    └── initiative-resources.e2e.spec.ts
```

## Implementation Considerations

### Performance

- SQLite with proper indexes handles thousands of resources efficiently
- `updatedAt` index optimizes list query sorting
- In-memory test database provides fastest test execution
- Response time targets: <200ms reads, <500ms writes

### Security

- Input validation via JSON schema prevents injection attacks
- TypeORM parameterized queries prevent SQL injection
- No authentication in MVP (to be added later)
- UUIDs prevent ID enumeration attacks
- Database file permissions control access (file system level)

### Maintainability

- Clear separation: Controller → Service → TypeORM Repository
- Single responsibility principle throughout
- Consistent error handling with NestJS exceptions
- Strongly-typed entities and DTOs
- Database schema managed by TypeORM decorators

### Scalability Considerations

- SQLite handles moderate production-scale data efficiently (thousands of records)
- Index on `updatedAt` optimizes common queries
- Future enhancements easily added:
  - Migrate to PostgreSQL/MySQL for high-concurrency needs
  - Add indexes for new query patterns
  - Implement caching layer if needed
  - Database abstraction via TypeORM makes migration straightforward
  - Migrate other resources to same pattern

## File Structure

```
apps/principal-architect-service/src/
├── config/
│   └── database.config.ts (new)
├── initiative-resources/
│   ├── controllers/
│   │   └── initiative-resources.controller.ts
│   ├── services/
│   │   └── initiative-resources.service.ts
│   ├── entities/
│   │   └── initiative-resource.entity.ts (new)
│   ├── dto/
│   │   └── create-initiative-resource.dto.ts
│   └── initiative-resources.module.ts
└── app.module.ts (updated for TypeORM)

apps/principal-architect-mcp/src/
└── tools/
    ├── index.ts (updated)
    └── initiative-resources.tools.ts (new)

schemas/
└── initiative-resources.schema.json (new)

data/
├── initiative_resources_dev.db (created at runtime)
└── .gitignore (ignore *.db files)

.env (updated with DATABASE_URL)
.env.example (updated with DATABASE_URL template)
```

## Module Configuration

### NestJS Module

```typescript
@Module({
  imports: [TypeOrmModule.forFeature([InitiativeResource])],
  controllers: [InitiativeResourcesController],
  providers: [InitiativeResourcesService],
  exports: [InitiativeResourcesService],
})
export class InitiativeResourcesModule {}
```

**Note**: TypeORM repository is automatically provided by `TypeOrmModule.forFeature()`

### MCP Tool Registration

```typescript
// In tools/index.ts
import {
  initiativeResourcesTools,
  handleInitiativeResourcesToolCall,
} from './initiative-resources.tools.js';

export const tools = [
  ...initiativeReleasesTools,
  ...initiativeResourcesTools, // Add here (alphabetical order)
  ...otherTools,
];

// In tool call handler
if (name.startsWith('initiative_resource')) {
  return handleInitiativeResourcesToolCall(name, args);
}
```

## Success Criteria

1. **Database Setup**: SQLite dev and test databases configured and working
2. **TypeORM Integration**: Entities, repositories, and module configuration working
3. **Functional**: All 4 CRUD operations working end-to-end (create, list, get, update, delete)
4. **REST API**: All 5 endpoints working with correct status codes
5. **MCP Tools**: All 4 MCP tools successfully proxy to REST API
6. **Validation**: Schema validation enforced at both layers
7. **Error Handling**: Clear, actionable error messages for all failure scenarios
8. **Testing**: Comprehensive test coverage with in-memory test database
9. **Performance**: Meets NFR targets (<200ms reads, <500ms writes)

## Future Migration Path for Other Resources

This implementation establishes the pattern for migrating other file-based resources to SQLite:

1. **Reuse Infrastructure**: Use existing SQLite database config pattern
2. **Follow Entity Pattern**: Create TypeORM entities similar to InitiativeResource
3. **Update Services**: Replace file-based storage services with TypeORM repositories
4. **Keep API Unchanged**: Controller and MCP tool layers remain the same
5. **Database Organization**: Add entities to same database file or create separate database files per resource
6. **Data Migration**: Create scripts to migrate JSON files to database tables

**Benefits of this approach**:

- Established TypeORM patterns to follow
- Proven database configuration with dev/test separation
- Consistent architecture across all resources
- Minimal refactoring required for each migration
- Easy transition to PostgreSQL/MySQL if needed in production
