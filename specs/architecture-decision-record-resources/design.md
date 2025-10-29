# Architecture Design Document

## Executive Summary

Design for Architecture Decision Record (ADR) Resources feature that enables creation, storage, retrieval, and management of ADRs through MCP server tools with comprehensive template support for architectural governance. Following established patterns from technology-selection and initiative resources.

## Architecture Approach

### Pattern Selection

**Repository Pattern with Service Layer** - Following established codebase patterns from technology-selection-resource and initiative-resource implementations.

**Rationale:**

- Consistent with existing resource implementations (technology selections, initiatives)
- Leverages TypeORM for database abstraction
- Supports both SQLite and PostgreSQL seamlessly
- Provides clean separation between data access and business logic
- Enables easy testing with repository mocking

### Technology Stack

- **Framework:** NestJS (existing pattern)
- **ORM:** TypeORM with support for SQLite/PostgreSQL
- **Validation:** JSON Schema (resource-schemas library)
- **MCP Integration:** @modelcontextprotocol/sdk with custom tools
- **Testing:** Jest + Supertest for E2E with real databases

## Component Architecture

```mermaid
graph TB
    subgraph "MCP Server Layer"
        MCPTools[ADR MCP Tools]
        MCPHandler[Tool Handler]
    end

    subgraph "API Layer"
        Controller[ADRs Controller]
        Service[ADRs Service]
        ValidationPipe[Validation Pipe]
    end

    subgraph "Data Layer"
        Entity[ADR Entity]
        Repository[ADR Repository]
        Database[(Database)]
    end

    subgraph "Shared Libraries"
        Schemas[ADR Schemas]
        DTOs[ADR DTOs]
        Enums[Status Enums]
    end

    MCPTools --> MCPHandler
    MCPHandler --> Controller
    Controller --> ValidationPipe
    ValidationPipe --> Service
    Service --> Repository
    Repository --> Entity
    Entity --> Database

    Controller --> DTOs
    Service --> DTOs
    MCPTools --> Schemas
    Entity --> Enums
```

## Sequence Diagram - Create ADR Flow

```mermaid
sequenceDiagram
    participant Claude as Claude AI
    participant MCP as MCP Server
    participant API as ADRs API
    participant Service as ADRs Service
    participant DB as Database

    Claude->>MCP: create_adr tool call
    MCP->>MCP: Validate against schema
    MCP->>API: POST /architecture-decision-records
    API->>API: Validate DTO
    API->>Service: create(dto)
    Service->>Service: Generate ADR-YYYY-NNN ID
    Service->>Service: Validate template compliance
    Service->>DB: Save ADR entity
    DB-->>Service: ADR saved
    Service-->>API: Return ADR
    API-->>MCP: JSON response
    MCP-->>Claude: ADR created response
```

## Data Models

### ADR Entity

```typescript
// apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.ts
@Entity('architecture_decision_records')
export class ArchitectureDecisionRecord {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  @Index()
  adrId!: string; // ADR-YYYY-NNN format

  @Column({ type: 'varchar', length: 255, unique: true })
  @Index()
  title!: string;

  @Column({ type: 'varchar', enum: ADRStatus })
  @Index()
  status!: ADRStatus;

  // Template Sections (stored as JSON)
  @Column({ type: 'simple-json' })
  overview!: ADROverview;

  @Column({ type: 'simple-json' })
  problemStatement!: ADRProblemStatement;

  @Column({ type: 'simple-json' })
  options!: ADROption[];

  @Column({ type: 'simple-json' })
  decisionOutcome!: ADRDecisionOutcome;

  @Column({ type: 'simple-json', nullable: true })
  arbReview!: ADRARBReview | null;

  @Column({ type: 'simple-json', nullable: true })
  implementationPlan!: ADRImplementationPlan | null;

  // Metadata
  @Column({ type: 'varchar', length: 100 })
  owner!: string;

  @Column({ type: 'date' })
  decisionDate!: Date;

  @Column({ type: 'uuid', nullable: true })
  supersededBy!: string | null;

  @Column({ type: 'simple-json' })
  tags!: string[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt!: Date;
}
```

### Supporting Interfaces

```typescript
// Enums
enum ADRStatus {
  DRAFT = 'draft',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUPERSEDED = 'superseded',
}

// Template Section Interfaces
interface ADROverview {
  description: string;
  stakeholders: string[];
  impactedSystems: string[];
  relatedADRs?: string[];
}

interface ADRProblemStatement {
  problem: string;
  businessContext: string;
  technicalContext: string;
  constraints: string[];
  assumptions: string[];
}

interface ADROption {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  risks: string[];
  estimatedEffort: string;
  evaluationScore?: number;
}

interface ADRDecisionOutcome {
  chosenOption: string;
  rationale: string;
  consequences: string[];
  tradeoffs: string[];
  migrationStrategy?: string;
}

interface ADRARBReview {
  reviewDate: Date;
  reviewers: string[];
  decision: 'approved' | 'rejected' | 'deferred';
  comments: string;
  conditions?: string[];
}

interface ADRImplementationPlan {
  phases: Array<{
    name: string;
    description: string;
    duration: string;
    dependencies: string[];
  }>;
  risks: Array<{
    risk: string;
    mitigation: string;
  }>;
  successCriteria: string[];
}
```

## API Design

### Endpoints

#### Create ADR

```typescript
POST / architecture - decision - records;
Request: CreateADRDto;
Response: ArchitectureDecisionRecord;

// Validates template compliance
// Generates unique ADR-YYYY-NNN identifier
// Sets initial "draft" status
```

#### List ADRs

```typescript
GET /architecture-decision-records
Query Params:
  - status?: ADRStatus
  - owner?: string
  - year?: number
  - tags?: string[]
Response: ArchitectureDecisionRecord[]
```

#### Get Single ADR

```typescript
GET /architecture-decision-records/:id
Response: ArchitectureDecisionRecord
```

#### Update ADR

```typescript
PATCH /architecture-decision-records/:id
Request: UpdateADRDto
Response: ArchitectureDecisionRecord

// Validates status transitions
// Validates template compliance
// Tracks modification history
```

#### Search ADRs

```typescript
GET /architecture-decision-records/search
Query Params:
  - keyword: string
  - dateFrom?: Date
  - dateTo?: Date
Response: Array<{
  adr: ArchitectureDecisionRecord;
  relevanceScore: number;
  snippet?: { field: string; text: string };
}>
```

### DTOs

```typescript
// libs/resource-schemas/src/lib/adr-schemas.ts
export const minimalADRCreateSchema = {
  type: 'object',
  required: [
    'title',
    'overview',
    'problemStatement',
    'options',
    'decisionOutcome',
    'owner',
  ],
  properties: {
    title: {
      type: 'string',
      minLength: 10,
      maxLength: 255,
    },
    overview: {
      type: 'object',
      required: ['description', 'stakeholders', 'impactedSystems'],
      properties: {
        description: { type: 'string', minLength: 50 },
        stakeholders: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
        },
        impactedSystems: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
        },
      },
    },
    problemStatement: {
      type: 'object',
      required: [
        'problem',
        'businessContext',
        'technicalContext',
        'constraints',
        'assumptions',
      ],
      properties: {
        problem: { type: 'string', minLength: 50 },
        businessContext: { type: 'string', minLength: 30 },
        technicalContext: { type: 'string', minLength: 30 },
        constraints: {
          type: 'array',
          items: { type: 'string' },
        },
        assumptions: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    },
    options: {
      type: 'array',
      minItems: 2,
      items: {
        type: 'object',
        required: [
          'name',
          'description',
          'pros',
          'cons',
          'risks',
          'estimatedEffort',
        ],
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          pros: { type: 'array', items: { type: 'string' } },
          cons: { type: 'array', items: { type: 'string' } },
          risks: { type: 'array', items: { type: 'string' } },
          estimatedEffort: { type: 'string' },
        },
      },
    },
    decisionOutcome: {
      type: 'object',
      required: ['chosenOption', 'rationale', 'consequences', 'tradeoffs'],
      properties: {
        chosenOption: { type: 'string' },
        rationale: { type: 'string', minLength: 100 },
        consequences: { type: 'array', items: { type: 'string' } },
        tradeoffs: { type: 'array', items: { type: 'string' } },
      },
    },
    owner: {
      type: 'string',
      minLength: 3,
      maxLength: 100,
    },
    decisionDate: {
      type: 'string',
      format: 'date',
    },
    tags: {
      type: 'array',
      items: { type: 'string' },
    },
  },
};
```

## MCP Tools Integration

### Tool Definitions

```typescript
// product-initiatives-mcp/src/tools/adrs.tools.ts
export const adrTools: McpToolDefinition[] = [
  {
    name: 'create_adr',
    description: 'Create a new Architecture Decision Record',
    inputSchema: minimalADRCreateSchema,
  },
  {
    name: 'list_adrs',
    description: 'List all ADRs with optional filtering',
    inputSchema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['draft', 'under_review', 'approved', 'rejected', 'superseded'],
        },
        owner: { type: 'string' },
        year: { type: 'number' },
      },
    },
  },
  {
    name: 'get_adr',
    description: 'Get a specific ADR by ID',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string' },
      },
    },
  },
  {
    name: 'update_adr',
    description: 'Update an existing ADR',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string' },
        // ... partial update fields
      },
    },
  },
  {
    name: 'search_adrs',
    description: 'Search ADRs by keyword',
    inputSchema: {
      type: 'object',
      required: ['keyword'],
      properties: {
        keyword: { type: 'string' },
        dateFrom: { type: 'string', format: 'date' },
        dateTo: { type: 'string', format: 'date' },
      },
    },
  },
];
```

## Service Layer

```typescript
// apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.ts
@Injectable()
export class ADRsService {
  constructor(
    @InjectRepository(ArchitectureDecisionRecord)
    private readonly repository: Repository<ArchitectureDecisionRecord>
  ) {}

  async create(dto: CreateADRDto): Promise<ArchitectureDecisionRecord> {
    // Validate template compliance
    this.validateTemplateCompliance(dto);

    // Generate ADR ID
    const adrId = await this.generateADRId();

    // Create entity
    const adr = this.repository.create({
      ...dto,
      adrId,
      status: ADRStatus.DRAFT,
      decisionDate: dto.decisionDate || new Date(),
    });

    return this.repository.save(adr);
  }

  async update(
    id: string,
    dto: UpdateADRDto
  ): Promise<ArchitectureDecisionRecord> {
    const adr = await this.findOne(id);

    // Validate status transition
    if (dto.status) {
      this.validateStatusTransition(adr.status, dto.status);
    }

    // Validate template if content changed
    if (
      dto.overview ||
      dto.problemStatement ||
      dto.options ||
      dto.decisionOutcome
    ) {
      this.validateTemplateCompliance({ ...adr, ...dto });
    }

    Object.assign(adr, dto);
    return this.repository.save(adr);
  }

  async search(
    keyword: string,
    dateFrom?: Date,
    dateTo?: Date
  ): Promise<SearchResult[]> {
    const qb = this.repository.createQueryBuilder('adr');

    // Full-text search across multiple fields
    qb.where(
      '(adr.title LIKE :keyword OR adr.overview LIKE :keyword OR adr.problemStatement LIKE :keyword)',
      { keyword: `%${keyword}%` }
    );

    if (dateFrom) {
      qb.andWhere('adr.decisionDate >= :dateFrom', { dateFrom });
    }

    if (dateTo) {
      qb.andWhere('adr.decisionDate <= :dateTo', { dateTo });
    }

    const results = await qb.getMany();

    // Calculate relevance scores and snippets
    return this.calculateRelevanceScores(results, keyword);
  }

  private async generateADRId(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.repository.count({
      where: {
        adrId: Like(`ADR-${year}-%`),
      },
    });

    const number = String(count + 1).padStart(3, '0');
    return `ADR-${year}-${number}`;
  }

  private validateStatusTransition(current: ADRStatus, next: ADRStatus): void {
    const validTransitions: Record<ADRStatus, ADRStatus[]> = {
      [ADRStatus.DRAFT]: [ADRStatus.UNDER_REVIEW],
      [ADRStatus.UNDER_REVIEW]: [
        ADRStatus.APPROVED,
        ADRStatus.REJECTED,
        ADRStatus.DRAFT,
      ],
      [ADRStatus.APPROVED]: [ADRStatus.SUPERSEDED],
      [ADRStatus.REJECTED]: [ADRStatus.DRAFT],
      [ADRStatus.SUPERSEDED]: [],
    };

    if (!validTransitions[current].includes(next)) {
      throw new BadRequestException(
        `Invalid status transition from ${current} to ${next}`
      );
    }
  }

  private validateTemplateCompliance(
    adr: Partial<ArchitectureDecisionRecord>
  ): void {
    // Validate required sections
    if (!adr.overview?.description || adr.overview.description.length < 50) {
      throw new BadRequestException(
        'Overview description must be at least 50 characters'
      );
    }

    if (!adr.options || adr.options.length < 2) {
      throw new BadRequestException(
        'At least 2 alternative options must be provided'
      );
    }

    if (
      !adr.decisionOutcome?.rationale ||
      adr.decisionOutcome.rationale.length < 100
    ) {
      throw new BadRequestException(
        'Decision rationale must be at least 100 characters'
      );
    }
  }
}
```

## Testing Strategy

### E2E Test Scenarios

```typescript
// apps/product-initiatives-api-e2e/src/adrs/adrs.spec.ts
describe('ADR Resources E2E', () => {
  describe('Complete ADR Lifecycle', () => {
    it('should create draft, review, and approve ADR', async () => {
      // 1. Create draft ADR
      const draft = await request(app)
        .post('/architecture-decision-records')
        .send(validADRData)
        .expect(201);

      expect(draft.body.status).toBe('draft');
      expect(draft.body.adrId).toMatch(/ADR-\d{4}-\d{3}/);

      // 2. Update to under review
      const reviewed = await request(app)
        .patch(`/architecture-decision-records/${draft.body.id}`)
        .send({ status: 'under_review' })
        .expect(200);

      // 3. Approve ADR
      const approved = await request(app)
        .patch(`/architecture-decision-records/${draft.body.id}`)
        .send({
          status: 'approved',
          arbReview: validARBReview,
        })
        .expect(200);
    });
  });

  describe('Template Validation', () => {
    it('should reject ADR with missing required sections', async () => {
      const invalidData = { ...validADRData };
      delete invalidData.options;

      await request(app)
        .post('/architecture-decision-records')
        .send(invalidData)
        .expect(400)
        .expect(res => {
          expect(res.body.message).toContain('options');
        });
    });

    it('should enforce minimum alternative options', async () => {
      const invalidData = {
        ...validADRData,
        options: [{ name: 'Only Option' /* ... */ }],
      };

      await request(app)
        .post('/architecture-decision-records')
        .send(invalidData)
        .expect(400)
        .expect(res => {
          expect(res.body.message).toContain('2 alternative options');
        });
    });
  });

  describe('Search Functionality', () => {
    it('should find ADRs by keyword with relevance ranking', async () => {
      // Setup test data
      await createTestADRs();

      const results = await request(app)
        .get('/architecture-decision-records/search')
        .query({ keyword: 'microservices' })
        .expect(200);

      expect(results.body).toHaveLength(3);
      expect(results.body[0].relevanceScore).toBeGreaterThan(
        results.body[1].relevanceScore
      );
      expect(results.body[0].snippet).toBeDefined();
    });
  });

  describe('MCP Tool Integration', () => {
    it('should create ADR via MCP tool', async () => {
      const toolResponse = await mcpClient.callTool('create_adr', validADRData);

      expect(toolResponse.content[0].text).toContain('ADR-');

      // Verify in database
      const adr = await request(app)
        .get(
          `/architecture-decision-records/${
            JSON.parse(toolResponse.content[0].text).id
          }`
        )
        .expect(200);
    });
  });
});
```

### Test Environment

```yaml
# docker-compose.test.yml
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: test_adrs
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
    ports:
      - '5432:5432'

  api:
    build: .
    environment:
      DATABASE_URL: postgresql://test:test@postgres:5432/test_adrs
      NODE_ENV: test
    depends_on:
      - postgres

  mcp-server:
    build: ./product-initiatives-mcp
    environment:
      API_URL: http://api:3000
    depends_on:
      - api
```

### Test Data Management

```typescript
// Test fixtures
export const testADRFixtures = {
  draftADR: {
    title: 'Adopt Microservices Architecture',
    overview: {
      /* ... */
    },
    problemStatement: {
      /* ... */
    },
    options: [
      { name: 'Microservices' /* ... */ },
      { name: 'Modular Monolith' /* ... */ },
      { name: 'Serverless' /* ... */ },
    ],
    decisionOutcome: {
      /* ... */
    },
    owner: 'test.architect@example.com',
  },
  // ... more fixtures
};

// Database reset strategy
beforeEach(async () => {
  await connection.query(
    'TRUNCATE TABLE architecture_decision_records CASCADE'
  );
});
```

## Technology Decisions

### Decision: Use simple-json for Template Storage

**Rationale:** Following the established pattern from technology-selection entity which uses simple-json for alternatives array. This provides:

- SQLite compatibility (no native JSON type)
- PostgreSQL compatibility via text column with JSON parsing
- Simpler implementation than jsonb-specific features

### Decision: Generate ADR IDs Server-side

**Rationale:** Ensures uniqueness and sequential numbering within each year. Client cannot control ID generation, preventing conflicts.

### Decision: Implement Relevance Scoring for Search

**Rationale:** Following technology-selection search pattern but enhanced with:

- Field-specific weighting (title matches score higher)
- Snippet extraction for context
- Sortable relevance scores

### Decision: Status Transition Validation in Service Layer

**Rationale:** Business logic for workflow enforcement belongs in service layer, not database constraints. Provides better error messages and flexibility.

## Implementation Phases

### Phase 1: Core Entity and CRUD (MVP)

1. Create ADR entity with basic fields
2. Implement service with create/read/update
3. Add controller endpoints
4. Basic validation

### Phase 2: Template Validation

1. Implement comprehensive schema validation
2. Add template compliance checks
3. Enhanced error messages

### Phase 3: Search and MCP Integration

1. Implement search with relevance scoring
2. Create MCP tool definitions
3. Add tool handlers
4. Integration testing

### Phase 4: Advanced Features

1. Status workflow enforcement
2. ADR relationship tracking
3. Audit logging
4. Performance optimization

## Performance Considerations

- Index on adrId, title, status, updatedAt for query optimization
- Lazy loading of large JSON fields when listing
- Caching frequently accessed ADRs
- Pagination for list endpoints (future enhancement)

## Security Considerations

- Authentication required for all write operations
- Owner-based access control for updates
- Admin override capability for status changes
- Audit trail for compliance

## Migration Strategy

No existing data to migrate. New feature implementation.

## Monitoring and Observability

- Log ADR creation/update events
- Track validation failure rates
- Monitor search query performance
- Alert on high rejection rates
