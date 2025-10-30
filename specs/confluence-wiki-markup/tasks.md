# Implementation Tasks: Confluence Wiki Markup for ADRs

## Overview

Complete replacement of existing ADR-to-Confluence publishing system with a comprehensive wiki markup generator using builder pattern. This implementation follows TDD principles with tests written before implementation.

## Task Breakdown

### Task 1: Core WikiMarkupBuilder Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 4-6 hours
- **Dependencies:** None
- **Description:** Implement the foundational WikiMarkupBuilder class with basic markup methods and fluent API

#### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - [ ] Test file created: `wiki-markup.builder.spec.ts`
  - [ ] Tests cover all basic markup methods (headings, paragraphs, formatting)
  - [ ] Tests verify method chaining works correctly
  - [ ] Tests validate special character escaping
  - [ ] Tests check build() output formatting
- [ ] Implementation passes tests (Green)
  - [ ] WikiMarkupBuilder class implements all basic methods
  - [ ] Fluent API supports method chaining
  - [ ] Special characters properly escaped
  - [ ] build() method returns valid wiki markup string
- [ ] Code refactored (Refactor)
  - [ ] No duplicate code
  - [ ] Clear method naming and structure
  - [ ] Proper TypeScript types and interfaces
- [ ] Performance: Generation completes in < 50ms for typical content

#### Files to Create

- [ ] `/libs/confluence-client/src/lib/wiki-markup/wiki-markup.builder.spec.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/wiki-markup.builder.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/types.ts` (enums and interfaces)

#### Files to Modify

- [ ] `/libs/confluence-client/src/index.ts` (add exports)

---

### Task 2: Element Builders Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 5-6 hours
- **Dependencies:** Task 1 (Core WikiMarkupBuilder)
- **Description:** Implement specialized builders for complex elements (tables, panels, status labels)

#### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - [ ] Test file created: `table.builder.spec.ts`
  - [ ] Test file created: `panel.builder.spec.ts`
  - [ ] Test file created: `status.builder.spec.ts`
  - [ ] Tests cover all builder methods and configurations
  - [ ] Tests verify edge cases (empty values, special characters)
  - [ ] Tests validate generated markup syntax
- [ ] Implementation passes tests (Green)
  - [ ] TableBuilder supports headers, rows, colors, column widths
  - [ ] PanelBuilder supports all panel types (info, warning, note, tip, success, error)
  - [ ] StatusBuilder supports all status colors and subtle flag
  - [ ] All builders integrate with WikiMarkupBuilder
- [ ] Code refactored (Refactor)
  - [ ] Consistent builder patterns across all element builders
  - [ ] Reusable helper methods extracted
  - [ ] Type-safe APIs with proper enums
- [ ] Integration with WikiMarkupBuilder's table(), panel(), and status() methods works

#### Files to Create

- [ ] `/libs/confluence-client/src/lib/wiki-markup/elements/table.builder.spec.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/elements/table.builder.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/elements/panel.builder.spec.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/elements/panel.builder.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/elements/status.builder.spec.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/elements/status.builder.ts`

#### Files to Modify

- [ ] `/libs/confluence-client/src/lib/wiki-markup/wiki-markup.builder.ts` (integrate element builders)
- [ ] `/libs/confluence-client/src/index.ts` (add exports)

---

### Task 3: Validation Layer Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 3-4 hours
- **Dependencies:** Task 1 (Core WikiMarkupBuilder)
- **Description:** Implement validation layer to ensure wiki markup correctness before build

#### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - [ ] Test file created: `validators.spec.ts`
  - [ ] Tests cover HeadingValidator, TableValidator, LinkValidator, MacroValidator
  - [ ] Tests verify validation catches invalid markup
  - [ ] Tests validate error messages are descriptive
  - [ ] Tests check ValidationResult structure
- [ ] Implementation passes tests (Green)
  - [ ] All validators implement WikiMarkupValidator interface
  - [ ] Validators catch syntax errors, unescaped characters, improper nesting
  - [ ] ValidationResult provides actionable error information
  - [ ] WikiMarkupBuilder.validate() uses validators
- [ ] Code refactored (Refactor)
  - [ ] Validator interface clearly defined
  - [ ] Each validator has single responsibility
  - [ ] Common validation logic extracted to helpers
- [ ] Integration with WikiMarkupBuilder.validate() and build() methods

#### Files to Create

- [ ] `/libs/confluence-client/src/lib/wiki-markup/validators/validators.spec.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/validators/validator.interface.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/validators/heading.validator.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/validators/table.validator.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/validators/link.validator.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/validators/macro.validator.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/validators/validation-result.ts`

#### Files to Modify

- [ ] `/libs/confluence-client/src/lib/wiki-markup/wiki-markup.builder.ts` (integrate validators)
- [ ] `/libs/confluence-client/src/index.ts` (add exports)

---

### Task 4: ADR to Wiki Markup Mapper Implementation

- **Status:** [ ] Not Started
- **Estimated Time:** 5-6 hours
- **Dependencies:** Task 2 (Element Builders), Task 3 (Validation Layer)
- **Description:** Implement mapper to transform ADR entities to wiki markup using the builder

#### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - [ ] Test file created: `adr-to-wiki-markup.mapper.spec.ts`
  - [ ] Test fixture created: `__fixtures__/complete-adr.json`
  - [ ] Test fixture created: `__fixtures__/minimal-adr.json`
  - [ ] Test fixture created: `__fixtures__/special-chars-adr.json`
  - [ ] Test fixture created: `__fixtures__/expected-wiki-markup.txt`
  - [ ] Tests cover complete ADR mapping with all fields
  - [ ] Tests verify minimal required fields handling
  - [ ] Tests check null/undefined field handling
  - [ ] Tests validate special characters in content
  - [ ] Tests verify section ordering and structure
  - [ ] Tests check title generation
  - [ ] Tests validate ADR validation errors
- [ ] Implementation passes tests (Green)
  - [ ] mapToWikiMarkup() generates complete wiki markup for ADR
  - [ ] All ADR sections properly formatted (overview, problem, options, criteria, decision, implementation, ARB review, related info)
  - [ ] Evaluation criteria table properly rendered with emoji ratings
  - [ ] generateTitle() creates consistent page titles
  - [ ] validateADR() checks for required fields
  - [ ] Handles null/optional fields gracefully
- [ ] Code refactored (Refactor)
  - [ ] Section builders extracted to private methods
  - [ ] No duplicate markup generation logic
  - [ ] Clear separation of concerns
- [ ] Generated markup matches expected output in fixtures
- [ ] All ADR fields from requirements represented in output

#### Files to Create

- [ ] `/libs/confluence-client/src/lib/mappers/adr-to-wiki-markup.mapper.spec.ts`
- [ ] `/libs/confluence-client/src/lib/mappers/adr-to-wiki-markup.mapper.ts`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/__fixtures__/complete-adr.json`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/__fixtures__/minimal-adr.json`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/__fixtures__/special-chars-adr.json`
- [ ] `/libs/confluence-client/src/lib/wiki-markup/__fixtures__/expected-wiki-markup.txt`

#### Files to Modify

- [ ] `/libs/confluence-client/src/index.ts` (add exports)

---

### Task 5: Service Integration and E2E Tests

- **Status:** [ ] Not Started
- **Estimated Time:** 4-5 hours
- **Dependencies:** Task 4 (ADR Mapper)
- **Description:** Integrate new wiki markup mapper with existing services and add comprehensive E2E tests

#### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - [ ] E2E test file created: `adr-wiki-markup.e2e.spec.ts`
  - [ ] Tests cover complete ADR publishing flow (entity to wiki markup to API)
  - [ ] Tests verify all markup features in generated output
  - [ ] Tests validate edge cases (empty fields, special chars, long content)
  - [ ] Tests check different ADR statuses (draft, approved, superseded)
  - [ ] Mock Confluence API responses for test environment
- [ ] Implementation passes tests (Green)
  - [ ] ADRConfluencePublisherService updated to use ADRToWikiMarkupMapper
  - [ ] Old mapper/template references removed from publisher service
  - [ ] ConfluenceService.updatePage() API contract unchanged
  - [ ] Wiki markup correctly sent to Confluence API
  - [ ] API accepts generated wiki markup (verified via mocks)
- [ ] Code refactored (Refactor)
  - [ ] Clean integration points
  - [ ] No coupling to old implementation
  - [ ] Service methods remain clear and focused
- [ ] E2E tests pass for all scenarios
- [ ] No regression in ADR publishing functionality
- [ ] Performance: < 100ms generation time for typical ADRs

#### Files to Create

- [ ] `/libs/confluence-client/src/lib/wiki-markup/adr-wiki-markup.e2e.spec.ts`

#### Files to Modify

- [ ] `/product-initiatives-mcp/src/services/confluence/adr-confluence-publisher.service.ts`
  - Replace ADRToConfluenceMapper with ADRToWikiMarkupMapper
  - Replace ADRTemplate with direct wiki markup generation
- [ ] `/libs/confluence-client/src/lib/confluence.service.ts` (if needed for wiki format support)

---

### Task 6: Legacy Code Cleanup and Verification

- **Status:** [ ] Not Started
- **Estimated Time:** 2-3 hours
- **Dependencies:** Task 5 (Service Integration and E2E Tests)
- **Description:** Remove old implementation files and verify complete system functionality

#### Acceptance Criteria

- [ ] Tests written and failing (Red)
  - [ ] Verification test created: `adr-publishing-regression.spec.ts`
  - [ ] Test ensures no references to old implementation exist
  - [ ] Test verifies all ADR publishing scenarios still work
- [ ] Implementation passes tests (Green)
  - [ ] Old files deleted: `adr-to-confluence.mapper.ts` and `.spec.ts`
  - [ ] Old files deleted: `adr.template.ts` and `.spec.ts`
  - [ ] All imports updated to use new mapper
  - [ ] Library exports updated in `index.ts`
  - [ ] No compilation errors
  - [ ] All existing tests still pass
- [ ] Code refactored (Refactor)
  - [ ] Clean library structure
  - [ ] No dead code remaining
  - [ ] Documentation updated if needed
- [ ] Zero regression in ADR publishing functionality
- [ ] Test coverage at 90%+ for wiki markup components
- [ ] All acceptance criteria from requirements met

#### Files to Delete

- [ ] `/libs/confluence-client/src/lib/mappers/adr-to-confluence.mapper.ts`
- [ ] `/libs/confluence-client/src/lib/mappers/adr-to-confluence.mapper.spec.ts`
- [ ] `/libs/confluence-client/src/lib/templates/adr.template.ts`
- [ ] `/libs/confluence-client/src/lib/templates/adr.template.spec.ts`

#### Files to Modify

- [ ] `/libs/confluence-client/src/index.ts` (remove old exports)
- [ ] Any remaining files with references to old implementation

#### Files to Create

- [ ] `/libs/confluence-client/src/lib/wiki-markup/adr-publishing-regression.spec.ts`

---

## Implementation Notes

### TDD Approach

- **Red:** Write failing tests first for each component
- **Green:** Implement minimum code to pass tests
- **Refactor:** Clean up and optimize code while keeping tests green

### Test Coverage Goals

- WikiMarkupBuilder: 95%+ coverage
- Element Builders: 90%+ coverage
- Validators: 95%+ coverage
- ADR Mapper: 95%+ coverage
- Integration: 85%+ coverage

### Key Patterns to Follow

- Builder pattern with fluent API (method chaining)
- Co-located test files with implementation
- Type-safe APIs using TypeScript enums and interfaces
- Separation of concerns (builders, validators, mappers)
- Consistent error handling and validation

### Testing Strategy

- **Unit Tests:** Test each component in isolation
- **Integration Tests:** Test component interactions
- **E2E Tests:** Test complete flow from ADR entity to wiki markup to API
- **Fixtures:** Use realistic ADR data for comprehensive testing

### Definition of Done (Per Task)

- [ ] All tests written and passing
- [ ] Code reviewed and refactored
- [ ] No compilation errors or warnings
- [ ] Test coverage meets goals
- [ ] Documentation updated (inline comments)
- [ ] Git commit with clear message

## Success Metrics

- 100% of ADR fields represented in wiki markup output
- All wiki markup features from guide implemented
- Zero regression in ADR publishing functionality
- 90%+ unit test coverage for wiki markup builder
- E2E tests pass for all ADR scenarios
- Clean removal of legacy implementation
- Performance: < 100ms generation time for typical ADRs

## Timeline Estimate

- **Total Time:** 23-30 hours
- **Duration:** 3-4 days at 6-8 hours/day
- **Parallelization:** Tasks must be sequential due to dependencies
