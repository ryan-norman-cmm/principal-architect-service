# Tasks: ADR Rating Scale Evaluation

**Input**: Design documents from `/specs/001-adr-rating-scale/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: Per the constitution, TDD is MANDATORY. All tasks MUST include test tasks following Red-Green-Refactor cycle.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

NX monorepo structure:

- Schema files: `libs/resource-schemas/src/lib/schemas/`
- Models: `libs/architecture-decision-records-models/src/lib/`
- Mappers: `libs/confluence-client/src/lib/mappers/`
- Tests: Co-located with implementation files

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: No new project setup needed - working with existing NX libraries

_This phase is intentionally empty - all necessary infrastructure already exists in the NX monorepo._

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Schema and interface updates that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T001 [P] Update JSON schema to add `score` and `rationale` fields in `libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json` (add score: integer 1-5, rationale: string 10-500 chars, keep rating/assessment as deprecated with oneOf validation)
- [ ] T002 [P] Update TypeScript interface to add optional `score` and `rationale` fields in `libs/architecture-decision-records-models/src/lib/architecture-decision-records.model.ts` (add score?: number, rationale?: string, keep rating?: CriteriaRating for backward compatibility)
- [ ] T003 Run `npx nx build resource-schemas` and `npx nx build architecture-decision-records-models` to verify schema and interface changes compile successfully

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View Numeric Scores for Options (Priority: P1) 🎯 MVP

**Goal**: Replace colored circle indicators with numeric 1-5 scores in evaluation criteria table

**Independent Test**: View ADR with evaluation criteria and verify numeric scores (1-5) display instead of colored circles

### Tests for User Story 1 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)**

- [ ] T004 [P] [US1] Add test case for numeric score detection in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that format detection returns 'numeric' when score field exists)
- [ ] T005 [P] [US1] Add test case for numeric score rendering in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that scores display as bold numbers without colored circles)
- [ ] T006 [P] [US1] Add test case for legacy format compatibility in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that existing rating enum still renders with getRatingIndicator)
- [ ] T007 [P] [US1] Run `npx nx test confluence-client` to verify tests FAIL (Red phase - tests should fail before implementation)

### Implementation for User Story 1

- [ ] T008 [US1] Add format detection method `detectCriteriaFormat()` in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (return 'numeric' | 'legacy' | 'invalid' based on score vs rating field presence)
- [ ] T009 [US1] Update `buildEvaluationCriteriaSection()` in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` to call detectCriteriaFormat() and route to appropriate rendering method
- [ ] T010 [US1] Create `renderNumericScoreTable()` method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (render table header, then call renderNumericScoreRow for each criterion)
- [ ] T011 [US1] Create `renderLegacyRatingTable()` method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (extract existing rendering logic, keep getRatingIndicator() calls)
- [ ] T012 [US1] Create `renderNumericScoreRow()` helper method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (render single table row with criteria name, weight, and numeric scores for each option with bold styling)
- [ ] T013 [US1] Run `npx nx test confluence-client` to verify tests PASS (Green phase - implementation makes tests pass)
- [ ] T014 [US1] Refactor mapper code for clarity and type safety in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (extract constants, improve variable names, ensure strict TypeScript compliance)
- [ ] T015 [US1] Run `npx nx test confluence-client` again to ensure refactoring didn't break tests (Refactor phase validation)

**Checkpoint**: At this point, User Story 1 should be fully functional - numeric scores display instead of colored circles, backward compatibility maintained

---

## Phase 4: User Story 2 - Understand Score Rationale (Priority: P2)

**Goal**: Display rationale text below each numeric score in a two-row format per criterion

**Independent Test**: View evaluation criteria table and verify each score has a rationale displayed below it in a grouped two-row format

### Tests for User Story 2 (MANDATORY per Constitution) ⚠️

- [ ] T016 [P] [US2] Add test case for two-row format rendering in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that each criterion generates 2 rows: score row + rationale row)
- [ ] T017 [P] [US2] Add test case for rowspan on criteria/weight cells in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that criteria and weight cells span 2 rows)
- [ ] T018 [P] [US2] Add test case for empty rationale handling in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that missing rationale displays empty cell or placeholder)
- [ ] T019 [P] [US2] Run `npx nx test confluence-client` to verify tests FAIL (Red phase)

### Implementation for User Story 2

- [ ] T020 [US2] Update `renderNumericScoreRow()` in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` to add rowspan attribute to criteria and weight cells (rowspan: 2)
- [ ] T021 [US2] Create `renderRationaleRow()` helper method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (render second row with rationale text for each option, skip criteria/weight cells as they're row-spanned)
- [ ] T022 [US2] Update `renderNumericScoreTable()` in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` to call both renderNumericScoreRow() and renderRationaleRow() for each criterion
- [ ] T023 [US2] Add cell background colors for visual grouping in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (score cells: subtle green/yellow tints based on value, rationale cells: white background)
- [ ] T024 [US2] Run `npx nx test confluence-client` to verify tests PASS (Green phase)
- [ ] T025 [US2] Refactor row rendering logic to reduce duplication in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (extract common cell creation patterns)
- [ ] T026 [US2] Run `npx nx test confluence-client` to ensure refactoring didn't break tests (Refactor phase validation)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - scores with rationales display in two-row format

---

## Phase 5: User Story 3 - Compare Total Scores Across Options (Priority: P3)

**Goal**: Display total score sum at bottom of evaluation criteria table for quick comparison

**Independent Test**: View evaluation criteria table and verify footer row displays sum of all scores for each option

### Tests for User Story 3 (MANDATORY per Constitution) ⚠️

- [ ] T027 [P] [US3] Add test case for total score calculation in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test calculateTotalScores() method with sample data)
- [ ] T028 [P] [US3] Add test case for total score footer rendering in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that footer row appears with correct sums)
- [ ] T029 [P] [US3] Add test case for missing score handling in total calculation in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test that undefined/null scores are excluded from sum)
- [ ] T030 [P] [US3] Run `npx nx test confluence-client` to verify tests FAIL (Red phase)

### Implementation for User Story 3

- [ ] T031 [P] [US3] Create `calculateTotalScores()` method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (sum scores for each option, handle missing scores gracefully, return Record<optionIndex, totalScore>)
- [ ] T032 [US3] Create `renderTotalScoreRow()` helper method in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (render footer row with "Total Score" label spanning 2 columns, total scores for each option with bold styling)
- [ ] T033 [US3] Update `renderNumericScoreTable()` in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` to call calculateTotalScores() and renderTotalScoreRow() after all criteria rows
- [ ] T034 [US3] Add background color highlighting for highest total score in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (optional: green tint for max score)
- [ ] T035 [US3] Run `npx nx test confluence-client` to verify tests PASS (Green phase)
- [ ] T036 [US3] Refactor total score logic for edge cases in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (handle ties, all missing scores, single option scenarios)
- [ ] T037 [US3] Run `npx nx test confluence-client` to ensure refactoring didn't break tests (Refactor phase validation)

**Checkpoint**: All user stories should now be independently functional - complete rating scale with scores, rationales, and totals

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories, validation, and documentation

- [ ] T038 [P] Add comprehensive integration test in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (full ADR with numeric scores, verify complete ADF structure from header to total footer)
- [ ] T039 [P] Add edge case tests in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (test empty criteria, single option, all scores missing, very long rationales)
- [ ] T040 [P] Run ADF validation tests in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts` (verify ADFValidator.validate() passes for generated documents)
- [ ] T041 [P] Update quickstart.md examples in `specs/001-adr-rating-scale/quickstart.md` if implementation differs from plan
- [ ] T042 [P] Add JSDoc comments to new methods in `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` (document parameters, return types, examples)
- [ ] T043 Run `npx nx lint confluence-client` to ensure code style compliance
- [ ] T044 Run `npx nx build confluence-client --skip-nx-cache` to verify production build succeeds
- [ ] T045 Run `npx nx affected:test` to ensure no regressions in dependent libraries
- [ ] T046 Verify test coverage meets 80%+ target via `npx nx test confluence-client --coverage`
- [ ] T047 Manual validation: Publish sample ADR with numeric scores to Confluence sandbox and verify rendering

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Empty - no setup needed for existing NX monorepo
- **Foundational (Phase 2)**: No dependencies - can start immediately - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion (T001-T003)
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all user stories being complete (T004-T037)

### User Story Dependencies

- **User Story 1 (P1)**: Depends on Foundational (T001-T003) - Independent from US2 and US3
- **User Story 2 (P2)**: Depends on User Story 1 (T008-T012 for score rendering) - Extends score display with rationales
- **User Story 3 (P3)**: Depends on User Story 1 (T008-T012 for score rendering) - Independent from US2, adds total calculation

**Critical Path**: Foundational (T001-T003) → US1 Tests (T004-T007) → US1 Implementation (T008-T015) → US2 or US3 can proceed in parallel

### Within Each User Story

- Tests (T004-T007, T016-T019, T027-T030) MUST be written and FAIL before implementation
- Tests can all run in parallel [P] within a story
- Implementation tasks follow logical order (detection → rendering → refinement)
- Refactoring always comes after tests pass

### Parallel Opportunities

- **Foundational Phase**: T001 and T002 can run in parallel [P] (different files)
- **User Story 1 Tests**: T004, T005, T006 can all run in parallel [P]
- **User Story 2 Tests**: T016, T017, T018 can all run in parallel [P]
- **User Story 3 Tests**: T027, T028, T029 can all run in parallel [P]
- **User Story 3 Implementation**: T031 and T032 can run in parallel [P] (independent methods)
- **Polish Phase**: T038, T039, T040, T041, T042 can all run in parallel [P] (different files)
- **After US1 Complete**: US2 and US3 can be worked in parallel by different developers

---

## Parallel Example: User Story 1

```bash
# RED Phase - Launch all tests together (will fail):
Task T004: "Add test for numeric score detection"
Task T005: "Add test for numeric score rendering"
Task T006: "Add test for legacy format compatibility"
# All run together: npx nx test confluence-client

# GREEN Phase - Implement sequentially to make tests pass:
Task T008: "Add detectCriteriaFormat() method"
Task T009: "Update buildEvaluationCriteriaSection()"
Task T010: "Create renderNumericScoreTable()"
Task T011: "Create renderLegacyRatingTable()"
Task T012: "Create renderNumericScoreRow()"
# Run tests: npx nx test confluence-client (should pass)

# REFACTOR Phase:
Task T014: "Refactor for clarity and type safety"
Task T015: "Verify tests still pass after refactoring"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 2: Foundational (T001-T003) - Schema and interface updates
2. Complete Phase 3: User Story 1 (T004-T015) - Numeric scores display
3. **STOP and VALIDATE**: Test User Story 1 independently with real ADR
4. Manual verification: Check numeric scores render correctly in Confluence
5. **MVP Achieved**: Colored circles replaced with objective numeric scores ✅

### Incremental Delivery

1. Complete Foundational (T001-T003) → Schema ready
2. Add User Story 1 (T004-T015) → Test independently → **MVP - Numeric scores!**
3. Add User Story 2 (T016-T026) → Test independently → **Scores + rationales!**
4. Add User Story 3 (T027-T037) → Test independently → **Complete with totals!**
5. Add Polish (T038-T047) → Production ready
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Foundational together (T001-T003)
2. Once Foundational is done:
   - **Developer A**: User Story 1 (T004-T015) - Core numeric scoring
   - **Developer B**: Waits for US1, then US2 (T016-T026) - Rationales
   - **Developer C**: Waits for US1, then US3 (T027-T037) - Total scores
3. After US1 complete, B and C can work in parallel
4. All converge for Polish phase (T038-T047)

---

## Task Summary

**Total Tasks**: 47

- **Foundational**: 3 tasks (T001-T003)
- **User Story 1** (P1 - MVP): 12 tasks (T004-T015) - 7 tests, 5 implementation
- **User Story 2** (P2): 11 tasks (T016-T026) - 6 tests, 5 implementation
- **User Story 3** (P3): 11 tasks (T027-T037) - 7 tests, 4 implementation
- **Polish**: 10 tasks (T038-T047) - integration tests, validation, documentation

**Parallel Opportunities**: 18 tasks marked [P] can run in parallel when dependencies met

**Independent Test Criteria**:

- **US1**: View ADR, verify numeric 1-5 scores display without colored circles
- **US2**: View ADR, verify rationale text displays below each score in grouped format
- **US3**: View ADR, verify total scores display in footer row with correct sums

**Suggested MVP Scope**: Complete through T015 (User Story 1) - Delivers core value of numeric scoring

**Test-Driven Development**: All user stories follow strict Red-Green-Refactor cycle per constitution requirements

---

## Notes

- [P] tasks = different files, no dependencies on incomplete work
- [US#] label maps task to specific user story for traceability
- Each user story independently completable and testable
- TDD is mandatory: Write failing tests (Red) → Implement to pass (Green) → Refactor (Refactor)
- Verify tests fail before implementing (T007, T019, T030)
- Commit after each logical group or phase completion
- Stop at any checkpoint to validate story independently
- Backward compatibility maintained throughout (legacy rating enum still works)
