# Implementation Tasks: Confluence ADF Format Export

**Feature:** confluence-adf-format
**Phase:** Implementation
**Estimated Total Time:** 30 hours (~5 days at 6h/day)
**Approach:** Test-Driven Development (Red-Green-Refactor)

---

## Task Sequence Overview

1. **Type Definitions** - Foundation for type-safe ADF generation
2. **ADF Builder** - Fluent API for document construction
3. **ADF Validator** - Schema validation before export
4. **ADR to ADF Mapper** - Transform ADR data to ADF format
5. **Publisher Service Integration** - Support ADF alongside Wiki Markup
6. **E2E Testing** - Validate complete flow with real services

---

## Task 1: ADF Type System

**Status:** [ ] Not Started
**Estimated Time:** 4 hours
**Dependencies:** None (foundational)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
- [ ] Implementation passes tests (Green)
- [ ] Code refactored (Refactor)
- [ ] All core ADF node types defined with TypeScript interfaces
- [ ] Type unions for BlockNode, InlineNode, and Mark types created
- [ ] Strict typing for node attributes (e.g., heading levels 1-6)
- [ ] Documentation comments explain each node type's purpose
- [ ] Types pass TypeScript strict mode compilation

### Files to Create

- [ ] `/libs/confluence-client/src/lib/adf/types.ts` - Core ADF type definitions
- [ ] `/libs/confluence-client/src/lib/adf/types.spec.ts` - Type validation tests
- [ ] `/libs/confluence-client/src/lib/adf/index.ts` - Barrel export for ADF module

### Implementation Notes

- Define ADFDoc as root document type with version: 1
- Create interfaces for: Paragraph, Heading, Table, TableRow, TableCell, TableHeader, Panel, CodeBlock, BulletList, OrderedList, ListItem
- Define ADFText with optional marks array (strong, em, code, strike, underline)
- Include ADFStatus for status badges (color, text)
- Use discriminated unions with 'type' property for type narrowing
- Reference Atlassian ADF schema: https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/

### Test Strategy

- Type-level tests using TypeScript assertions
- Runtime validation tests for type guards
- Test invalid node configurations are caught by TypeScript
- Verify type narrowing works correctly with discriminated unions

---

## Task 2: ADF Builder Implementation

**Status:** [ ] Not Started
**Estimated Time:** 6 hours
**Dependencies:** Task 1 (ADF Type System)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
- [ ] Implementation passes tests (Green)
- [ ] Code refactored (Refactor)
- [ ] Fluent builder API supports method chaining
- [ ] All core node types can be constructed (paragraph, heading, table, panel, code, lists)
- [ ] Text formatting marks (bold, italic, code) are applied correctly
- [ ] Nested structures (lists, tables) are properly hierarchical
- [ ] `build()` method generates valid ADF JSON matching type definitions
- [ ] Builder prevents invalid node hierarchies (compile-time safety)

### Files to Create

- [ ] `/libs/confluence-client/src/lib/adf/adf.builder.spec.ts` - Unit tests (TDD - write first)
- [ ] `/libs/confluence-client/src/lib/adf/adf.builder.ts` - Builder implementation
- [ ] `/libs/confluence-client/src/lib/adf/adf-text.builder.ts` - Text formatting helper
- [ ] `/libs/confluence-client/src/lib/adf/adf-table.builder.ts` - Table construction helper

### Implementation Notes

- Follow builder pattern similar to existing WikiMarkupBuilder
- Start with document initialization: `const doc = new ADFBuilder().doc()`
- Implement core methods:
  - `paragraph(content?: string | ADFInlineNode[])` - Add paragraph
  - `heading(level: 1-6, content: string)` - Add heading with level validation
  - `table(callback: (builder: TableBuilder) => void)` - Nested table builder
  - `panel(type: PanelType, content: ADFBlockNode[])` - Info/warning/error panels
  - `codeBlock(language: string, code: string)` - Code with syntax highlighting
  - `bulletList(items: string[] | ListItemBuilder[])` - Bullet list
  - `orderedList(items: string[] | ListItemBuilder[])` - Numbered list
- Text formatting:
  - `text(content: string, marks?: Mark[])` - Inline text with formatting
  - `bold(text: string)` - Shorthand for strong mark
  - `italic(text: string)` - Shorthand for em mark
  - `code(text: string)` - Inline code mark
- Final output:
  - `build(): ADFDoc` - Generate complete ADF document

### Test Strategy

- Unit test each builder method in isolation
- Test method chaining returns correct builder instance
- Verify generated JSON structure matches type definitions
- Test edge cases: empty content, deeply nested structures, all formatting combinations
- Test invalid inputs are rejected (e.g., heading level 7)

---

## Task 3: ADF Validator Implementation

**Status:** [ ] Not Started
**Estimated Time:** 4 hours
**Dependencies:** Task 1 (ADF Type System)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
- [ ] Implementation passes tests (Green)
- [ ] Code refactored (Refactor)
- [ ] Validates complete ADF documents against schema
- [ ] Validates individual node types and attributes
- [ ] Returns clear error messages for validation failures
- [ ] Prevents malformed content (missing required fields, invalid types)
- [ ] Performance < 50ms for typical ADR documents (10-20 pages)

### Files to Create

- [ ] `/libs/confluence-client/src/lib/adf/adf.validator.spec.ts` - Unit tests (TDD - write first)
- [ ] `/libs/confluence-client/src/lib/adf/adf.validator.ts` - Validator implementation
- [ ] `/libs/confluence-client/src/lib/adf/adf-schema.json` - ADF JSON schema (reference)

### Implementation Notes

- Create ADFValidator class with validate methods
- Core validation methods:
  - `validate(adf: ADFDoc): ValidationResult` - Validate entire document
  - `validateNode(node: ADFNode): ValidationResult` - Validate single node
  - `getErrors(): ValidationError[]` - Retrieve validation errors
- Validation checks:
  - Document must have type='doc' and version=1
  - All required attributes present (e.g., heading level, panel type)
  - Attribute values within valid ranges (heading 1-6, valid panel types)
  - Content arrays contain valid child nodes
  - Text nodes don't contain block nodes and vice versa
  - No circular references in document structure
- Return structured errors:
  ```typescript
  interface ValidationError {
    path: string; // e.g., "content[0].content[1]"
    message: string;
    expected: string;
    received: string;
  }
  ```

### Test Strategy

- Test valid documents pass validation
- Test invalid documents produce correct error messages
- Test each node type's required/optional attributes
- Test invalid attribute values are caught (e.g., heading level 10)
- Test invalid node hierarchies (e.g., block node inside text)
- Test missing required fields produce clear errors
- Performance test with large documents (100+ nodes)

---

## Task 4: ADR to ADF Mapper Implementation

**Status:** [ ] Not Started
**Estimated Time:** 6 hours
**Dependencies:** Task 2 (ADF Builder), Task 3 (ADF Validator)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
- [ ] Implementation passes tests (Green)
- [ ] Code refactored (Refactor)
- [ ] All ADR sections transformed to appropriate ADF nodes
- [ ] Metadata table properly formatted with tableHeader/tableCell
- [ ] Status panels use correct appearance (info/warning/success)
- [ ] Options benefits/risks formatted as bullet lists
- [ ] Evaluation criteria displayed in structured table
- [ ] Implementation plan milestones converted to table format
- [ ] Generated ADF passes validation before return
- [ ] Handles missing/optional sections gracefully

### Files to Create

- [ ] `/libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` - Unit tests (TDD - write first)
- [ ] `/libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` - Mapper implementation
- [ ] `/test/fixtures/adrs/sample-adr-simple.json` - Test fixture: minimal ADR
- [ ] `/test/fixtures/adrs/sample-adr-full.json` - Test fixture: complete ADR with all sections
- [ ] `/test/fixtures/expected-adf/sample-adr-simple.json` - Expected ADF output for simple ADR
- [ ] `/test/fixtures/expected-adf/sample-adr-full.json` - Expected ADF output for full ADR

### Implementation Notes

- Create ADRToADFMapper class following existing mapper pattern
- Main transformation method:

  ```typescript
  mapToADF(adr: ADREntity): ADFDoc {
    const builder = new ADFBuilder().doc();

    this.addTitle(builder, adr);
    this.addMetadataTable(builder, adr);
    this.addOverview(builder, adr);
    this.addProblemStatement(builder, adr);
    this.addOptions(builder, adr);
    this.addEvaluationCriteria(builder, adr);
    this.addDecision(builder, adr);
    this.addImplementationPlan(builder, adr);
    this.addARBReview(builder, adr);
    this.addRelatedInformation(builder, adr);

    const adf = builder.build();

    // Validate before returning
    const validator = new ADFValidator();
    const result = validator.validate(adf);
    if (!result.valid) {
      throw new Error(`Invalid ADF generated: ${result.errors.join(', ')}`);
    }

    return adf;
  }
  ```

- Section transformation methods:
  - `addTitle(builder, adr)` - H1 heading with ADR ID and title
  - `addMetadataTable(builder, adr)` - Table with Status, Decision Date, Tags
  - `addOverview(builder, adr)` - Info panel with overview text
  - `addProblemStatement(builder, adr)` - H2 + paragraphs
  - `addOptions(builder, adr)` - H2 + H3 per option with benefits/risks as lists
  - `addEvaluationCriteria(builder, adr)` - Table with criteria and weights
  - `addDecision(builder, adr)` - Success panel with decision outcome
  - `addImplementationPlan(builder, adr)` - Table with milestones and dates
  - `addARBReview(builder, adr)` - Panel with review notes
  - `addRelatedInformation(builder, adr)` - Bullet list of links/references

### Test Strategy

- Unit test each section transformation method independently
- Test with minimal ADR (only required fields)
- Test with complete ADR (all sections populated)
- Test with missing optional sections (should skip gracefully)
- Test with special characters and Unicode content
- Test with nested lists and complex tables
- Verify generated ADF matches expected fixtures
- Mock ADFBuilder and ADFValidator for isolated mapper testing

---

## Task 5: Publisher Service Integration

**Status:** [ ] Not Started
**Estimated Time:** 4 hours
**Dependencies:** Task 4 (ADR to ADF Mapper)

### Acceptance Criteria

- [ ] Tests written and failing (Red)
- [ ] Implementation passes tests (Green)
- [ ] Code refactored (Refactor)
- [ ] Publisher service supports format parameter ('adf' | 'wiki')
- [ ] ADF format is default for new exports
- [ ] Wiki Markup format still supported for backward compatibility
- [ ] ConfluenceService updated to accept ADF JSON payload
- [ ] API endpoint enhanced with format selection
- [ ] Error handling for ADF validation failures
- [ ] Integration tests verify both formats work

### Files to Modify

- [ ] `/apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.ts` - Add ADF support
- [ ] `/apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts` - Update tests
- [ ] `/libs/confluence-client/src/lib/services/confluence.service.ts` - Support ADF payload
- [ ] `/libs/confluence-client/src/lib/services/confluence.service.spec.ts` - Update tests
- [ ] `/apps/product-initiatives-api/src/architecture-decision-records/controllers/adr.controller.ts` - Add format parameter
- [ ] `/apps/product-initiatives-api/src/architecture-decision-records/controllers/adr.controller.spec.ts` - Update tests
- [ ] `/apps/product-initiatives-api/src/architecture-decision-records/dto/publish-adr.dto.ts` - Add format field

### Implementation Notes

- Update ADRConfluencePublisherService:

  ```typescript
  async publishToConfluence(
    adr: ADREntity,
    format: 'adf' | 'wiki' = 'adf'
  ): Promise<PublishADRResult> {
    try {
      let content: string;

      if (format === 'adf') {
        const adfMapper = new ADRToADFMapper();
        const adfDoc = adfMapper.mapToADF(adr);
        content = JSON.stringify(adfDoc);
      } else {
        // Existing wiki markup logic
        const wikiContent = this.mapper.mapToWikiMarkup(adr);
        content = wikiContent;
      }

      const result = await this.confluenceService.updatePage(
        pageId,
        adr.title,
        content,
        format === 'adf' ? 'storage' : 'wiki'
      );

      return {
        success: true,
        pageId: result.id,
        pageUrl: result._links.webui,
        format: format,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  ```

- Update ConfluenceService to handle ADF:
  - Add format parameter to createPage and updatePage methods
  - Set Content-Type header based on format
  - Send ADF as JSON in body.storage.value field
- Update API controller:
  - Add format parameter to export endpoint DTO
  - Default to 'adf' for new exports
  - Document format options in OpenAPI spec

### Test Strategy

- Unit test publisher service with both formats
- Mock ConfluenceService to verify correct payload sent
- Test ADF validation errors are properly caught and returned
- Test backward compatibility with wiki format
- Integration test with mock Confluence API
- Verify Content-Type headers are correct for each format

---

## Task 6: E2E Testing with Real Services

**Status:** [ ] Not Started
**Estimated Time:** 6 hours
**Dependencies:** Task 5 (Publisher Service Integration)

### Acceptance Criteria

- [ ] Cucumber feature files define test scenarios
- [ ] Playwright step definitions implement test actions
- [ ] Page Objects encapsulate UI interactions
- [ ] Docker Compose configuration for test environment
- [ ] Tests use real PostgreSQL database (no mocks)
- [ ] Tests use real ADR API service
- [ ] Mock Confluence API for validation (or sandbox instance)
- [ ] All scenarios pass: simple ADR, complex ADR, validation
- [ ] Test data fixtures loaded before each scenario
- [ ] Environment cleanup after each test run

### Files to Create

- [ ] `/test/e2e/features/adf-export.feature` - Cucumber scenarios
- [ ] `/test/e2e/step-definitions/adf-export.steps.ts` - Step implementations
- [ ] `/test/e2e/page-objects/adr-export.page.ts` - Page Object for export UI
- [ ] `/test/e2e/support/confluence-mock.ts` - Mock Confluence API server
- [ ] `/test/fixtures/docker-compose.e2e.yml` - Test environment setup
- [ ] `/test/fixtures/seed-data/adrs-for-e2e.sql` - Database seed data

### Implementation Notes

- Run spec-e2e-test-generator agent first to scaffold test structure:
  ```bash
  # Agent generates: .feature, .steps.ts, .page.ts, docker-compose.e2e.yml
  # Developer then implements actual test scenarios
  ```
- Cucumber scenarios based on acceptance criteria from requirements:

  ```gherkin
  Feature: ADF Format Export

  Background:
    Given the ADR service is running
    And the database contains test ADRs

  Scenario: Export simple ADR to ADF
    Given an ADR exists with ID "ADR-001" and basic content
    When I export the ADR in ADF format
    Then the response contains valid ADF JSON
    And the ADF document version is 1
    And the document contains paragraph and heading nodes
    And the ADF passes schema validation

  Scenario: Export complex ADR with all sections
    Given an ADR exists with ID "ADR-002" with tables, panels, and code blocks
    When I export the ADR in ADF format
    Then all sections are properly converted to ADF nodes
    And the metadata table has correct structure
    And status panels use appropriate types
    And code blocks include language attributes
    And the ADF passes schema validation

  Scenario: Validate ADF before export prevents malformed content
    Given an ADR exists with invalid special characters
    When I export the ADR in ADF format
    Then the content is sanitized
    And the generated ADF passes validation
    And no malformed JSON is produced

  Scenario: Backward compatibility with Wiki Markup format
    Given an ADR exists with ID "ADR-003"
    When I export the ADR in wiki format
    Then the response contains wiki markup text
    And the wiki markup is properly formatted
  ```

- Step definitions use Playwright for HTTP requests:

  ```typescript
  Given(
    'an ADR exists with ID {string} and basic content',
    async (adrId: string) => {
      // Create ADR via API
      const response = await request.post(
        '/api/architecture-decision-records',
        {
          data: {
            adrId: adrId,
            title: 'Test ADR',
            status: 'Proposed',
            problemStatement: 'Test problem',
            // ...
          },
        }
      );
      expect(response.ok()).toBeTruthy();
      this.adrId = (await response.json()).id;
    }
  );

  When('I export the ADR in ADF format', async () => {
    this.exportResponse = await request.post(
      `/api/architecture-decision-records/${this.adrId}/generate-adf`
    );
  });

  Then('the response contains valid ADF JSON', async () => {
    const body = await this.exportResponse.json();
    expect(body.adf).toBeDefined();
    expect(body.adf.type).toBe('doc');
    expect(body.adf.version).toBe(1);
  });
  ```

- Docker Compose test environment:

  ```yaml
  services:
    postgres:
      image: postgres:15
      environment:
        POSTGRES_DB: adr_test
        POSTGRES_USER: test
        POSTGRES_PASSWORD: test

    api:
      build: ../../
      depends_on:
        - postgres
      environment:
        DATABASE_URL: postgresql://test:test@postgres:5432/adr_test
  ```

- Mock Confluence API for validation (optional - can use real sandbox):

  ```typescript
  // Simple Express server that validates ADF and returns success
  const confluenceMock = express();
  confluenceMock.post('/rest/api/content', (req, res) => {
    const adf = JSON.parse(req.body.body.storage.value);
    const validator = new ADFValidator();
    const result = validator.validate(adf);

    if (result.valid) {
      res.json({ id: 'mock-page-id', _links: { webui: '/mock-page' } });
    } else {
      res.status(400).json({ errors: result.errors });
    }
  });
  ```

### Test Strategy

- Run spec-e2e-test-generator agent to generate scaffolding
- Implement step definitions following generated structure
- Use real database with test fixtures (no mocking database)
- Use real ADR API service (no mocking internal services)
- Mock only external Confluence API (or use sandbox)
- Reset database between scenarios
- Verify ADF output against expected JSON fixtures
- Test performance: export should complete < 500ms
- Test error scenarios: invalid ADR data, validation failures
- Run in CI/CD pipeline with docker-compose up/down

---

## Definition of Done

Each task is complete when:

- [ ] All unit tests pass (Red → Green → Refactor cycle completed)
- [ ] Code coverage ≥ 80% for new code
- [ ] TypeScript strict mode passes with no errors
- [ ] ESLint/Prettier formatting applied
- [ ] Code reviewed and approved
- [ ] Documentation updated (JSDoc comments for public APIs)
- [ ] Integration tests pass (where applicable)
- [ ] No breaking changes to existing Wiki Markup functionality

## Feature Complete When

All tasks completed AND:

- [ ] E2E tests pass in CI/CD pipeline
- [ ] Performance benchmark: < 500ms export time (95th percentile)
- [ ] All acceptance criteria from requirements.md met
- [ ] API documentation updated with format parameter
- [ ] Migration guide written for switching from Wiki Markup to ADF
- [ ] Feature flag enabled for ADF export (if using feature flags)

---

## Notes

- **TDD Approach:** Write tests first for every task (Red-Green-Refactor)
- **Parallel Support:** Both ADF and Wiki Markup formats maintained
- **Type Safety:** TypeScript strict mode enforced throughout
- **No Mocking Internal Services:** E2E tests use real database and API
- **Real Services:** Use Docker Compose to orchestrate test environment
- **Performance:** Monitor export time; optimize if exceeds 500ms
- **Validation:** ADF schema validation is critical - never skip
- **Error Handling:** Provide clear error messages for validation failures

## Risk Mitigation

- **Risk:** ADF schema changes in future Confluence versions

  - **Mitigation:** Pin ADF schema version, add schema compatibility tests

- **Risk:** Large ADRs exceed performance target

  - **Mitigation:** Add performance tests early, optimize builder if needed

- **Risk:** Breaking existing Wiki Markup exports

  - **Mitigation:** Maintain parallel implementation, comprehensive regression tests

- **Risk:** Complex nested structures cause validation failures
  - **Mitigation:** Extensive unit tests for nested content, clear validation errors
