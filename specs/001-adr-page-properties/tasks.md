# Tasks: ADR Page Properties

**Input**: Design documents from `/specs/001-adr-page-properties/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: Per the constitution, TDD is MANDATORY. All tasks MUST include test tasks following Red-Green-Refactor cycle.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Path Conventions

All paths are relative to repository root at `/Users/rnorman/Projects/principal-architect-service/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify project structure and dependencies are in place

- [ ] T001 Verify TypeScript 5.9+ strict mode enabled in tsconfig.json
- [ ] T002 Verify NestJS 11+ and @product-initiatives-api/confluence-client dependencies installed
- [ ] T003 [P] Verify Vitest configured for libs/confluence-client tests
- [ ] T004 [P] Verify existing ADFBuilder pattern (extension(), tableOfContents())

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add TypeScript type definitions that all user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Add PagePropertyField interface to libs/confluence-client/src/lib/adf/types.ts
- [x] T006 Add PagePropertiesConfig type alias to libs/confluence-client/src/lib/adf/types.ts
- [x] T007 Add ADFPageProperties interface to libs/confluence-client/src/lib/adf/types.ts
- [x] T008 Update BlockNode type union to include page properties extension in libs/confluence-client/src/lib/adf/types.ts
- [x] T009 Export new types from libs/confluence-client/src/lib/adf/types.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Display Structured Metadata (Priority: P1) 🎯 MVP

**Goal**: Add page properties macro with ADR metadata at the top of every published ADR Confluence page

**Independent Test**: Publish an ADR to Confluence and verify that a page properties section appears at the top with all key metadata fields (status, owner, priority, approval date, decision) visible and properly formatted

### Tests for User Story 1 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)**

- [x] T010 [P] [US1] Write failing unit test: pageProperties() generates valid extension node in libs/confluence-client/src/lib/adf/adf.builder.spec.ts
- [x] T011 [P] [US1] Write failing unit test: pageProperties() creates table with correct structure in libs/confluence-client/src/lib/adf/adf.builder.spec.ts
- [x] T012 [P] [US1] Write failing unit test: pageProperties() handles null values as empty cells in libs/confluence-client/src/lib/adf/adf.builder.spec.ts
- [x] T013 [P] [US1] Write failing unit test: pageProperties() preserves property order in libs/confluence-client/src/lib/adf/adf.builder.spec.ts
- [x] T014 [P] [US1] Write failing integration test: ADRToADFMapper adds page properties before other content in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [x] T015 [P] [US1] Write failing integration test: ADRToADFMapper maps ADR metadata correctly in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts

### Implementation for User Story 1

- [x] T016 [US1] Implement pageProperties() method in libs/confluence-client/src/lib/adf/adf.builder.ts with explicit return type
- [x] T017 [US1] Verify T010 now passes: pageProperties() generates valid extension node
- [x] T018 [US1] Verify T011 now passes: pageProperties() creates table with correct structure
- [x] T019 [US1] Verify T012 now passes: pageProperties() handles null values as empty cells
- [x] T020 [US1] Verify T013 now passes: pageProperties() preserves property order
- [x] T021 [US1] Add formatApprovalDate() private method to libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [x] T022 [US1] Update mapToADF() to call pageProperties() before layoutSection() in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [x] T023 [US1] Verify T014 now passes: ADRToADFMapper adds page properties before other content
- [x] T024 [US1] Verify T015 now passes: ADRToADFMapper maps ADR metadata correctly
- [x] T025 [US1] Run npx nx test confluence-client to verify all tests pass

**Checkpoint**: At this point, User Story 1 should be fully functional - ADRs publish with page properties at top

---

## Phase 4: User Story 2 - Enable ADR Filtering and Aggregation (Priority: P2)

**Goal**: Ensure page properties are compatible with Confluence Page Properties Report macro for filtering and aggregation

**Independent Test**: Create a Confluence page with a Page Properties Report macro that filters and displays ADRs by specific criteria (e.g., all approved ADRs, all high-priority ADRs) and verify the macro displays all ADR metadata in a filterable table

### Tests for User Story 2 (MANDATORY per Constitution) ⚠️

- [x] T026 [P] [US2] Write failing unit test: ADFValidator accepts valid page properties extension in libs/confluence-client/src/lib/adf/adf.validator.spec.ts
- [x] T027 [P] [US2] Write failing unit test: ADFValidator rejects invalid extensionKey in libs/confluence-client/src/lib/adf/adf.validator.spec.ts
- [x] T028 [P] [US2] Write failing unit test: ADFValidator rejects empty property names in libs/confluence-client/src/lib/adf/adf.validator.spec.ts
- [x] T029 [P] [US2] Write failing unit test: ADFValidator rejects rows without 2 cells in libs/confluence-client/src/lib/adf/adf.validator.spec.ts
- [x] T030 [P] [US2] Write failing E2E test: Published ADR page properties appear in Page Properties Report in apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts

### Implementation for User Story 2

- [x] T031 [US2] Implement validatePageProperties() private method in libs/confluence-client/src/lib/adf/adf.validator.ts
- [x] T032 [US2] Update validate() to check extension nodes with extensionKey 'details' in libs/confluence-client/src/lib/adf/adf.validator.ts
- [x] T033 [US2] Verify T026 now passes: ADFValidator accepts valid page properties extension
- [x] T034 [US2] Verify T027 now passes: ADFValidator rejects invalid extensionKey
- [x] T035 [US2] Verify T028 now passes: ADFValidator rejects empty property names
- [x] T036 [US2] Verify T029 now passes: ADFValidator rejects rows without 2 cells
- [x] T037 [US2] Update ADRToADFMapper to validate generated ADF before returning in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [x] T038 [US2] Add E2E test for publishing ADR with page properties (requires Confluence instance) in apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts
- [x] T039 [US2] Verify T030 now passes: Published ADR page properties appear in Page Properties Report (manual or automated)
- [x] T040 [US2] Run npx nx test confluence-client and npx nx test product-initiatives-api to verify all tests pass

**Checkpoint**: All user stories should now be independently functional - page properties validate and appear in reports

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T041 [P] Add JSDoc comments to pageProperties() method in libs/confluence-client/src/lib/adf/adf.builder.ts
- [x] T042 [P] Add JSDoc comments to validatePageProperties() method in libs/confluence-client/src/lib/adf/adf.validator.ts
- [x] T043 [P] Update libs/confluence-client/README.md with page properties usage examples (N/A - no README exists)
- [x] T044 [P] Add edge case tests: long property values (>100 chars) in libs/confluence-client/src/lib/adf/adf.builder.spec.ts
- [x] T045 [P] Add edge case tests: special characters in property names in libs/confluence-client/src/lib/adf/adf.builder.spec.ts
- [x] T046 [P] Add edge case tests: empty properties object in libs/confluence-client/src/lib/adf/adf.builder.spec.ts
- [x] T047 Run npx nx affected:test to verify all affected tests pass with 80%+ coverage
- [x] T048 Run npx nx affected:build to verify build succeeds
- [x] T049 Run npx nx lint confluence-client to verify linting passes
- [ ] T050 Run quickstart.md validation: publish test ADR and verify page properties render in Confluence

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after User Story 1 completion - Depends on pageProperties() implementation and ADRToADFMapper integration

### Within Each User Story

- Tests MUST be written and FAIL before implementation (T010-T015 before T016-T025, T026-T030 before T031-T040)
- Core implementation (pageProperties()) before integration (ADRToADFMapper)
- Validation implementation before E2E tests
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003, T004)
- Foundational tasks are sequential (type definitions build on each other)
- All US1 test tasks marked [P] can run in parallel (T010-T015)
- All US2 test tasks marked [P] can run in parallel (T026-T030)
- All Polish tasks marked [P] can run in parallel (T041-T046)

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task: "Write failing unit test: pageProperties() generates valid extension node in libs/confluence-client/src/lib/adf/adf.builder.spec.ts"
Task: "Write failing unit test: pageProperties() creates table with correct structure in libs/confluence-client/src/lib/adf/adf.builder.spec.ts"
Task: "Write failing unit test: pageProperties() handles null values as empty cells in libs/confluence-client/src/lib/adf/adf.builder.spec.ts"
Task: "Write failing unit test: pageProperties() preserves property order in libs/confluence-client/src/lib/adf/adf.builder.spec.ts"
Task: "Write failing integration test: ADRToADFMapper adds page properties before other content in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts"
Task: "Write failing integration test: ADRToADFMapper maps ADR metadata correctly in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T004)
2. Complete Phase 2: Foundational (T005-T009) - CRITICAL - blocks all stories
3. Complete Phase 3: User Story 1 (T010-T025)
4. **STOP and VALIDATE**: Test User Story 1 independently by publishing an ADR
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
   - **Value**: ADRs now have structured metadata at the top
3. Add User Story 2 → Test independently → Deploy/Demo
   - **Value**: Page Properties Report macro can aggregate and filter ADRs
4. Add Polish → Final quality pass
   - **Value**: Production-ready with comprehensive edge case handling

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (tests T010-T015, implementation T016-T025)
   - Developer B: User Story 2 (can start tests T026-T030 in parallel with US1 implementation)
3. Stories integrate naturally (US2 validates US1 output)

---

## Notes

- All [P] tasks can run in parallel within their phase
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail (Red) before implementing (Green), then refactor
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- File paths use absolute references from repository root
- Constitution compliance: TypeScript strict mode, TDD, ADF-only, 80%+ coverage

---

## Task Summary

- **Total Tasks**: 50
- **Setup**: 4 tasks
- **Foundational**: 5 tasks (BLOCKING)
- **User Story 1**: 16 tasks (6 tests + 10 implementation)
- **User Story 2**: 15 tasks (5 tests + 10 implementation)
- **Polish**: 10 tasks
- **Parallel Opportunities**: 15 tasks marked [P]
- **Test Coverage**: 21 test tasks (42% of total)
- **MVP Scope**: Phases 1-3 (T001-T025, 25 tasks)

---

## Suggested MVP Scope

Focus on **User Story 1** for MVP delivery:

**Included** (25 tasks):

- Phase 1: Setup (T001-T004)
- Phase 2: Foundational (T005-T009)
- Phase 3: User Story 1 (T010-T025)

**Benefits**:

- ADRs display structured metadata at top of Confluence pages
- Stakeholders can quickly see status, owner, priority, decision
- Foundation for future Page Properties Report integration

**Deferred** (25 tasks):

- Phase 4: User Story 2 (T026-T040) - Validation and E2E testing
- Phase 5: Polish (T041-T050) - Documentation and edge cases

**Rationale**: User Story 1 delivers immediate value (visible metadata) and is independently testable. User Story 2 adds filtering/aggregation capabilities which can be validated in a follow-up release once pages with properties are published.
