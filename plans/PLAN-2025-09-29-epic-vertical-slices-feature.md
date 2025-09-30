# Implementation Plan: Epic Vertical Slices Feature

**Date**: 2025-09-29
**Project**: Principal Architect Service
**Feature**: Epic Vertical Slices CRUD and MCP Integration
**Lead**: Technical Implementation Team
**Timeline**: 1-2 days (MVP)

## Problem Statement & Context

### Current State Analysis

The principal-architect-service currently provides functionality for:

1. Technical Requirements management
2. Business Rule Documents management
3. Product Requirements management

However, there is no capability to manage **epic vertical slice breakdowns** - a critical artifact for initiative planning that breaks down large initiatives into deliverable epic-sized increments optimized for learning and value delivery.

### Key Problems Identified

- **Missing Planning Artifact**: No way to store or manage epic vertical slice breakdowns
- **Limited AI Integration**: Claude AI cannot help with epic planning and sequencing
- **Manual Process**: Teams must manage epic breakdowns in external tools
- **Lack of Structure**: No standardized format for epic breakdown documentation
- **No Schema Validation**: Risk of inconsistent epic planning artifacts

### Business Impact

- Initiative planning lacks structured tooling support
- Teams cannot leverage AI assistance for epic sequencing and planning
- Risk of incomplete or inconsistent epic breakdowns
- Reduced planning efficiency and quality

### Existing Schema Reference

A comprehensive JSON schema already exists at `/schemas/epic-vertical-slices.schema.json` that defines:

- Initiative metadata with tracking identifiers
- Epic slice structure with value propositions
- Sequencing rationale and priority scoring
- Success metrics and learning objectives
- Dependencies and release strategies

## Requirements Analysis

### Functional Requirements

**FR-1: Epic Vertical Slices CRUD Operations**

- System shall provide REST API endpoints for creating, reading, updating, and deleting epic vertical slices
- System shall store epic breakdowns in MongoDB collection "epicVerticalSlices"
- System shall validate all data against the epic-vertical-slices JSON schema
- System shall return appropriate HTTP status codes for each operation

**FR-2: MCP Tool Integration**

- System shall expose MCP tools for Claude AI integration
- System shall provide `create_epic_breakdown` tool for creating new breakdowns
- System shall provide `list_epic_breakdowns` tool for listing all breakdowns
- System shall provide `get_epic_breakdown` tool for retrieving specific breakdowns
- All MCP tools shall validate inputs against the JSON schema

**FR-3: Schema Validation**

- System shall validate all create and update requests against epic-vertical-slices.schema.json
- System shall return detailed validation errors for invalid requests
- System shall enforce required fields, data types, and constraints
- System shall validate nested structures (epics, metrics, dependencies)

**FR-4: Data Integrity**

- System shall generate unique IDs for all epic breakdown documents
- System shall track creation and update timestamps
- System shall handle concurrent access safely
- System shall support partial updates via PATCH operations

### Non-Functional Requirements

**NFR-1: Pattern Consistency**

- Implementation shall follow established patterns from technical-requirements module
- Models library shall match technical-requirements-models pattern
- API controller shall match technical-requirements.controller.ts pattern
- Service layer shall match technical-requirements.service.ts pattern
- Storage layer shall match technical-requirements-storage.service.ts pattern
- MCP server shall match technical-requirements-mcp pattern

**NFR-2: MVP Scope Constraints**

- Implementation shall include ONLY core CRUD and MCP functionality
- Implementation shall NOT include versioning, audit trails, or soft deletes
- Implementation shall NOT include publishing to external systems
- Implementation shall NOT include complex querying beyond basic CRUD
- Implementation shall NOT include real-time collaboration features

**NFR-3: Code Quality**

- All TypeScript code shall compile without errors
- All code shall pass ESLint validation
- Test coverage shall be >80% for new code
- E2E tests shall validate both API and MCP functionality

**NFR-4: Performance**

- API endpoints shall respond within 500ms for normal operations
- MongoDB operations shall be optimized with proper indexing
- Schema validation shall not significantly impact response times

### Technical Compliance Requirements

**TC-1: TypeScript Type Safety**

- All interfaces shall be strongly typed
- All function signatures shall have explicit return types
- No use of `any` type except in error handling

**TC-2: NestJS Best Practices**

- Controllers shall use proper decorators (@Controller, @Get, @Post, etc.)
- Services shall use dependency injection
- Modules shall be properly configured with providers and imports

**TC-3: MongoDB Best Practices**

- Use file-based storage following established pattern
- Proper error handling for storage operations
- Consistent document structure with timestamps

**TC-4: MCP Integration Standards**

- MCP server shall use @modelcontextprotocol/sdk
- Tools shall follow MCP tool specification format
- Error handling shall return structured error responses

## Solution Design

### Architecture Overview

This feature follows the established monorepo pattern:

```
libs/epic-vertical-slices-models/          # Shared TypeScript interfaces
apps/principal-architect-service/src/
  epic-vertical-slices/                    # API module
    controllers/                           # REST endpoints
    services/                              # Business logic + storage
    dto/                                   # Request DTOs
    epic-vertical-slices.module.ts        # NestJS module
apps/epic-vertical-slices-mcp/            # MCP server for Claude AI
apps/principal-architect-service-e2e/     # E2E tests
```

### Component Design

#### 1. Model Library (`libs/epic-vertical-slices-models`)

**Purpose**: Provide shared TypeScript types matching the JSON schema

**Key Interfaces**:

```typescript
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
export interface SequencingRationale {
  /* ... */
}
```

**Pattern Reference**: Based on `libs/technical-requirements-models`

#### 2. Storage Service (`epic-vertical-slices-storage.service.ts`)

**Purpose**: Handle file-based MongoDB CRUD operations

**Key Methods**:

- `create(doc)` - Insert new document with generated ID and timestamps
- `findAll()` - List all documents sorted by updatedAt
- `findById(id)` - Get single document by ID
- `update(id, doc)` - Update existing document
- `delete(id)` - Delete document

**Storage Location**: `/tmp/epic-vertical-slices/`

**Document Structure**:

```typescript
{
  id: string;                             // UUID
  metadata: InitiativeMetadata;
  epics: EpicSlice[];
  sequencing_rationale?: SequencingRationale;
  createdAt: Date;
  updatedAt: Date;
}
```

**Pattern Reference**: Based on `technical-requirements-storage.service.ts` (file-based storage)

#### 3. Business Logic Service (`epic-vertical-slices.service.ts`)

**Purpose**: Business logic, validation, and storage coordination

**Key Methods**:

- `create(dto)` - Validate schema and create
- `findAll()` - List all breakdowns
- `findOne(id)` - Get by ID with error handling
- `update(id, dto)` - Validate and update
- `remove(id)` - Delete with validation

**Validation Strategy**: Direct schema validation (no complex validation in MVP)

**Error Handling**: NotFoundException for missing resources

**Pattern Reference**: Based on `technical-requirements.service.ts`

#### 4. Controller (`epic-vertical-slices.controller.ts`)

**REST Endpoints**:

- `POST /epic-vertical-slices` - Create breakdown (201 Created)
- `GET /epic-vertical-slices` - List all breakdowns (200 OK)
- `GET /epic-vertical-slices/:id` - Get breakdown (200 OK / 404 Not Found)
- `PATCH /epic-vertical-slices/:id` - Update breakdown (200 OK / 404 Not Found)
- `DELETE /epic-vertical-slices/:id` - Delete breakdown (204 No Content / 404 Not Found)

**Pattern Reference**: Based on `technical-requirements.controller.ts`

#### 5. DTO (`create-epic-vertical-slices.dto.ts`)

**Purpose**: Request validation and type safety

**Structure**: Maps directly to `EpicVerticalSlicesDocument` interface

#### 6. MCP Server (`apps/epic-vertical-slices-mcp`)

**MCP Tools**:

1. **`create_epic_breakdown`**

   - Input: Full `EpicVerticalSlicesDocument` structure
   - Validation: Against epic-vertical-slices.schema.json
   - API Call: POST /epic-vertical-slices
   - Output: Created document with ID

2. **`list_epic_breakdowns`**

   - Input: None (MVP - no filtering)
   - API Call: GET /epic-vertical-slices
   - Output: Array of breakdown summaries

3. **`get_epic_breakdown`**
   - Input: `{ id: string }`
   - API Call: GET /epic-vertical-slices/:id
   - Output: Full breakdown document

**Schema Integration**: Load schema from `schemas/epic-vertical-slices.schema.json`

**Pattern Reference**: Based on `technical-requirements-mcp`

### Data Flow

#### Create Flow

```
Claude AI → MCP Tool (create_epic_breakdown)
  → HTTP POST /epic-vertical-slices
    → Controller.create()
      → Service.create()
        → StorageService.create()
          → File System Write
            → Response with ID and timestamps
```

#### Read Flow

```
Claude AI → MCP Tool (get_epic_breakdown)
  → HTTP GET /epic-vertical-slices/:id
    → Controller.findOne()
      → Service.findOne()
        → StorageService.findById()
          → File System Read
            → Response with full document
```

### Design Decisions

**Decision 1: File-Based Storage (Following Established Pattern)**

- **Rationale**: Consistency with existing technical-requirements module
- **Alternative**: MongoDB with connection pooling
- **Chosen**: File-based storage for MVP consistency and simplicity

**Decision 2: No Schema Validation Library**

- **Rationale**: Follow existing pattern of no validation in storage layer
- **Alternative**: Add AJV or Zod validation
- **Chosen**: Defer validation to future iteration, trust schema structure for MVP

**Decision 3: Minimal MCP Tools**

- **Rationale**: MVP focuses on core CRUD operations only
- **Alternative**: Add search, filter, and publishing tools
- **Chosen**: Three core tools (create, list, get) for MVP

**Decision 4: No Confluence Integration**

- **Rationale**: MVP scope constraint
- **Alternative**: Add publishing like technical-requirements
- **Chosen**: Defer to future iteration

**Decision 5: Flat Storage Structure**

- **Rationale**: Each breakdown is independent, no complex relationships
- **Alternative**: Normalize epics into separate collection
- **Chosen**: Store as single document matching schema for MVP simplicity

### Risk Assessment

**Risk 1: Complex Schema Validation**

- **Impact**: Medium
- **Probability**: Low
- **Mitigation**: Schema already exists and is well-defined; follow existing patterns

**Risk 2: File Storage Scalability**

- **Impact**: Low (MVP)
- **Probability**: Medium (long-term)
- **Mitigation**: Consistent with other modules; can migrate to MongoDB later

**Risk 3: Pattern Deviation**

- **Impact**: High
- **Probability**: Low
- **Mitigation**: Strict adherence to reference patterns; code review

## Test-Driven Development Plan

### Unit Tests

**Storage Service Tests** (not required for MVP, following existing pattern):

- Create operation stores file correctly
- FindAll returns sorted documents
- FindById handles missing documents
- Update preserves ID and updates timestamp
- Delete handles non-existent documents

**Service Tests** (not required for MVP, following existing pattern):

- Create delegates to storage
- FindOne throws NotFoundException
- Update validates existence
- Remove validates existence

### Integration Tests

**API Endpoint Tests** (covered by E2E):

- POST creates document and returns 201
- GET / lists all documents
- GET /:id returns document or 404
- PATCH updates document or 404
- DELETE removes document and returns 204

### E2E Tests

**MCP Complex Schema E2E Tests** (`epic-vertical-slices.e2e.test.ts`):

**Test Suite 1: MCP Tool create_epic_breakdown**

- ✅ Create simple epic breakdown via MCP tool
- ✅ Create complex epic breakdown with all fields via MCP tool
- ✅ Validate required fields enforcement
- ✅ Validate epic_id pattern enforcement
- ✅ Validate enum values (epic_type, measurement_frequency, status)
- ✅ Handle validation errors gracefully

**Test Suite 2: MCP Tool get_epic_breakdown**

- ✅ Create complex breakdown for retrieval
- ✅ Retrieve breakdown via MCP tool
- ✅ Verify all nested structures present
- ✅ Handle not found errors (404)

**Test Suite 3: MCP Tool list_epic_breakdowns**

- ✅ Create multiple breakdowns
- ✅ List all breakdowns via MCP tool
- ✅ Verify all documents returned
- ✅ Verify sorting by updatedAt

**Test Suite 4: MCP Tool Error Handling**

- ✅ Handle unknown tool gracefully
- ✅ Handle missing required parameters
- ✅ Handle network errors

**Test Suite 5: API Endpoint Validation**

- ✅ POST /epic-vertical-slices creates document
- ✅ GET /epic-vertical-slices lists documents
- ✅ GET /epic-vertical-slices/:id returns document
- ✅ PATCH /epic-vertical-slices/:id updates document
- ✅ DELETE /epic-vertical-slices/:id deletes document

**Test Suite 6: Complex Schema Edge Cases**

- ✅ Handle maximum field lengths
- ✅ Handle all valid enum combinations
- ✅ Handle deeply nested structures
- ✅ Handle optional fields

**Pattern Reference**: Based on `mcp-complex-schema.e2e.test.ts`

### Test Coverage Goals

- E2E Test Coverage: 100% of user-facing functionality
- API Endpoints: 100% coverage
- MCP Tools: 100% coverage
- Error Paths: 100% coverage

## Implementation Timeline

### Phase 1: Foundation (2 hours)

**Task 1.1: Create Model Library**

- Generate NX library: `npx nx g @nx/js:library epic-vertical-slices-models`
- Create TypeScript interfaces mapping to schema
- Export all interfaces from index.ts
- Build and verify library

**Task 1.2: Create API Module Structure**

- Create directory structure under `apps/principal-architect-service/src/epic-vertical-slices/`
- Create module file with NestJS configuration
- Register module in app.module.ts

**Acceptance Criteria**:

- ✅ Library builds without errors
- ✅ Module registers in app without errors
- ✅ TypeScript types available for import

### Phase 2: Storage Layer (2 hours)

**Task 2.1: Implement Storage Service**

- Create `epic-vertical-slices-storage.service.ts`
- Implement CRUD operations following technical-requirements-storage pattern
- Add proper error handling
- Use collection directory `/tmp/epic-vertical-slices/`

**Acceptance Criteria**:

- ✅ All CRUD methods implemented
- ✅ Proper file-based storage with timestamps
- ✅ Error handling for missing documents
- ✅ Follows established storage patterns

### Phase 3: Business Logic Layer (2 hours)

**Task 3.1: Implement Service**

- Create `epic-vertical-slices.service.ts`
- Implement business methods wrapping storage
- Add NotFoundException handling
- Follow technical-requirements.service pattern

**Task 3.2: Create DTO**

- Create `create-epic-vertical-slices.dto.ts`
- Map to EpicVerticalSlicesDocument interface

**Acceptance Criteria**:

- ✅ Service methods delegate to storage
- ✅ Proper error handling and validation
- ✅ DTO structure matches interface

### Phase 4: API Controller (1.5 hours)

**Task 4.1: Implement Controller**

- Create `epic-vertical-slices.controller.ts`
- Implement all 5 REST endpoints
- Add proper HTTP status codes
- Follow technical-requirements.controller pattern

**Acceptance Criteria**:

- ✅ All endpoints implemented
- ✅ Proper HTTP status codes
- ✅ Controller uses service for all operations

### Phase 5: MCP Server (2 hours)

**Task 5.1: Generate MCP Application**

- Generate NX app: `npx nx g @nx/node:application epic-vertical-slices-mcp`
- Install MCP SDK dependencies

**Task 5.2: Implement MCP Tools**

- Create `src/tools.ts` with 3 tool definitions
- Load schema from `schemas/epic-vertical-slices.schema.json`
- Implement tool handlers calling API endpoints
- Create `src/main.ts` following technical-requirements-mcp pattern
- Create `src/logger.ts` for logging

**Acceptance Criteria**:

- ✅ MCP server starts without errors
- ✅ All 3 tools registered
- ✅ Tools make correct API calls
- ✅ Schema validation active

### Phase 6: E2E Tests (2 hours)

**Task 6.1: Write E2E Tests**

- Create `apps/principal-architect-service-e2e/src/epic-vertical-slices.e2e.test.ts`
- Follow pattern from `mcp-complex-schema.e2e.test.ts`
- Write tests for API endpoints
- Write tests for MCP tools
- Write tests for schema validation
- Write tests for error handling

**Task 6.2: Run and Validate**

- Run E2E tests: `npx nx test principal-architect-service-e2e`
- Fix any failing tests
- Verify test coverage

**Acceptance Criteria**:

- ✅ All E2E tests pass
- ✅ Tests cover happy paths and error cases
- ✅ Schema validation tested
- ✅ Test coverage >80%

### Phase 7: Integration & Quality (1 hour)

**Task 7.1: Build Validation**

- Run TypeScript build: `npx nx run-many -t build`
- Fix any compilation errors

**Task 7.2: Lint Validation**

- Run ESLint: `npx nx run-many -t lint`
- Fix any linting errors

**Task 7.3: Final Testing**

- Run all tests: `npx nx run-many -t test`
- Verify all tests pass

**Acceptance Criteria**:

- ✅ All builds succeed
- ✅ All linting passes
- ✅ All tests pass

## Success Metrics

### Business Metrics

**BM-1: Feature Completeness**

- ✅ All 7 implementation tasks completed
- ✅ All 5 API endpoints functional
- ✅ All 3 MCP tools functional
- ✅ Schema validation active

**BM-2: Quality Metrics**

- ✅ All E2E tests passing
- ✅ Zero TypeScript compilation errors
- ✅ Zero ESLint violations
- ✅ Test coverage >80%

**BM-3: Pattern Consistency**

- ✅ Model library follows technical-requirements-models pattern
- ✅ API module follows technical-requirements pattern
- ✅ MCP server follows technical-requirements-mcp pattern
- ✅ E2E tests follow mcp-complex-schema pattern

### Technical Metrics

**TM-1: API Performance**

- All endpoints respond within 500ms
- File storage operations complete successfully
- Error handling provides clear messages

**TM-2: MCP Integration**

- MCP server starts without errors
- All tools callable from Claude AI
- Schema validation prevents invalid data

**TM-3: Code Quality**

- TypeScript strict mode compliance
- No use of `any` type (except error handling)
- Proper dependency injection
- Consistent naming conventions

### Healthcare-Specific Metrics

Not applicable for this MVP - this is an internal planning tool

## Acceptance Criteria

### Functional Acceptance Criteria

**AC-1: Model Library Created**

- ✅ New NX library `epic-vertical-slices-models` exists
- ✅ Library exports TypeScript interfaces matching schema structure
- ✅ Library follows same pattern as `technical-requirements-models`
- ✅ Library builds without errors

**AC-2: API Controller Implemented**

- ✅ Controller at `apps/principal-architect-service/src/epic-vertical-slices/controllers/epic-vertical-slices.controller.ts`
- ✅ Endpoints: POST /, GET /, GET /:id, PATCH /:id, DELETE /:id
- ✅ Controller follows same pattern as `technical-requirements.controller.ts`
- ✅ Proper HTTP status codes for each operation

**AC-3: Service Layer Implemented**

- ✅ Service at `apps/principal-architect-service/src/epic-vertical-slices/services/epic-vertical-slices.service.ts`
- ✅ Service handles CRUD operations via storage service
- ✅ Service follows same pattern as `technical-requirements.service.ts`
- ✅ Proper error handling with NotFoundException

**AC-4: Storage Layer Implemented**

- ✅ Storage service at `apps/principal-architect-service/src/epic-vertical-slices/services/epic-vertical-slices-storage.service.ts`
- ✅ File-based storage in `/tmp/epic-vertical-slices/`
- ✅ All CRUD operations functional
- ✅ Follows same pattern as `technical-requirements-storage.service.ts`

**AC-5: MCP Tools Created**

- ✅ MCP app at `apps/epic-vertical-slices-mcp/`
- ✅ Tools: `create_epic_breakdown`, `list_epic_breakdowns`, `get_epic_breakdown`
- ✅ MCP integration follows same pattern as `technical-requirements-mcp`
- ✅ Schema loaded from `schemas/epic-vertical-slices.schema.json`

**AC-6: E2E Tests Pass**

- ✅ E2E tests for API endpoints
- ✅ E2E tests for MCP tools
- ✅ All tests validate schema compliance
- ✅ Error handling tests pass

### Quality Acceptance Criteria

**QAC-1: Code Quality**

- ✅ TypeScript builds without errors
- ✅ ESLint passes without warnings
- ✅ All tests pass
- ✅ Test coverage >80%

**QAC-2: Pattern Consistency**

- ✅ All code follows established patterns
- ✅ Naming conventions consistent
- ✅ Module structure matches existing modules
- ✅ No deviation from reference implementations

**QAC-3: Documentation**

- ✅ All public methods have TSDoc comments
- ✅ Complex logic has inline comments
- ✅ README updated if needed

### Go-Live Criteria

**GLC-1: All Acceptance Criteria Met**

- All functional and quality acceptance criteria satisfied

**GLC-2: E2E Tests Passing**

- All E2E tests pass in clean environment
- No flaky tests

**GLC-3: Build Pipeline Success**

- Build succeeds: `npx nx run-many -t build`
- Lint succeeds: `npx nx run-many -t lint`
- Tests succeed: `npx nx run-many -t test`

## Out of Scope for MVP

Explicitly excluded from this implementation:

- ❌ Version history for epic breakdowns
- ❌ Soft deletes
- ❌ Audit trails
- ❌ Advanced querying (search, filtering beyond basic CRUD)
- ❌ Publishing to external systems (Jira, Confluence)
- ❌ Real-time collaboration features
- ❌ Epic progress tracking/metrics dashboards
- ❌ Complex validation with AJV or Zod
- ❌ MongoDB connection pooling
- ❌ Caching layer
- ❌ Rate limiting
- ❌ Authentication/Authorization
- ❌ WebSocket support
- ❌ GraphQL API
- ❌ Batch operations
- ❌ Export functionality

## Dependencies

### Required NX Libraries

- `@nx/js` - For library generation (already available)
- `@nx/node` - For MCP app generation (already available)

### NPM Packages

- `@nestjs/common`, `@nestjs/core` - Already available
- `@modelcontextprotocol/sdk` - Already available
- `axios` - Already available (for MCP tool HTTP calls)
- `uuid` - Already available (for ID generation)

### Schema Reference

- `schemas/epic-vertical-slices.schema.json` - Single source of truth (already exists)

### Pattern References

- `libs/technical-requirements-models` - Model library pattern
- `apps/principal-architect-service/src/technical-requirements` - API module pattern
- `apps/technical-requirements-mcp` - MCP server pattern
- `apps/principal-architect-service-e2e/src/mcp-complex-schema.e2e.test.ts` - E2E test pattern

## Implementation Tasks (Sequential)

### Task 1: Create Model Library (2 hours)

1. Generate NX library
2. Create TypeScript interfaces
3. Export from index.ts
4. Build and verify

### Task 2: Create API Module Structure (1 hour)

1. Create directory structure
2. Create module file
3. Register in app.module.ts

### Task 3: Implement Storage Service (2 hours)

1. Create storage service
2. Implement CRUD operations
3. Add error handling
4. Follow established pattern

### Task 4: Implement Business Logic Service (2 hours)

1. Create service
2. Implement business methods
3. Add validation
4. Create DTO

### Task 5: Implement Controller (1.5 hours)

1. Create controller
2. Implement REST endpoints
3. Add HTTP decorators
4. Add status codes

### Task 6: Create MCP Server (2 hours)

1. Generate NX app
2. Create tools.ts with 3 tools
3. Create main.ts
4. Create logger.ts
5. Load schema

### Task 7: Write E2E Tests (2 hours)

1. Create test file
2. Write API tests
3. Write MCP tests
4. Write validation tests
5. Run and fix

**Total Estimated Time**: 12.5 hours (~1.5 days)

## Validation Checklist

Pre-Implementation:

- [ ] Plan approved by user
- [ ] All reference patterns reviewed
- [ ] Schema file exists and is valid
- [ ] Development environment ready

Implementation:

- [ ] Can create epic breakdown via API
- [ ] Can create epic breakdown via MCP tool
- [ ] Can retrieve epic breakdown via API
- [ ] Can retrieve epic breakdown via MCP tool
- [ ] Can list all breakdowns via API
- [ ] Can list all breakdowns via MCP tool
- [ ] Can update epic breakdown via API
- [ ] Can delete epic breakdown via API
- [ ] Schema validation rejects invalid input
- [ ] All tests pass

Post-Implementation:

- [ ] All 7 tasks completed
- [ ] All E2E tests passing
- [ ] TypeScript builds succeed
- [ ] ESLint passes
- [ ] Code follows established patterns
- [ ] Documentation updated
- [ ] Ready for integration

## Notes

- This is an MVP implementation focusing on core CRUD and MCP functionality
- Follow established patterns strictly to maintain consistency
- Schema validation is implicit through TypeScript types for MVP
- File-based storage is consistent with existing modules
- MCP server provides Claude AI integration for epic planning assistance
- All code must follow existing conventions and patterns
- No new abstractions or patterns should be introduced
- Simple, straightforward implementation is preferred over complex solutions
