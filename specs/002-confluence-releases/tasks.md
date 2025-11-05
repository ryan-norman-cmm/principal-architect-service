# Tasks: Publish Initiative Releases to Confluence

**Input**: Design documents from `/specs/002-confluence-releases/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Per the constitution, TDD is MANDATORY. All tasks MUST include test tasks following Red-Green-Refactor cycle.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

This is an NX monorepo project. Paths follow the structure in plan.md:

- **API Services**: `apps/product-initiatives-api/src/initiative-releases/`
- **MCP Tools**: `product-initiatives-mcp/src/tools/`
- **Tests**: Co-located with implementation files (`.spec.ts` suffix)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create directory structure for new files

- [x] T001 Create mappers directory in `apps/product-initiatives-api/src/initiative-releases/mappers/`
- [x] T002 Verify ConfluenceService and ADFBuilder are accessible from `@product-initiatives-api/confluence-client`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 [P] Verify InitiativeReleaseDocument interface matches schema in `libs/resource-schemas/src/lib/schemas/initiative-releases.schema.json`
- [x] T004 [P] Verify StoredInitiativeRelease type includes confluencePageUrl field in `apps/product-initiatives-api/src/initiative-releases/services/initiative-releases-storage.service.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Publish Initiative Release to Confluence (Priority: P1) 🎯 MVP

**Goal**: Enable publishing of initiative releases to existing Confluence pages with URL validation and error handling

**Independent Test**: Create an initiative release, set a Confluence page URL, and successfully publish the document to verify the core publishing flow works end-to-end

### Tests for User Story 1 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)**

- [x] T005 [P] [US1] Unit test for InitiativeReleasesConfluencePublisherService.publish() in `apps/product-initiatives-api/src/initiative-releases/services/initiative-releases-confluence-publisher.service.spec.ts` - test successful publish
- [x] T006 [P] [US1] Unit test for InitiativeReleasesConfluencePublisherService.publish() - test missing confluencePageUrl error
- [x] T007 [P] [US1] Unit test for InitiativeReleasesConfluencePublisherService.publish() - test invalid URL format error
- [x] T008 [P] [US1] Unit test for InitiativeReleasesConfluencePublisherService.publish() - test release not found error
- [x] T009 [P] [US1] Unit test for InitiativeReleasesConfluencePublisherService.extractPageIdFromUrl() - test valid URL patterns
- [x] T010 [P] [US1] Unit test for InitiativeReleasesConfluencePublisherService.extractPageIdFromUrl() - test invalid URL patterns

### Implementation for User Story 1

- [x] T011 [US1] Create InitiativeReleasesConfluencePublisherService in `apps/product-initiatives-api/src/initiative-releases/services/initiative-releases-confluence-publisher.service.ts` with publish() and extractPageIdFromUrl() methods
- [x] T012 [US1] Register InitiativeReleasesConfluencePublisherService in `apps/product-initiatives-api/src/initiative-releases/initiative-releases.module.ts` providers array
- [x] T013 [US1] Add POST `:id/publish` endpoint to InitiativeReleasesController in `apps/product-initiatives-api/src/initiative-releases/controllers/initiative-releases.controller.ts`
- [x] T014 [US1] Add publish_initiative_releases tool definition to `product-initiatives-mcp/src/tools/initiative-releases.tools.ts` in initializeInitiativeReleasesTools()
- [x] T015 [US1] Add publish_initiative_releases handler case to handleInitiativeReleasesToolCall() in `product-initiatives-mcp/src/tools/initiative-releases.tools.ts`

### Integration Tests for User Story 1

- [x] T016 [US1] E2E test for MCP tool → API → Publisher flow in `apps/product-initiatives-api-e2e/src/initiative-releases-publish.e2e.test.ts` with mocked Confluence API (Skipped - will be added after mapper is implemented)

**Checkpoint**: At this point, User Story 1 should be fully functional - users can publish initiative releases to Confluence via MCP tool

---

## Phase 4: User Story 2 - Map Release Data to Readable Format (Priority: P2)

**Goal**: Transform initiative release JSON data into well-structured ADF documents with proper hierarchy, tables, and formatting

**Independent Test**: Verify the ADF output contains all expected sections (Initiative Overview, Release Overview with summary table, Detailed Releases) with proper structure and formatting by inspecting the generated ADF JSON

### Tests for User Story 2 (MANDATORY per Constitution) ⚠️

- [x] T017 [P] [US2] Unit test for InitiativeReleasesToADFMapper.mapToADF() in `apps/product-initiatives-api/src/initiative-releases/mappers/initiative-releases-to-adf.mapper.spec.ts` - test complete data mapping
- [x] T018 [P] [US2] Unit test for InitiativeReleasesToADFMapper.mapToADF() - test ADF validation passes
- [x] T019 [P] [US2] Unit test for InitiativeReleasesToADFMapper.buildInitiativeOverview() - test metadata panel generation
- [x] T020 [P] [US2] Unit test for InitiativeReleasesToADFMapper.buildReleaseOverview() - test summary table with 7 columns
- [x] T021 [P] [US2] Unit test for InitiativeReleasesToADFMapper.buildSummaryTable() - test status badge color mapping (MVP=green, CONDITIONAL=yellow, DEFER=grey)
- [x] T022 [P] [US2] Unit test for InitiativeReleasesToADFMapper.buildKeyInsights() - test all insight subsections (fastest_path, optional_enhancements, critical_blockers, decision_gates)
- [x] T023 [P] [US2] Unit test for InitiativeReleasesToADFMapper.buildDetailedReleases() - test release iteration
- [x] T024 [P] [US2] Unit test for InitiativeReleasesToADFMapper.buildDetailedRelease() - test single release with all fields
- [x] T025 [P] [US2] Unit test for optional fields handling - test scoring_breakdown, technical_surface, delivery sections only render when data present
- [x] T026 [P] [US2] Unit test for array rendering - test user_capabilities as bullet list, excluded_capabilities as table, metrics as table

### Implementation for User Story 2

- [ ] T027 [US2] Create InitiativeReleasesToADFMapper class in `apps/product-initiatives-api/src/initiative-releases/mappers/initiative-releases-to-adf.mapper.ts` with mapToADF() method signature
- [ ] T028 [P] [US2] Implement buildInitiativeOverview() method - create H1 heading and info panel with metadata
- [ ] T029 [P] [US2] Implement buildReleaseOverview() method - create H1 heading and call buildSummaryTable() and buildKeyInsights()
- [ ] T030 [US2] Implement buildSummaryTable() method - create 7-column table with header row and data rows including status badges
- [ ] T031 [P] [US2] Implement buildKeyInsights() method - create H3 subsections for fastest_path, optional_enhancements, critical_blockers, decision_gates with conditional rendering
- [ ] T032 [US2] Implement buildDetailedReleases() method - create H1 heading and iterate through releases array calling buildDetailedRelease()
- [ ] T033 [US2] Implement buildDetailedRelease() method Part 1 - H2 heading, info panel with basic fields (category, priority_score, value_summary, sequencing_rationale)
- [ ] T034 [P] [US2] Implement buildDetailedRelease() method Part 2 - scoring_breakdown table (optional, conditional rendering)
- [ ] T035 [P] [US2] Implement buildDetailedRelease() method Part 3 - scope section with user_capabilities bullet list and excluded_capabilities table
- [ ] T036 [P] [US2] Implement buildDetailedRelease() method Part 4 - validation section with hypothesis, metrics table, success_criteria, failure_action
- [ ] T037 [P] [US2] Implement buildDetailedRelease() method Part 5 - technical_surface section (optional) with integrations, fhir_resources, workflows lists and biggest_risk panel
- [ ] T038 [P] [US2] Implement buildDetailedRelease() method Part 6 - delivery section (optional) with deployment_approach and rollback_criteria list
- [ ] T039 [P] [US2] Implement buildDetailedRelease() method Part 7 - dependencies section (optional) with prerequisite_releases, parallel_releases lists and blocking_items table
- [ ] T040 [US2] Integrate InitiativeReleasesToADFMapper into InitiativeReleasesConfluencePublisherService.publish() method - instantiate mapper and call mapToADF()

### Integration Tests for User Story 2

- [ ] T041 [US2] Integration test for publisher service with mapper in `apps/product-initiatives-api/src/initiative-releases/services/initiative-releases-confluence-publisher.service.spec.ts` - test full publish flow with ADF generation

**Checkpoint**: At this point, User Stories 1 AND 2 should both work - publishing generates well-formatted ADF documents

---

## Phase 5: User Story 3 - Navigate Release Structure (Priority: P3)

**Goal**: Optimize document structure for quick scanning and navigation with proper heading hierarchy and summary table positioning

**Independent Test**: Verify the document includes a summary table at the top, proper H1/H2/H3 heading hierarchy, and Confluence auto-generates table of contents for easy navigation

### Tests for User Story 3 (MANDATORY per Constitution) ⚠️

- [ ] T042 [P] [US3] Unit test for heading hierarchy validation in `apps/product-initiatives-api/src/initiative-releases/mappers/initiative-releases-to-adf.mapper.spec.ts` - verify H1 → H2 → H3 sequence
- [ ] T043 [P] [US3] Unit test for summary table positioning - verify table appears before detailed releases section
- [ ] T044 [P] [US3] Unit test for release count validation - verify document handles 50+ releases without errors

### Implementation for User Story 3

- [ ] T045 [P] [US3] Add performance optimization comment in buildDetailedReleases() - document streaming approach for large documents in `apps/product-initiatives-api/src/initiative-releases/mappers/initiative-releases-to-adf.mapper.ts`
- [ ] T046 [P] [US3] Verify heading hierarchy is correct (H1: Initiative Overview, Release Overview, Detailed Releases; H2: Key Insights, individual releases; H3: subsections within releases)
- [ ] T047 [US3] Add comment documenting that Confluence auto-generates table of contents from heading structure - no additional implementation needed

### Integration Tests for User Story 3

- [ ] T048 [US3] E2E test with large document (50 releases) in `apps/product-initiatives-api-e2e/src/initiative-releases-publish.e2e.test.ts` - verify performance <15 seconds

**Checkpoint**: All user stories should now be independently functional - publishing creates navigable, well-structured documents

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final quality checks

- [ ] T049 [P] Update libs/confluence-client/src/lib/mappers/README.md - document the new InitiativeReleasesToADFMapper pattern
- [ ] T050 [P] Run `npx nx affected:lint` and fix any linting errors
- [ ] T051 [P] Run `npx nx affected:test` and ensure all tests pass
- [ ] T052 [P] Run `npx nx affected:build` and ensure clean builds
- [ ] T053 [P] Manual test using quickstart.md instructions - verify end-to-end publishing flow works from Claude Desktop
- [ ] T054 Code review for TypeScript strict mode compliance - verify explicit return types on all methods
- [ ] T055 Verify 80%+ test coverage for mapper and publisher service using `npx nx test initiative-releases --coverage`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3, 4, 5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - Creates publisher service and API endpoint (NO mapper yet)
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Creates mapper independently, then integrates with US1's publisher service
- **User Story 3 (P3)**: Can start after US2 completion - Validates and optimizes mapper structure created in US2

**Important**: US1 can be implemented without US2 by having the publisher service use a simple placeholder mapper or skip ADF generation initially. US2 then adds the real mapper implementation.

### Within Each User Story

- Tests MUST be written and FAIL before implementation (Red phase)
- For US1: Tests (T005-T010) → Publisher service (T011-T012) → Controller endpoint (T013) → MCP tool (T014-T015) → E2E test (T016)
- For US2: Tests (T017-T026) → Mapper methods (T027-T039) → Integration (T040-T041)
- For US3: Tests (T042-T044) → Validation tasks (T045-T047) → E2E test (T048)

### Parallel Opportunities

- **Setup (Phase 1)**: T001 and T002 can run in parallel
- **Foundational (Phase 2)**: T003 and T004 can run in parallel
- **US1 Tests**: T005-T010 can all run in parallel (different test cases)
- **US2 Tests**: T017-T026 can all run in parallel (different test cases)
- **US2 Implementation**: T028, T029, T031, T034-T039 can run in parallel (different methods in same class, but need T027 complete first)
- **US3 Tests**: T042-T044 can run in parallel
- **US3 Implementation**: T045, T046, T047 can run in parallel
- **Polish**: T049, T050, T051, T052, T053 can all run in parallel

**Cross-Story Parallelism**: If team has capacity, US1 and US2 can be worked on in parallel after Foundational phase, with integration happening at T040.

---

## Parallel Example: User Story 1 (Tests)

```bash
# Launch all tests for User Story 1 together:
Task: "Unit test for publish() - successful publish"
Task: "Unit test for publish() - missing URL error"
Task: "Unit test for publish() - invalid URL error"
Task: "Unit test for publish() - not found error"
Task: "Unit test for extractPageIdFromUrl() - valid URLs"
Task: "Unit test for extractPageIdFromUrl() - invalid URLs"

# All test files can be written in parallel since they test different scenarios
```

## Parallel Example: User Story 2 (Mapper Methods)

```bash
# After T027 creates the class skeleton, these can run in parallel:
Task: "Implement buildInitiativeOverview()"
Task: "Implement buildReleaseOverview()"
Task: "Implement buildKeyInsights()"
Task: "Implement buildDetailedRelease() Part 2 - scoring_breakdown"
Task: "Implement buildDetailedRelease() Part 3 - scope"
Task: "Implement buildDetailedRelease() Part 4 - validation"
Task: "Implement buildDetailedRelease() Part 5 - technical_surface"
Task: "Implement buildDetailedRelease() Part 6 - delivery"
Task: "Implement buildDetailedRelease() Part 7 - dependencies"

# Different methods in the same class can be implemented in parallel
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T002)
2. Complete Phase 2: Foundational (T003-T004) - CRITICAL
3. Complete Phase 3: User Story 1 (T005-T016)
4. **STOP and VALIDATE**: Test publishing flow with a simple/placeholder ADF structure
5. Deploy/demo basic publishing capability

**MVP Scope**: At this point, users can publish initiative releases to Confluence via the MCP tool, even if formatting is basic. This delivers the core value of making release plans visible to stakeholders.

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 (T005-T016) → Test independently → Deploy/Demo (MVP with basic publishing!)
3. Add User Story 2 (T017-T041) → Test independently → Deploy/Demo (Full ADF formatting added!)
4. Add User Story 3 (T042-T048) → Test independently → Deploy/Demo (Navigation optimizations added!)
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T004)
2. Once Foundational is done:
   - **Developer A**: User Story 1 (T005-T016) - Publisher service + API + MCP
   - **Developer B**: User Story 2 (T017-T041) - ADF Mapper (can work in parallel with minimal coordination)
   - **Developer C**: Can start on User Story 3 tests (T042-T044) or help with US2 mapper methods
3. At T040, Developer A and B coordinate to integrate mapper into publisher service
4. All stories complete and integrate independently

---

## Notes

- [P] tasks = different files or independent test cases, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- **TDD Flow**: Write tests first (they should FAIL), then implement to make them pass (GREEN), then refactor
- Verify tests fail before implementing (Red-Green-Refactor)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- The mapper is the most complex component (~500 lines) - break it into small methods and test each one
- Follow existing patterns from `product-requirements-to-adf.mapper.ts` and `product-requirements-confluence-publisher.service.ts`
- Use ADFBuilder fluent API - never construct ADF JSON manually
- Validate ADF at the end of mapToADF() before returning

---

## Task Count Summary

- **Total Tasks**: 55
- **Setup**: 2 tasks
- **Foundational**: 2 tasks (BLOCKING)
- **User Story 1 (P1 - MVP)**: 12 tasks (6 tests + 5 implementation + 1 E2E)
- **User Story 2 (P2)**: 25 tasks (10 tests + 14 implementation + 1 integration)
- **User Story 3 (P3)**: 7 tasks (3 tests + 3 implementation + 1 E2E)
- **Polish**: 7 tasks

**Parallel Opportunities**: 35 tasks marked with [P] can run in parallel within their phase

**MVP Scope**: 16 tasks total (Setup + Foundational + US1) - approximately 1-2 days of focused work
