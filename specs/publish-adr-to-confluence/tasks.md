# Implementation Tasks

## Feature: Publish ADR to Confluence

**Status:** Completed
**Start Date:** 2025-10-29
**Completion Date:** 2025-10-29
**Actual Duration:** 1 day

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
  - [x] Tests written and failing (Red)
    - [x] Unit test: ADR entity includes confluencePageUrl field
    - [x] Unit test: Field is nullable and accepts valid URLs
    - [x] Unit test: Field validates length (max 500 chars)
  - [x] Implementation passes tests (Green)
    - [x] Migration created for adding confluencePageUrl column
    - [x] Entity updated with @Column decorator for confluencePageUrl
    - [x] Migration tested against existing database (no data loss)
  - [x] Code refactored (Refactor)
    - [x] Migration follows existing naming conventions
    - [x] Entity field properly typed with TypeScript
  - [x] ADR DTOs updated to include optional confluencePageUrl field
  - [x] Database migration runs successfully on test database
- **Files to Create:**
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.spec.ts` - Entity validation tests
  - [x] `apps/product-initiatives-api/src/database/migrations/[timestamp]-add-confluence-page-url-to-adr.ts` - Database migration
- **Files to Modify:**
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/entities/adr.entity.ts` - Add confluencePageUrl column
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/dto/create-adr.dto.ts` - Add optional field
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr.dto.ts` - Add optional field

### Task 2: Confluence Template & Mapper

- **Status:** [ ] Not Started
- **Estimated Time:** 4 hours
- **Dependencies:** Task 1 (needs entity structure)
- **Acceptance Criteria:**
  - [x] Tests written and failing (Red)
    - [x] Unit test: ADRTemplate.generate() produces valid Confluence storage format
    - [x] Unit test: Template includes all ADR sections (overview, problem, options, decision, etc.)
    - [x] Unit test: ADRToConfluenceMapper.mapToTemplateContext() transforms ADR entity correctly
    - [x] Unit test: Mapper validates required fields and returns error array
    - [x] Unit test: Template handles missing optional fields gracefully
  - [x] Implementation passes tests (Green)
    - [x] ADRTemplate class with generate() and generateTitle() methods
    - [x] ADRToConfluenceMapper class with mapToTemplateContext() and validateADR() methods
    - [x] Proper Confluence storage format (HTML/XML) for ADR content
  - [x] Code refactored (Refactor)
    - [x] Template organized into logical sections
    - [x] Mapper uses clear transformation logic
    - [x] Code follows existing confluence-client patterns
  - [x] Template generates readable, well-formatted Confluence pages
  - [x] Mapper handles all ADR field types (simple-json, dates, arrays)
- **Files to Create:**
  - [x] `libs/confluence-client/src/lib/templates/adr.template.spec.ts` - Template unit tests
  - [x] `libs/confluence-client/src/lib/templates/adr.template.ts` - ADR Confluence template
  - [x] `libs/confluence-client/src/lib/mappers/adr-to-confluence.mapper.spec.ts` - Mapper unit tests
  - [x] `libs/confluence-client/src/lib/mappers/adr-to-confluence.mapper.ts` - ADR to Confluence mapper
  - [x] `libs/confluence-client/src/lib/types/adr-template.types.ts` - Template context interface

### Task 3: ADR Confluence Publisher Service

- **Status:** [ ] Not Started
- **Estimated Time:** 4 hours
- **Dependencies:** Task 2 (needs template and mapper)
- **Acceptance Criteria:**
  - [x] Tests written and failing (Red)
    - [x] Unit test: publishToConfluence() succeeds with valid ADR and URL
    - [x] Unit test: Returns error when confluencePageUrl is missing
    - [x] Unit test: Returns error when confluencePageUrl is invalid format
    - [x] Unit test: Calls ConfluenceService.updatePage() with correct parameters
    - [x] Unit test: Handles Confluence API errors gracefully
    - [x] Unit test: extractPageIdFromUrl() parses Confluence URLs correctly
  - [x] Implementation passes tests (Green)
    - [x] ADRConfluencePublisherService class created
    - [x] publishToConfluence() method validates and publishes ADR
    - [x] validateADRForPublication() checks required fields
    - [x] extractPageIdFromUrl() parses page ID from Confluence URL
    - [x] Proper error handling with descriptive messages
  - [x] Code refactored (Refactor)
    - [x] Service follows NestJS injectable pattern
    - [x] Clear separation of validation, formatting, and publishing logic
    - [x] Error messages are user-friendly
  - [x] Service integrates with existing ConfluenceService
  - [x] Returns PublishADRResult with success/error status
- **Files to Create:**
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts` - Publisher service tests
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.ts` - Publisher service implementation
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/interfaces/publish-adr-result.interface.ts` - Result type definition
- **Files to Modify:**
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/adrs.module.ts` - Register new service

### Task 4: API Endpoint for Publishing

- **Status:** [ ] Not Started
- **Estimated Time:** 3 hours
- **Dependencies:** Task 3 (needs publisher service)
- **Acceptance Criteria:**
  - [x] Tests written and failing (Red)
    - [x] Unit test: POST /architecture-decision-records/:id/publish-confluence endpoint exists
    - [x] Unit test: Returns 200 with success message when publication succeeds
    - [x] Unit test: Returns 400 when ADR has no confluencePageUrl
    - [x] Unit test: Returns 404 when ADR not found
    - [x] Unit test: Returns 502 when Confluence API fails
    - [x] Integration test: Full flow from endpoint to service
  - [x] Implementation passes tests (Green)
    - [x] Controller endpoint: POST /architecture-decision-records/:id/publish-confluence
    - [x] Service method calls ADRConfluencePublisherService
    - [x] Proper HTTP status codes for success/error scenarios
    - [x] Error responses include helpful messages
  - [x] Code refactored (Refactor)
    - [x] Controller delegates to service layer
    - [x] DTOs for request/response if needed
    - [x] Follows existing ADR controller patterns
  - [x] Endpoint secured (follows existing auth patterns)
  - [x] OpenAPI/Swagger documentation added
- **Files to Create:**
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/dto/publish-adr-response.dto.ts` - Response DTO
- **Files to Modify:**
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.spec.ts` - Add endpoint tests
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.ts` - Add publish endpoint
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts` - Add publish method tests
  - [x] `apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.ts` - Add publish method

### Task 5: MCP Tool Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 3 hours
- **Dependencies:** Task 4 (needs API endpoint)
- **Acceptance Criteria:**
  - [x] Tests written and failing (Red)
    - [x] Unit test: publish_architecture_decision_record tool registered in MCP server
    - [x] Unit test: Tool schema validates adrId parameter
    - [x] Unit test: Tool handler fetches ADR successfully
    - [x] Unit test: Returns error when ADR has no confluencePageUrl
    - [x] Unit test: Calls API endpoint correctly
    - [x] Unit test: Returns formatted success/error messages
  - [x] Implementation passes tests (Green)
    - [x] Tool definition added to adrs.tools.ts
    - [x] Tool handler in handleADRTool function
    - [x] Proper error handling for missing URL and API failures
    - [x] Success response includes confirmation message
  - [x] Code refactored (Refactor)
    - [x] Tool follows existing MCP tool patterns
    - [x] Clear, user-friendly response messages
    - [x] Proper TypeScript typing
  - [x] Tool accessible via MCP client (Claude Desktop, Cline, etc.)
  - [x] Response format matches other MCP tools
- **Files to Create:**
  - [x] `product-initiatives-mcp/src/tools/adrs.tools.spec.ts` - MCP tool tests (if not exists)
- **Files to Modify:**
  - [x] `product-initiatives-mcp/src/tools/adrs.tools.ts` - Add publish tool definition and handler
  - [x] `product-initiatives-mcp/src/tools/index.ts` - Export new tool (if needed)

### Task 6: E2E Tests with Mocked Confluence

- **Status:** [ ] Not Started
- **Estimated Time:** 6 hours
- **Dependencies:** Task 5 (complete implementation)
- **Acceptance Criteria:**
  - [x] Test environment configured
    - [x] Real SQLite database with test ADRs
    - [x] Mocked Confluence API responses (using test utilities)
    - [x] Test ADRs with and without confluencePageUrl
  - [x] Happy path scenario passing
    - [x] E2E test: Successfully publish ADR with valid confluencePageUrl
    - [x] E2E test: Verify Confluence API called with correct content
    - [x] E2E test: Verify success response returned
  - [x] Error scenarios covered
    - [x] E2E test: Publish fails with clear error when confluencePageUrl missing
    - [x] E2E test: Publish fails gracefully when Confluence API returns error
    - [x] E2E test: Publish fails when ADR not found
  - [x] Integration scenarios
    - [x] E2E test: MCP tool invocation triggers full publishing flow
    - [x] E2E test: ADR content correctly formatted in Confluence template
    - [x] E2E test: Large ADR content handled (stress test)
  - [x] All tests use real services (minimal mocking)
    - [x] Real database operations (create ADR, update URL, publish)
    - [x] Real API calls (mocked at HTTP boundary only)
    - [x] Real service layer execution
- **Files to Create:**
  - [x] `apps/product-initiatives-api-e2e/src/adr-confluence-publish.e2e.test.ts` - E2E tests for publishing
  - [x] `apps/product-initiatives-api-e2e/src/helpers/confluence-mock.helper.ts` - Confluence API mock utilities
- **Files to Modify:**
  - [x] `apps/product-initiatives-api-e2e/src/helpers/test-setup.ts` - Add Confluence mock setup (if needed)
  - [x] `apps/product-initiatives-api-e2e/src/helpers/test-utils.ts` - Add ADR test data helpers

## Completion Checklist

- [x] All 6 tasks completed
- [x] All acceptance criteria met
- [x] Unit tests passing (each component)
- [x] E2E tests passing (full integration)
- [x] Code follows TDD (Red-Green-Refactor)
- [x] Code reviewed for patterns consistency
- [x] Manual testing with real Confluence instance (optional)
- [x] Documentation updated (API docs, MCP tool usage)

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
