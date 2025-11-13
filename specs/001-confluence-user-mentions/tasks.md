# Tasks: Confluence User Mention Linking

**Input**: Design documents from `/specs/001-confluence-user-mentions/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Per the constitution, TDD is MANDATORY. All tasks include test tasks following Red-Green-Refactor cycle.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

All paths are relative to repository root `/Users/rnorman/Projects/principal-architect-service`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and dependency installation

- [ ] T001 Install fastest-levenshtein dependency: `npm install fastest-levenshtein`
- [ ] T002 [P] Create TypeScript types file at libs/confluence-client/src/lib/types/user-resolution.types.ts
- [ ] T003 [P] Update package.json with fastest-levenshtein@^1.0.16 in dependencies

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Confluence client enhancements that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Confluence API User Search (Required for all stories)

- [ ] T004 Write FAILING test for searchUsers method in libs/confluence-client/src/lib/confluence-client.spec.ts
- [ ] T005 Implement searchUsers method in libs/confluence-client/src/lib/confluence-client.ts using CQL query pattern
- [ ] T006 Verify searchUsers test passes, add edge case tests (empty results, API errors, rate limiting)

**Checkpoint**: Confluence client can search for users - all user stories can now proceed

---

## Phase 3: User Story 4 - User Account ID Resolution (Priority: P1) 🎯 FOUNDATIONAL

**Goal**: Resolve Confluence usernames to account IDs with fuzzy matching and caching

**Why P1 First**: This is a technical prerequisite for US1 - must resolve users before linking them

**Independent Test**: Call UserResolutionService.resolveUser("john.doe") and verify it returns a valid Confluence account ID

### Tests for User Story 4 (TDD - Red Phase)

- [ ] T007 [P] [US4] Write FAILING unit test for UserResolutionService.resolveUser in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts (exact match scenario)
- [ ] T008 [P] [US4] Write FAILING unit test for fuzzy matching (Levenshtein distance ≤ 2) in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts
- [ ] T009 [P] [US4] Write FAILING unit test for cache hit scenario in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts
- [ ] T010 [P] [US4] Write FAILING unit test for cache miss scenario in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts
- [ ] T011 [P] [US4] Write FAILING unit test for username normalization (@prefix removal, trim, lowercase) in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts

### Implementation for User Story 4 (TDD - Green Phase)

- [ ] T012 [US4] Create UserResolutionService class in libs/confluence-client/src/lib/services/user-resolution.service.ts with cache Map
- [ ] T013 [US4] Implement resolveUser method with cache check and Confluence API call
- [ ] T014 [US4] Implement Levenshtein fuzzy matching using fastest-levenshtein.distance (threshold ≤ 2)
- [ ] T015 [US4] Implement username normalization helper (remove @, trim, lowercase)
- [ ] T016 [US4] Implement getCacheStats method returning {size, hits, misses, hitRate}
- [ ] T017 [US4] Implement clearCache method
- [ ] T018 [US4] Verify all US4 tests pass (T007-T011 should now be green)

### Additional Tests for User Story 4 (TDD - Coverage)

- [ ] T019 [P] [US4] Add test for resolveUsers batch method in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts
- [ ] T020 [P] [US4] Add test for failed resolution (no match found) returns null in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts
- [ ] T021 [P] [US4] Add test for Levenshtein distance > 2 rejection in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts

### Batch Resolution Implementation

- [ ] T022 [US4] Implement resolveUsers batch method in libs/confluence-client/src/lib/services/user-resolution.service.ts
- [ ] T023 [US4] Verify batch resolution tests pass (T019)

**Checkpoint**: User resolution service complete and tested - US1 can now implement mention linking

---

## Phase 4: User Story 1 - Link Owner to Confluence Account (Priority: P1) 🎯 MVP

**Goal**: Convert ADR owner field from plain text to clickable Confluence user mention

**Independent Test**: Create ADR with owner="@john.doe", publish to Confluence, verify owner field shows clickable mention linking to user profile

### Tests for User Story 1 (TDD - Red Phase)

- [ ] T024 [P] [US1] Write FAILING test for TextWithMentionsParser.extractMentions in libs/confluence-client/src/lib/mappers/text-with-mentions.parser.spec.ts (single mention)
- [ ] T025 [P] [US1] Write FAILING test for mention regex edge cases (emails, special chars, double @) in libs/confluence-client/src/lib/mappers/text-with-mentions.parser.spec.ts
- [ ] T026 [P] [US1] Write FAILING test for parseToInlineNodes generating ADFMention nodes in libs/confluence-client/src/lib/mappers/text-with-mentions.parser.spec.ts
- [ ] T027 [P] [US1] Write FAILING test for parseToInlineNodes fallback to plain text (no @ symbol) in libs/confluence-client/src/lib/mappers/text-with-mentions.parser.spec.ts

### Mention Parser Implementation (TDD - Green Phase)

- [ ] T028 [US1] Create TextWithMentionsParser class in libs/confluence-client/src/lib/mappers/text-with-mentions.parser.ts
- [ ] T029 [US1] Implement extractMentions method using regex /(?:^|[^@])@([\w.-]+)/g
- [ ] T030 [US1] Implement parseToInlineNodes method generating ADFMention nodes for resolved users
- [ ] T031 [US1] Implement fallback logic for unresolved mentions (plain text without @)
- [ ] T032 [US1] Verify all mention parser tests pass (T024-T027)

### ADR Mapper Enhancement Tests (TDD - Red Phase)

- [ ] T033 [P] [US1] Write FAILING test for ADRToADFMapper detecting mention in owner field in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T034 [P] [US1] Write FAILING test for ADRToADFMapper generating ADFMention node for resolved user in page properties in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T035 [P] [US1] Write FAILING test for ADRToADFMapper handling unresolved owner (fallback to plain text) in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts

### ADR Mapper Enhancement Implementation (TDD - Green Phase)

- [ ] T036 [US1] Inject UserResolutionService into ADRToADFMapper constructor in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T037 [US1] Extract mention from owner field in mapToADF method
- [ ] T038 [US1] Resolve owner mention to account ID before generating page properties
- [ ] T039 [US1] Use InlineBuilder.mention() for resolved owner in page properties owner cell
- [ ] T040 [US1] Use plain text (no @) for unresolved owner
- [ ] T041 [US1] Verify all ADR mapper tests pass (T033-T035)

### Integration Tests for User Story 1 (E2E)

- [ ] T042 [US1] Write integration test for end-to-end owner mention resolution in apps/product-initiatives-api/src/architecture-decision-records/integration/adr-mention-publishing.integration.spec.ts
- [ ] T043 [US1] Test scenario: valid owner mention resolves to account ID and publishes successfully
- [ ] T044 [US1] Test scenario: invalid owner mention falls back to plain text and publishes successfully
- [ ] T045 [US1] Test scenario: owner mention with typo (Levenshtein distance 1-2) resolves correctly

**Checkpoint**: Owner field mentions are fully functional - ADRs can be published with clickable owner links

---

## Phase 5: User Story 2 - Handle User Mentions in Text Fields (Priority: P2)

**Goal**: Convert @-mentions in ADR text content (descriptions, problem statements, options) to clickable user links

**Independent Test**: Create ADR with "@mary.johnson" in problem statement, publish to Confluence, verify mention is clickable

### Tests for User Story 2 (TDD - Red Phase)

- [ ] T046 [P] [US2] Write FAILING test for extracting mentions from overview.description in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T047 [P] [US2] Write FAILING test for extracting mentions from problemStatement.need in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T048 [P] [US2] Write FAILING test for extracting mentions from problemStatement.challenge in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T049 [P] [US2] Write FAILING test for extracting mentions from option descriptions in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts
- [ ] T050 [P] [US2] Write FAILING test for generating ADF with multiple mentions in same paragraph in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts

### Implementation for User Story 2 (TDD - Green Phase)

- [ ] T051 [US2] Scan overview.description for mentions and resolve before generating ADF in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T052 [US2] Scan problemStatement fields (need, challenge, decisionRequired) for mentions in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T053 [US2] Scan option descriptions, benefits, risks for mentions in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T054 [US2] Use TextWithMentionsParser.parseToInlineNodes for all text fields with mentions
- [ ] T055 [US2] Batch resolve all unique mentions found in ADR (use resolveUsers for efficiency)
- [ ] T056 [US2] Verify all text field mention tests pass (T046-T050)

### Integration Tests for User Story 2

- [ ] T057 [US2] Add integration test for mentions in problem statement in apps/product-initiatives-api/src/architecture-decision-records/integration/adr-mention-publishing.integration.spec.ts
- [ ] T058 [US2] Add integration test for mentions in option descriptions in apps/product-initiatives-api/src/architecture-decision-records/integration/adr-mention-publishing.integration.spec.ts
- [ ] T059 [US2] Add integration test for ADR with 10 unique mentions across fields in apps/product-initiatives-api/src/architecture-decision-records/integration/adr-mention-publishing.integration.spec.ts

**Checkpoint**: All text field mentions are functional - full mention support throughout ADR document

---

## Phase 6: User Story 3 - Graceful Handling of Unknown Users (Priority: P2)

**Goal**: Ensure ADR publishing succeeds even when mentions can't be resolved, with clear fallback behavior

**Independent Test**: Create ADR with "@nonexistent.user", publish to Confluence, verify publish succeeds and shows "nonexistent.user" as plain text

### Tests for User Story 3 (TDD - Red Phase)

- [ ] T060 [P] [US3] Write FAILING test for publishing ADR with all invalid mentions in apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts
- [ ] T061 [P] [US3] Write FAILING test for publishing ADR with mix of valid and invalid mentions in apps/product-initiatives-api/src/architecture-decision-records/services/adr-confluence-publisher.service.spec.ts
- [ ] T062 [P] [US3] Write FAILING test for fallback text format (no @ symbol) in libs/confluence-client/src/lib/mappers/text-with-mentions.parser.spec.ts
- [ ] T063 [P] [US3] Write FAILING test for publish success when Confluence API returns 404 for user in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts

### Implementation for User Story 3 (Error Handling)

- [ ] T064 [US3] Add error handling for Confluence API user search failures in libs/confluence-client/src/lib/services/user-resolution.service.ts
- [ ] T065 [US3] Return null for failed resolutions instead of throwing errors
- [ ] T066 [US3] Log warnings for unresolved mentions (not errors) in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [ ] T067 [US3] Ensure parseToInlineNodes always succeeds (no exceptions thrown) in libs/confluence-client/src/lib/mappers/text-with-mentions.parser.ts
- [ ] T068 [US3] Verify all error handling tests pass (T060-T063)

### Integration Tests for User Story 3

- [ ] T069 [US3] Add integration test for publishing with invalid owner in apps/product-initiatives-api/src/architecture-decision-records/integration/adr-mention-publishing.integration.spec.ts
- [ ] T070 [US3] Add integration test for publishing with deactivated user account in apps/product-initiatives-api/src/architecture-decision-records/integration/adr-mention-publishing.integration.spec.ts

**Checkpoint**: Error handling complete - ADR publishing is robust and never fails due to mention resolution

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Performance optimization, documentation, and final validation

### Performance & Caching

- [ ] T071 [P] Add test for cache hit rate > 80% after second publish in libs/confluence-client/src/lib/services/user-resolution.service.spec.ts
- [ ] T072 [P] Add test for publish time < 3 seconds with 10 mentions in apps/product-initiatives-api/src/architecture-decision-records/integration/adr-mention-publishing.integration.spec.ts
- [ ] T073 Verify cache statistics logging in UserResolutionService
- [ ] T074 Add performance logging for user resolution operations

### Documentation & Validation

- [ ] T075 [P] Update CLAUDE.md with fastest-levenshtein and user resolution pattern via `.specify/scripts/bash/update-agent-context.sh claude`
- [ ] T076 [P] Run quickstart.md validation scenarios (exact match, fuzzy match, no match, multiple mentions, cache performance)
- [ ] T077 [P] Verify all unit tests pass: `npx nx test confluence-client`
- [ ] T078 [P] Verify all integration tests pass: `npx nx test product-initiatives-api --testNamePattern="adr mention"`
- [ ] T079 [P] Run affected builds: `npx nx affected:build`
- [ ] T080 [P] Run affected lints: `npx nx affected:lint`

### Code Quality

- [ ] T081 Verify TypeScript strict mode compliance (no `any` types)
- [ ] T082 Add JSDoc comments to all public methods in UserResolutionService and TextWithMentionsParser
- [ ] T083 Verify 80%+ test coverage: `npx nx test confluence-client --coverage`
- [ ] T084 Code review: Verify TDD Red-Green-Refactor cycle was followed for all tasks

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 4 (Phase 3)**: Depends on Foundational - BLOCKS User Story 1
- **User Story 1 (Phase 4)**: Depends on US4 completion - Can proceed independently after
- **User Story 2 (Phase 5)**: Depends on US4 completion - Can proceed independently after (parallel with US1)
- **User Story 3 (Phase 6)**: Depends on US1 and US2 implementation - Tests error paths
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

```
Setup (Phase 1)
    ↓
Foundational (Phase 2) - Confluence API user search
    ↓
US4 (Phase 3) - User resolution service
    ├─→ US1 (Phase 4) - Owner mentions
    └─→ US2 (Phase 5) - Text field mentions (can run parallel with US1)
         ↓
    US3 (Phase 6) - Error handling
         ↓
Polish (Phase 7)
```

### Within Each User Story

Per TDD Red-Green-Refactor:

1. Write FAILING tests first (Red phase)
2. Implement minimum code to pass tests (Green phase)
3. Refactor while keeping tests green
4. Add coverage tests as needed
5. Verify all tests pass before moving to next story

### Parallel Opportunities

**Phase 1 (Setup)**: All 3 tasks can run in parallel

**Phase 2 (Foundational)**:

- T004-T006 are sequential (TDD cycle)

**Phase 3 (User Story 4)**:

- Tests T007-T011 can all run in parallel (write all failing tests together)
- Tests T019-T021 can all run in parallel (additional coverage)
- Implementation is sequential after tests written

**Phase 4 (User Story 1)**:

- Tests T024-T027 can run in parallel
- Tests T033-T035 can run in parallel
- Integration tests T043-T045 can run in parallel

**Phase 5 (User Story 2)**:

- Tests T046-T050 can run in parallel
- Integration tests T057-T059 can run in parallel
- **US2 can start in parallel with US1** (after US4 complete, different files)

**Phase 6 (User Story 3)**:

- Tests T060-T063 can run in parallel

**Phase 7 (Polish)**:

- All documentation and validation tasks (T075-T080) can run in parallel

---

## Parallel Example: User Story 4

```bash
# Red Phase: Launch all failing tests together
Task: "T007 [P] [US4] Write FAILING unit test for exact match"
Task: "T008 [P] [US4] Write FAILING unit test for fuzzy matching"
Task: "T009 [P] [US4] Write FAILING unit test for cache hit"
Task: "T010 [P] [US4] Write FAILING unit test for cache miss"
Task: "T011 [P] [US4] Write FAILING unit test for normalization"

# Green Phase: Implement sequentially until all tests pass
Task: "T012 [US4] Create UserResolutionService class"
Task: "T013 [US4] Implement resolveUser method"
# ... continue until T018

# Coverage Phase: Add more tests in parallel
Task: "T019 [P] [US4] Add test for batch resolution"
Task: "T020 [P] [US4] Add test for failed resolution"
Task: "T021 [P] [US4] Add test for distance rejection"
```

---

## Implementation Strategy

### MVP First (US4 + US1 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T006)
3. Complete Phase 3: User Story 4 (T007-T023) - Resolution service
4. Complete Phase 4: User Story 1 (T024-T045) - Owner mentions
5. **STOP and VALIDATE**: Test US1 independently with quickstart.md scenarios
6. Demo/deploy if ready (MVP = owner mentions working)

### Incremental Delivery

1. **Foundation** (Setup + Foundational) → Confluence API ready
2. **MVP** (US4 + US1) → Owner mentions working → Demo
3. **Enhanced** (+ US2) → All text mentions working → Demo
4. **Robust** (+ US3) → Error handling complete → Demo
5. **Production** (+ Polish) → Performance verified, docs complete → Release

### Parallel Team Strategy

With 2 developers after Foundational phase (T006) completes:

- **Developer A**: US4 (T007-T023) → REQUIRED FIRST
- **After US4 complete**:
  - **Developer A**: US1 (T024-T045)
  - **Developer B**: US2 (T046-T059) in parallel
- **Together**: US3 + Polish

---

## Notes

- TDD is MANDATORY per constitution - all tests written before implementation
- [P] tasks = different files, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently testable
- Verify tests FAIL before implementing (Red-Green-Refactor)
- Commit after each logical task group
- Stop at any checkpoint to validate story independently
- US4 is foundation - must complete before US1/US2
- US1 and US2 can proceed in parallel after US4
- 80%+ test coverage target
- All paths must be absolute from repository root

---

## Summary

- **Total Tasks**: 84
- **User Story 4 Tasks**: 17 (foundation - user resolution)
- **User Story 1 Tasks**: 22 (MVP - owner mentions)
- **User Story 2 Tasks**: 14 (text field mentions)
- **User Story 3 Tasks**: 11 (error handling)
- **Setup + Foundational**: 6
- **Polish**: 14
- **Parallel Opportunities**: 35 tasks marked [P]
- **MVP Scope**: US4 + US1 (39 tasks)
- **Full Feature**: All 84 tasks
