# Tasks: ADR Option Diagrams with Mermaid and Miro Integration

**Input**: Design documents from `/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-diagrams/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Per the constitution, TDD is MANDATORY. All tasks include test tasks following Red-Green-Refactor cycle.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

This is an NX monorepo enhancement. Paths reference:

- `libs/resource-schemas/` - JSON Schema definitions
- `libs/architecture-decision-records-models/` - TypeScript interfaces
- `libs/confluence-client/` - ADF builder and mappers
- `apps/product-initiatives-api/src/architecture-decision-records/` - NestJS API

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing ADR infrastructure is ready for diagram enhancement

- [x] T001 Verify TypeScript 5.9+ strict mode configuration in tsconfig.json
- [x] T002 [P] Verify @product-initiatives-api/confluence-client library has ADFBuilder with code block support
- [x] T003 [P] Verify @product-initiatives-api/architecture-decision-records-models library structure

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core schema and interface updates that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 [P] Update JSON schema with diagrams array definition in libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json
- [x] T005 [P] Create ADROptionDiagram TypeScript interface in libs/architecture-decision-records-models/src/lib/architecture-decision-records.interfaces.ts
- [x] T006 [P] Update ADROption interface to include optional diagrams array in libs/architecture-decision-records-models/src/lib/architecture-decision-records.interfaces.ts
- [x] T007 [P] Update CreateArchitectureDecisionRecordDto to include diagrams in options in apps/product-initiatives-api/src/architecture-decision-records/dto/create-architecture-decision-record.dto.ts
- [x] T008 [P] Update UpdateArchitectureDecisionRecordDto to support diagram updates in apps/product-initiatives-api/src/architecture-decision-records/dto/update-architecture-decision-record.dto.ts
- [x] T009 Verify ArchitectureDecisionRecordEntity JSON column supports nested diagrams array in apps/product-initiatives-api/src/architecture-decision-records/entities/architecture-decision-record.entity.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Add Visual Architecture Diagrams to ADR Options (Priority: P1) 🎯 MVP

**Goal**: Enable architects to add 0-4 Mermaid diagrams to ADR options with optional Miro links, and publish them to Confluence with proper layout rendering

**Independent Test**: Create an ADR with multiple options, adding 0-4 diagrams to different options with Mermaid syntax, titles, descriptions, diagram types, and optional Miro links. Publish to Confluence and verify: Mermaid rendering, 2-column layouts for pairs, full-width for odd diagrams, Miro links as clickable hyperlinks.

### Tests for User Story 1 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)**

- [ ] T010 [P] [US1] Unit test for ADROptionDiagram schema validation in libs/resource-schemas/src/lib/adr-schemas.spec.ts
- [ ] T011 [P] [US1] Unit test for diagram array validation (max 4, required fields) in libs/resource-schemas/src/lib/adr-schemas.spec.ts
- [ ] T012 [P] [US1] Unit test for diagram type enum validation in libs/resource-schemas/src/lib/adr-schemas.spec.ts
- [ ] T013 [P] [US1] Unit test for ADRToADFMapper diagram rendering in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T014 [P] [US1] Unit test for 2-column layout generation for diagram pairs in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T015 [P] [US1] Unit test for full-width rendering for odd diagrams in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T016 [P] [US1] Integration test for ADR creation with diagrams in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.controller.spec.ts
- [ ] T017 [P] [US1] Integration test for Confluence publishing with diagrams in apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts

### Implementation for User Story 1

- [ ] T018 [P] [US1] Implement diagram rendering helper in ADRToADFMapper (renderDiagram function) in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T019 [P] [US1] Implement diagram layout logic (pairs in 2-column, odd full-width) in ADRToADFMapper in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T020 [US1] Integrate diagram rendering into option rendering flow in ADRToADFMapper in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T021 [US1] Add Mermaid code block rendering with language="mermaid" in ADRToADFMapper in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T022 [US1] Add Miro link rendering as clickable hyperlink in ADRToADFMapper in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T023 [US1] Add diagram validation logic in ADR service (prevent >4 diagrams) in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T024 [US1] Verify ADFValidator passes for diagrams in ADF structure in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T025 [US1] Add error handling for invalid diagram data in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts

**Checkpoint**: At this point, User Story 1 should be fully functional - architects can add/publish diagrams to Confluence

### E2E Tests for User Story 1

- [ ] T026 [P] [US1] E2E test: Create ADR with 0 diagrams and publish (backward compatibility) in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T027 [P] [US1] E2E test: Create ADR with 1 diagram and verify full-width rendering in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T028 [P] [US1] E2E test: Create ADR with 2 diagrams and verify 2-column layout in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T029 [P] [US1] E2E test: Create ADR with 3 diagrams and verify 2-column + full-width in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T030 [P] [US1] E2E test: Create ADR with 4 diagrams and verify 2 sections of 2-column in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T031 [P] [US1] E2E test: Attempt to create ADR with 5 diagrams and verify validation error in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T032 [P] [US1] E2E test: Create ADR with Miro links and verify clickable links in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts

---

## Phase 4: User Story 2 - Edit and Remove Diagrams from Options (Priority: P2)

**Goal**: Enable architects to update diagram properties (Mermaid syntax, title, description, type, Miro link) or remove diagrams entirely

**Independent Test**: Create an ADR with diagrams, update titles/descriptions/Mermaid syntax/types/Miro links, remove diagrams, and verify changes reflect in Confluence on next publish.

### Tests for User Story 2 (MANDATORY per Constitution) ⚠️

- [ ] T033 [P] [US2] Unit test for diagram update validation in libs/resource-schemas/src/lib/adr-schemas.spec.ts
- [ ] T034 [P] [US2] Integration test for updating diagram properties via PATCH endpoint in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.controller.spec.ts
- [ ] T035 [P] [US2] Integration test for removing diagrams from option in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.controller.spec.ts
- [ ] T036 [P] [US2] Integration test for diagram array renumbering after removal in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.spec.ts

### Implementation for User Story 2

- [ ] T037 [P] [US2] Implement partial diagram update logic in ADR service in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T038 [P] [US2] Implement diagram removal logic (array splice) in ADR service in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T039 [US2] Add validation for diagram updates (ensure required fields) in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T040 [US2] Verify layout recalculation after diagram removal in ADRToADFMapper in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts

**Checkpoint**: At this point, User Story 2 should work - architects can update and remove diagrams

### E2E Tests for User Story 2

- [ ] T041 [P] [US2] E2E test: Update diagram title and verify in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T042 [P] [US2] E2E test: Update Mermaid syntax and verify rendering in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T043 [P] [US2] E2E test: Add Miro link to existing diagram and verify link appears in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T044 [P] [US2] E2E test: Remove Miro link and verify link disappears from Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T045 [P] [US2] E2E test: Remove second diagram from 3-diagram option and verify 2-column layout for remaining 2 in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts

---

## Phase 5: User Story 3 - Reorder Diagrams within an Option (Priority: P3)

**Goal**: Enable architects to control diagram sequence by reordering diagrams within the array

**Independent Test**: Create an option with 3 diagrams, reorder them (move third to first position), and verify the new sequence renders correctly in Confluence.

### Tests for User Story 3 (MANDATORY per Constitution) ⚠️

- [ ] T046 [P] [US3] Unit test for diagram reordering logic (array manipulation) in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.spec.ts
- [ ] T047 [P] [US3] Integration test for reordering diagrams via PATCH endpoint in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.controller.spec.ts
- [ ] T048 [P] [US3] Integration test for preserving diagram properties during reorder in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.spec.ts

### Implementation for User Story 3

- [ ] T049 [P] [US3] Implement diagram reorder logic (array splice and insert) in ADR service in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T050 [US3] Add validation to ensure diagram integrity during reorder in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T051 [US3] Verify array index order is maintained in storage after reorder in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts

**Checkpoint**: All user stories should now be independently functional

### E2E Tests for User Story 3

- [ ] T052 [P] [US3] E2E test: Reorder 3 diagrams (move third to first) and verify new sequence in Confluence in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts
- [ ] T053 [P] [US3] E2E test: Reorder diagrams and verify titles/descriptions stay with correct diagrams in apps/product-initiatives-api-e2e/src/architecture-decision-records.spec.ts

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final quality checks

- [ ] T054 [P] Add comprehensive JSDoc comments to ADROptionDiagram interface in libs/architecture-decision-records-models/src/lib/architecture-decision-records.interfaces.ts
- [ ] T055 [P] Update architecture-decision-records JSON schema with clear guidance on high-value diagrams in libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json
- [ ] T056 [P] Add diagram examples to JSON schema in libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json
- [ ] T057 [P] Verify ADR MCP tools automatically include diagrams in create/update schemas in apps/product-initiatives-mcp/src/tools/architecture-decision-records/
- [ ] T058 Code review and refactor diagram rendering logic for clarity in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T059 Performance test: Measure diagram validation time (target <100ms) in apps/product-initiatives-api/src/architecture-decision-records/
- [ ] T060 [P] Security audit: Validate Mermaid syntax doesn't contain injection vulnerabilities in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T061 [P] Add error messages for edge cases (malformed Mermaid, invalid URLs) in apps/product-initiatives-api/src/architecture-decision-records/architecture-decision-records.service.ts
- [ ] T062 Run quickstart.md validation scenarios in specs/001-adr-option-diagrams/quickstart.md
- [ ] T063 Update CLAUDE.md with diagram feature completion in /Users/rnorman/Projects/principal-architect-service/CLAUDE.md
- [ ] T064 [P] Run nx affected:test to verify no breaking changes in other projects
- [ ] T065 [P] Run nx affected:build to verify all affected projects build successfully
- [ ] T066 Final code coverage check: Ensure 80%+ coverage for diagram-related code

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Independent, but uses US1 diagram infrastructure
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Independent, but uses US1 diagram infrastructure

### Within Each User Story

- Tests MUST be written and FAIL before implementation (Red-Green-Refactor)
- Schema/interfaces before implementation
- Mappers before services
- Services before E2E tests
- Story complete before moving to next priority

### Parallel Opportunities

**Phase 1 (Setup)**:

- All tasks marked [P] can run in parallel (T002, T003)

**Phase 2 (Foundational)**:

- All tasks marked [P] can run in parallel (T004, T005, T006, T007, T008)

**Phase 3 (User Story 1) - Tests**:

- T010-T017 can all run in parallel (different test files)

**Phase 3 (User Story 1) - Implementation**:

- T018 and T019 can run in parallel (different functions)
- T026-T032 E2E tests can run in parallel (independent test scenarios)

**Phase 4 (User Story 2) - Tests**:

- T033-T036 can run in parallel (different test files)

**Phase 4 (User Story 2) - E2E**:

- T041-T045 can run in parallel (independent test scenarios)

**Phase 5 (User Story 3) - Tests**:

- T046-T048 can run in parallel (different test files)

**Phase 5 (User Story 3) - E2E**:

- T052-T053 can run in parallel (independent test scenarios)

**Phase 6 (Polish)**:

- T054, T055, T056, T057, T060, T061, T064, T065 can run in parallel (different files)

**Across User Stories**:
Once Foundational phase completes, all 3 user stories can be worked on in parallel by different developers.

---

## Parallel Example: User Story 1

```bash
# Launch all unit tests for User Story 1 together:
Task: "T010 [P] [US1] Unit test for ADROptionDiagram schema validation"
Task: "T011 [P] [US1] Unit test for diagram array validation (max 4, required fields)"
Task: "T012 [P] [US1] Unit test for diagram type enum validation"
Task: "T013 [P] [US1] Unit test for ADRToADFMapper diagram rendering"
Task: "T014 [P] [US1] Unit test for 2-column layout generation for diagram pairs"
Task: "T015 [P] [US1] Unit test for full-width rendering for odd diagrams"
Task: "T016 [P] [US1] Integration test for ADR creation with diagrams"
Task: "T017 [P] [US1] Integration test for Confluence publishing with diagrams"

# Launch mapper implementation tasks together:
Task: "T018 [P] [US1] Implement diagram rendering helper in ADRToADFMapper"
Task: "T019 [P] [US1] Implement diagram layout logic in ADRToADFMapper"

# Launch all E2E tests together:
Task: "T026 [P] [US1] E2E test: Create ADR with 0 diagrams"
Task: "T027 [P] [US1] E2E test: Create ADR with 1 diagram"
Task: "T028 [P] [US1] E2E test: Create ADR with 2 diagrams"
Task: "T029 [P] [US1] E2E test: Create ADR with 3 diagrams"
Task: "T030 [P] [US1] E2E test: Create ADR with 4 diagrams"
Task: "T031 [P] [US1] E2E test: Attempt 5 diagrams"
Task: "T032 [P] [US1] E2E test: Miro links rendering"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T009) - CRITICAL BLOCKING PHASE
3. Complete Phase 3: User Story 1 (T010-T032)
4. **STOP and VALIDATE**: Test User Story 1 independently
   - Create ADR with 0-4 diagrams
   - Publish to Confluence
   - Verify Mermaid rendering, layouts, Miro links
5. Deploy/demo if ready - **THIS IS YOUR MVP!**

### Incremental Delivery

1. **Foundation**: Setup + Foundational → Schema and interfaces ready
2. **MVP (P1)**: Add User Story 1 → Test independently → Deploy/Demo
   - Architects can now add and publish diagrams!
3. **Enhancement (P2)**: Add User Story 2 → Test independently → Deploy/Demo
   - Architects can now update and remove diagrams!
4. **Nice-to-have (P3)**: Add User Story 3 → Test independently → Deploy/Demo
   - Architects can now reorder diagrams!
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. **Team completes Setup + Foundational together** (everyone needed for schema/interfaces)
2. **Once Foundational is done, split work**:
   - Developer A: User Story 1 (tests + implementation + E2E)
   - Developer B: User Story 2 (tests + implementation + E2E)
   - Developer C: User Story 3 (tests + implementation + E2E)
3. Stories complete and integrate independently
4. Team reconvenes for Phase 6 (Polish)

---

## Task Summary

- **Total Tasks**: 66
- **Setup Phase**: 3 tasks
- **Foundational Phase**: 6 tasks (CRITICAL - blocks all user stories)
- **User Story 1 (P1) - MVP**: 23 tasks (8 tests, 8 implementation, 7 E2E)
- **User Story 2 (P2)**: 13 tasks (4 tests, 4 implementation, 5 E2E)
- **User Story 3 (P3)**: 8 tasks (3 tests, 3 implementation, 2 E2E)
- **Polish Phase**: 13 tasks

### Parallel Opportunities Identified

- **Setup**: 2 parallel tasks (67%)
- **Foundational**: 5 parallel tasks (83%)
- **US1 Tests**: 8 parallel tasks (100%)
- **US1 Implementation**: 2 parallel tasks (25%)
- **US1 E2E**: 7 parallel tasks (100%)
- **US2 Tests**: 4 parallel tasks (100%)
- **US2 E2E**: 5 parallel tasks (100%)
- **US3 Tests**: 3 parallel tasks (100%)
- **US3 E2E**: 2 parallel tasks (100%)
- **Polish**: 8 parallel tasks (62%)
- **Cross-story**: All 3 user stories can proceed in parallel after Foundational

### Independent Test Criteria

**User Story 1**: Create ADR with diagrams (0-4), publish to Confluence, verify Mermaid rendering with correct layouts (2-column for pairs, full-width for odd) and clickable Miro links.

**User Story 2**: Update diagram properties or remove diagrams from existing ADR, republish to Confluence, verify changes appear correctly.

**User Story 3**: Reorder diagrams within an option, republish to Confluence, verify new sequence renders correctly with properties intact.

### Suggested MVP Scope

**Recommended MVP**: User Story 1 only (23 tasks after foundation)

- Provides complete core value: adding and publishing diagrams
- Fully testable and deployable
- User Story 2 and 3 can be added incrementally based on feedback

---

## Notes

- [P] tasks = different files, no dependencies within phase
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- TDD approach: Write tests first, ensure they fail, then implement
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Run `nx affected:test` and `nx affected:build` before PR
- Backward compatibility maintained: existing ADRs without diagrams remain valid
