# Technology Selection Resource - Technical Design

## Executive Summary

Design for a centralized MCP-enabled resource that stores and provides access to technology decisions. Following existing patterns in the monorepo, this implements a TypeORM entity with repository pattern, exposed through MCP tools for querying and management.

## Architecture Overview

```mermaid
graph TB
    subgraph "MCP Server Layer"
        MCP[MCP Server]
        TT[Technology Tools]
        TH[Tool Handlers]
    end

    subgraph "API Layer"
        TC[Technology Controller]
        TS[Technology Service]
    end

    subgraph "Data Layer"
        TR[Technology Repository]
        TE[Technology Entity]
        DB[(PostgreSQL)]
    end

    subgraph "Schema Layer"
        RS[Resource Schema]
        MS[Minimal Create Schema]
        VS[Validation]
    end

    MCP --> TT
    TT --> TH
    TH --> TC
    TC --> TS
    TS --> TR
    TR --> TE
    TE --> DB
    RS --> VS
    MS --> VS
    VS --> TS

    style MCP fill:#e1f5fe
    style DB fill:#fff3e0
    style RS fill:#f3e5f5
```

## Component Design

### 1. Data Model - TechnologySelection Entity

**Location:** `apps/product-initiatives-api/src/technology-selections/entities/technology-selection.entity.ts`

**Purpose:** TypeORM entity representing technology decisions in the database

**Schema:**

```typescript
@Entity('technology_selections')
export class TechnologySelection {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 50 })
  @Index()
  category!: TechnologyCategory; // enum: database, framework, library, tool, service, protocol, language

  @Column({ type: 'varchar', length: 255 })
  @Index()
  name!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  version!: string | null;

  @Column({ type: 'text' }) // min 50 chars enforced in DTO
  rationale!: string;

  @Column({ type: 'jsonb', nullable: true })
  alternatives!: Alternative[] | null; // Array of {name: string, reason: string}

  @Column({ type: 'date' })
  decisionDate!: Date;

  @Column({ type: 'varchar', length: 255 })
  decisionMaker!: string;

  @Column({ type: 'jsonb', nullable: true })
  references!: string[] | null; // Array of URLs

  @Column({ type: 'boolean', default: false })
  isDeprecated!: boolean;

  @Column({ type: 'uuid', nullable: true })
  replacementId!: string | null; // Reference to replacement technology

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt!: Date;

  // Full-text search index on searchable fields
  @Index('idx_technology_search', { synchronize: false })
  searchVector!: any; // tsvector for PostgreSQL full-text search
}
```

### 2. Service Layer - TechnologySelectionsService

**Location:** `apps/product-initiatives-api/src/technology-selections/services/technology-selections.service.ts`

**Purpose:** Business logic for managing technology selections

**Key Methods:**

- `create(dto: CreateTechnologySelectionDto): Promise<TechnologySelection>`
- `findAll(options?: QueryOptions): Promise<TechnologySelection[]>`
- `findByCategory(category: TechnologyCategory): Promise<TechnologySelection[]>`
- `search(keyword: string): Promise<SearchResult[]>`
- `findOne(id: string): Promise<TechnologySelection>`
- `update(id: string, dto: UpdateTechnologySelectionDto): Promise<TechnologySelection>`
- `deprecate(id: string, replacementId: string): Promise<TechnologySelection>`

**Dependencies:**

- TypeORM Repository for database operations
- Implements caching for frequently accessed selections
- Uses PostgreSQL full-text search for keyword queries

### 3. Controller Layer - TechnologySelectionsController

**Location:** `apps/product-initiatives-api/src/technology-selections/controllers/technology-selections.controller.ts`

**Purpose:** REST API endpoints for technology selections

**Endpoints:**

- `POST /api/technology-selections` - Create new selection
- `GET /api/technology-selections` - List all selections
- `GET /api/technology-selections/category/:category` - Filter by category
- `GET /api/technology-selections/search` - Search by keyword
- `GET /api/technology-selections/:id` - Get specific selection
- `PUT /api/technology-selections/:id` - Update selection
- `POST /api/technology-selections/:id/deprecate` - Mark as deprecated

### 4. MCP Integration - Technology Tools

**Location:** `product-initiatives-mcp/src/tools/technology-selections.tools.ts`

**Purpose:** MCP tool definitions for technology selection operations

**Tools:**

```typescript
export const technologySelectionsTools: McpToolDefinition[] = [
  {
    name: 'create_technology_selection',
    description: 'Create a new technology selection entry',
    inputSchema: minimalTechnologySelectionCreateSchema,
  },
  {
    name: 'list_technology_selections',
    description: 'List all technology selections, optionally filtered',
    inputSchema: listTechnologySelectionsSchema,
  },
  {
    name: 'search_technology_selections',
    description: 'Search technology selections by keyword',
    inputSchema: searchTechnologySelectionsSchema,
  },
  {
    name: 'get_technology_selection',
    description: 'Get details of a specific technology selection',
    inputSchema: getTechnologySelectionSchema,
  },
  {
    name: 'update_technology_selection',
    description: 'Update an existing technology selection',
    inputSchema: updateTechnologySelectionSchema,
  },
];
```

### 5. Schema Definitions

**Location:** `libs/resource-schemas/src/lib/technology-selection-schemas.ts`

**Minimal Create Schema:**

```typescript
export const minimalTechnologySelectionCreateSchema = {
  type: 'object',
  required: ['category', 'name', 'rationale', 'decisionDate', 'decisionMaker'],
  properties: {
    category: {
      type: 'string',
      enum: [
        'database',
        'framework',
        'library',
        'tool',
        'service',
        'protocol',
        'language',
      ],
    },
    name: {
      type: 'string',
      maxLength: 255,
    },
    version: {
      type: 'string',
      pattern: '^\\d+\\.\\d+(\\.\\d+)?(-.*)?$', // Semantic versioning
    },
    rationale: {
      type: 'string',
      minLength: 50,
    },
    decisionDate: {
      type: 'string',
      format: 'date',
    },
    decisionMaker: {
      type: 'string',
    },
  },
};
```

## Data Flow

```mermaid
sequenceDiagram
    participant User
    participant MCP as MCP Server
    participant Tool as Technology Tool
    participant API as REST API
    participant Service as Technology Service
    participant DB as PostgreSQL

    User->>MCP: create_technology_selection
    MCP->>Tool: Handle tool call
    Tool->>API: POST /api/technology-selections
    API->>Service: create(dto)
    Service->>DB: INSERT technology_selection
    DB-->>Service: Created entity
    Service-->>API: Technology selection
    API-->>Tool: HTTP 201 response
    Tool-->>MCP: Tool result
    MCP-->>User: Created selection

    User->>MCP: search_technology_selections("postgres")
    MCP->>Tool: Handle search
    Tool->>API: GET /api/technology-selections/search?q=postgres
    API->>Service: search("postgres")
    Service->>DB: Full-text search query
    DB-->>Service: Matching results
    Service-->>API: Formatted results
    API-->>Tool: HTTP 200 response
    Tool-->>MCP: Search results
    MCP-->>User: Matching selections
```

## Database Design

```mermaid
erDiagram
    TECHNOLOGY_SELECTIONS {
        uuid id PK
        varchar category
        varchar name
        varchar version
        text rationale
        jsonb alternatives
        date decisionDate
        varchar decisionMaker
        jsonb references
        boolean isDeprecated
        uuid replacementId FK
        timestamp createdAt
        timestamp updatedAt
    }

    TECHNOLOGY_SELECTIONS ||--o| TECHNOLOGY_SELECTIONS : "replaces"
```

**Indexes:**

- Primary key on `id`
- Index on `category` for category filtering
- Index on `name` for quick lookups
- Index on `updatedAt` for sorting
- Full-text search index on `name`, `rationale`, `alternatives` (PostgreSQL GIN index)

## API Contracts

### Create Technology Selection

**Request:**

```json
POST /api/technology-selections
{
  "category": "database",
  "name": "PostgreSQL",
  "version": "15.3",
  "rationale": "Chosen for its robust feature set, excellent performance, and strong community support. Provides JSONB support for flexible data structures.",
  "alternatives": [
    {"name": "MySQL", "reason": "Less feature-rich for complex queries"},
    {"name": "MongoDB", "reason": "NoSQL not suitable for relational data"}
  ],
  "decisionDate": "2024-10-27",
  "decisionMaker": "Tech Architecture Team",
  "references": [
    "https://www.postgresql.org/docs/",
    "https://confluence.internal/postgres-decision"
  ]
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "category": "database",
  "name": "PostgreSQL",
  "version": "15.3",
  "rationale": "Chosen for its robust feature set...",
  "alternatives": [...],
  "decisionDate": "2024-10-27",
  "decisionMaker": "Tech Architecture Team",
  "references": [...],
  "isDeprecated": false,
  "replacementId": null,
  "createdAt": "2024-10-27T10:00:00Z",
  "updatedAt": "2024-10-27T10:00:00Z"
}
```

### Search Technology Selections

**Request:**

```
GET /api/technology-selections/search?q=postgres&limit=10
```

**Response:**

```json
{
  "results": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "category": "database",
      "name": "PostgreSQL",
      "version": "15.3",
      "snippet": "...PostgreSQL provides excellent performance...",
      "relevance": 0.95,
      "decisionDate": "2024-10-27"
    }
  ],
  "total": 1
}
```

### Error Responses

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "rationale",
      "message": "Rationale must be at least 50 characters"
    }
  ]
}
```

## Technology Decisions

1. **TypeORM with PostgreSQL**: Following existing pattern in the monorepo for entity management
2. **JSONB for flexible fields**: Alternatives and references stored as JSONB for flexibility
3. **PostgreSQL Full-Text Search**: Native FTS for high-performance keyword searching
4. **MCP Tool Generator**: Reusing existing tool generation pattern for consistency
5. **Minimal + Full Schema Pattern**: Start with minimal required fields, enhance with updates

## Testing Strategy

### E2E Tests

**Stack:** Cucumber + Playwright + Docker Compose

**Test Scenarios:**

```gherkin
Feature: Technology Selection Management

  Scenario: Create and query technology selection
    Given the MCP server is running
    When I create a technology selection for "PostgreSQL"
    Then the selection should be stored successfully
    And I should be able to query it by category "database"
    And I should be able to search for it with keyword "postgres"

  Scenario: Search performance with large dataset
    Given 1000 technology selections exist
    When I search for "javascript"
    Then results should return in less than 200ms
    And results should be ranked by relevance
```

**Test Environment:**

```yaml
# docker-compose.test.yml
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: test_db
      POSTGRES_PASSWORD: test

  api:
    build: .
    environment:
      DATABASE_URL: postgresql://postgres:test@postgres:5432/test_db
    depends_on:
      - postgres

  mcp-server:
    build: ./product-initiatives-mcp
    depends_on:
      - api
```

**Test Data Management:**

- Database reset before each scenario
- Fixtures in `test/fixtures/technology-selections.json`
- Cleanup via TypeORM migrations rollback

## Implementation Priority

1. **Phase 1 - Core Data Model**

   - TechnologySelection entity
   - Basic CRUD service methods
   - Database migrations

2. **Phase 2 - API Layer**

   - REST controller
   - DTOs and validation
   - Error handling

3. **Phase 3 - MCP Integration**

   - Tool definitions
   - Schema creation
   - Tool handlers

4. **Phase 4 - Search & Query**

   - Full-text search implementation
   - Category filtering
   - Performance optimization

5. **Phase 5 - Testing**
   - E2E test scenarios
   - Performance tests
   - Test data fixtures

## Performance Considerations

- **Caching**: Implement Redis caching for frequently accessed selections
- **Pagination**: Default limit of 100 results, configurable
- **Indexing**: Strategic indexes on category, name, and search fields
- **Query Optimization**: Use PostgreSQL query planner analysis

## Security Considerations

- **Input Validation**: Schema validation at MCP and API layers
- **SQL Injection**: TypeORM parameterized queries
- **Access Control**: JWT-based authentication (existing pattern)
- **Rate Limiting**: Implement rate limiting on search endpoints
