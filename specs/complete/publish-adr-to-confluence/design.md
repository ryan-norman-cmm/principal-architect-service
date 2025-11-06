# Architecture Design Document

## Executive Summary

Design for publishing Architecture Decision Records (ADRs) to Confluence pages through MCP server tools. Leverages existing confluence-client library and extends ADR entity with confluencePageUrl field to enable manual publication of individual ADRs to designated Confluence documentation pages.

## Architecture Approach

### Pattern Selection

**Service Integration Pattern with MCP Tool Extension** - Following established patterns from technical-requirements Confluence integration.

**Rationale:**

- Reuses existing confluence-client library and patterns
- Minimal changes to ADR entity (single field addition)
- Leverages existing MCP tool infrastructure
- Maintains separation between storage (database) and publication (Confluence)
- Simple manual trigger approach (no automatic sync complexity)

### Technology Stack

- **MCP Tool:** New publish_architecture_decision_record tool
- **Confluence Integration:** Existing confluence-client library
- **Template Engine:** ADR-specific Confluence template
- **Database:** Add confluencePageUrl field to ADR entity
- **Error Handling:** Descriptive errors for missing URLs and API failures

## Component Architecture

```mermaid
graph TB
    subgraph "MCP Server Layer"
        PublishTool[publish_architecture_decision_record Tool]
        ADRHandler[ADR Tool Handler]
    end

    subgraph "API Layer"
        ADRService[ADRs Service]
        ConfluencePublisher[ADR Confluence Publisher]
    end

    subgraph "Confluence Integration"
        ConfluenceService[Confluence Service]
        ADRTemplate[ADR Confluence Template]
        ADRMapper[ADR to Confluence Mapper]
    end

    subgraph "Data Layer"
        ADREntity[ADR Entity + confluencePageUrl]
        ADRRepository[ADR Repository]
        Database[(Database)]
    end

    PublishTool --> ADRHandler
    ADRHandler --> ADRService
    ADRService --> ConfluencePublisher
    ConfluencePublisher --> ConfluenceService
    ConfluenceService --> ADRTemplate
    ConfluenceService --> ADRMapper
    ADRService --> ADRRepository
    ADRRepository --> ADREntity
    ADREntity --> Database
```

## Sequence Diagram - Publish ADR to Confluence

```mermaid
sequenceDiagram
    participant User as User
    participant MCP as MCP Server
    participant Handler as ADR Tool Handler
    participant Service as ADR Service
    participant Publisher as ADR Confluence Publisher
    participant Confluence as Confluence Service
    participant API as Confluence API

    User->>MCP: publish_architecture_decision_record(adrId)
    MCP->>Handler: Handle publish tool call
    Handler->>Service: findOne(adrId)
    Service-->>Handler: ADR data

    alt ADR has confluencePageUrl
        Handler->>Publisher: publishToConfluence(adr)
        Publisher->>Publisher: Validate ADR data
        Publisher->>Publisher: Format with ADR template
        Publisher->>Confluence: updatePage(pageUrl, content)
        Confluence->>API: PUT /content/{pageId}
        API-->>Confluence: Success
        Confluence-->>Publisher: PublishResult
        Publisher-->>Handler: Success response
        Handler-->>MCP: Publication successful
        MCP-->>User: Success confirmation
    else ADR missing confluencePageUrl
        Handler-->>MCP: Error: Missing Confluence URL
        MCP-->>User: Error message
    else Confluence API failure
        Confluence-->>Publisher: API Error
        Publisher-->>Handler: Error details
        Handler-->>MCP: Publication failed
        MCP-->>User: Error with details
    end
```

## Data Models

### Extended ADR Entity

```typescript
// apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.ts
// Add new field to existing entity:

@Column({ type: 'varchar', length: 500, nullable: true })
confluencePageUrl!: string | null;
```

### MCP Tool Schema

```typescript
// product-initiatives-mcp/src/tools/adrs.tools.ts
// Add new tool to existing tools:

{
  name: 'publish_architecture_decision_record',
  description: 'Publish an ADR to its designated Confluence page. Requires the ADR to have a confluencePageUrl field set.',
  inputSchema: {
    type: 'object',
    properties: {
      adrId: {
        type: 'string',
        description: 'The UUID of the ADR to publish'
      }
    },
    required: ['adrId']
  }
}
```

## API Design

### New Components

#### ADR Confluence Publisher Service

```typescript
// apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.ts

interface PublishADRResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

class ADRConfluencePublisherService {
  async publishToConfluence(
    adr: ArchitectureDecisionRecord
  ): Promise<PublishADRResult>;
  private validateADRForPublication(adr: ArchitectureDecisionRecord): string[];
  private extractPageIdFromUrl(confluenceUrl: string): string | null;
}
```

#### ADR Confluence Template

```typescript
// libs/confluence-client/src/lib/templates/adr.template.ts

interface ADRTemplateContext {
  adrId: string;
  title: string;
  status: string;
  overview: ADROverview;
  problemStatement: ADRProblemStatement;
  options: ADROption[];
  decisionOutcome: ADRDecisionOutcome | null;
  arbReview: ADRARBReview | null;
  implementationPlan: ADRImplementationPlan | null;
  tags: string[];
  decisionDate: string;
  updatedAt: string;
}

class ADRTemplate {
  static generate(context: ADRTemplateContext): string;
  static generateTitle(context: ADRTemplateContext): string;
}
```

#### ADR to Confluence Mapper

```typescript
// libs/confluence-client/src/lib/mappers/adr-to-confluence.mapper.ts

class ADRToConfluenceMapper {
  static mapToTemplateContext(
    adr: ArchitectureDecisionRecord
  ): ADRTemplateContext;
  static validateADR(adr: ArchitectureDecisionRecord): string[];
}
```

### MCP Tool Handler Update

```typescript
// product-initiatives-mcp/src/tools/adrs.tools.ts

case 'publish_architecture_decision_record': {
  const { adrId } = args;

  // Fetch ADR
  const response = await apiClient.get(`/architecture-decision-records/${adrId}`);
  const adr = response.data;

  // Check for Confluence URL
  if (!adr.confluencePageUrl) {
    return {
      success: false,
      error: 'ADR does not have a Confluence page URL configured'
    };
  }

  // Publish to Confluence
  const publishResponse = await apiClient.post(
    `/architecture-decision-records/${adrId}/publish-confluence`
  );

  return publishResponse.data;
}
```

## Technology Decisions

### Decision 1: Reuse Existing Confluence Client Library

**Choice:** Leverage libs/confluence-client instead of creating new integration
**Rationale:**

- Library already handles authentication, API calls, and error handling
- Follows DRY principle and existing technical-requirements pattern
- Reduces implementation time and maintenance burden

### Decision 2: Store Confluence URL in ADR Entity

**Choice:** Add confluencePageUrl field to ADR entity
**Rationale:**

- Simple persistence approach
- Allows flexible assignment of ADRs to pages
- No complex mapping tables needed for MVP
- Easy to query and update

### Decision 3: Manual Publication Only

**Choice:** Require explicit tool invocation for publishing
**Rationale:**

- Simpler than automatic sync on status changes
- Gives architects control over when to publish
- Avoids race conditions and partial updates
- Matches requirements for manual trigger

### Decision 4: Complete Page Replacement

**Choice:** Replace entire Confluence page content on publish
**Rationale:**

- Simpler than incremental updates
- Ensures Confluence always matches database state
- No complex diff/merge logic needed
- Clear mental model for users

## Error Handling Strategy

### Error Categories

1. **Missing Confluence URL**

   - Check before any Confluence operations
   - Return clear message: "ADR does not have a Confluence page URL configured"
   - HTTP Status: 400 Bad Request

2. **Confluence API Failures**

   - Network errors: "Failed to connect to Confluence: [details]"
   - Authentication errors: "Confluence authentication failed: [details]"
   - Page not found: "Confluence page not found at URL: [url]"
   - Permission errors: "Insufficient permissions to update Confluence page"
   - HTTP Status: 502 Bad Gateway or appropriate error code

3. **Data Validation Failures**
   - Missing required fields: "ADR missing required fields for publication: [fields]"
   - Invalid format: "ADR content validation failed: [details]"
   - HTTP Status: 422 Unprocessable Entity

## Test Strategy

### E2E Test Scenarios

```typescript
// apps/product-initiatives-api-e2e/src/adr-confluence-publish.e2e.test.ts

describe('ADR Confluence Publishing', () => {
  // Test 1: Successful publication
  it('should publish ADR to Confluence page', async () => {
    // Given: ADR with valid confluencePageUrl
    // When: publish_architecture_decision_record invoked
    // Then: Content published, success response
  });

  // Test 2: Missing URL handling
  it('should return error for ADR without Confluence URL', async () => {
    // Given: ADR without confluencePageUrl
    // When: publish attempted
    // Then: Error response with clear message
  });

  // Test 3: API failure handling
  it('should handle Confluence API failures gracefully', async () => {
    // Given: ADR with URL, but Confluence returns error
    // When: publish attempted
    // Then: Descriptive error with status code
  });
});
```

### Test Environment Setup

```yaml
# docker-compose.test.yml addition
services:
  confluence-mock:
    image: mockserver/mockserver:latest
    ports:
      - '8090:1080'
    environment:
      MOCKSERVER_INITIALIZATION_JSON_PATH: /config/confluence-mocks.json
    volumes:
      - ./test/mocks/confluence:/config
```

## Implementation Phases

### Phase 1: Database & Entity Update

- Add confluencePageUrl field to ADR entity
- Create migration for existing database
- Update ADR DTOs and schemas

### Phase 2: Confluence Integration Components

- Create ADR Confluence template
- Implement ADR to Confluence mapper
- Add ADR publisher service

### Phase 3: MCP Tool Implementation

- Add publish_architecture_decision_record tool
- Implement tool handler logic
- Wire up to ADR service

### Phase 4: Testing & Validation

- E2E tests with mocked Confluence
- Integration tests for publisher service
- Manual testing with real Confluence instance

## Success Metrics

- ✅ ADR content successfully published to Confluence pages
- ✅ Complete content transfer without data loss
- ✅ Clear error messages for all failure scenarios
- ✅ Publication completed within 5 seconds
- ✅ Zero impact on existing ADR operations

## Security Considerations

- Confluence credentials stored in environment variables
- No sensitive ADR data exposed in error messages
- Validate Confluence URLs to prevent SSRF attacks
- Use existing authentication for MCP tool access
- Audit logging for all publication attempts
