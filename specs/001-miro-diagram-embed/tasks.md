# Tasks: Miro Diagram Embedding in ADR Confluence Pages

**Input**: Design documents from `/specs/001-miro-diagram-embed/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Per the constitution, TDD is MANDATORY. All tasks include test tasks following Red-Green-Refactor cycle.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

Based on plan.md, this is an NX monorepo library extension:

- `libs/confluence-client/src/lib/` - Mapper and ADF builder
- `libs/architecture-decision-records-models/src/lib/` - Model interfaces

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing infrastructure and ensure development environment ready

- [x] T001 Verify NX monorepo setup and dependencies installed (`npm install`)
- [x] T002 [P] Build existing confluence-client library (`npx nx build confluence-client`)
- [x] T003 [P] Build existing architecture-decision-records-models library (`npx nx build architecture-decision-records-models`)
- [x] T004 [P] Run existing mapper tests to establish baseline (`npx nx test confluence-client --testFile=adr-to-adf.mapper.spec.ts`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Type definitions and interface extensions that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Add `miroLink?: string` field to `ADROptionDiagram` interface in `libs/architecture-decision-records-models/src/lib/architecture-decision-records.interfaces.ts`
- [x] T006 Verify `ADFExpand` interface exists in `libs/confluence-client/src/lib/adf/types.ts` (verified - already exists with correct structure)
- [x] T007 [P] Verify `ADFExtension` interface exists in `libs/confluence-client/src/lib/adf/types.ts` (added with complete Miro macro structure)
- [x] T008 [P] Add `MiroExtensionConfig` helper type to `libs/confluence-client/src/lib/adf/types.ts` (added - embedUrl, macroId, localId)
- [x] T009 Build updated models library to verify type changes (`npx nx build architecture-decision-records-models`)
- [x] T010 Build updated confluence-client library to verify type changes (`npx nx build confluence-client`)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View ADR Option with Visual Diagram (Priority: P1) 🎯 MVP

**Goal**: Embed Miro diagrams in expand components within published ADR pages, positioned correctly with proper styling

**Independent Test**: Publish an ADR with a Miro diagram URL and verify: (1) expand component appears after option description, (2) Miro board embeds correctly, (3) description has gray italic styling, (4) component is collapsed by default

### Tests for User Story 1 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)**

- [x] T011 [P] [US1] Write failing unit test for Miro diagram with miroLink in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (expect expand node with extension child)
- [x] T012 [P] [US1] Write failing unit test for diagram title as expand header in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`
- [x] T013 [P] [US1] Write failing unit test for styled description (em + textColor marks) in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`
- [x] T014 [P] [US1] Write failing unit test for Miro extension node structure (extensionKey='miro-macro-resizing') in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`
- [x] T015 [US1] Run tests to verify they all FAIL (`npx nx test confluence-client --testFile=adr-to-adf.mapper.spec.ts`)

### Implementation for User Story 1

- [x] T016 [P] [US1] Implement `expand(title, builder)` method in `libs/confluence-client/src/lib/adf/adf.builder.ts` (creates expand node, accepts builder callback)
- [x] T017 [P] [US1] Implement `extension(config)` method in `libs/confluence-client/src/lib/adf/adf.builder.ts` (creates extension node with Miro macro structure)
- [x] T018 [US1] Implement `renderDiagramWithMiroEmbed(diagram, builder)` private method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (checks miroLink, builds expand with extension + styled description)
- [x] T019 [US1] Modify `renderDiagrams(option, builder)` method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` to call renderDiagramWithMiroEmbed instead of renderSingleDiagram
- [x] T020 [US1] Run unit tests to verify they now PASS (`npx nx test confluence-client --testFile=adr-to-adf.mapper.spec.ts`)
- [x] T021 [US1] Validate generated ADF structure matches user-provided example (extension node with exact extensionKey and extensionType values)
- [x] T022 [US1] Run full mapper test suite to ensure no regressions (`npx nx test confluence-client`)

**Checkpoint**: At this point, User Story 1 should be fully functional - ADRs with miroLink field render Miro embeds correctly

---

## Phase 4: User Story 2 - Expand Diagram for Detailed Review (Priority: P2)

**Goal**: Ensure expand/collapse functionality works correctly for interactive diagram viewing

**Independent Test**: Click expand component in published ADR and verify: (1) component expands to show Miro board, (2) clicking again collapses it, (3) multiple diagrams maintain independent state

### Tests for User Story 2 (MANDATORY per Constitution) ⚠️

- [x] T023 [P] [US2] Write integration test for expand/collapse behavior in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (verify expand node structure supports Confluence native behavior)
- [x] T024 [P] [US2] Write integration test for multiple diagrams with independent expand states in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`

### Implementation for User Story 2

- [x] T025 [US2] Verify expand component renders with correct ADF structure (no explicit collapsed attr needed - Confluence default behavior)
- [x] T026 [US2] Test multiple diagrams scenario: create ADR with 3 options, each with different Miro diagrams
- [x] T027 [US2] Verify UUID uniqueness across multiple diagrams (macroId and localId are unique per instance)
- [ ] T028 [US2] Manual test in Confluence: publish test ADR and verify expand/collapse interaction works

**Checkpoint**: At this point, User Stories 1 AND 2 should both work - expand/collapse is functional

---

## Phase 5: User Story 3 - Handle Missing or Invalid Diagram Data (Priority: P3)

**Goal**: Gracefully handle missing or incomplete diagram data with appropriate fallbacks

**Independent Test**: Publish ADRs with various data scenarios (no miroLink, missing title, missing description) and verify correct fallback behavior

### Tests for User Story 3 (MANDATORY per Constitution) ⚠️

- [x] T029 [P] [US3] Write failing unit test for diagram without miroLink (expect fallback to Mermaid rendering) in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`
- [x] T030 [P] [US3] Write failing unit test for diagram with missing title (expect default "Diagram" title) in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`
- [x] T031 [P] [US3] Write failing unit test for diagram with missing description (expect no description paragraph) in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`
- [x] T032 [US3] Run tests to verify they all FAIL (`npx nx test confluence-client --testFile=adr-to-adf.mapper.spec.ts`)

### Implementation for User Story 3

- [x] T033 [US3] Add fallback logic in `renderDiagramWithMiroEmbed` to call `renderSingleDiagram` when miroLink is absent in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`
- [x] T034 [US3] Add default title "Diagram" when diagram.title is empty in `renderDiagramWithMiroEmbed` in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`
- [x] T035 [US3] Add conditional description rendering (skip paragraph if description is empty) in `renderDiagramWithMiroEmbed` in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`
- [x] T036 [US3] Run unit tests to verify they now PASS (`npx nx test confluence-client --testFile=adr-to-adf.mapper.spec.ts`)
- [ ] T037 [US3] Create test ADR JSON files with edge cases (no miroLink, missing fields) and verify correct ADF generation
- [ ] T038 [US3] Manually test fallback scenarios in Confluence (verify Mermaid diagrams still render for ADRs without miroLink)

**Checkpoint**: All user stories should now be independently functional with proper error handling

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and ensure production readiness

- [x] T039 [P] Add JSDoc comments to new methods in `libs/confluence-client/src/lib/adf/adf.builder.ts` (expand, extension)
- [x] T040 [P] Add JSDoc comments to new method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (renderDiagramWithMiroEmbed)
- [x] T041 Verify ADFValidator covers expand and extension nodes in `libs/confluence-client/src/lib/adf/adf.validator.ts` (add validation if missing)
- [x] T042 Run full test suite with coverage to ensure 80%+ coverage (`npx nx test confluence-client --coverage`)
- [x] T043 [P] Run typecheck to ensure no type errors (`npx nx typecheck confluence-client`)
- [x] T044 [P] Run lint to ensure code quality (`npx nx lint confluence-client`)
- [x] T045 [P] Run prettier to format code (`npx prettier --write "libs/confluence-client/src/**/*.ts"`)
- [x] T046 Verify affected builds pass (`npx nx affected:build`)
- [ ] T047 Run quickstart.md validation workflow (follow TDD steps, verify tests fail then pass)
- [ ] T048 Create integration test evidence: publish real ADR with Miro diagram to Confluence test page and capture screenshot
- [ ] T049 Update CLAUDE.md if any new patterns established (already updated by agent context script)
- [ ] T050 Create PR with implementation, test evidence, and integration screenshot

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Verifies US1 expand component structure but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Adds fallback logic to US1 implementation but independently testable

### Within Each User Story

- Tests MUST be written and FAIL before implementation (TDD Red phase)
- Builder methods (expand, extension) before mapper methods
- Mapper methods before test validation
- Core implementation before integration testing
- Story complete before moving to next priority

### Parallel Opportunities

- **Setup (Phase 1)**: T002, T003, T004 can all run in parallel
- **Foundational (Phase 2)**: T006-T008 can run in parallel (different type files)
- **US1 Tests**: T011-T014 can all run in parallel (different test cases)
- **US1 Implementation**: T016-T017 can run in parallel (different builder methods)
- **US2 Tests**: T023-T024 can run in parallel
- **US3 Tests**: T029-T031 can run in parallel
- **Polish**: T039-T040 (docs), T043-T045 (quality checks) can run in parallel

---

## Parallel Example: User Story 1 Tests

```bash
# Launch all tests for User Story 1 together:
Task: "Write failing unit test for Miro diagram with miroLink"
Task: "Write failing unit test for diagram title as expand header"
Task: "Write failing unit test for styled description"
Task: "Write failing unit test for Miro extension node structure"
```

## Parallel Example: User Story 1 Implementation

```bash
# Launch builder methods in parallel:
Task: "Implement expand(title, builder) method in adf.builder.ts"
Task: "Implement extension(config) method in adf.builder.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (verify environment)
2. Complete Phase 2: Foundational (type definitions) - CRITICAL
3. Complete Phase 3: User Story 1 (core Miro embed functionality)
4. **STOP and VALIDATE**: Test User Story 1 independently with real ADR
5. Deploy/demo if ready - architects can now embed Miro diagrams!

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP! - Miro embeds work)
3. Add User Story 2 → Test independently → Deploy/Demo (Expand/collapse verified)
4. Add User Story 3 → Test independently → Deploy/Demo (Error handling complete)
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (core embedding)
   - Developer B: User Story 2 (interaction testing)
   - Developer C: User Story 3 (error handling)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (Red-Green-Refactor)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- **CRITICAL**: Use exact values for extensionKey ('miro-macro-resizing') and extensionType ('com.atlassian.confluence.macro.core')
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

---

## Task Summary

**Total Tasks**: 50

- Setup (Phase 1): 4 tasks
- Foundational (Phase 2): 6 tasks (BLOCKING)
- User Story 1 (Phase 3): 12 tasks (5 tests + 7 implementation)
- User Story 2 (Phase 4): 6 tasks (2 tests + 4 implementation)
- User Story 3 (Phase 5): 10 tasks (4 tests + 6 implementation)
- Polish (Phase 6): 12 tasks

**Parallel Opportunities**: 20 tasks marked [P] can run in parallel
**MVP Scope**: Phases 1-3 (22 tasks) delivers core value
**Estimated Effort**: 4-6 hours for full implementation
