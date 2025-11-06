# Technical Design Specification

## Feature Overview

**Feature Name:** Product Requirements Publish to Confluence
**Purpose:** Enable publishing of product requirements documents from SQLite database to Confluence using the comprehensive template format, following the established ADR publishing pattern
**Design Approach:** Service-based architecture with inline ADF mapping for simplified maintenance and reduced abstraction

## Architecture Diagram

```mermaid
graph TB
    subgraph "API Layer"
        Controller[ProductRequirementsController<br/>POST /:id/publish-to-confluence]
    end

    subgraph "Service Layer"
        PRService[ProductRequirementsService<br/>publishToConfluence]
        Publisher[ProductRequirementsConfluencePublisher<br/>Service with Inline ADF Mapping]
    end

    subgraph "Infrastructure"
        ConfluenceService[ConfluenceService<br/>updatePage]
        ADFBuilder[ADFBuilder<br/>Document Construction]
    end

    subgraph "Data Layer"
        Entity[ProductRequirement<br/>Entity]
        FileStorage[ProductRequirementsFileStorage<br/>JSON Document Access]
        DB[(SQLite<br/>Database)]
    end

    Controller --> PRService
    PRService --> Entity
    PRService --> Publisher
    Entity --> DB
    Publisher --> FileStorage
    Publisher --> ADFBuilder
    Publisher --> ConfluenceService

    style Controller fill:#e1f5e1
    style Publisher fill:#ffe1e1
    style ADFBuilder fill:#e1f5ff
```

## Sequence Diagram

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant PRService as ProductRequirementsService
    participant Publisher as ConfluencePublisher
    participant Confluence as ConfluenceService
    participant DB as Database

    Client->>Controller: POST /product-requirements/{id}/publish-to-confluence
    Note right of Client: Request includes:<br/>- requirement ID<br/>- space key (optional)<br/>- parent page ID (optional)

    Controller->>PRService: publishToConfluence(id, publishOptions)
    PRService->>DB: findOne(id)
    DB-->>PRService: ProductRequirement entity

    alt Requirement not found
        PRService-->>Controller: Error: Not found
        Controller-->>Client: 404 Not Found
    end

    PRService->>Publisher: publishToConfluence(requirement, options)

    Note over Publisher: Validate required fields:<br/>- name<br/>- description<br/>- problem statement

    alt Missing required fields
        Publisher-->>PRService: PublishResult {success: false, error}
        PRService-->>Controller: Error response
        Controller-->>Client: 400 Bad Request
    end

    Note over Publisher: Transform data to ADF inline:<br/>- Map all template sections<br/>- Add placeholders for empty<br/>- Format tables and lists<br/>- Uses private build* methods

    Publisher->>Confluence: updatePage(pageId, content)

    alt Confluence API Success
        Confluence-->>Publisher: Page URL
        Publisher->>DB: Update confluencePageUrl
        Publisher-->>PRService: PublishResult {success: true, pageUrl}
        PRService-->>Controller: Success response
        Controller-->>Client: 200 OK with page URL
    else Confluence API Failure
        Confluence-->>Publisher: Error
        Publisher-->>PRService: PublishResult {success: false, error}
        PRService-->>Controller: Error response
        Controller-->>Client: 500 Internal Server Error
    end
```

## Component Design

### 1. Controller Enhancement

**Component:** `ProductRequirementsController`
**Location:** `/apps/product-initiatives-api/src/product-requirements/product-requirements.controller.ts`
**Purpose:** Expose REST endpoint for publishing requirements to Confluence

**Architectural Decision - Simplified Publishing Flow:**

The implementation uses an **update-only approach** where product requirements must have a `confluencePageUrl` set before publishing. This differs from the initial design that included `PublishOptionsDto` with space key and parent page parameters.

**Rationale:**

- **Simplicity**: Update-only flow reduces complexity by requiring explicit Confluence page URL setup
- **Control**: Forces deliberate page creation and linking, preventing accidental page proliferation
- **Consistency**: Mirrors the ADR publishing pattern which also requires pre-existing page URLs
- **MVP Focus**: Deferred page creation logic to future iteration, focusing on core update functionality

**Implementation Interface:**

```typescript
// Simplified - no PublishOptionsDto needed
// Product requirement must have confluencePageUrl already set

interface PublishResponseDto {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

// New endpoint
@Post(':id/publish-to-confluence')
@HttpCode(HttpStatus.OK)
async publishToConfluence(
  @Param('id') id: string,
  @Body() options?: PublishOptionsDto
): Promise<PublishResponseDto>
```

### 2. Service Layer Enhancement

**Component:** `ProductRequirementsService`
**Location:** `/apps/product-initiatives-api/src/product-requirements/product-requirements.service.ts`
**Purpose:** Orchestrate requirement retrieval and publishing

**Interface:**

```typescript
interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

// New method
async publishToConfluence(
  id: string,
  options?: PublishOptionsDto
): Promise<PublishResult>
```

### 3. Publisher Service (New)

**Component:** `ProductRequirementsConfluencePublisherService`
**Location:** `/apps/product-initiatives-api/src/product-requirements/services/product-requirements-confluence-publisher.service.ts`
**Purpose:** Handle the publishing logic to Confluence

**Interface:**

```typescript
@Injectable()
export class ProductRequirementsConfluencePublisherService {
  constructor(
    @InjectRepository(ProductRequirement)
    private readonly requirementsRepository: Repository<ProductRequirement>,
    private readonly fileStorage: ProductRequirementsFileStorage,
    private readonly confluenceService: ConfluenceService
  ) {}

  async publish(requirementId: string): Promise<PublishResult> {
    // 1. Fetch entity and validate Confluence URL exists
    // 2. Load requirements document from file storage
    // 3. Transform to ADF inline using buildADF()
    // 4. Update existing Confluence page (no title change)
    // 5. Return result
  }

  private buildADF(req: ProductRequirementsDocument): ADFDoc;
  private extractPageIdFromUrl(url: string): string | null;
  // + 12 private build* methods for each document section
}
```

### 4. ADF Mapping (Inline Approach)

**Architectural Decision:** Instead of creating a separate mapper class, ADF mapping is implemented inline within the ProductRequirementsConfluencePublisherService using private `build*` methods. This approach was chosen for:

- **Simplicity**: Fewer abstractions, easier to understand and maintain
- **Cohesion**: Mapping logic stays close to publishing logic
- **Pragmatism**: For a single-purpose publisher, separation provides minimal benefit

**Implementation Pattern:**

The publisher service contains 13 private methods for building different sections:

- `buildADF(req)` - Main orchestrator
- `buildDocumentMetadata(builder, req)` - Metadata header
- `buildSummarySection(builder, req)` - Executive summary
- `buildMissingRequirementsSection(builder, req)` - Open items table
- `buildProblemSolutionSection(builder, req)` - Problem/solution content
- `buildUsersStakeholdersSection(builder, req)` - User roles matrix
- `buildAccessPermissionsSection(builder, req)` - Access matrix
- `buildUIRequirementsSection(builder, req)` - Screen inventory
- `buildWorkflowsSection(builder, req)` - Workflow details
- `buildServicesIntegrationsSection(builder, req)` - Service dependencies
- `buildRequirementsPrioritySection(builder, req)` - MoSCoW prioritization
- `buildRisksDependenciesSection(builder, req)` - Risks/dependencies tables
- `buildAppendixSection(builder, req)` - Glossary/references

Each method uses the ADFBuilder fluent API to construct ADF document nodes:
private buildPrioritySection(priority: RequirementsPriority): BlockNode[];
private buildRisksSection(risks: OpenQuestionsRisks): BlockNode[];
private buildGlossary(appendix: Appendix): BlockNode;
}

````

### 5. Data Model Enhancement

**Component:** `ProductRequirement` Entity
**Location:** `/apps/product-initiatives-api/src/product-requirements/entities/product-requirement.entity.ts`
**Purpose:** Store Confluence page URL reference

**Enhancement:**

```typescript
@Entity('product_requirements')
export class ProductRequirement {
  // ... existing fields ...

  @Column({ type: 'text', nullable: true })
  confluencePageUrl?: string | null;

  @Column({ type: 'text', nullable: true })
  confluenceSpaceKey?: string | null;
}
````

## Data Models

### Request/Response DTOs

```typescript
// Publish Options DTO
export class PublishProductRequirementsDto {
  @IsOptional()
  @IsString()
  spaceKey?: string;

  @IsOptional()
  @IsString()
  parentPageId?: string;

  @IsOptional()
  @IsEnum(['atlas_doc_format', 'wiki'])
  format?: 'atlas_doc_format' | 'wiki';
}

// Extended requirement type with JSON data
export interface ProductRequirementWithData extends ProductRequirement {
  data: ProductRequirementsDocument; // Parsed JSON from file storage
}
```

## API Design

### Endpoint: Publish Product Requirement

**Method:** `POST`
**Path:** `/api/product-requirements/{id}/publish-to-confluence`

**Request Body:**

```json
{
  "spaceKey": "PROD", // Optional, defaults to env variable
  "parentPageId": "12345", // Optional parent page
  "format": "atlas_doc_format" // Optional, defaults to ADF
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "pageUrl": "https://company.atlassian.net/wiki/spaces/PROD/pages/123456/PRD+Feature+Name"
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "error": "Missing required fields: problem_statement"
}
```

**Error Response (404 Not Found):**

```json
{
  "success": false,
  "error": "Product requirement not found"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "success": false,
  "error": "Failed to publish to Confluence: Authentication failed"
}
```

## Template Mapping Strategy

### Section Mappings

| Template Section  | Source Data Field                        | ADF Structure                    |
| ----------------- | ---------------------------------------- | -------------------------------- |
| Document Title    | `PRD: ${name}`                           | H1 Heading                       |
| Summary           | `feature_summary`                        | Panel with subsections           |
| Open Items        | `requirement_open_items[]`               | Table with status badges         |
| Problem Statement | `problem_and_solution.problem_statement` | H2 + Paragraph                   |
| User Roles        | `users_and_stakeholders.roles[]`         | Table with columns               |
| Workflows         | `workflows[]`                            | H3 per workflow + numbered lists |
| UI Requirements   | `ui_requirements.pages_screens[]`        | Nested sections                  |
| Permissions       | `access_permissions.roles[]`             | Matrix table                     |
| Services          | `services_integrations`                  | Two tables (internal/external)   |
| Priority          | `requirements_priority`                  | MoSCoW sections                  |
| Risks             | `open_questions_risks.risks[]`           | Table with probability/impact    |
| Glossary          | `appendix.glossary[]`                    | Definition list                  |

### Placeholder Strategy

For empty sections:

- Display standard placeholder text: _"[Section not yet defined]"_
- Tables show headers with single row: _"No items defined"_
- Lists show single item: _"None specified"_

## Technology Stack

**Using Existing:**

- NestJS framework and decorators
- TypeORM for database operations
- Confluence client library (`@product-initiatives-api/confluence-client`)
- ADF Builder for document construction
- Existing authentication and error handling

**Following Patterns From:**

- ADR Confluence Publisher Service architecture
- Controller endpoint pattern from ADRs module
- Mapper pattern from ADR to ADF/Wiki converters
- Service injection and module configuration

## Test Strategy

### Unit Tests

**Location:** Same folder as implementation files

1. **Controller Tests** (`product-requirements.controller.test.ts`)

   - Endpoint routing and parameter validation
   - Error response formatting
   - Success response structure

2. **Service Tests** (`product-requirements.service.test.ts`)

   - Requirement retrieval and validation
   - Publisher service invocation
   - Error propagation

3. **Publisher Tests** (`product-requirements-confluence-publisher.service.spec.ts`)

   - Field validation logic
   - Confluence API interaction
   - URL extraction and storage

4. **Mapper Tests** (`product-requirements-to-adf.mapper.spec.ts`)
   - Section mapping correctness
   - Placeholder handling
   - Complex data structure transformation

### E2E Tests

**Location:** `/apps/product-initiatives-api-e2e/src/product-requirements-publish.e2e.test.ts`

**Test Environment:**

- Real SQLite database with test data
- Mocked Confluence API responses
- Docker Compose setup (postgres, API service)

**Test Scenarios:**

```cucumber
Feature: Product Requirements Confluence Publishing

  Background:
    Given a running API service
    And a test product requirement in the database
    And mocked Confluence API responses

  Scenario: Successfully publish requirement with complete data
    Given a requirement with all fields populated
    When I POST to /product-requirements/{id}/publish-to-confluence
    Then the response status is 200
    And the response contains a Confluence page URL
    And the requirement entity has confluencePageUrl saved

  Scenario: Handle missing required fields
    Given a requirement with missing problem_statement
    When I POST to /product-requirements/{id}/publish-to-confluence
    Then the response status is 400
    And the error message indicates missing fields

  Scenario: Update existing Confluence page
    Given a requirement with existing confluencePageUrl
    When I POST to /product-requirements/{id}/publish-to-confluence
    Then the existing page is updated (not created)
    And the response status is 200
```

## Implementation Priorities

### Phase 1: Core Publishing (MVP)

1. Basic publisher service with validation
2. Essential mapper (summary, problem, workflows)
3. Controller endpoint
4. Service integration

### Phase 2: Complete Template

1. Full mapper implementation (all sections)
2. Advanced formatting (tables, lists, panels)
3. Placeholder handling

### Phase 3: Enhancement

1. Bulk publishing support (future)
2. Two-way sync capabilities (future)
3. Template customization (future)

## Error Handling

### Validation Errors

- Check required fields before publishing
- Return specific field-level error messages
- HTTP 400 Bad Request

### Confluence API Errors

- Authentication failures → Clear error message
- Network timeouts → Retry logic (3 attempts)
- Rate limiting → Backoff strategy
- HTTP 500/503 for API failures

### Data Errors

- Missing requirement → HTTP 404
- Malformed JSON data → HTTP 422
- Database connection issues → HTTP 503

## Security Considerations

- Use existing Confluence API authentication (environment variables)
- No direct user credentials handling
- Validate and sanitize all input data
- Audit log for publishing activities
- Rate limiting on publish endpoint (10 requests/minute)

## Configuration

### Environment Variables

```env
CONFLUENCE_BASE_URL=https://company.atlassian.net/wiki
CONFLUENCE_API_TOKEN=<encrypted>
CONFLUENCE_USER_EMAIL=service-account@company.com
CONFLUENCE_DEFAULT_SPACE=PROD
```

### Module Configuration

```typescript
// product-requirements.module.ts
@Module({
  imports: [
    TypeOrmModule.forFeature([ProductRequirement]),
    ConfluenceClientModule, // Import existing module
  ],
  providers: [
    ProductRequirementsService,
    ProductRequirementsConfluencePublisherService,
    ProductRequirementsToADFMapper,
  ],
  controllers: [ProductRequirementsController],
})
```

## Performance Optimization

- Lazy load requirement JSON data only when publishing
- Cache Confluence space information (5 minute TTL)
- Parallel processing for multi-section mapping
- Stream large documents to Confluence API
- Connection pooling for database queries

## Monitoring & Observability

- Log publishing attempts with correlation IDs
- Track publishing duration metrics
- Alert on repeated failures (>3 in 5 minutes)
- Dashboard for publishing success rate
- Audit trail of who published what and when

## Migration Strategy

For existing requirements without Confluence URLs:

1. No automatic migration needed
2. First publish creates new page
3. Store URL for future updates
4. Manual linking if pages exist

## Rollback Plan

If issues occur:

1. Feature flag to disable endpoint
2. Revert service deployment
3. Confluence pages remain (manual cleanup if needed)
4. Database changes are backward compatible

## Success Metrics

- **Functional:** All requirements publishable within 10 seconds
- **Quality:** 100% template section coverage
- **Reliability:** <1% publish failure rate
- **Performance:** <5 second average publish time
- **Adoption:** 50% of requirements published in first month
