# Implementation Tasks: Publish Technical Requirements to Confluence

**Feature Branch**: `003-confluence-technical-requirements`
**Generated**: 2025-11-05
**Status**: Ready for Implementation
**Approach**: Test-Driven Development (TDD)

---

## Task Tracking

### Phase 1: Setup (No Story Labels)

- [x] T001 [P] Create mappers directory at `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/`
- [x] T002 [P] Create services directory (if not exists) at `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/`

---

### Phase 2: Foundational Infrastructure (No Story Labels)

- [x] T003 Create shared ADF types/interfaces in mapper file at `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts` (empty class with imports only)

---

### Phase 3: User Story 1 - Core Publishing (P1) [US1]

**Goal**: Publish technical requirements to existing Confluence page

**Independent Test**: Create document, set URL, publish successfully

#### T004-T009: Mapper Foundation Tests (TDD - RED)

- [ ] T004 [US1] Write test for basic ADF structure with H1 heading and metadata panel in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T005 [US1] Write test for metadata section rendering (info panel, status badge, dates) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T006 [US1] Write test for assumptions section with bullet list in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T007 [US1] Write test for problem/solution context section (4 subsections) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T008 [US1] Write test for empty/minimal document handling (only required fields) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T009 [US1] Write test for ADF validation success after document generation in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`

#### T010-T015: Mapper Foundation Implementation (TDD - GREEN)

- [ ] T010 [US1] Implement `mapToADF()` method with document builder initialization in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T011 [US1] Implement `buildMetadataSection()` with H1 heading, info panel, and status badge in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T012 [US1] Implement `buildAssumptions()` with conditional rendering (bullet list or placeholder) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T013 [US1] Implement `buildProblemSolutionContext()` with 4 subsections (H3 headings + paragraphs) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T014 [US1] Implement ADF document validation using ADFValidator in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T015 [US1] Verify all T004-T009 tests pass (GREEN)

#### T016-T021: Publisher Service Tests (TDD - RED)

- [ ] T016 [US1] Write test for successful publish flow (load document, validate URL, map to ADF, call Confluence API) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.spec.ts`
- [ ] T017 [US1] Write test for missing confluencePageUrl error handling in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.spec.ts`
- [ ] T018 [US1] Write test for invalid URL format error handling in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.spec.ts`
- [ ] T019 [US1] Write test for document not found error handling in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.spec.ts`
- [ ] T020 [US1] Write test for Confluence API failure handling in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.spec.ts`
- [ ] T021 [US1] Write test for page ID extraction from URL (regex validation) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.spec.ts`

#### T022-T026: Publisher Service Implementation (TDD - GREEN)

- [ ] T022 [US1] Implement `TechnicalRequirementsConfluencePublisherService` class with constructor DI in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.ts`
- [ ] T023 [US1] Implement `publish()` method with document loading and URL validation in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.ts`
- [ ] T024 [US1] Implement `extractPageIdFromUrl()` private method with regex extraction in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.ts`
- [ ] T025 [US1] Implement ADF transformation and Confluence API call in `publish()` method in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.ts`
- [ ] T026 [US1] Verify all T016-T021 tests pass (GREEN)

#### T027-T030: Controller Integration

- [ ] T027 [US1] Add `POST /:id/publish-to-confluence` endpoint to controller in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/technical-requirements.controller.ts`
- [ ] T028 [US1] Register `TechnicalRequirementsConfluencePublisherService` in module providers in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/technical-requirements.module.ts`
- [ ] T029 [US1] Write integration test for publish endpoint (end-to-end API call) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/integration/technical-requirements-confluence-publisher.integration.spec.ts`
- [ ] T030 [US1] Verify integration test passes with minimal document (metadata + assumptions + problem/solution context only)

#### T031-T033: MCP Tool Registration

- [ ] T031 [US1] Create `publish-technical-requirements.tool.ts` with MCP tool definition (name, description, schema) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-mcp/src/tools/technical-requirements/publish-technical-requirements.tool.ts`
- [ ] T032 [US1] Implement tool handler calling publisher service in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-mcp/src/tools/technical-requirements/publish-technical-requirements.tool.ts`
- [ ] T033 [US1] Register tool in MCP server in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-mcp/src/main.ts`

---

### Phase 4: User Story 2 - Formatting Quality (P2) [US2]

**Goal**: Format complex technical data into structured tables

**Independent Test**: Verify all sections render with proper ADF structure

#### T034-T041: Security Section Tests (TDD - RED)

- [ ] T034 [US2] Write test for OAuth2 scopes table (3 columns: Scope, Purpose, User Roles) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T035 [US2] Write test for OAuth2 scopes with inline code formatting for scope field in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T036 [US2] Write test for OAuth2 empty array handling (placeholder text) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T037 [US2] Write test for RBAC table (6 columns: Role, Control Name, Resource, Access Level, Context, Required Scope) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T038 [US2] Write test for RBAC with inline code formatting for dataResource and requiredScope fields in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T039 [US2] Write test for RBAC empty array handling (placeholder text) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T040 [US2] Write test for security section H2 heading and H3 subsections structure in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T041 [US2] Write test for table headers with proper background colors (#deebff) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`

#### T042-T047: Security Section Implementation (TDD - GREEN)

- [ ] T042 [US2] Implement `buildSecurityAuthentication()` method with H2 heading in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T043 [US2] Implement `buildOAuth2ScopesTable()` with 3-column table and conditional rendering in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T044 [US2] Implement inline code formatting for OAuth2 scope field using ADFBuilder.code() in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T045 [US2] Implement `buildRBACTable()` with 6-column table and conditional rendering in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T046 [US2] Implement inline code formatting for RBAC dataResource and requiredScope fields in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T047 [US2] Verify all T034-T041 tests pass (GREEN)

#### T048-T055: Service Dependencies Section Tests (TDD - RED)

- [ ] T048 [US2] Write test for internal services table (3 columns: Service, FHIR Endpoint, Purpose) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T049 [US2] Write test for external outgoing endpoints table (6 columns: System, Endpoint, Type, API Type, Authentication, Purpose) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T050 [US2] Write test for external incoming endpoints table (same structure as outgoing) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T051 [US2] Write test for GraphQL queries table (4 columns: Query Name, Purpose, Data Resources, Operation Type) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T052 [US2] Write test for GraphQL mutations table (4 columns: Mutation Name, Purpose, Operation, Operation Type) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T053 [US2] Write test for empty arrays in each subsection (placeholder text for each) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T054 [US2] Write test for inline code formatting for fhirEndpoint, apiType, queryName, mutationName fields in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T055 [US2] Write test for service dependencies heading hierarchy (H2 main, H3 subsections, H4 for external integrations) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`

#### T056-T063: Service Dependencies Section Implementation (TDD - GREEN)

- [ ] T056 [US2] Implement `buildServiceDependencies()` method with H2 heading in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T057 [US2] Implement `buildInternalServicesTable()` with 3-column table and inline code for endpoints in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T058 [US2] Implement `buildExternalIntegrationsSection()` with H3 heading and H4 subsections in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T059 [US2] Implement `buildOutgoingEndpointsTable()` with 6-column table in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T060 [US2] Implement `buildIncomingEndpointsTable()` with 6-column table in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T061 [US2] Implement `buildGraphQLRequirements()` with H3 heading and H4 subsections in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T062 [US2] Implement `buildGraphQLQueriesTable()` and `buildGraphQLMutationsTable()` with 4-column tables in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T063 [US2] Verify all T048-T055 tests pass (GREEN)

#### T064-T072: Workflow Orchestration Section Tests (TDD - RED)

- [ ] T064 [US2] Write test for workflow definitions table (7 columns: Name, Type, BPM Elements, DMN Tables, External Calls, Human Tasks, Error Paths) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T065 [US2] Write test for workflow details table per workflow (3-4 columns: Step #, Action, Actor, optional Error Handling) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T066 [US2] Write test for decision tables with dynamic columns (inputs | outputs | action) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T067 [US2] Write test for decision table header colors (blue for inputs, green for outputs, yellow for action) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T068 [US2] Write test for null values in decision table outputs rendered as "N/A" in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T069 [US2] Write test for workflow orchestration heading hierarchy (H2 main, H3 subsections, H4 for individual workflows/tables) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T070 [US2] Write test for empty arrays (workflows, details, decision tables) with placeholder text in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T071 [US2] Write test for decision table with 5+ inputs and 3+ outputs (wide table validation) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T072 [US2] Write test for error handling column conditional rendering (only if any step has errorHandling) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`

#### T073-T080: Workflow Orchestration Section Implementation (TDD - GREEN)

- [ ] T073 [US2] Implement `buildWorkflowOrchestration()` method with H2 heading in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T074 [US2] Implement `buildWorkflowDefinitionsTable()` with 7-column table in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T075 [US2] Implement `buildWorkflowDetails()` with H3 heading and per-workflow H4 + table in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T076 [US2] Implement `buildWorkflowDetailsTable()` with dynamic error handling column logic in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T077 [US2] Implement `buildDecisionTables()` with H3 heading and per-table H4 in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T078 [US2] Implement `buildDecisionTable()` with dynamic column generation (inputs.length + outputs.length + 1) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T079 [US2] Implement decision table header colors and null value handling ("N/A" for null outputs) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T080 [US2] Verify all T064-T072 tests pass (GREEN)

#### T081-T088: Remaining Sections Tests (TDD - RED)

- [ ] T081 [P] [US2] Write test for healthcare standards FHIR resource mapping table (3 columns) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T082 [P] [US2] Write test for events & notifications lifecycle events table (6 columns) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T083 [P] [US2] Write test for UI technical requirements (screens, components, notifications, documents) with 4 separate tables in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T084 [P] [US2] Write test for performance & scale (targets, projections, retention, growth) with 4 separate tables in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T085 [P] [US2] Write test for testing & quality section (test scenarios with Given/When/Then, smoke tests, monitoring) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T086 [P] [US2] Write test for risks & mitigations table (5 columns with impact-based row coloring) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T087 [P] [US2] Write test for open questions section (separate tables for answered/unanswered questions) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T088 [US2] Write test for complete document with all sections populated (full integration test) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`

#### T089-T096: Remaining Sections Implementation (TDD - GREEN)

- [ ] T089 [P] [US2] Implement `buildHealthcareStandards()` with FHIR resource mapping table in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T090 [P] [US2] Implement `buildEventsNotifications()` with lifecycle events table in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T091 [P] [US2] Implement `buildUITechnicalRequirements()` with 4 subsection tables in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T092 [P] [US2] Implement `buildPerformanceScale()` with 4 subsection tables in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T093 [P] [US2] Implement `buildTestingQuality()` with test scenarios (Given/When/Then bullet lists), smoke tests, and monitoring tables in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T094 [P] [US2] Implement `buildRisksMitigations()` with technical risks table and impact-based row coloring in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T095 [P] [US2] Implement `buildOpenQuestions()` with separate answered/unanswered tables in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T096 [US2] Verify all T081-T088 tests pass (GREEN) and complete document renders successfully

#### T097-T098: Integration Testing for All Sections

- [ ] T097 [US2] Update integration test with full document (all 13 sections populated) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/integration/technical-requirements-confluence-publisher.integration.spec.ts`
- [ ] T098 [US2] Verify integration test passes with complex document (100+ RBAC rules, 50+ workflow steps, multiple decision tables)

---

### Phase 5: User Story 3 - Navigation (P3) [US3]

**Goal**: Optimize document structure for navigation

**Independent Test**: Verify heading hierarchy enables Confluence TOC

#### T099-T102: Heading Hierarchy Validation Tests (TDD - RED)

- [ ] T099 [US3] Write test for proper heading hierarchy (H1 → H2 → H3, no skipping levels) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T100 [US3] Write test for single H1 heading (feature title) at document start in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T101 [US3] Write test for all 13 major sections having H2 headings in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T102 [US3] Write test for subsections using H3 (OAuth2, RBAC) and H4 (individual workflows, decision tables) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`

#### T103-T105: Heading Hierarchy Validation Implementation (TDD - GREEN)

- [ ] T103 [US3] Implement heading hierarchy validation logic in mapper (verify no level skipping) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T104 [US3] Add comments documenting heading hierarchy for each section in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T105 [US3] Verify all T099-T102 tests pass (GREEN)

#### T106-T108: Table of Contents Optimization Tests (TDD - RED)

- [ ] T106 [US3] Write test for section rule separators (hr elements between major sections) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T107 [US3] Write test for table positioning relative to headings (table immediately after H3/H4) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`
- [ ] T108 [US3] Write test for empty sections not creating orphan headings (conditional section rendering) in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.spec.ts`

#### T109-T110: Table of Contents Optimization Implementation (TDD - GREEN)

- [ ] T109 [US3] Add rule separators between major sections in mapper implementation in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- [ ] T110 [US3] Verify all T106-T108 tests pass (GREEN) and document structure is optimal for Confluence TOC

---

### Phase 6: Polish & Integration (No Story Labels)

#### T111-T114: Code Quality & Documentation

- [ ] T111 [P] Run linter and fix any issues: `npm run lint` in `/Users/rnorman/Projects/principal-architect-service`
- [ ] T112 [P] Run formatter: `npm run format` in `/Users/rnorman/Projects/principal-architect-service`
- [ ] T113 [P] Verify test coverage is 80%+ for mapper and publisher service: `npm test -- --coverage` in `/Users/rnorman/Projects/principal-architect-service`
- [ ] T114 Add JSDoc comments to all public methods in mapper and publisher service in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/mappers/` and `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/technical-requirements/services/`

#### T115-T117: E2E Testing

- [ ] T115 Write E2E test for full publish workflow via MCP tool in `/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api-e2e/src/technical-requirements-confluence-publisher.e2e.spec.ts`
- [ ] T116 Verify E2E test passes with actual Confluence instance (or mock)
- [ ] T117 Test published document renders correctly in Confluence UI (manual verification or screenshot comparison)

#### T118-T120: Final Validation

- [ ] T118 Run all tests: `npm test` in `/Users/rnorman/Projects/principal-architect-service`
- [ ] T119 Run affected build: `nx affected:build` in `/Users/rnorman/Projects/principal-architect-service`
- [ ] T120 Verify MCP tool is discoverable in Claude Desktop and can be invoked successfully

---

## Dependencies

### Story Dependencies (Sequential Order)

1. **Phase 1-2**: Setup and foundational infrastructure (no dependencies)
2. **Phase 3 (US1)**: Core publishing functionality - MUST complete before US2/US3
3. **Phase 4 (US2)**: Formatting quality - DEPENDS ON US1 completion
4. **Phase 5 (US3)**: Navigation optimization - DEPENDS ON US1 completion, CAN run parallel with US2
5. **Phase 6**: Polish and integration - DEPENDS ON US1/US2/US3 completion

### MVP Scope (Phase 3 Only)

To deliver the minimum viable product (MVP), implement only:

- **Phase 1-2**: Setup (T001-T003)
- **Phase 3**: User Story 1 - Core Publishing (T004-T033)

This delivers the core value: publish technical requirements to Confluence with basic formatting (metadata, assumptions, problem/solution context).

### Parallel Execution Opportunities

Tasks marked with `[P]` can be executed in parallel when no dependencies exist:

- **T001-T002**: Directory creation (parallel setup)
- **T004-T009**: Mapper tests (parallel test writing)
- **T016-T021**: Publisher service tests (parallel test writing)
- **T034-T041**: Security section tests (parallel test writing)
- **T048-T055**: Service dependencies tests (parallel test writing)
- **T064-T072**: Workflow orchestration tests (parallel test writing)
- **T081-T087**: Remaining sections tests (parallel test writing)
- **T089-T095**: Remaining sections implementation (parallel implementation for independent sections)
- **T111-T112**: Linting and formatting (parallel code quality checks)

---

## Success Criteria

### User Story 1 (P1) - Core Publishing

- [ ] Technical lead can publish a minimal technical requirements document to Confluence
- [ ] Document includes metadata panel with status badge and timestamps
- [ ] Document includes assumptions list and problem/solution context
- [ ] Publish succeeds in under 15 seconds for minimal document
- [ ] Error messages are clear and actionable (missing URL, invalid URL, document not found)
- [ ] MCP tool is registered and callable from Claude Desktop

### User Story 2 (P2) - Formatting Quality

- [ ] All 13 major sections render with proper structure (headings, tables, panels)
- [ ] Complex tables render correctly: OAuth2 (3 cols), RBAC (6 cols), workflows (7 cols), decision tables (dynamic)
- [ ] Inline code formatting applied to technical identifiers (scopes, endpoints, FHIR resources)
- [ ] Empty arrays show placeholder text instead of empty tables
- [ ] Decision tables support dynamic columns (5+ inputs, 3+ outputs)
- [ ] Document with 100+ RBAC rules and 50+ workflow steps publishes successfully
- [ ] Published document requires no manual formatting fixes in Confluence

### User Story 3 (P3) - Navigation

- [ ] Document uses proper heading hierarchy (H1 → H2 → H3 → H4, no skipping)
- [ ] Confluence auto-generates table of contents from heading structure
- [ ] Engineers can locate specific sections (security, workflows, dependencies) in under 30 seconds
- [ ] Rule separators clearly delineate major sections
- [ ] Empty sections do not create orphan headings

---

## Technical Notes

### TDD Workflow

For each user story phase:

1. **RED**: Write tests first (all tests fail)
2. **GREEN**: Implement minimum code to pass tests
3. **REFACTOR**: Clean up implementation without breaking tests

### Mapper Architecture

The mapper follows the established pattern from `InitiativeReleasesToADFMapper`:

- Single responsibility: Transform JSON to ADF
- Private methods for each section (composability)
- Streaming table generation via ADFBuilder
- ADF validation before returning document
- Conditional rendering for empty arrays

### Publisher Service Architecture

The publisher service follows the established pattern from `InitiativeReleasesConfluencePublisherService`:

- Constructor dependency injection (storage, Confluence service)
- Mapper instantiated as private field
- `publish(id: string)` method with try/catch error handling
- URL extraction via regex
- Returns `PublishResult` interface (success + pageUrl OR success + error)

### File Organization

```
technical-requirements/
├── mappers/
│   ├── technical-requirements-to-adf.mapper.ts       # NEW
│   └── technical-requirements-to-adf.mapper.spec.ts  # NEW
├── services/
│   ├── technical-requirements-confluence-publisher.service.ts       # NEW
│   └── technical-requirements-confluence-publisher.service.spec.ts  # NEW
├── integration/
│   └── technical-requirements-confluence-publisher.integration.spec.ts  # NEW
└── technical-requirements.controller.ts              # MODIFIED (add publish endpoint)
```

### Test Coverage Targets

- Mapper: 90%+ (comprehensive table generation logic)
- Publisher service: 85%+ (all error paths covered)
- Integration tests: 100% of happy path + critical error scenarios

---

## Estimated Effort

### MVP (User Story 1 Only)

- **Setup**: 30 minutes (T001-T003)
- **Mapper tests + implementation**: 4 hours (T004-T015)
- **Publisher tests + implementation**: 3 hours (T016-T026)
- **Controller + integration**: 2 hours (T027-T030)
- **MCP tool**: 1 hour (T031-T033)
- **Total MVP**: ~10-11 hours

### Full Implementation (All User Stories)

- **User Story 1 (MVP)**: 10-11 hours
- **User Story 2 (Formatting)**: 12-14 hours (complex tables, many sections)
- **User Story 3 (Navigation)**: 2-3 hours (validation and optimization)
- **Polish & Integration**: 2-3 hours
- **Total Full**: ~28-31 hours

---

## Risk Mitigation

| Risk                                                    | Mitigation Strategy                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Large tables (100+ RBAC rules) exceed Confluence limits | Test with large datasets early; implement chunking if needed (noted in data-model.md) |
| Decision table dynamic columns are complex              | Start with fixed 3-input/2-output test case; generalize after working                 |
| ADF validation failures for complex structures          | Validate incrementally after each section; use existing ADFValidator                  |
| Performance degradation for large documents             | Benchmark mapper with 100+ tables; optimize if > 5 seconds                            |

---

**Ready to begin implementation following TDD approach.**
