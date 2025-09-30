# Epic Vertical Slices - Technical Design

## Architecture Overview

This feature follows the established monorepo pattern for feature modules:

1. **Model Library** (`libs/epic-vertical-slices-models`) - Shared TypeScript interfaces
2. **API Module** (`apps/principal-architect-service/src/epic-vertical-slices`) - REST endpoints
3. **MCP Server** (`apps/epic-vertical-slices-mcp`) - Claude AI integration tools

## Component Design

### 1. Model Library (`libs/epic-vertical-slices-models`)

**Purpose**: Provide shared TypeScript types matching the JSON schema

**Exports**:

```typescript
// Main interfaces
export interface EpicVerticalSlicesDocument {
  metadata: InitiativeMetadata;
  epics: EpicSlice[];
  sequencing_rationale?: SequencingRationale;
}

export interface InitiativeMetadata {
  initiative_name: string;
  initiative_id: string;
  total_epics: number;
  target_release?: string;
}

export interface EpicSlice {
  epic_id: string;
  epic_name: string;
  epic_type?: 'user_facing' | 'infrastructure' | 'enabling';
  value_proposition: ValueProposition;
  sequence_rationale: SequenceRationale;
  scope: EpicScope;
  success_metrics: SuccessMetrics;
  dependencies: Dependencies;
  release_strategy?: ReleaseStrategy;
}

// Supporting interfaces for nested structures
export interface ValueProposition {
  /* ... */
}
export interface SequenceRationale {
  /* ... */
}
export interface EpicScope {
  /* ... */
}
export interface SuccessMetrics {
  /* ... */
}
export interface Dependencies {
  /* ... */
}
export interface ReleaseStrategy {
  /* ... */
}
```

**Pattern Source**: Based on `libs/technical-requirements-models`

### 2. API Module

#### 2.1 Controller (`epic-vertical-slices.controller.ts`)

**Endpoints**:

- `POST /epic-vertical-slices` - Create new breakdown
- `GET /epic-vertical-slices` - List all breakdowns
- `GET /epic-vertical-slices/:id` - Get breakdown by ID
- `PATCH /epic-vertical-slices/:id` - Update breakdown
- `DELETE /epic-vertical-slices/:id` - Delete breakdown

**Pattern**: Follows `technical-requirements.controller.ts`

#### 2.2 Service (`epic-vertical-slices.service.ts`)

**Responsibilities**:

- Schema validation using `schemas/epic-vertical-slices.schema.json`
- CRUD operations via storage service
- Error handling and response formatting

**Dependencies**:

- `EpicVerticalSlicesStorageService` - MongoDB operations
- Zod (via dynamic schema loading) - JSON schema validation

#### 2.3 Storage Service (`epic-vertical-slices-storage.service.ts`)

**Responsibilities**:

- MongoDB collection management
- Basic CRUD operations
- ID generation and document structure

**Collection**: `epicVerticalSlices`

**Document Structure**:

```typescript
{
  _id: string;              // MongoDB ObjectId
  metadata: { /* ... */ };  // Initiative metadata
  epics: [ /* ... */ ];     // Array of epic slices
  sequencing_rationale?: { /* ... */ };
  createdAt: Date;
  updatedAt: Date;
}
```

#### 2.4 DTO (`create-epic-vertical-slices.dto.ts`)

**Purpose**: Simple DTO for request validation

**Structure**: Maps to `EpicVerticalSlicesDocument` interface

### 3. MCP Server (`apps/epic-vertical-slices-mcp`)

#### 3.1 Tools (`src/tools.ts`)

**Tools Exposed**:

1. **`create_epic_breakdown`**

   - Input: Full `EpicVerticalSlicesDocument` matching schema
   - Output: Created document with `_id`
   - Validates against JSON schema before API call

2. **`list_epic_breakdowns`**

   - Input: None (future: optional filters)
   - Output: Array of breakdown summaries

3. **`get_epic_breakdown`**
   - Input: `{ id: string }`
   - Output: Full breakdown document

#### 3.2 Schema Integration

**Approach**: Load schema directly from `schemas/epic-vertical-slices.schema.json`

**Validation**: Use Zod or AJV for runtime validation before API calls

#### 3.3 Main Entry (`src/main.ts`)

**Pattern**: Identical to `technical-requirements-mcp/src/main.ts`

- MCP Server setup
- Tool registration
- Error handling

## Data Flow

### Create Flow

```
Claude AI → MCP Tool (create_epic_breakdown)
  → Schema Validation
    → HTTP POST /epic-vertical-slices
      → Controller
        → Service (schema validation)
          → Storage Service
            → MongoDB Insert
              → Response with _id
```

### Read Flow

```
Claude AI → MCP Tool (get_epic_breakdown)
  → HTTP GET /epic-vertical-slices/:id
    → Controller
      → Service
        → Storage Service
          → MongoDB FindOne
            → Response with full document
```

## Design Decisions

### Decision 1: Single Model Library

**Rationale**: Epic vertical slices are self-contained documents, don't need separate client library
**Alternative**: Could create separate client library like technical-requirements-client
**Chosen**: Single models library for simplicity in MVP

### Decision 2: No Confluence Integration

**Rationale**: MVP focuses on storage and AI access, not publishing
**Alternative**: Add publishing like technical-requirements module
**Chosen**: Defer to future iteration after validating core functionality

### Decision 3: Flat Storage Structure

**Rationale**: Each breakdown is independent, no complex relationships
**Alternative**: Normalize epics into separate collection
**Chosen**: Store as single document matching schema structure for simplicity

### Decision 4: Schema-First Validation

**Rationale**: Complex nested structure requires strict validation
**Alternative**: Use class-validator decorators
**Chosen**: Direct JSON schema validation for consistency with source schema

## Dependencies

### Required NX Libraries

- `@nx/js` - For library generation
- `@nx/node` - For MCP app generation

### NPM Packages

- `@nestjs/common`, `@nestjs/core` - Already available
- `mongodb` - Already available
- `@modelcontextprotocol/sdk` - Already available
- `ajv` or `zod` - For schema validation (choose based on existing usage)

### Schema Reference

- `schemas/epic-vertical-slices.schema.json` - Single source of truth

## Testing Strategy

### Unit Tests

- Service validation logic
- Storage CRUD operations
- DTO transformations

### E2E Tests

- API endpoint integration
- MCP tool functionality
- Schema validation edge cases

**Test Pattern**: Follow `apps/principal-architect-service-e2e/src/mcp-complex-schema.e2e.test.ts`

## File Structure

```
principal-architect-service/
├── libs/
│   └── epic-vertical-slices-models/
│       ├── src/
│       │   ├── index.ts
│       │   └── lib/
│       │       └── epic-vertical-slices.interfaces.ts
│       ├── project.json
│       └── tsconfig.json
├── apps/
│   ├── principal-architect-service/
│   │   └── src/
│   │       └── epic-vertical-slices/
│   │           ├── controllers/
│   │           │   └── epic-vertical-slices.controller.ts
│   │           ├── services/
│   │           │   ├── epic-vertical-slices.service.ts
│   │           │   └── epic-vertical-slices-storage.service.ts
│   │           ├── dto/
│   │           │   └── create-epic-vertical-slices.dto.ts
│   │           └── epic-vertical-slices.module.ts
│   └── epic-vertical-slices-mcp/
│       ├── src/
│       │   ├── main.ts
│       │   ├── tools.ts
│       │   └── logger.ts
│       ├── project.json
│       └── package.json
└── schemas/
    └── epic-vertical-slices.schema.json (existing)
```

## Implementation Estimate

**Total Effort**: 1-2 days for MVP

**Breakdown**:

- Model library: 2 hours
- API module: 4 hours
- MCP server: 3 hours
- E2E tests: 2 hours
- Integration & testing: 1 hour
