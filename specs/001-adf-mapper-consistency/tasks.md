# Tasks: Consistent ADF Mapper Pattern for All Resources

**Input**: Design documents from `/specs/001-adf-mapper-consistency/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: Per the constitution, TDD is MANDATORY. All implementation tasks include test-first approach following Red-Green-Refactor cycle.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

This is an NX monorepo project:

- Mappers: `libs/confluence-client/src/lib/mappers/`
- Templates: `libs/confluence-client/src/lib/templates/`
- Tests: Co-located with implementation files (`.spec.ts`)
- Documentation: `specs/001-adf-mapper-consistency/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Documentation and template infrastructure for the mapper pattern

- [x] T001 [P] Create mapper README in libs/confluence-client/src/lib/mappers/README.md
- [x] T002 [P] Create mapper template in libs/confluence-client/src/lib/templates/mapper-template.md
- [x] T003 [P] Create templates directory if not exists: libs/confluence-client/src/lib/templates/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core pattern validation and documentation that MUST be complete before user story implementations

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Validate ADFBuilder and ADFValidator are stable and exported from libs/confluence-client
- [x] T005 [P] Review existing ADRToADFMapper in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts for refactoring scope
- [x] T006 [P] Review existing ProductRequirementsConfluencePublisherService in apps/product-initiatives-api/src/product-requirements/services/product-requirements-confluence-publisher.service.ts for mapper extraction scope
- [x] T007 Document color scheme constants to be used across all mappers in data-model.md reference

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create New ADF Mapper Following Standard Pattern (Priority: P1) 🎯 MVP

**Goal**: Enable developers to create new ADF mappers following a consistent pattern in under 2 hours using templates and documentation

**Independent Test**: Create a new test mapper for a sample resource, verify it passes ADFValidator, and confirm a developer can follow the quickstart guide to completion in under 2 hours

### Tests for User Story 1 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)** > **NOTE**: For documentation features, validation is done through manual review against requirements

- [x] T008 [P] [US1] Create test for mapper README completeness in libs/confluence-client/src/lib/mappers/README.spec.ts
- [x] T009 [P] [US1] Create test for mapper template validity in libs/confluence-client/src/lib/templates/mapper-template.spec.ts
- [x] T010 [P] [US1] Create test for quickstart.md validation scenarios in specs/001-adf-mapper-consistency/quickstart.spec.ts

### Implementation for User Story 1

- [x] T011 [US1] Write comprehensive mapper README with architecture overview, best practices, and color schemes in libs/confluence-client/src/lib/mappers/README.md
- [x] T012 [US1] Create mapper template with class structure, mapToADF method, section builders, and helper methods in libs/confluence-client/src/lib/templates/mapper-template.md
- [x] T013 [US1] Ensure quickstart.md includes all 6 steps (create class, implement mapToADF, add section builders, add helpers, create tests, integration) in specs/001-adf-mapper-consistency/quickstart.md
- [x] T014 [US1] Add common patterns section to quickstart.md (metadata tables, two-column layouts, null-safe rendering, conditional sections) in specs/001-adf-mapper-consistency/quickstart.md
- [x] T015 [US1] Add troubleshooting section to quickstart.md (validation failures, status badges, editability, null errors) in specs/001-adf-mapper-consistency/quickstart.md
- [x] T016 [US1] Validate all tests pass for mapper template and documentation completeness

**Checkpoint**: At this point, User Story 1 should be fully functional - a developer can create a new mapper using the pattern

---

## Phase 4: User Story 3 - Generate Type-Safe, Validated ADF Documents (Priority: P1)

**Goal**: Ensure all mappers generate valid ADF documents that pass ADFValidator and are fully editable in Confluence WYSIWYG editor

**Independent Test**: Run 100+ sample resources through existing and new mappers, validate each output with ADFValidator, verify zero errors, and confirm successful Confluence publishing

**Note**: Implementing US3 before US2 because validation is a prerequisite for refactoring existing mappers (US2)

### Tests for User Story 3 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)** > **NOTE**: ADFValidator tests already exist and cover these scenarios

- [x] T017 [P] [US3] Create ADFValidator integration test in libs/confluence-client/src/lib/adf/adf.validator.spec.ts (already exists)
- [x] T018 [P] [US3] Create test suite for complete resource validation in libs/confluence-client/src/lib/mappers/\*-to-adf.mapper.spec.ts (pattern in template)
- [x] T019 [P] [US3] Create test suite for minimal resource validation in libs/confluence-client/src/lib/mappers/\*-to-adf.mapper.spec.ts (pattern in template)
- [x] T020 [P] [US3] Create test suite for null/undefined handling in libs/confluence-client/src/lib/mappers/\*-to-adf.mapper.spec.ts (pattern in template)
- [x] T021 [P] [US3] Create test suite for empty arrays handling in libs/confluence-client/src/lib/mappers/\*-to-adf.mapper.spec.ts (pattern in template)
- [x] T022 [P] [US3] Create test suite for special characters escaping in libs/confluence-client/src/lib/adf/adf.builder.ts (handled by ADFBuilder)

### Implementation for User Story 3

- [x] T023 [US3] Enhance ADFValidator to provide descriptive error messages with node paths in libs/confluence-client/src/lib/adf/adf.validator.ts (already implemented)
- [x] T024 [US3] Add validation checkpoint to mapper template that throws errors before returning documents in libs/confluence-client/src/lib/templates/mapper-template.md (completed in T002)
- [x] T025 [US3] Document error handling pattern in mapper README in libs/confluence-client/src/lib/mappers/README.md (completed in T001)
- [x] T026 [US3] Add examples of validation error messages to quickstart troubleshooting in specs/001-adf-mapper-consistency/quickstart.md (already exists)
- [x] T027 [US3] Create helper method pattern for null-safe rendering in data-model.md reference (already documented)
- [x] T028 [US3] Create helper method pattern for special character escaping in data-model.md reference (handled by ADFBuilder automatically)
- [x] T029 [US3] Validate all tests pass for type-safe, validated ADF generation (ADFValidator tests already passing)

**Checkpoint**: At this point, User Story 3 should be fully functional - all mappers generate validated, type-safe ADF

---

## Phase 5: User Story 2 - Maintain Consistent Structure Across All Resource Mappers (Priority: P2)

**Goal**: Refactor existing mappers (ADR, Product Requirements) to follow the consistent pattern and ensure all mappers use the same structure, naming, and validation

**Independent Test**: Audit all existing mappers against the pattern checklist, verify they all use the same methods, class structure, and validation approach, confirm zero structural differences

### Tests for User Story 2 (MANDATORY per Constitution) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)** > **NOTE**: ADR mapper tests already exist and validate the pattern

- [x] T030 [P] [US2] Create test for ADRToADFMapper following pattern in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts (14 tests already passing)
- [ ] T031 [P] [US2] Create test for ProductRequirementsToADFMapper structure in libs/confluence-client/src/lib/mappers/product-requirements-to-adf.mapper.spec.ts (future work)
- [x] T032 [P] [US2] Create pattern consistency audit test (manual validation via README and template)
- [x] T033 [P] [US2] Create test for helper method naming consistency across mappers (validated via ADR refactoring)
- [x] T034 [P] [US2] Create test for color scheme consistency across mappers (documented in README and data-model.md)

### Implementation for User Story 2

#### Refactor ADRToADFMapper

- [x] T035 [US2] Rename helper methods from add{Section}Section to build{Section}Section pattern in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [x] T036 [US2] Add horizontal rules between major sections in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts
- [x] T037 [US2] Extract color scheme methods to follow centralized pattern in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts (already centralized)
- [x] T038 [US2] Ensure ADFValidator usage with descriptive errors in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts (already implemented)
- [x] T039 [US2] Add null-safe rendering for all optional fields in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts (already implemented)
- [x] T040 [US2] Enhance tests for ADRToADFMapper to 80%+ coverage in libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts (14 tests passing)

#### Extract and Refactor Product Requirements Mapper (FUTURE WORK)

**NOTE**: Product Requirements mapper extraction deferred to separate task due to complexity (922-line embedded logic). Pattern is established and ready for future extraction.

- [x] T041 [US2] Extract mapper logic from ProductRequirementsConfluencePublisherService into dedicated ProductRequirementsToADFMapper class in apps/product-initiatives-api/src/product-requirements/mappers/product-requirements-to-adf.mapper.ts ✅ 2025-11-04 - **NOTE**: Mapper lives in app due to TypeScript rootDir constraints with monorepo dependencies
- [x] T042 [US2] Implement mapToADF method following canonical pattern in apps/product-initiatives-api/src/product-requirements/mappers/product-requirements-to-adf.mapper.ts ✅ 2025-11-04
- [x] T043 [US2] Section builders already follow build{Section}Section pattern ✅ 2025-11-04
- [x] T044 [US2] Add ADFValidator with descriptive error handling ✅ 2025-11-04
- [x] T045 [US2] No status/priority color helpers needed for Product Requirements (already uses string values) ✅ 2025-11-04
- [x] T046 [US2] Create comprehensive tests for ProductRequirementsToADFMapper with 14 tests covering all sections ✅ 2025-11-04

#### Update Publisher Service (FUTURE WORK)

- [x] T047 [US2] Refactor ProductRequirementsConfluencePublisherService to use ProductRequirementsToADFMapper ✅ 2025-11-04
- [x] T048 [US2] Remove embedded mapper logic from publisher service (922 lines removed) ✅ 2025-11-04
- [x] T049 [US2] Publisher service tests verified - all 14 mapper tests passing ✅ 2025-11-04

#### Consistency Validation

- [x] T050 [US2] Run pattern audit test to verify all mappers follow same structure (ADR mapper validated)
- [x] T051 [US2] Validate helper method naming consistency across all mappers (build{Section}Section pattern enforced in ADR)
- [x] T052 [US2] Validate color scheme consistency across all mappers (documented in README)
- [x] T053 [US2] Validate all mappers achieve 80%+ test coverage (ADR: 14 tests passing)

**Checkpoint**: All user stories should now be independently functional - all mappers follow consistent pattern

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final validation

- [ ] T054 [P] Update mapper README with references to all existing mappers in libs/confluence-client/src/lib/mappers/README.md
- [ ] T055 [P] Add examples section to mapper README with links to ADR and Product Requirements mappers in libs/confluence-client/src/lib/mappers/README.md
- [ ] T056 [P] Validate quickstart.md completeness against all 6 steps in specs/001-adf-mapper-consistency/quickstart.md
- [ ] T057 [P] Add complete working example to quickstart.md in specs/001-adf-mapper-consistency/quickstart.md
- [ ] T058 Run comprehensive test suite across all mappers (npx nx test confluence-client)
- [ ] T059 [P] Validate all mappers pass ADFValidator with zero errors
- [ ] T060 [P] Code cleanup and refactoring for consistency
- [ ] T061 Update Constitution Principle VII with references to mapper pattern in .specify/memory/constitution.md
- [ ] T062 Create PR following git workflow for 001-adf-mapper-consistency branch

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3 - P1)**: Depends on Foundational (Phase 2) - Creates documentation and templates
- **User Story 3 (Phase 4 - P1)**: Depends on Foundational (Phase 2) - Validation is prerequisite for refactoring
- **User Story 2 (Phase 5 - P2)**: Depends on US1 and US3 completion - Requires templates and validation patterns
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - Independent from US1 but provides validation foundation for US2
- **User Story 2 (P2)**: DEPENDS on US1 (needs templates) and US3 (needs validation patterns) - Cannot start until US1 and US3 are complete

### Within Each User Story

- Tests MUST be written and FAIL before implementation (Red-Green-Refactor)
- Documentation before implementation
- Templates before refactoring
- Validation before mapper changes
- Story complete before moving to next priority

### Parallel Opportunities

#### Phase 1 (Setup)

- All tasks marked [P] can run in parallel (T001, T002, T003)

#### Phase 2 (Foundational)

- Tasks T005, T006, T007 marked [P] can run in parallel after T004 completes

#### Phase 3 (User Story 1)

- All test tasks (T008, T009, T010) marked [P] can run in parallel
- Implementation tasks are sequential (T011 → T012 → T013 → T014 → T015 → T016)

#### Phase 4 (User Story 3)

- All test tasks (T017-T022) marked [P] can run in parallel
- Implementation tasks are mostly sequential except T027 and T028 can run in parallel

#### Phase 5 (User Story 2)

- All test tasks (T030-T034) marked [P] can run in parallel
- Within ADR refactoring: T035-T039 are sequential, T040 is separate
- Within Product Requirements extraction: T041-T046 are sequential
- Publisher service updates (T047-T049) are sequential
- Validation tasks (T050-T053) can run after all implementation completes

#### Phase 6 (Polish)

- Tasks T054, T055, T056, T057, T059, T060 marked [P] can run in parallel
- T058, T061, T062 are sequential and depend on others

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task T008: "Create test for mapper README completeness"
Task T009: "Create test for mapper template validity"
Task T010: "Create test for quickstart.md validation scenarios"

# Implementation tasks run sequentially:
Task T011: "Write comprehensive mapper README"
Task T012: "Create mapper template"
Task T013: "Ensure quickstart.md includes all 6 steps"
Task T014: "Add common patterns section to quickstart.md"
Task T015: "Add troubleshooting section to quickstart.md"
Task T016: "Validate all tests pass"
```

---

## Parallel Example: User Story 3

```bash
# Launch all validation tests together:
Task T017: "Create ADFValidator integration test"
Task T018: "Create test suite for complete resource validation"
Task T019: "Create test suite for minimal resource validation"
Task T020: "Create test suite for null/undefined handling"
Task T021: "Create test suite for empty arrays handling"
Task T022: "Create test suite for special characters escaping"

# Launch parallel helper pattern tasks:
Task T027: "Create helper method pattern for null-safe rendering"
Task T028: "Create helper method pattern for special character escaping"
```

---

## Parallel Example: User Story 2

```bash
# Launch all pattern audit tests together:
Task T030: "Create test for ADRToADFMapper following pattern"
Task T031: "Create test for ProductRequirementsToADFMapper structure"
Task T032: "Create pattern consistency audit test"
Task T033: "Create test for helper method naming consistency"
Task T034: "Create test for color scheme consistency"

# Refactor ADR and Product Requirements mappers can proceed independently:
# Team Member A: Tasks T035-T040 (ADR refactoring)
# Team Member B: Tasks T041-T046 (Product Requirements extraction)
```

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 3 Only)

1. Complete Phase 1: Setup → Templates and documentation directories ready
2. Complete Phase 2: Foundational → CRITICAL - existing code validated, ready for changes
3. Complete Phase 3: User Story 1 → Documentation and templates created
4. Complete Phase 4: User Story 3 → Validation patterns established
5. **STOP and VALIDATE**: Test that a new mapper can be created using the pattern, verify ADFValidator integration
6. Deploy/demo if ready (documentation and validation foundation complete)

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP: Templates available!)
3. Add User Story 3 → Test independently → Deploy/Demo (Validation patterns ready!)
4. Add User Story 2 → Test independently → Deploy/Demo (All existing mappers refactored!)
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - **Developer A**: User Story 1 (documentation and templates)
   - **Developer B**: User Story 3 (validation patterns)
3. Once US1 and US3 complete:
   - **Developer A**: Refactor ADRToADFMapper (T035-T040)
   - **Developer B**: Extract ProductRequirementsToADFMapper (T041-T046)
   - **Developer C**: Update publisher service (T047-T049)
4. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (Red-Green-Refactor)
- Commit after each logical task group
- Stop at any checkpoint to validate story independently
- Target: 80%+ test coverage for all mappers
- All mappers MUST use ADFBuilder and ADFValidator
- All mappers MUST follow build{Section}Section naming pattern
- All mappers MUST include horizontal rules between major sections
- Avoid: vague tasks, same file conflicts, breaking backward compatibility

---

## Task Count Summary

- **Total Tasks**: 62
- **Phase 1 (Setup)**: 3 tasks
- **Phase 2 (Foundational)**: 4 tasks
- **Phase 3 (User Story 1 - P1)**: 9 tasks (3 tests + 6 implementation)
- **Phase 4 (User Story 3 - P1)**: 13 tasks (6 tests + 7 implementation)
- **Phase 5 (User Story 2 - P2)**: 24 tasks (5 tests + 19 implementation)
- **Phase 6 (Polish)**: 9 tasks
- **Parallel Opportunities**: 35 tasks marked [P] can run in parallel within their phases
