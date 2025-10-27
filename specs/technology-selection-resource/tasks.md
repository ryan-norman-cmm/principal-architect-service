# Technology Selection Resource - Implementation Tasks

## Overview

Implement a centralized MCP-enabled resource for storing and querying technology decisions. This feature follows existing patterns: TypeORM entity → NestJS service/controller → MCP tools → E2E tests.

**Total Estimated Time:** 28 hours (~5 days at 6h/day)

---

## Task 1: Data Model and Repository Setup

- **Status:** [x] Completed
- **Estimated Time:** 4 hours
- **Dependencies:** None
- **Branch Strategy:** Create from main, implement incrementally

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Unit tests for entity validation
  - Repository method tests (create, findAll, findByCategory, findOne)
  - Migration rollback tests
- [ ] Implementation passes tests (Green)
  - TechnologySelection entity with all required fields
  - Database migration creates table with correct schema
  - Indexes created on category, name, updatedAt
  - Self-referencing foreign key for replacementId
- [ ] Code refactored (Refactor)
  - Entity follows TypeORM best practices
  - Migration is idempotent
  - Clear naming conventions
- [ ] Business rules enforced at entity level
  - Category enum validated
  - Rationale minimum length validation
  - DecisionDate cannot be future date
- [ ] Database constraints implemented
  - UUID primary key
  - NOT NULL constraints on required fields
  - Foreign key constraint for replacementId

### Files to Create

- [ ] `apps/product-initiatives-api/src/technology-selections/entities/technology-selection.entity.spec.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/entities/technology-selection.entity.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/enums/technology-category.enum.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/interfaces/alternative.interface.ts`
- [ ] `apps/product-initiatives-api/src/database/migrations/[timestamp]-create-technology-selections-table.ts`

### Technical Notes

- Use `@PrimaryGeneratedColumn('uuid')` for ID
- Store alternatives and references as JSONB
- Add indexes for category, name, and updatedAt
- Include self-referencing FK for replacementId (nullable)
- Follow existing migration patterns in the codebase

---

## Task 2: Service Layer Implementation

- **Status:** [x] Completed
- **Estimated Time:** 5 hours
- **Dependencies:** Task 1 (Entity and migration must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Unit tests for all service methods
  - Mock repository for isolated testing
  - Test edge cases (not found, duplicate names, validation errors)
  - Test deprecation workflow
- [ ] Implementation passes tests (Green)
  - `create()` method with DTO validation
  - `findAll()` with optional pagination
  - `findByCategory()` returns filtered results
  - `findOne()` with error handling for not found
  - `update()` with partial update support
  - `deprecate()` sets isDeprecated and replacementId
- [ ] Code refactored (Refactor)
  - Clear separation of concerns
  - Consistent error handling
  - Reusable query builders
- [ ] Performance requirements met
  - Query optimization for common operations
  - Prepared statements for repeated queries
- [ ] Business rules validated
  - Rationale minimum 50 characters
  - Decision date not in future
  - Version format validation (semantic versioning)

### Files to Create

- [ ] `apps/product-initiatives-api/src/technology-selections/services/technology-selections.service.spec.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/services/technology-selections.service.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/dto/create-technology-selection.dto.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/dto/update-technology-selection.dto.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/dto/query-options.dto.ts`

### Technical Notes

- Inject TypeORM repository via constructor
- Use `@InjectRepository(TechnologySelection)` decorator
- Implement proper error handling with NestJS exceptions
- Follow existing service patterns in the codebase
- Return consistent response formats

---

## Task 3: REST API Controller Layer

- **Status:** [x] Completed
- **Estimated Time:** 4 hours
- **Dependencies:** Task 2 (Service layer must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Controller unit tests with mocked service
  - Test all HTTP methods and status codes
  - Test request validation
  - Test error response formats
- [ ] Implementation passes tests (Green)
  - POST /api/technology-selections (create)
  - GET /api/technology-selections (list all)
  - GET /api/technology-selections/category/:category (filter)
  - GET /api/technology-selections/:id (get one)
  - PUT /api/technology-selections/:id (update)
  - POST /api/technology-selections/:id/deprecate (deprecate)
- [ ] Code refactored (Refactor)
  - Consistent use of DTOs
  - Proper HTTP status codes
  - Clear error messages
- [ ] API contracts match design specification
  - Request/response formats as documented
  - Proper content-type headers
  - Consistent error response structure
- [ ] Input validation implemented
  - Class-validator decorators on DTOs
  - Global validation pipe configured
  - Clear validation error messages

### Files to Create

- [ ] `apps/product-initiatives-api/src/technology-selections/controllers/technology-selections.controller.spec.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/controllers/technology-selections.controller.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/dto/deprecate-technology-selection.dto.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/technology-selections.module.ts`

### Files to Modify

- [ ] `apps/product-initiatives-api/src/app.module.ts` (import TechnologySelectionsModule)

### Technical Notes

- Use NestJS decorators: @Controller, @Get, @Post, @Put
- Apply @Body, @Param, @Query decorators for input
- Use ValidationPipe for DTO validation
- Return appropriate HTTP status codes (201, 200, 404, 400)
- Follow RESTful conventions

---

## Task 4: Full-Text Search Implementation

- **Status:** [x] Completed (adapted for SQLite)
- **Estimated Time:** 4 hours
- **Dependencies:** Task 2 (Service layer must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Search method tests with various keywords
  - Relevance ranking tests
  - Performance tests with 1000+ records
  - Test search across multiple fields (name, rationale, alternatives)
- [ ] Implementation passes tests (Green)
  - PostgreSQL GIN index on search vector
  - Search method in service returns ranked results
  - Search includes snippets showing match context
  - Results sorted by relevance score
- [ ] Code refactored (Refactor)
  - Efficient query construction
  - Clear relevance calculation
  - Reusable search helper methods
- [ ] Performance requirement met
  - Search returns in less than 200ms for 1000+ records
  - Proper index usage verified with EXPLAIN ANALYZE
- [ ] Search quality validated
  - Partial word matching works
  - Stemming applied for better matches
  - Case-insensitive search

### Files to Create

- [ ] `apps/product-initiatives-api/src/technology-selections/services/search.service.spec.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/services/search.service.ts`
- [ ] `apps/product-initiatives-api/src/technology-selections/dto/search-result.dto.ts`
- [ ] `apps/product-initiatives-api/src/database/migrations/[timestamp]-add-search-index-technology-selections.ts`

### Files to Modify

- [ ] `apps/product-initiatives-api/src/technology-selections/services/technology-selections.service.ts` (add search method)
- [ ] `apps/product-initiatives-api/src/technology-selections/controllers/technology-selections.controller.ts` (add search endpoint)

### Technical Notes

- Use PostgreSQL tsvector and tsquery for full-text search
- Create GIN index on computed tsvector column
- Use ts_rank for relevance scoring
- Extract snippets with ts_headline
- Configure English dictionary for stemming
- Test performance with realistic data volume

---

## Task 5: MCP Tools Integration

- **Status:** [x] Completed
- **Estimated Time:** 5 hours
- **Dependencies:** Task 3 (REST API must exist), Task 4 (Search must exist)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - Tool handler unit tests
  - Schema validation tests
  - Integration tests with API
  - Error handling tests
- [ ] Implementation passes tests (Green)
  - create_technology_selection tool
  - list_technology_selections tool
  - search_technology_selections tool
  - get_technology_selection tool
  - update_technology_selection tool
- [ ] Code refactored (Refactor)
  - Consistent tool naming
  - Clear input schemas
  - Reusable API client
- [ ] Schemas defined and validated
  - Minimal create schema (required fields only)
  - Full update schema (all optional fields)
  - Search parameters schema
  - List filters schema
- [ ] MCP tools callable from Claude
  - Tools registered in MCP server
  - Clear descriptions for each tool
  - Proper parameter documentation

### Files to Create

- [ ] `libs/resource-schemas/src/lib/technology-selection-schemas.ts`
- [ ] `libs/resource-schemas/src/lib/technology-selection-schemas.spec.ts`
- [ ] `product-initiatives-mcp/src/tools/technology-selections.tools.spec.ts`
- [ ] `product-initiatives-mcp/src/tools/technology-selections.tools.ts`
- [ ] `product-initiatives-mcp/src/handlers/technology-selections.handler.spec.ts`
- [ ] `product-initiatives-mcp/src/handlers/technology-selections.handler.ts`

### Files to Modify

- [ ] `product-initiatives-mcp/src/index.ts` (register new tools)
- [ ] `libs/resource-schemas/src/index.ts` (export new schemas)

### Technical Notes

- Follow existing MCP tool patterns in the codebase
- Use minimal schema pattern for create operations
- Include comprehensive descriptions for Claude
- Implement proper error transformation from API responses
- Use axios for HTTP client (consistent with existing tools)
- Include examples in tool descriptions

---

## Task 6: E2E Tests with Real Services

- **Status:** [ ] Not Started
- **Estimated Time:** 6 hours
- **Dependencies:** Task 5 (MCP tools must exist)

### Acceptance Criteria

- [ ] Test structure generated
  - Run spec-e2e-test-generator agent to scaffold test structure
  - Cucumber feature files created
  - Step definitions scaffolded
  - Page objects template created
- [ ] E2E tests implemented and passing
  - Create and query technology selection workflow
  - Search by category returns correct results
  - Search by keyword with relevance ranking
  - Update existing technology selection
  - Deprecate technology with replacement
  - Batch creation of multiple selections
- [ ] Performance tests passing
  - Query with 1000+ entries returns in <200ms
  - Search with large dataset returns in <200ms
- [ ] Test environment configured
  - Docker Compose with PostgreSQL
  - API service container
  - MCP server container
  - Database seed scripts
- [ ] Test data management
  - Fixtures for technology selections
  - Database reset between scenarios
  - Edge case data (long rationales, special chars)

### Files to Create

- [ ] `apps/product-initiatives-api-e2e/features/technology-selections.feature`
- [ ] `apps/product-initiatives-api-e2e/features/technology-selections-search.feature`
- [ ] `apps/product-initiatives-api-e2e/features/technology-selections-performance.feature`
- [ ] `apps/product-initiatives-api-e2e/step-definitions/technology-selections.steps.ts`
- [ ] `apps/product-initiatives-api-e2e/page-objects/technology-selections.page.ts`
- [ ] `apps/product-initiatives-api-e2e/fixtures/technology-selections.json`
- [ ] `apps/product-initiatives-api-e2e/support/technology-selections-world.ts`
- [ ] `docker-compose.e2e.yml` (if doesn't exist)

### Files to Modify

- [ ] `docker-compose.e2e.yml` (add technology-selections test services if needed)
- [ ] `apps/product-initiatives-api-e2e/support/hooks.ts` (add setup/teardown for tech selections)

### Technical Notes

- Use Cucumber for BDD scenarios
- Use Playwright for browser automation (if UI exists)
- Use real PostgreSQL database (no mocks)
- Use real API calls through MCP tools
- Generate minimum 50 technology selections for performance tests
- Include edge cases: empty alternatives, missing version, max-length rationale
- Test concurrent operations (create while searching)
- Verify database state directly for critical assertions

### Test Scenarios (Cucumber)

```gherkin
Feature: Technology Selection Management

  Scenario: Create and query technology selection
    Given the MCP server is running
    And the database is empty
    When I create a technology selection for "PostgreSQL" in category "database"
    Then the selection should be stored successfully
    And I should be able to query it by ID
    And I should be able to list all selections
    And I should be able to filter by category "database"

  Scenario: Search by keyword with relevance
    Given 10 technology selections exist
    And one selection mentions "PostgreSQL" in the rationale
    When I search for "postgres"
    Then I should receive results ranked by relevance
    And the result should include a snippet showing the match

  Scenario: Performance with large dataset
    Given 1000 technology selections exist across all categories
    When I search for "javascript"
    Then results should return in less than 200ms
    And results should include pagination metadata

  Scenario: Deprecate technology with replacement
    Given a technology selection exists for "AngularJS"
    And a technology selection exists for "React"
    When I deprecate "AngularJS" with replacement "React"
    Then "AngularJS" should be marked as deprecated
    And "AngularJS" should reference "React" as replacement
    And searches should still return deprecated selections with a flag
```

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

- **Fixtures:** JSON files with realistic technology selections
- **Seed Scripts:** Database population for performance tests
- **Cleanup:** Database reset between test scenarios
- **Edge Cases:** Special characters, max lengths, missing optional fields

---

## Implementation Notes

### Following Existing Patterns

- **Entity Pattern:** Follow existing TypeORM entities (e.g., ProductInitiative)
- **Service Pattern:** Follow existing NestJS services with repository injection
- **Controller Pattern:** Follow existing REST controllers with proper decorators
- **MCP Pattern:** Follow existing tool definitions and handlers
- **Migration Pattern:** Follow existing TypeORM migration structure

### Performance Targets

- Query operations: <200ms for up to 1000 records
- Search operations: <200ms with relevance ranking
- Database indexes on high-query fields
- Pagination for large result sets

### Security Considerations

- Input validation at all layers (DTO, schema, entity)
- SQL injection prevention via TypeORM parameterized queries
- Rate limiting on search endpoints (follow existing pattern)
- Authentication required for write operations (follow existing pattern)

### Documentation Requirements

- JSDoc comments on public methods
- README in technology-selections module
- API documentation (OpenAPI/Swagger)
- MCP tool usage examples

---

## Definition of Done (All Tasks)

- [ ] All tests passing (unit, integration, E2E)
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] No linting errors
- [ ] Performance targets met
- [ ] Security considerations addressed
- [ ] Migration tested (up and down)
- [ ] MCP tools tested in Claude
- [ ] E2E tests passing in CI/CD

---

## Risk Mitigation

### Technical Risks

1. **Full-text search performance:** Mitigated by PostgreSQL GIN indexes and query optimization
2. **Large dataset handling:** Mitigated by pagination and efficient indexing
3. **MCP integration complexity:** Mitigated by following existing patterns

### Process Risks

1. **Scope creep:** Strict adherence to 6-task plan, defer enhancements to future iterations
2. **Testing complexity:** Use Docker Compose for consistent test environment
3. **Time estimation:** Buffer included in estimates, focus on MVP features first

---

## Next Steps

1. Review and approve this task breakdown
2. Create feature branch from main
3. Begin Task 1: Data Model and Repository Setup
4. Follow TDD approach strictly: Red → Green → Refactor
5. Complete tasks sequentially
6. Run E2E tests after Task 6
7. Create PR for review
