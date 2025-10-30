# Technical Design Document

## Feature Overview

**Feature Name:** Confluence ADF Format Export
**Description:** Replace Wiki Markup format with ADF (Atlassian Document Format) for type-safe, JSON-based ADR exports to Confluence
**Design Date:** 2025-10-29

## Architecture Approach

### Design Pattern Selection

Following the existing codebase patterns discovered during analysis:

- **Builder Pattern**: Similar to `WikiMarkupBuilder`, create `ADFBuilder` for constructing ADF JSON documents
- **Mapper Pattern**: Similar to `ADRToWikiMarkupMapper`, create `ADRToADFMapper` for data transformation
- **Type-Safe Interfaces**: Define comprehensive TypeScript interfaces for all ADF node types
- **Validator Pattern**: Implement ADF schema validation similar to existing wiki markup validators

### Key Design Decisions

1. **Parallel Implementation**: Keep Wiki Markup support alongside ADF for gradual migration
2. **Type-First Approach**: Define all ADF types before implementation for compile-time safety
3. **Fluent API**: Use builder pattern with method chaining for intuitive ADF construction
4. **Schema Validation**: Validate ADF output against official schema before export

## Component Architecture

```mermaid
graph TB
    subgraph "API Layer"
        ADRController[ADRController]
        PublisherService[ADRConfluencePublisherService]
    end

    subgraph "ADF Components (New)"
        ADFTypes[ADF Type Definitions]
        ADFBuilder[ADFBuilder]
        ADFValidator[ADFValidator]
        ADRToADFMapper[ADRToADFMapper]
    end

    subgraph "Existing Components"
        ADRService[ADRService]
        ConfluenceClient[ConfluenceClient]
        WikiMarkupBuilder[WikiMarkupBuilder<br/>legacy support]
    end

    ADRController --> PublisherService
    PublisherService --> ADRToADFMapper
    PublisherService --> ADRService
    ADRToADFMapper --> ADFBuilder
    ADFBuilder --> ADFTypes
    ADRToADFMapper --> ADFValidator
    ADFValidator --> ADFTypes
    PublisherService --> ConfluenceClient

    style ADFTypes fill:#90EE90
    style ADFBuilder fill:#90EE90
    style ADFValidator fill:#90EE90
    style ADRToADFMapper fill:#90EE90
```

## Component Specifications

### 1. ADF Type Definitions (`/libs/confluence-client/src/lib/adf/types.ts`)

**Purpose:** Type-safe TypeScript interfaces for all ADF node types
**Location:** `libs/confluence-client/src/lib/adf/types.ts`
**Dependencies:** None (foundational types)

**Key Interfaces:**

```typescript
// Root document node
interface ADFDoc {
  type: 'doc';
  version: 1;
  content: ADFBlockNode[];
}

// Block nodes
type ADFBlockNode =
  | ADFParagraph
  | ADFHeading
  | ADFTable
  | ADFPanel
  | ADFCodeBlock
  | ADFBulletList
  | ADFOrderedList;

// Inline nodes
type ADFInlineNode = ADFText | ADFHardBreak | ADFEmoji | ADFStatus;

// Text marks
interface ADFMark {
  type: 'strong' | 'em' | 'code' | 'strike' | 'underline';
  attrs?: Record<string, any>;
}
```

### 2. ADF Builder (`/libs/confluence-client/src/lib/adf/adf.builder.ts`)

**Purpose:** Fluent API for constructing valid ADF documents
**Location:** `libs/confluence-client/src/lib/adf/adf.builder.ts`
**Dependencies:** ADF Type Definitions

**Key Methods:**

- `doc()`: Initialize document
- `paragraph(content)`: Add paragraph node
- `heading(level, content)`: Add heading (1-6)
- `table(builder)`: Add table with builder callback
- `panel(type, content)`: Add panel (info/note/warning/error/success)
- `codeBlock(language, code)`: Add code block with syntax highlighting
- `bulletList(items)`: Add bullet list
- `orderedList(items)`: Add numbered list
- `build()`: Generate final ADF JSON

**Responsibilities:**

- Construct valid ADF node hierarchy
- Apply text formatting marks (bold, italic, code)
- Handle nested content structures
- Ensure proper node relationships
- Generate JSON output

### 3. ADF Validator (`/libs/confluence-client/src/lib/adf/adf.validator.ts`)

**Purpose:** Validate ADF structure against schema before export
**Location:** `libs/confluence-client/src/lib/adf/adf.validator.ts`
**Dependencies:** ADF Types, JSON Schema Validator

**Key Methods:**

- `validate(adf)`: Validate complete ADF document
- `validateNode(node)`: Validate individual node
- `getErrors()`: Return validation errors

**Responsibilities:**

- Schema validation against ADF specification
- Type checking for node attributes
- Content relationship validation
- Clear error messaging for invalid structures

### 4. ADR to ADF Mapper (`/libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`)

**Purpose:** Transform ADR data model to ADF format
**Location:** `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`
**Dependencies:** ADFBuilder, ADFValidator, ADR Models

**Key Methods:**

- `mapToADF(adr)`: Main transformation method
- `generateTitle(adr)`: Format ADR title
- `addMetadataTable(adr)`: Convert metadata to ADF table
- `addProblemStatement(adr)`: Transform problem section
- `addOptions(adr)`: Convert options with benefits/risks
- `addEvaluationCriteria(adr)`: Create evaluation table
- `addDecision(adr)`: Format decision outcome
- `addImplementationPlan(adr)`: Convert milestones table

**Responsibilities:**

- Transform ADR sections to ADF nodes
- Maintain visual hierarchy
- Apply consistent formatting
- Handle missing/optional sections
- Generate valid ADF JSON output

### 5. Updated Publisher Service

**Purpose:** Extended to support ADF format alongside Wiki Markup
**Location:** `apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.ts`
**Dependencies:** ADRToADFMapper, ConfluenceClient

**Modified Methods:**

```typescript
async publishToConfluence(adr, format: 'wiki' | 'adf' = 'adf') {
  if (format === 'adf') {
    const adfContent = this.adrToAdfMapper.mapToADF(adr);
    return this.confluenceClient.createOrUpdatePage({
      format: 'storage',
      value: JSON.stringify(adfContent)
    });
  } else {
    // Existing wiki markup logic
  }
}
```

## Data Models

### ADF Document Structure

```typescript
interface ADFDocument {
  type: 'doc';
  version: 1;
  content: ADFBlockNode[];
}

interface ADFParagraph {
  type: 'paragraph';
  content?: ADFInlineNode[];
}

interface ADFHeading {
  type: 'heading';
  attrs: {
    level: 1 | 2 | 3 | 4 | 5 | 6;
  };
  content?: ADFInlineNode[];
}

interface ADFTable {
  type: 'table';
  attrs?: {
    isNumberColumnEnabled?: boolean;
    layout?: 'default' | 'wide' | 'full-width';
  };
  content: ADFTableRow[];
}

interface ADFPanel {
  type: 'panel';
  attrs: {
    panelType: 'info' | 'note' | 'warning' | 'error' | 'success';
  };
  content: ADFBlockNode[];
}

interface ADFCodeBlock {
  type: 'codeBlock';
  attrs?: {
    language?: string;
  };
  content?: ADFText[];
}
```

## API Contracts

### Export Endpoint Enhancement

```typescript
POST /api/architecture-decision-records/{id}/export

Request Body:
{
  "format": "adf" | "wiki",  // Default: "adf"
  "destination": "confluence",
  "options": {
    "spaceKey": string,
    "parentPageId"?: string
  }
}

Response:
{
  "success": boolean,
  "pageId": string,
  "pageUrl": string,
  "format": "adf" | "wiki",
  "errors"?: string[]
}
```

### ADF Generation Endpoint (New)

```typescript
POST /api/architecture-decision-records/{id}/generate-adf

Response:
{
  "adf": ADFDocument,
  "valid": boolean,
  "validationErrors"?: string[]
}
```

## Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant API as ADR API
    participant Mapper as ADRToADFMapper
    participant Builder as ADFBuilder
    participant Validator as ADFValidator
    participant Confluence as Confluence API

    User->>API: Export ADR to Confluence (ADF format)
    API->>API: Fetch ADR data
    API->>Mapper: mapToADF(adr)

    loop For each ADR section
        Mapper->>Builder: Add ADF nodes
        Builder->>Builder: Construct node hierarchy
    end

    Mapper->>Builder: build()
    Builder->>Mapper: Return ADF JSON

    Mapper->>Validator: validate(adf)
    Validator->>Validator: Check schema compliance

    alt Validation Success
        Validator->>Mapper: Valid
        Mapper->>API: Return ADF content
        API->>Confluence: Create/Update page with ADF
        Confluence->>API: Page created/updated
        API->>User: Export successful
    else Validation Failed
        Validator->>Mapper: Validation errors
        Mapper->>API: Return errors
        API->>User: Export failed with errors
    end
```

## Technology Decisions

### 1. Parallel Format Support

**Decision:** Maintain both Wiki Markup and ADF exporters
**Rationale:** Allows gradual migration without breaking existing integrations. Users can choose format based on Confluence version and preferences.

### 2. Builder Pattern for ADF

**Decision:** Use fluent builder pattern similar to WikiMarkupBuilder
**Rationale:** Consistent with existing codebase patterns, provides intuitive API for complex document construction, ensures valid node hierarchy.

### 3. TypeScript-First Approach

**Decision:** Define comprehensive TypeScript interfaces for all ADF nodes
**Rationale:** Compile-time type safety prevents runtime errors, improves developer experience with IDE support, self-documenting code.

### 4. Schema Validation

**Decision:** Validate against ADF schema before export
**Rationale:** Prevents malformed content reaching Confluence API, provides clear error messages for debugging, ensures compatibility.

## Testing Strategy

### Unit Tests

**Location:** Same folders as implementation files

- `adf.builder.spec.ts`: Test node construction and JSON generation
- `adf.validator.spec.ts`: Test schema validation logic
- `adr-to-adf.mapper.spec.ts`: Test ADR transformation logic

### E2E Tests

**Using:** Cucumber, Playwright, Docker Compose
**Test Environment:**

- PostgreSQL for ADR data
- ADR API service
- Mock Confluence API for validation
- Real Confluence sandbox for integration

**Test Scenarios:**

```gherkin
Feature: ADF Format Export

Scenario: Export simple ADR to ADF
  Given an ADR exists with basic content
  When I export the ADR in ADF format
  Then valid ADF JSON is generated
  And the document passes schema validation

Scenario: Export complex ADR with all sections
  Given an ADR exists with tables, panels, and code blocks
  When I export the ADR in ADF format
  Then all sections are properly converted to ADF nodes
  And special formatting is preserved

Scenario: Validate malformed ADF prevention
  Given an ADR with invalid characters
  When I attempt to export in ADF format
  Then the content is sanitized
  And validation prevents export of malformed JSON
```

### Test Data Management

- Fixture files with sample ADRs in `/test/fixtures/adrs/`
- Expected ADF output in `/test/fixtures/expected-adf/`
- Database reset between test runs
- No mocking of internal services

## Implementation Plan Summary

### Phase 1: Type Definitions and Builder (2 days)

- Create ADF type definitions
- Implement ADFBuilder with core nodes
- Unit tests for builder

### Phase 2: Mapper Implementation (3 days)

- Create ADRToADFMapper
- Implement section transformations
- Handle all ADR data fields

### Phase 3: Validation and Integration (2 days)

- Implement ADFValidator
- Integrate with publisher service
- Add format selection logic

### Phase 4: Testing and Documentation (2 days)

- Complete unit tests
- E2E test scenarios
- API documentation updates

## Success Criteria

- ✅ All ADR exports generate valid ADF JSON
- ✅ 100% schema validation pass rate
- ✅ Content fully editable in Confluence WYSIWYG
- ✅ Export performance < 500ms (95th percentile)
- ✅ Zero malformed content errors from Confluence API
