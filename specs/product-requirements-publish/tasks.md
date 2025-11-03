# Implementation Tasks

## Feature: Product Requirements Publish to Confluence

**Status:** Not Started
**Start Date:** 2025-11-03
**Target Completion:** 2025-11-06

## MVP Constraints

- **Max Tables:** 0 new tables (enhancing existing product_requirements table)
- **Max Tasks:** 5 implementation tasks
- **Timeline:** 2-3 days total
- **Complexity Check:** Mirror ADR publishing pattern - reuse Confluence client, ADF builder, and established patterns

## Critical Path

Database Enhancement → ADF Mapper → Publisher Service → API Integration → E2E Tests

## MVP Implementation (2-3 Days)

### Task 1: Database Enhancement for Confluence URL Storage

- **Status:** [ ] Not Started
- **Estimated Time:** 2-3 hours
- **Dependencies:** None
- **TDD Approach:**
  1. **Red:** Write migration test verifying new columns exist and accept null values
  2. **Green:** Create migration adding confluencePageUrl and confluenceSpaceKey columns
  3. **Refactor:** Ensure entity properly reflects new schema
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
  - [ ] Migration file adds `confluencePageUrl` column (text, nullable)
  - [ ] Migration file adds `confluenceSpaceKey` column (text, nullable)
  - [ ] ProductRequirement entity updated with new fields
  - [ ] Migration runs successfully on test database
  - [ ] Entity tests verify new fields are optional
  - [ ] Implementation passes tests (Green)
  - [ ] Code refactored (Refactor)
- **Files to Create/Modify:**
  - [ ] `apps/product-initiatives-api/src/migrations/[timestamp]-add-confluence-fields-to-product-requirements.ts` - Database migration
  - [ ] `apps/product-initiatives-api/src/product-requirements/entities/product-requirement.entity.ts` - Add new fields
  - [ ] `apps/product-initiatives-api/src/product-requirements/entities/product-requirement.entity.spec.ts` - Entity tests

### Task 2: Product Requirements to ADF Mapper Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 6-8 hours
- **Dependencies:** Task 1
- **TDD Approach:**
  1. **Red:** Write comprehensive mapper tests for each section (summary, problem, workflows, etc.)
  2. **Green:** Implement mapper following ADR mapper pattern
  3. **Refactor:** Extract helper methods, optimize table/list generation
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
  - [ ] Mapper class created with `mapToADF(requirement)` method
  - [ ] Summary section mapped with feature overview data
  - [ ] Open items table mapped from requirement_open_items array
  - [ ] Problem statement section mapped with problem/solution data
  - [ ] User roles matrix table mapped from users_and_stakeholders
  - [ ] Workflows section mapped with numbered steps per workflow
  - [ ] UI requirements section mapped with pages/screens inventory
  - [ ] Access permissions matrix table mapped from access_permissions
  - [ ] Services integration tables mapped (internal/external)
  - [ ] Requirements priority section mapped (MoSCoW format)
  - [ ] Risks table mapped with probability/impact columns
  - [ ] Glossary mapped as definition list from appendix
  - [ ] Placeholder handling for empty sections: "[Section not yet defined]"
  - [ ] Empty tables show headers with "No items defined" row
  - [ ] ADF validation passes for generated documents
  - [ ] All tests passing (100% coverage for mapping logic)
  - [ ] Implementation passes tests (Green)
  - [ ] Code refactored (Refactor)
- **Files to Create:**
  - [ ] `libs/confluence-client/src/lib/mappers/product-requirements-to-adf.mapper.spec.ts` - Comprehensive mapper tests
  - [ ] `libs/confluence-client/src/lib/mappers/product-requirements-to-adf.mapper.ts` - ADF mapper implementation
  - [ ] `libs/confluence-client/src/lib/mappers/index.ts` - Export new mapper

### Task 3: Confluence Publisher Service Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 4-6 hours
- **Dependencies:** Task 2
- **TDD Approach:**
  1. **Red:** Write tests for validation, page creation, update logic, error handling
  2. **Green:** Implement publisher service with all validation and publishing logic
  3. **Refactor:** Extract validation logic, improve error messages
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
  - [ ] Publisher service class created and injectable
  - [ ] Required field validation implemented (name, description, problem_statement)
  - [ ] Page title generation: "PRD: {requirement.name}"
  - [ ] Integration with ProductRequirementsToADFMapper
  - [ ] Confluence page creation via ConfluenceService
  - [ ] Confluence page update when confluencePageUrl exists
  - [ ] Database update with returned Confluence URL
  - [ ] Error handling for validation failures (return PublishResult with error)
  - [ ] Error handling for Confluence API failures (network, auth, rate limit)
  - [ ] Error handling for database failures
  - [ ] PublishResult interface defined (success, pageUrl, error fields)
  - [ ] All edge cases tested (missing fields, API errors, malformed data)
  - [ ] Implementation passes tests (Green)
  - [ ] Code refactored (Refactor)
- **Files to Create:**
  - [ ] `apps/product-initiatives-api/src/product-requirements/services/product-requirements-confluence-publisher.service.spec.ts` - Publisher tests
  - [ ] `apps/product-initiatives-api/src/product-requirements/services/product-requirements-confluence-publisher.service.ts` - Publisher implementation
  - [ ] `apps/product-initiatives-api/src/product-requirements/dto/publish-product-requirements.dto.ts` - Request/Response DTOs

### Task 4: Service and Controller Integration

- **Status:** [ ] Not Started
- **Estimated Time:** 2-3 hours
- **Dependencies:** Task 3
- **TDD Approach:**
  1. **Red:** Write controller and service tests for new endpoint
  2. **Green:** Implement endpoint and service method
  3. **Refactor:** Ensure proper error handling and response formatting
- **Acceptance Criteria:**
  - [ ] Tests written and failing (Red)
  - [ ] ProductRequirementsService.publishToConfluence method implemented
  - [ ] Method retrieves requirement by ID with JSON data loaded
  - [ ] Method invokes publisher service with requirement and options
  - [ ] Method returns PublishResult to controller
  - [ ] Controller POST endpoint created: `/:id/publish-to-confluence`
  - [ ] Endpoint validates PublishOptionsDto using class-validator
  - [ ] Endpoint returns 200 OK with page URL on success
  - [ ] Endpoint returns 400 Bad Request for validation errors
  - [ ] Endpoint returns 404 Not Found when requirement doesn't exist
  - [ ] Endpoint returns 500 Internal Server Error for API failures
  - [ ] Publisher service registered in ProductRequirementsModule providers
  - [ ] ConfluenceClientModule imported in ProductRequirementsModule
  - [ ] All controller tests passing (happy path + error cases)
  - [ ] All service tests passing
  - [ ] Implementation passes tests (Green)
  - [ ] Code refactored (Refactor)
- **Files to Modify:**
  - [ ] `apps/product-initiatives-api/src/product-requirements/product-requirements.service.spec.ts` - Add publishToConfluence tests
  - [ ] `apps/product-initiatives-api/src/product-requirements/product-requirements.service.ts` - Add publishToConfluence method
  - [ ] `apps/product-initiatives-api/src/product-requirements/product-requirements.controller.spec.ts` - Add endpoint tests
  - [ ] `apps/product-initiatives-api/src/product-requirements/product-requirements.controller.ts` - Add POST endpoint
  - [ ] `apps/product-initiatives-api/src/product-requirements/product-requirements.module.ts` - Register publisher service

### Task 5: E2E Tests with Real Services

- **Status:** [ ] Not Started
- **Estimated Time:** 4-6 hours
- **Dependencies:** Task 4
- **TDD Approach:**
  1. **Red:** Write Cucumber feature file with all scenarios
  2. **Green:** Implement step definitions and page objects
  3. **Refactor:** Extract common steps, improve test data setup
- **Acceptance Criteria:**
  - [ ] Cucumber feature file written with BDD scenarios
  - [ ] Step definitions implemented with Playwright
  - [ ] Test database seeded with sample product requirement (complete data)
  - [ ] Test database seeded with sample product requirement (minimal data)
  - [ ] Mocked Confluence API responses for create/update operations
  - [ ] Scenario: Successfully publish requirement with complete data
  - [ ] Scenario: Successfully publish requirement with minimal data (placeholders)
  - [ ] Scenario: Handle missing required fields (400 error)
  - [ ] Scenario: Handle requirement not found (404 error)
  - [ ] Scenario: Handle Confluence API failure (500 error)
  - [ ] Scenario: Update existing Confluence page (re-publish)
  - [ ] All scenarios verify response status codes
  - [ ] All scenarios verify response structure (success, pageUrl, error)
  - [ ] All scenarios verify database state after publish
  - [ ] All scenarios verify Confluence API was called correctly
  - [ ] Docker Compose configuration for test environment (optional)
  - [ ] Tests pass in CI/CD pipeline
  - [ ] Implementation passes tests (Green)
  - [ ] Code refactored (Refactor)
- **Files to Create:**
  - [ ] `apps/product-initiatives-api-e2e/src/features/product-requirements-publish.feature` - Cucumber scenarios
  - [ ] `apps/product-initiatives-api-e2e/src/step-definitions/product-requirements-publish.steps.ts` - Step implementations
  - [ ] `apps/product-initiatives-api-e2e/src/support/test-data/sample-product-requirement.json` - Complete test data
  - [ ] `apps/product-initiatives-api-e2e/src/support/test-data/minimal-product-requirement.json` - Minimal test data
  - [ ] `apps/product-initiatives-api-e2e/src/support/mocks/confluence-api.mock.ts` - Mocked Confluence responses

## Completion Checklist

- [ ] All tasks completed
- [ ] All acceptance criteria met
- [ ] All tests passing (unit, integration, E2E)
- [ ] Code reviewed (self-review against ADR publishing pattern)
- [ ] Migration tested on fresh database
- [ ] Error messages are clear and actionable
- [ ] Performance verified (< 10 seconds for typical requirement)
- [ ] Security review completed (authentication, input validation)

## Notes

- **Pattern Reuse:** This feature directly mirrors the ADR Confluence publishing implementation
- **Mapper Complexity:** The ProductRequirementsToADFMapper is the most complex component due to template structure
- **Error Handling:** Critical to provide clear error messages for validation and API failures
- **Placeholder Strategy:** Consistent placeholder text for empty sections ensures professional appearance
- **Testing Strategy:** Mock Confluence API for E2E tests to avoid external dependencies

## Risk Assessment

- **High Risk:**
  - Mapper complexity with 12+ template sections could introduce bugs (Mitigation: Comprehensive unit tests per section)
  - Template data structure variations could cause mapping failures (Mitigation: Defensive coding, null/undefined checks)
- **Medium Risk:**
  - Confluence API rate limiting during high-volume usage (Mitigation: Implement retry logic with backoff)
  - Large requirement documents exceeding Confluence page size limits (Mitigation: Monitor and alert, consider pagination for future)
- **Mitigation Strategies:**
  - Test-driven development ensures each section works independently
  - Follow established ADR mapper patterns to reduce risk
  - Comprehensive error handling at each layer (validation, mapping, publishing)
  - E2E tests cover all major failure scenarios

## Reference Implementation

- **ADR Mapper:** `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`
- **ADR Publisher:** Pattern established in ADR publishing (reference for structure)
- **ADF Builder:** `libs/confluence-client/src/lib/adf/adf.builder.ts`
- **Template Reference:** `~/.claude/specs/templates/requirements.md` (structure only, not content)
