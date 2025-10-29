# Implementation Tasks

## Feature: Publish ADR to Confluence

**Status:** Not Started
**Start Date:** TBD
**Target Completion:** 3-4 days from start

## MVP Constraints

- **Max Tables:** 0 (extending existing ADR entity with 1 field)
- **Max Tasks:** 6 implementation tasks
- **Timeline:** 3-4 days total (24 hours estimated)
- **Complexity Check:** Leverage existing confluence-client library, add single field to entity, create focused publisher service

## Critical Path Analysis

**Dependencies Flow:**

1. Database schema change (foundation for all other work)
2. Confluence integration components (template → mapper → publisher)
3. API endpoint (depends on publisher service)
4. MCP tool (depends on API endpoint)
5. E2E tests (validates entire integration)

**Reasoning:** The database field must exist before any Confluence integration can reference it. The publisher service needs template and mapper before it can format content. The API and MCP layers build on top of the service layer. Tests validate the complete stack.

## MVP Implementation (3-4 Days)

### Task 1: Database Migration & Entity Update

- **Status:** [ ] Not Started
- **Estimated Time:** 4 hours
- **Dependencies:** None
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
    - [ ] Unit test: ADR entity includes confluencePageUrl field
    - [ ] Unit test: Field is nullable and accepts valid URLs
    - [ ] Unit test: Field validates length (max 500 chars)
  - [ ] Implementation passes tests (Green)
    - [ ] Migration created for adding confluencePageUrl column
    - [ ] Entity updated with @Column decorator for confluencePageUrl
    - [ ] Migration tested against existing database (no data loss)
  - [ ] Code refactored (Refactor)
    - [ ] Migration follows existing naming conventions
    - [ ] Entity field properly typed with TypeScript
  - [ ] ADR DTOs updated to include optional confluencePageUrl field
  - [ ] Database migration runs successfully on test database
- **Files to Create:**
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.spec.ts` - Entity validation tests
  - [ ] `apps/product-initiatives-api/src/database/migrations/[timestamp]-add-confluence-page-url-to-adr.ts` - Database migration
- **Files to Modify:**
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.ts` - Add confluencePageUrl column
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/dto/create-adr.dto.ts` - Add optional field
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr.dto.ts` - Add optional field

### Task 2: Confluence Template & Mapper

- **Status:** [ ] Not Started
- **Estimated Time:** 4 hours
- **Dependencies:** Task 1 (needs entity structure)
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
    - [ ] Unit test: ADRTemplate.generate() produces valid Confluence storage format
    - [ ] Unit test: Template includes all ADR sections (overview, problem, options, decision, etc.)
    - [ ] Unit test: ADRToConfluenceMapper.mapToTemplateContext() transforms ADR entity correctly
    - [ ] Unit test: Mapper validates required fields and returns error array
    - [ ] Unit test: Template handles missing optional fields gracefully
  - [ ] Implementation passes tests (Green)
    - [ ] ADRTemplate class with generate() and generateTitle() methods
    - [ ] ADRToConfluenceMapper class with mapToTemplateContext() and validateADR() methods
    - [ ] Proper Confluence storage format (HTML/XML) for ADR content
  - [ ] Code refactored (Refactor)
    - [ ] Template organized into logical sections
    - [ ] Mapper uses clear transformation logic
    - [ ] Code follows existing confluence-client patterns
  - [ ] Template generates readable, well-formatted Confluence pages
  - [ ] Mapper handles all ADR field types (simple-json, dates, arrays)
- **Files to Create:**
  - [ ] `libs/confluence-client/src/lib/templates/adr.template.spec.ts` - Template unit tests
  - [ ] `libs/confluence-client/src/lib/templates/adr.template.ts` - ADR Confluence template
  - [ ] `libs/confluence-client/src/lib/mappers/adr-to-confluence.mapper.spec.ts` - Mapper unit tests
  - [ ] `libs/confluence-client/src/lib/mappers/adr-to-confluence.mapper.ts` - ADR to Confluence mapper
  - [ ] `libs/confluence-client/src/lib/types/adr-template.types.ts` - Template context interface

### Task 3: ADR Confluence Publisher Service

- **Status:** [ ] Not Started
- **Estimated Time:** 4 hours
- **Dependencies:** Task 2 (needs template and mapper)
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
    - [ ] Unit test: publishToConfluence() succeeds with valid ADR and URL
    - [ ] Unit test: Returns error when confluencePageUrl is missing
    - [ ] Unit test: Returns error when confluencePageUrl is invalid format
    - [ ] Unit test: Calls ConfluenceService.updatePage() with correct parameters
    - [ ] Unit test: Handles Confluence API errors gracefully
    - [ ] Unit test: extractPageIdFromUrl() parses Confluence URLs correctly
  - [ ] Implementation passes tests (Green)
    - [ ] ADRConfluencePublisherService class created
    - [ ] publishToConfluence() method validates and publishes ADR
    - [ ] validateADRForPublication() checks required fields
    - [ ] extractPageIdFromUrl() parses page ID from Confluence URL
    - [ ] Proper error handling with descriptive messages
  - [ ] Code refactored (Refactor)
    - [ ] Service follows NestJS injectable pattern
    - [ ] Clear separation of validation, formatting, and publishing logic
    - [ ] Error messages are user-friendly
  - [ ] Service integrates with existing ConfluenceService
  - [ ] Returns PublishADRResult with success/error status
- **Files to Create:**
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts` - Publisher service tests
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.ts` - Publisher service implementation
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/publish-adr-result.interface.ts` - Result type definition
- **Files to Modify:**
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/adrs.module.ts` - Register new service

### Task 4: API Endpoint for Publishing

- **Status:** [ ] Not Started
- **Estimated Time:** 3 hours
- **Dependencies:** Task 3 (needs publisher service)
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
    - [ ] Unit test: POST /architecture-decision-records/:id/publish-confluence endpoint exists
    - [ ] Unit test: Returns 200 with success message when publication succeeds
    - [ ] Unit test: Returns 400 when ADR has no confluencePageUrl
    - [ ] Unit test: Returns 404 when ADR not found
    - [ ] Unit test: Returns 502 when Confluence API fails
    - [ ] Integration test: Full flow from endpoint to service
  - [ ] Implementation passes tests (Green)
    - [ ] Controller endpoint: POST /architecture-decision-records/:id/publish-confluence
    - [ ] Service method calls ADRConfluencePublisherService
    - [ ] Proper HTTP status codes for success/error scenarios
    - [ ] Error responses include helpful messages
  - [ ] Code refactored (Refactor)
    - [ ] Controller delegates to service layer
    - [ ] DTOs for request/response if needed
    - [ ] Follows existing ADR controller patterns
  - [ ] Endpoint secured (follows existing auth patterns)
  - [ ] OpenAPI/Swagger documentation added
- **Files to Create:**
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/dto/publish-adr-response.dto.ts` - Response DTO
- **Files to Modify:**
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.spec.ts` - Add endpoint tests
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.ts` - Add publish endpoint
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts` - Add publish method tests
  - [ ] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.ts` - Add publish method

### Task 5: MCP Tool Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 3 hours
- **Dependencies:** Task 4 (needs API endpoint)
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
    - [ ] Unit test: publish_architecture_decision_record tool registered in MCP server
    - [ ] Unit test: Tool schema validates adrId parameter
    - [ ] Unit test: Tool handler fetches ADR successfully
    - [ ] Unit test: Returns error when ADR has no confluencePageUrl
    - [ ] Unit test: Calls API endpoint correctly
    - [ ] Unit test: Returns formatted success/error messages
  - [ ] Implementation passes tests (Green)
    - [ ] Tool definition added to adrs.tools.ts
    - [ ] Tool handler in handleADRTool function
    - [ ] Proper error handling for missing URL and API failures
    - [ ] Success response includes confirmation message
  - [ ] Code refactored (Refactor)
    - [ ] Tool follows existing MCP tool patterns
    - [ ] Clear, user-friendly response messages
    - [ ] Proper TypeScript typing
  - [ ] Tool accessible via MCP client (Claude Desktop, Cline, etc.)
  - [ ] Response format matches other MCP tools
- **Files to Create:**
  - [ ] `product-initiatives-mcp/src/tools/adrs.tools.spec.ts` - MCP tool tests (if not exists)
- **Files to Modify:**
  - [ ] `product-initiatives-mcp/src/tools/adrs.tools.ts` - Add publish tool definition and handler
  - [ ] `product-initiatives-mcp/src/tools/index.ts` - Export new tool (if needed)

### Task 6: E2E Tests with Mocked Confluence

- **Status:** [ ] Not Started
- **Estimated Time:** 6 hours
- **Dependencies:** Task 5 (complete implementation)
- **Acceptance Criteria:**
  - [ ] Test environment configured
    - [ ] Real SQLite database with test ADRs
    - [ ] Mocked Confluence API responses (using test utilities)
    - [ ] Test ADRs with and without confluencePageUrl
  - [ ] Happy path scenario passing
    - [ ] E2E test: Successfully publish ADR with valid confluencePageUrl
    - [ ] E2E test: Verify Confluence API called with correct content
    - [ ] E2E test: Verify success response returned
  - [ ] Error scenarios covered
    - [ ] E2E test: Publish fails with clear error when confluencePageUrl missing
    - [ ] E2E test: Publish fails gracefully when Confluence API returns error
    - [ ] E2E test: Publish fails when ADR not found
  - [ ] Integration scenarios
    - [ ] E2E test: MCP tool invocation triggers full publishing flow
    - [ ] E2E test: ADR content correctly formatted in Confluence template
    - [ ] E2E test: Large ADR content handled (stress test)
  - [ ] All tests use real services (minimal mocking)
    - [ ] Real database operations (create ADR, update URL, publish)
    - [ ] Real API calls (mocked at HTTP boundary only)
    - [ ] Real service layer execution
- **Files to Create:**
  - [ ] `apps/product-initiatives-api-e2e/src/adr-confluence-publish.e2e.test.ts` - E2E tests for publishing
  - [ ] `apps/product-initiatives-api-e2e/src/helpers/confluence-mock.helper.ts` - Confluence API mock utilities
- **Files to Modify:**
  - [ ] `apps/product-initiatives-api-e2e/src/helpers/test-setup.ts` - Add Confluence mock setup (if needed)
  - [ ] `apps/product-initiatives-api-e2e/src/helpers/test-utils.ts` - Add ADR test data helpers

## Completion Checklist

- [ ] All 6 tasks completed
- [ ] All acceptance criteria met
- [ ] Unit tests passing (each component)
- [ ] E2E tests passing (full integration)
- [ ] Code follows TDD (Red-Green-Refactor)
- [ ] Code reviewed for patterns consistency
- [ ] Manual testing with real Confluence instance (optional)
- [ ] Documentation updated (API docs, MCP tool usage)

## Notes

- **Leverage Existing Patterns:** Follow the technical-requirements Confluence integration pattern in libs/confluence-client
- **Minimal Mocking:** E2E tests should use real database and service layers, mock only at Confluence API boundary
- **No Page Creation:** Design explicitly excludes creating new Confluence pages (only updates existing ones)
- **Simple URL Storage:** Store full Confluence page URL in ADR entity, not page ID (more flexible for different Confluence instances)

## Risk Assessment

- **High Risk:** Confluence API authentication/permissions issues
  - **Mitigation:** Reuse existing confluence-client authentication, test with mocked API first
- **Medium Risk:** URL parsing complexity for different Confluence URL formats
  - **Mitigation:** Support standard Confluence URL patterns, document expected format
- **Medium Risk:** Large ADR content exceeding Confluence limits
  - **Mitigation:** Include stress test in E2E suite, document content size recommendations
- **Low Risk:** Breaking existing ADR functionality
  - **Mitigation:** Single nullable field addition, comprehensive test coverage

## Success Metrics

- ✅ ADR entity extended with confluencePageUrl field (no breaking changes)
- ✅ Confluence template renders all ADR sections correctly
- ✅ Publisher service handles all error scenarios gracefully
- ✅ API endpoint responds within 5 seconds for typical ADRs
- ✅ MCP tool accessible and user-friendly
- ✅ E2E tests cover happy path and error scenarios
- ✅ Zero breaking changes to existing ADR operations
