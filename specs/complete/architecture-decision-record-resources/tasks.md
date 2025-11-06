# Architecture Decision Record Resources - Implementation Tasks

## Overview

Implement Architecture Decision Record (ADR) resources with comprehensive template support, status workflow enforcement, and MCP tools integration. This feature follows established patterns: TypeORM entity → NestJS service/controller → MCP tools → E2E tests.

**Total Estimated Time:** 29 hours (~5 days at 6h/day)

---

## Task 1: Data Model and Repository Setup

- **Status:** [ ] Not Started
- **Estimated Time:** 5 hours
- **Dependencies:** None
- **Branch Strategy:** Create from main, implement incrementally

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Unit tests for entity validation
  - Repository method tests (create, findOne, findAll, count)
  - Migration rollback tests
  - Test ADR ID uniqueness constraint
  - Test status enum validation
- [ ] Implementation passes tests (Green)
  - ArchitectureDecisionRecord entity with all template sections
  - Database migration creates table with correct schema
  - Indexes created on adrId, title, status, updatedAt
  - Self-referencing foreign key for supersededBy
  - All template sections stored as simple-json (SQLite compatible)
- [ ] Code refactored (Refactor)
  - Entity follows TypeORM best practices
  - Migration is idempotent
  - Clear naming conventions
  - Type-safe interfaces for template sections
- [ ] Business rules enforced at entity level
  - ADRStatus enum with 5 states (draft, under_review, approved, rejected, superseded)
  - Template section interfaces defined (6 sections)
  - Tags stored as array
  - Timestamps managed by TypeORM decorators
- [ ] Database constraints implemented
  - UUID primary key
  - Unique constraint on adrId (ADR-YYYY-NNN format)
  - Unique constraint on title
  - NOT NULL constraints on required fields
  - Nullable foreign key for supersededBy

### Files to Create

- [ ] `apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.spec.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/enums/adr-status.enum.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/adr-overview.interface.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/adr-problem-statement.interface.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/adr-option.interface.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/adr-decision-outcome.interface.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/adr-arb-review.interface.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/adr-implementation-plan.interface.ts`
- [ ] `apps/product-initiatives-api/src/database/migrations/[timestamp]-create-architecture-decision-records-table.ts`

### Technical Notes

- Use `@PrimaryGeneratedColumn('uuid')` for ID
- Store all template sections as `simple-json` (following technology-selection pattern)
- Add indexes for adrId, title, status, and updatedAt
- Include self-referencing FK for supersededBy (nullable)
- Follow existing migration patterns in the codebase
- ADR ID format: ADR-YYYY-NNN (validated at service layer)
- decisionDate stored as date type

---

## Task 2: Service Layer with Validation Logic

- **Status:** [ ] Not Started
- **Estimated Time:** 6 hours
- **Dependencies:** Task 1 (Entity and migration must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Unit tests for all service methods (create, findOne, findAll, update, search)
  - Mock repository for isolated testing
  - Test ADR ID generation logic (format, uniqueness, year-based sequencing)
  - Test status transition validation (all valid/invalid transitions)
  - Test template compliance validation (all required sections)
  - Test minimum 2 options enforcement
  - Test edge cases (not found, duplicate titles, validation errors)
- [ ] Implementation passes tests (Green)
  - `create()` method with DTO validation and ID generation
  - `findAll()` with optional filtering (status, owner, year, tags)
  - `findOne()` with error handling for not found
  - `update()` with status transition validation and template compliance
  - `generateADRId()` private method (ADR-YYYY-NNN format)
  - `validateStatusTransition()` private method (workflow enforcement)
  - `validateTemplateCompliance()` private method (business rules)
- [ ] Code refactored (Refactor)
  - Clear separation of concerns
  - Consistent error handling with meaningful messages
  - Reusable validation methods
  - Efficient query builders
- [ ] Performance requirements met
  - Query optimization for common operations
  - Count query for ID generation optimized with Like operator
- [ ] Business rules validated
  - Status workflow: Draft → Under Review → (Approved | Rejected | Superseded)
  - Approved can only transition to Superseded
  - Rejected can transition back to Draft
  - Superseded cannot transition
  - Overview description minimum 50 characters
  - Problem statement sections minimum 30 characters each
  - Minimum 2 alternative options required
  - Decision rationale minimum 100 characters
  - Unique title within same year

### Files to Create

- [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/dto/create-adr.dto.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr.dto.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/dto/query-adrs.dto.ts`

### Technical Notes

- Inject TypeORM repository via constructor
- Use `@InjectRepository(ArchitectureDecisionRecord)` decorator
- Implement proper error handling with NestJS exceptions (BadRequestException, NotFoundException)
- Follow existing service patterns from technology-selection
- Return consistent response formats
- ADR ID generation: Query count of ADRs in current year, increment, pad to 3 digits
- Status transition map defined as Record<ADRStatus, ADRStatus[]>
- Template validation checks all required fields and minimum lengths

---

## Task 3: REST API Controller Layer

- **Status:** [ ] Not Started
- **Estimated Time:** 4 hours
- **Dependencies:** Task 2 (Service layer must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Controller unit tests with mocked service
  - Test all HTTP methods and status codes
  - Test request validation with class-validator
  - Test error response formats
  - Test query parameter filtering
- [ ] Implementation passes tests (Green)
  - POST /architecture-decision-records (create)
  - GET /architecture-decision-records (list all with filters)
  - GET /architecture-decision-records/:id (get one)
  - PATCH /architecture-decision-records/:id (update)
  - GET /architecture-decision-records/search (search with keyword)
- [ ] Code refactored (Refactor)
  - Consistent use of DTOs
  - Proper HTTP status codes (201, 200, 404, 400)
  - Clear error messages
  - Query parameter validation
- [ ] API contracts match design specification
  - Request/response formats as documented
  - Proper content-type headers (application/json)
  - Consistent error response structure
  - RESTful conventions followed
- [ ] Input validation implemented
  - Class-validator decorators on DTOs
  - Global validation pipe configured
  - Clear validation error messages
  - Query parameter type coercion

### Files to Create

- [ ] `apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.spec.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.ts`
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/adrs.module.ts`

### Files to Modify

- [ ] `apps/product-initiatives-api/src/app.module.ts` (import ADRsModule)

### Technical Notes

- Use NestJS decorators: @Controller, @Get, @Post, @Patch
- Apply @Body, @Param, @Query decorators for input
- Use ValidationPipe for DTO validation
- Return appropriate HTTP status codes
- Follow RESTful conventions
- Controller prefix: 'architecture-decision-records'
- Search endpoint uses query params: keyword, dateFrom, dateTo

---

## Task 4: Search Implementation with Relevance Ranking

- **Status:** [ ] Not Started
- **Estimated Time:** 4 hours
- **Dependencies:** Task 2 (Service layer must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Search method tests with various keywords
  - Relevance ranking tests (multiple scoring scenarios)
  - Performance tests with 50+ records (target: <500ms)
  - Test search across multiple fields (title, overview, problem statement, options, decision outcome)
  - Test snippet extraction showing match context
  - Test date range filtering
- [ ] Implementation passes tests (Green)
  - SQLite LIKE-based search (compatible with PostgreSQL)
  - `search()` method in service returns results array
  - `searchWithRelevance()` method returns ranked results with scores and snippets
  - Search includes snippet showing match context (50 char before/after)
  - Results sorted by relevance score (weighted by field)
  - Date range filtering (dateFrom, dateTo)
- [ ] Code refactored (Refactor)
  - Efficient query construction with TypeORM Like operator
  - Clear relevance calculation algorithm (weighted scoring)
  - Reusable search methods
  - Snippet extraction utility
- [ ] Performance requirement met
  - Search returns in <500ms for 1000 records
  - Relevance ranking efficient
  - All performance tests passing
- [ ] Search quality validated
  - Case-insensitive search via toLowerCase()
  - Multi-field matching with different weights (title: 100, overview: 80, etc.)
  - Relevance-based result ordering
  - Snippet provides context for match

### Files to Create

- [ ] `apps/product-initiatives-api/src/architecture-decision-records/dto/search-result.dto.ts`

### Files to Modify

- [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.ts` (add search methods)
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts` (add search tests)
- [ ] `apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.ts` (add search endpoint)

### Technical Notes

**Implementation adapted for SQLite/PostgreSQL compatibility:**

- Uses TypeORM `Like` operator with `%keyword%` pattern for search
- Relevance scoring implemented in application code:
  - Title exact match: 100 points
  - Title starts with: 80 points
  - Title contains: 60 points
  - Overview description match: 50 points
  - Problem statement match: 40 points
  - Options match: 30 points
  - Decision outcome match: 40 points
- Snippet extraction in JavaScript (substring with context)
- Case-insensitive via `toLowerCase()` comparison
- Search across JSON fields by converting to string
- Date range filtering on decisionDate field
- Return type: `Array<{ adr: ArchitectureDecisionRecord, relevanceScore: number, snippet?: string }>`

---

## Task 5: MCP Tools Integration

- **Status:** [ ] Not Started
- **Estimated Time:** 5 hours
- **Dependencies:** Task 3 (REST API must exist), Task 4 (Search must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Tool handler unit tests
  - Schema validation tests
  - Integration tests with API
  - Error handling tests (400, 404, 500 responses)
- [ ] Implementation passes tests (Green)
  - create_adr tool (with full template schema)
  - list_adrs tool (with filter parameters)
  - search_adrs tool (with keyword and date range)
  - get_adr tool (by ID)
  - update_adr tool (with partial update support)
- [ ] Code refactored (Refactor)
  - Consistent tool naming
  - Clear input schemas with descriptions
  - Reusable API client
  - Proper error transformation
- [ ] Schemas defined and validated
  - Minimal create schema (all required template sections)
  - Full update schema (all optional fields including status)
  - Search parameters schema (keyword, dateFrom, dateTo)
  - List filters schema (status, owner, year, tags)
  - Get schema (id only)
- [ ] MCP tools callable from Claude
  - Tools registered in MCP server
  - Clear descriptions for each tool
  - Proper parameter documentation with examples
  - JSON schema validation

### Files to Create

- [ ] `libs/resource-schemas/src/lib/adr-schemas.ts`
- [ ] `libs/resource-schemas/src/lib/adr-schemas.spec.ts`
- [ ] `product-initiatives-mcp/src/tools/adrs.tools.spec.ts`
- [ ] `product-initiatives-mcp/src/tools/adrs.tools.ts`
- [ ] `product-initiatives-mcp/src/handlers/adrs.handler.spec.ts`
- [ ] `product-initiatives-mcp/src/handlers/adrs.handler.ts`

### Files to Modify

- [ ] `product-initiatives-mcp/src/index.ts` (register new ADR tools)
- [ ] `libs/resource-schemas/src/index.ts` (export ADR schemas)

### Technical Notes

- Follow existing MCP tool patterns from technology-selections
- Use minimal schema pattern for create operations (required fields only)
- Include comprehensive descriptions for Claude with ADR context
- Implement proper error transformation from API responses
- Use axios for HTTP client (consistent with existing tools)
- Include examples in tool descriptions showing ADR template structure
- Schema should match CreateADRDto structure
- Tool names: create_adr, list_adrs, get_adr, update_adr, search_adrs
- Handler methods call corresponding controller endpoints
- Return formatted JSON responses compatible with MCP protocol

---

## Task 6: E2E Tests with Real Services

- **Status:** [ ] Not Started
- **Estimated Time:** 5 hours
- **Dependencies:** Task 5 (MCP tools must exist)

### Acceptance Criteria

- [ ] Test structure created
  - Vitest E2E tests following existing project patterns
  - Test utilities for HTTP client and cleanup
  - Comprehensive test coverage with describe blocks
  - Proper setup/teardown lifecycle
- [ ] E2E tests implemented and passing
  - Complete ADR lifecycle: create draft → update content → submit for review → approve
  - Create ADR with all required template sections
  - Search ADRs by keyword with relevance ranking
  - Update ADR status through valid transitions
  - Reject invalid status transitions (e.g., Draft → Approved)
  - Validate template compliance (missing sections, < 2 options)
  - List ADRs with filters (status, owner, year)
  - Get single ADR by ID
  - Supersede approved ADR
  - Search with date range filtering
- [ ] Validation tests passing
  - Reject ADR with missing required sections
  - Reject ADR with < 2 alternative options
  - Reject ADR with short rationale (< 100 chars)
  - Reject invalid status transitions
  - Enforce unique title within year
- [ ] Performance tests passing
  - Query with 50+ ADRs returns in <500ms
  - Search with large dataset returns in <500ms
  - Relevance ranking efficient
- [ ] Test environment configured
  - Uses existing API server (no Docker needed for SQLite)
  - Automated server health check before tests
  - Database cleanup after tests
  - Test data seeding for multiple scenarios
- [ ] Test data management
  - Dynamic fixtures generated in tests
  - Database cleanup between test suites
  - Edge case data (all template sections, status variations)
  - Sample ADRs with different categories (microservices, database, frontend, etc.)

### Files to Create

- [ ] `apps/product-initiatives-api-e2e/src/adrs.e2e.test.ts` (comprehensive lifecycle tests)
- [ ] `apps/product-initiatives-api-e2e/src/adrs-validation.e2e.test.ts` (template validation tests)
- [ ] `apps/product-initiatives-api-e2e/src/adrs-performance.e2e.test.ts` (performance validation)

### Technical Notes

Using Vitest E2E tests (following existing project patterns):

- Follow existing project patterns (all other E2E tests use Vitest)
- Provide better TypeScript integration
- Offer simpler setup for API-focused testing
- Include comprehensive coverage equivalent to BDD scenarios

**Test Scenarios:**

1. **Complete ADR Lifecycle**

   - Create draft ADR with all template sections
   - Update content (add ARB review section)
   - Transition to "under_review" status
   - Approve ADR (add ARB review with approval)
   - Verify approved ADR cannot go back to draft

2. **Template Validation**

   - Missing overview section → 400 error
   - Missing problem statement → 400 error
   - Only 1 option provided → 400 error with "minimum 2 options" message
   - Short decision rationale (< 100 chars) → 400 error

3. **Search with Relevance**

   - Create 10 ADRs with various keywords
   - Search for "microservices" → returns 3 results
   - Verify results sorted by relevance score
   - Verify snippet includes matched text

4. **Status Workflow**

   - Draft → Under Review → Approved (valid)
   - Draft → Approved (invalid, should fail)
   - Approved → Superseded (valid, with supersededBy reference)
   - Superseded → Draft (invalid, should fail)

5. **Performance**
   - Create 50+ ADRs in batch
   - Search across all ADRs in <500ms
   - List all ADRs with status filter in <500ms

**Database Cleanup:**

- Use `DELETE FROM architecture_decision_records` after each test suite
- Or use test utility for cleanup
- Verify empty state before tests

---

## Testing Strategy Summary

### TDD Approach (Red-Green-Refactor)

1. **Red:** Write failing tests first

   - Unit tests for each component
   - Define expected behavior
   - Run tests to verify they fail

2. **Green:** Implement minimum code to pass

   - Write implementation
   - Focus on making tests pass
   - No premature optimization

3. **Refactor:** Improve code quality
   - Remove duplication
   - Improve naming
   - Optimize performance
   - Maintain passing tests

### Test Layers

- **Unit Tests:** Service methods, controllers, tool handlers (co-located with implementation)
- **Integration Tests:** Database operations, API endpoints
- **E2E Tests:** Complete workflows through MCP tools with real services

### Test Data Management

- **Fixtures:** Dynamic test data with complete ADR templates
- **Seed Scripts:** Database population for performance tests (50+ ADRs)
- **Cleanup:** Database reset between test scenarios
- **Edge Cases:** All template sections, status variations, invalid transitions

---

## Implementation Notes

### Following Existing Patterns

- **Entity Pattern:** Follow technology-selection entity with simple-json columns
- **Service Pattern:** Follow existing NestJS services with repository injection
- **Controller Pattern:** Follow existing REST controllers with proper decorators
- **MCP Pattern:** Follow technology-selection tool definitions and handlers
- **Migration Pattern:** Follow existing TypeORM migration structure
- **E2E Pattern:** Follow technology-selection Vitest E2E tests

### Performance Targets

- Query operations: <500ms for up to 1000 records (per requirements)
- Search operations: <500ms with relevance ranking (per requirements)
- Database indexes on high-query fields (adrId, title, status, updatedAt)
- Efficient Like queries for search

### Security Considerations

- Input validation at all layers (DTO, schema, entity)
- SQL injection prevention via TypeORM parameterized queries
- Authentication required for write operations (follow existing pattern)
- Owner-based access control for updates (business rule)

### Business Rule Enforcement

- ADR ID format: ADR-YYYY-NNN (server-side generation)
- Status workflow: Draft → Under Review → (Approved | Rejected | Superseded)
- Template compliance: All required sections, minimum 2 options, minimum lengths
- Unique title within same year
- Superseded ADRs must reference superseding ADR

---

## Definition of Done (All Tasks)

- [ ] All tests passing (unit, integration, E2E)
- [ ] Code reviewed and approved
- [ ] Documentation updated (JSDoc comments, README)
- [ ] No linting errors
- [ ] Performance targets met (<500ms for search/query)
- [ ] Security considerations addressed
- [ ] Migration tested (up and down)
- [ ] MCP tools tested in Claude
- [ ] E2E tests passing in CI/CD
- [ ] All acceptance criteria met for each task

---

## Risk Mitigation

### Technical Risks

1. **Complex validation logic:** Mitigated by comprehensive unit tests and clear validation methods
2. **Status transition enforcement:** Mitigated by explicit transition map and validation tests
3. **Search performance with JSON fields:** Mitigated by efficient Like queries and relevance scoring
4. **MCP integration complexity:** Mitigated by following existing patterns from technology-selections

### Process Risks

1. **Scope creep:** Strict adherence to 6-task plan, defer enhancements (ARB notifications, versioning)
2. **Testing complexity:** Use Vitest for consistent test environment (SQLite for E2E)
3. **Time estimation:** Buffer included in estimates, focus on MVP features first

---

## Next Steps

1. Review and approve this task breakdown
2. Create feature branch from main
3. Begin Task 1: Data Model and Repository Setup
4. Follow TDD approach strictly: Red → Green → Refactor
5. Complete tasks sequentially (1 → 2 → 3 → 4 → 5 → 6)
6. Run E2E tests after Task 6
7. Create PR for review
