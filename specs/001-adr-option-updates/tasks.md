---
description: 'Task list for ADR Option Updates feature implementation'
---

# Tasks: ADR Option Updates

**Input**: Design documents from `/specs/001-adr-option-updates/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓

**Tests**: Per the constitution, TDD is MANDATORY. However, based on the spec.md review, no explicit test requirements were mentioned in user stories. Tests will be added following existing patterns in the codebase.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **NX Monorepo**: `apps/product-initiatives-api/src/`, `libs/`, `product-initiatives-mcp/src/`
- Using existing architecture-decision-records module structure
- Tests co-located with implementation files (\*.spec.ts pattern)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify project structure and dependencies - all infrastructure already exists

- [x] T001 Verify TypeScript strict mode configuration in tsconfig files
- [x] T002 [P] Verify class-validator and class-transformer dependencies in package.json
- [x] T003 [P] Verify existing ADR entity supports JSONB options array storage

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure verification - all blocking prerequisites already exist

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Verify ADRsService exists with findOne() method in apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.ts
- [x] T005 [P] Verify ADRsController exists with PATCH endpoint pattern in apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.ts
- [x] T006 [P] Review UpdateADRDto pattern for reference in apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr.dto.ts
- [x] T007 [P] Verify ADROption interface exists in libs/architecture-decision-records-models/src/lib/architecture-decision-records.interfaces.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Update Single Option Title (Priority: P1) 🎯 MVP

**Goal**: Allow updating just the title of a single ADR option without affecting other options or attributes

**Independent Test**: Send PATCH request with only title field for specific option and verify only that field changes while all other option data remains unchanged

### Implementation for User Story 1

- [x] T008 [US1] Create UpdateADROptionDto in apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr-option.dto.ts
- [x] T009 [US1] Add updateOption(adrId, optionIndex, dto) method to ADRsService in apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.ts
- [x] T010 [US1] Add option index validation logic in ADRsService.updateOption() method
- [x] T011 [US1] Add partial update logic in ADRsService.updateOption() method (spread operator pattern)
- [x] T012 [US1] Add PATCH :id/options/:optionIndex endpoint to ADRsController in apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.ts
- [x] T013 [US1] Add option index parameter parsing and validation in controller endpoint
- [x] T014 [US1] Add unit tests for updateOption() in apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts

**Checkpoint**: At this point, User Story 1 should be fully functional - can update single option title via REST API

---

## Phase 4: User Story 2 - Update Multiple Attributes of Single Option (Priority: P2)

**Goal**: Allow updating several attributes of one ADR option (like description, pros, and cons) while leaving other attributes and options untouched

**Independent Test**: Send PATCH request with multiple fields (description, pros, cons) for one option and verify only those fields change for that option

### Implementation for User Story 2

- [x] T015 [US2] Add overview field validation to UpdateADROptionDto in apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr-option.dto.ts
- [x] T016 [P] [US2] Add pros array field validation to UpdateADROptionDto
- [x] T017 [P] [US2] Add cons array field validation to UpdateADROptionDto
- [x] T018 [P] [US2] Add keyBenefits array field validation to UpdateADROptionDto
- [x] T019 [P] [US2] Add keyRisks array field validation to UpdateADROptionDto
- [x] T020 [US2] Add unit tests for multiple field updates in apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts
- [x] T021 [US2] Add integration tests for new endpoint in apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.integration.spec.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work - can update single or multiple option attributes

---

## Phase 5: User Story 3 - Update Option Rating Scores (Priority: P3)

**Goal**: Note - Rating scores are stored in ADR's evaluationCriteria object, NOT in options. This story focuses on updating diagrams and code examples which ARE part of options.

**Independent Test**: Send PATCH request with only diagrams or codeExamples data for one option and verify those fields update while all text content remains unchanged

### Implementation for User Story 3

- [x] T022 [P] [US3] Add diagrams array field validation to UpdateADROptionDto in apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr-option.dto.ts
- [x] T023 [P] [US3] Add codeExamples array field validation to UpdateADROptionDto
- [x] T024 [P] [US3] Add architectureDiagram field validation to UpdateADROptionDto (deprecated field support)
- [x] T025 [US3] Add diagram validation logic to ADRsService.updateOption() method
- [x] T026 [US3] Add unit tests for diagram and code example updates in apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts
- [x] T027 [US3] Add integration tests for diagram updates in apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.integration.spec.ts

**Checkpoint**: All user stories for option updates should now be independently functional

---

## Phase 6: MCP Integration

**Purpose**: Expose the new update option functionality through MCP server for programmatic access

- [x] T028 [P] Add update_architecture_decision_record_option tool definition to product-initiatives-mcp/src/tools/adrs.tools.ts
- [x] T029 Add tool handler case in handleADRsToolCall() function in product-initiatives-mcp/src/tools/adrs.tools.ts
- [x] T030 Add input validation for id, optionIndex, and updates parameters in MCP handler
- [x] T031 Add API client call to PATCH /architecture-decision-records/:id/options/:optionIndex endpoint in MCP handler

**Checkpoint**: MCP tool should be functional and testable through Claude Desktop or MCP client

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final validation

- [x] T032 [P] Add error handling tests for invalid option index (404) in apps/product-initiatives-api/src/architecture-decision-records/controllers/adrs.controller.integration.spec.ts
- [x] T033 [P] Add error handling tests for validation failures (400) in integration tests
- [x] T034 [P] Add error handling tests for ADR not found (404) in integration tests
- [x] T035 Add unit tests for template compliance validation in apps/product-initiatives-api/src/architecture-decision-records/services/adrs.service.spec.ts
- [x] T036 [P] Verify UpdateADROptionDto matches OpenAPI contract in specs/001-adr-option-updates/contracts/adr-option-update.yaml
- [x] T037 Run nx affected:test to verify all tests pass
- [x] T038 Run nx affected:lint to verify code quality standards
- [x] T039 Run nx affected:build to verify successful build
- [ ] T040 Manual testing: Test all quickstart.md examples through curl/Postman
- [ ] T041 Manual testing: Test MCP tool through Claude Desktop or MCP client
- [ ] T042 Performance testing: Verify <500ms for option updates on ADRs with 10 options

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately (verification only)
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories (verification only)
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User Story 1 (P1) must complete first as it creates the core DTO and service method
  - User Story 2 (P2) extends the DTO with additional fields
  - User Story 3 (P3) extends the DTO with complex nested fields
- **MCP Integration (Phase 6)**: Depends on User Story 1 completion (core endpoint must exist)
- **Polish (Phase 7)**: Depends on all user stories and MCP integration being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - Creates foundation (DTO + service method + controller endpoint)
- **User Story 2 (P2)**: Depends on User Story 1 - Extends the DTO created in US1
- **User Story 3 (P3)**: Depends on User Story 1 - Extends the DTO created in US1, can run in parallel with US2

### Within Each User Story

- DTO fields before service logic
- Service method before controller endpoint
- Controller endpoint before tests
- Unit tests before integration tests
- Core implementation before MCP integration

### Parallel Opportunities

- Phase 1: T002 and T003 can run in parallel
- Phase 2: T005, T006, T007 can run in parallel (all verification tasks)
- Phase 4 (US2): T016, T017, T018, T019 can run in parallel (all DTO field additions)
- Phase 5 (US3): T022, T023, T024 can run in parallel (all DTO field additions)
- Phase 6: T028 can run in parallel with other tasks once US1 is complete
- Phase 7: T032, T033, T034, T036 can run in parallel (all test tasks)

---

## Parallel Example: User Story 2

```bash
# Add all DTO fields for User Story 2 together:
Task T016: "Add pros array field validation to UpdateADROptionDto"
Task T017: "Add cons array field validation to UpdateADROptionDto"
Task T018: "Add keyBenefits array field validation to UpdateADROptionDto"
Task T019: "Add keyRisks array field validation to UpdateADROptionDto"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (verification)
2. Complete Phase 2: Foundational (verification - blocks all stories)
3. Complete Phase 3: User Story 1 (core DTO, service, controller, tests)
4. **STOP and VALIDATE**: Test User Story 1 independently via curl/Postman
5. Optionally add MCP integration (Phase 6 T028-T031)
6. Demo/validate before proceeding to US2

### Incremental Delivery

1. Complete Setup + Foundational → Foundation verified
2. Add User Story 1 → Test independently → Deploy/Demo (MVP! - single field updates)
3. Add User Story 2 → Test independently → Deploy/Demo (multiple field updates)
4. Add User Story 3 → Test independently → Deploy/Demo (complex nested field updates)
5. Add MCP Integration → Test independently → Deploy/Demo (programmatic access)
6. Polish phase → Final validation → Production ready

### Sequential Implementation (Recommended)

Since user stories extend the same DTO:

1. Complete Setup + Foundational together
2. Complete User Story 1 (core foundation)
3. Complete User Story 2 (extends DTO with text fields)
4. Complete User Story 3 (extends DTO with nested objects)
5. Add MCP Integration
6. Polish and final validation

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- User stories build upon each other (US2 and US3 extend US1's DTO)
- All DTO fields use @IsOptional() decorator for partial updates
- Follow UpdateADRDto pattern for consistency
- No database schema changes required (options already JSONB)
- No data migration needed (additive API change)
- Verify tests pass after each user story completion
- Use nx affected:test, nx affected:lint, nx affected:build for validation
- Commit after each task or logical group
- Stop at any checkpoint to validate independently
