# Implementation Tasks: Confluence Technical Estimates Summary

**Feature**: `001-confluence-estimates-summary`
**Generated**: 2025-11-06
**Total Tasks**: 28
**Test Coverage**: 80%+ (TDD approach)

---

## Task Summary

| Phase                      | Story                                | Task Count | Parallelizable  | Status      |
| -------------------------- | ------------------------------------ | ---------- | --------------- | ----------- |
| Phase 1: Setup             | -                                    | 3          | 2               | Not Started |
| Phase 2: Foundational      | -                                    | 4          | 3               | Not Started |
| Phase 3: User Story 1 (P1) | View Aggregated Estimates Summary    | 8          | 5               | Not Started |
| Phase 4: User Story 2 (P2) | Navigate Between Summary and Details | 4          | 2               | Not Started |
| Phase 5: User Story 3 (P3) | Understand Rounding Impact           | 4          | 2               | Not Started |
| Phase 6: Polish            | -                                    | 5          | 3               | Not Started |
| **TOTAL**                  | **3 User Stories**                   | **28**     | **17 parallel** | -           |

---

## Dependencies & Execution Order

### Story Dependencies

```
Phase 1 (Setup) → Phase 2 (Foundational) → {
  Phase 3 (US1) ✓ INDEPENDENT
  Phase 4 (US2) → depends on Phase 3 (needs summary page)
  Phase 5 (US3) → depends on Phase 3 (needs rounding display)
} → Phase 6 (Polish)
```

### MVP Scope

**Recommended MVP**: Phase 1 + Phase 2 + Phase 3 (User Story 1 only)

- Delivers core value: Publish aggregated estimates summary with rounding
- Fully testable independently
- Enables stakeholder visibility into effort estimates

### Parallel Execution Opportunities

**Phase 2 - Foundational** (after Setup complete):

```bash
# Run in parallel (3 tasks):
T004 [P] - Implement EstimatesRoundingService
T005 [P] - Implement EstimatesSummaryToADFMapper
T007 [P] - Add confluenceSummaryPageUrl to Metadata interface
```

**Phase 3 - User Story 1** (after Foundational complete):

```bash
# Run in parallel (5 tasks):
T009 [P] [US1] - Test: Rounding < 2 months (2-week increments)
T010 [P] [US1] - Test: Rounding 2-6 months (conditional)
T011 [P] [US1] - Test: Rounding 6+ months (quarterly)
T014 [P] [US1] - Test: ADF generation with category totals
T015 [P] [US1] - Test: ADF generation with grand total
```

**Phase 4 - User Story 2**:

```bash
# Run in parallel (2 tasks):
T020 [P] [US2] - Test: ADF links to detailed estimates page
T021 [P] [US2] - Implement navigation links in ADF mapper
```

**Phase 5 - User Story 3**:

```bash
# Run in parallel (2 tasks):
T024 [P] [US3] - Test: Both precise and rounded totals displayed
T025 [P] [US3] - Implement dual-total display in ADF mapper
```

---

## Phase 1: Setup

**Goal**: Initialize project structure and configure Confluence integration

**Tasks**:

- [x] T001 Create mappers directory in apps/product-initiatives-api/src/technical-estimates/
- [x] T002 [P] Create services directory (if not exists) in apps/product-initiatives-api/src/technical-estimates/
- [x] T003 [P] Create integration directory in apps/product-initiatives-api/src/technical-estimates/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Goal**: Implement core rounding logic and ADF transformation foundation

**Independent Test Criteria**:

- ✅ Rounding service correctly applies all 3 rounding rules
- ✅ ADF mapper generates valid ADF structure for summary
- ✅ Metadata interface supports confluenceSummaryPageUrl

**Tasks**:

- [x] T004 [P] Implement EstimatesRoundingService in apps/product-initiatives-api/src/technical-estimates/services/estimates-rounding.service.ts

  - Apply rounding rules based on week totals
  - Rule 1: < 8 weeks → round up to 2-week increments
  - Rule 2: 8-26 weeks → conditional rounding (1 week over = down, 2+ weeks = up)
  - Rule 3: 26+ weeks → round to nearest quarter
  - Return rounded value with display unit (weeks/months/quarters)
  - Include getRoundingRuleDescription() method

- [x] T005 [P] Implement EstimatesSummaryToADFMapper in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.ts

  - Transform TechnicalEstimatesDocument.summary to ADF
  - Use ADFBuilder pattern
  - Validate ADF with ADFValidator before returning
  - Structure: H1 title, info panel, category table, grand total panel, rounding methodology

- [x] T006 Write unit tests for EstimatesRoundingService in apps/product-initiatives-api/src/technical-estimates/services/estimates-rounding.service.spec.ts

  - Test edge case: exactly 8 weeks (2 months threshold)
  - Test edge case: exactly 26 weeks (6 months threshold)
  - Test edge case: fractional weeks (3.5 weeks)
  - Test all 3 rounding rules with multiple examples

- [x] T007 [P] Add confluenceSummaryPageUrl optional field to Metadata interface in libs/technical-estimates-models/src/lib/technical-estimates.interfaces.ts

---

## Phase 3: User Story 1 - View Aggregated Estimates Summary (P1)

**Goal**: Enable stakeholders to view aggregated estimates summary in Confluence with correct rounding

**Why P1**: Core value proposition - provides executive-level visibility into effort estimates without manual aggregation

**Independent Test Criteria**:

- ✅ Summary published to Confluence displays all category totals
- ✅ Rounding rules correctly applied to all categories (<2mo, 2-6mo, 6+mo)
- ✅ Grand total calculated and displayed with rounding
- ✅ Zero-estimate categories excluded from display
- ✅ Summary page loads in <5 seconds

**Tasks**:

- [ ] T008 [US1] Write unit tests for EstimatesSummaryToADFMapper in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.spec.ts

  - Test category table generation
  - Test grand total panel generation
  - Test info panel with metadata
  - Test ADF validation success

- [ ] T009 [P] [US1] Test: Rounding < 2 months (3 weeks → 4 weeks) in apps/product-initiatives-api/src/technical-estimates/services/estimates-rounding.service.spec.ts

- [ ] T010 [P] [US1] Test: Rounding 2-6 months (9 weeks → 2 months, 11 weeks → 3 months) in apps/product-initiatives-api/src/technical-estimates/services/estimates-rounding.service.spec.ts

- [ ] T011 [P] [US1] Test: Rounding 6+ months (28 weeks → 2 quarters, 32 weeks → 2 quarters, 36 weeks → 3 quarters) in apps/product-initiatives-api/src/technical-estimates/services/estimates-rounding.service.spec.ts

- [ ] T012 [US1] Implement buildCategorySummaryTable() in EstimatesSummaryToADFMapper

  - Iterate over summary.totalsByCategory[]
  - Apply rounding to each category's week total
  - Build table with columns: Category | Precise Total | Rounded Total | Rounding Rule
  - Use header background color #deebff

- [ ] T013 [US1] Implement buildGrandTotalPanel() in EstimatesSummaryToADFMapper

  - Apply rounding to summary.grandTotalWeeks
  - Display precise and rounded totals
  - Use info panel with formatted text

- [ ] T014 [P] [US1] Test: ADF generation with category totals table in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.spec.ts

- [ ] T015 [P] [US1] Test: ADF generation with grand total panel in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.spec.ts

- [x] T016 [US1] Add POST /:id/publish-summary endpoint in apps/product-initiatives-api/src/technical-estimates/technical-estimates.controller.ts

  - Load TechnicalEstimatesDocument by ID
  - Validate confluenceSummaryPageUrl exists
  - Transform summary to ADF using EstimatesSummaryToADFMapper
  - Publish to Confluence using ConfluenceService
  - Return success/error response

- [ ] T017 [US1] Write controller tests for publish-summary endpoint in apps/product-initiatives-api/src/technical-estimates/technical-estimates.controller.spec.ts

  - Test 200 success response
  - Test 404 document not found
  - Test 400 missing confluenceSummaryPageUrl
  - Test 500 Confluence publish failure

- [ ] T018 [US1] Add technical_estimates_summary_publish MCP tool in product-initiatives-mcp/src/tools/technical-estimates.tools.ts

  - Input schema: technical_estimates_id (UUID)
  - Call POST /technical-estimates/:id/publish-summary
  - Return success + page_url or error

- [ ] T019 [US1] Write integration test in apps/product-initiatives-api/src/technical-estimates/integration/estimates-summary-confluence-publisher.integration.spec.ts
  - Test end-to-end: load document → apply rounding → generate ADF → publish to Confluence
  - Verify all categories with >0 weeks included
  - Verify grand total calculated correctly
  - Verify ADF validates successfully

---

## Phase 4: User Story 2 - Navigate Between Summary and Details (P2)

**Goal**: Enable navigation from summary to detailed technical estimates pages

**Why P2**: While summary provides visibility, stakeholders need to drill down for decision-making

**Depends On**: Phase 3 (US1) - needs summary page published

**Independent Test Criteria**:

- ✅ Summary page includes link to detailed estimates
- ✅ Link navigates to correct Confluence page
- ✅ Bidirectional navigation works (summary ↔ details)

**Tasks**:

- [ ] T020 [P] [US2] Test: ADF links to detailed estimates page in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.spec.ts

- [ ] T021 [P] [US2] Implement navigation links in ADF mapper - buildDetailedEstimatesLink() in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.ts

  - Add H2 section "Detailed Estimates"
  - Add paragraph with link to full technical estimates document
  - Use confluence page URL from metadata (if available)

- [ ] T022 [US2] Add navigation test to integration test in apps/product-initiatives-api/src/technical-estimates/integration/estimates-summary-confluence-publisher.integration.spec.ts

  - Verify link appears in ADF
  - Verify link URL matches expected format

- [ ] T023 [US2] Update MCP tool response in product-initiatives-mcp/src/tools/technical-estimates.tools.ts
  - Include detailed_estimates_url in success response (if available from metadata)

---

## Phase 5: User Story 3 - Understand Rounding Impact (P3)

**Goal**: Display both precise and rounded totals for transparency

**Why P3**: Builds trust in estimates by showing how rounding affects totals

**Depends On**: Phase 3 (US1) - needs rounding display foundation

**Independent Test Criteria**:

- ✅ Both precise and rounded totals visible for each category
- ✅ Rounding rule description shown for each category
- ✅ Grand total shows both precise and rounded values

**Tasks**:

- [ ] T024 [P] [US3] Test: Both precise and rounded totals displayed in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.spec.ts

- [ ] T025 [P] [US3] Implement dual-total display in buildCategorySummaryTable() - already implemented in T012, verify both columns present

- [ ] T026 [US3] Implement buildRoundingMethodology() in EstimatesSummaryToADFMapper

  - Add H2 section "Rounding Methodology"
  - Add bullet list explaining 3 rounding rules with examples
  - Include threshold definitions (< 8 weeks, 8-26 weeks, 26+ weeks)

- [ ] T027 [US3] Add rounding methodology test in apps/product-initiatives-api/src/technical-estimates/mappers/estimates-summary-to-adf.mapper.spec.ts
  - Verify H2 heading present
  - Verify bullet list with 3 rules

---

## Phase 6: Polish & Cross-Cutting Concerns

**Goal**: Finalize implementation with error handling, documentation, and quality checks

**Tasks**:

- [ ] T028 [P] Add error handling for missing Confluence configuration in apps/product-initiatives-api/src/technical-estimates/technical-estimates.controller.ts

  - Throw BadRequestException with helpful message if confluenceSummaryPageUrl missing

- [ ] T029 [P] Add error handling for invalid Confluence page ID format in apps/product-initiatives-api/src/technical-estimates/technical-estimates.controller.ts

- [ ] T030 [P] Add JSDoc comments to EstimatesRoundingService methods in apps/product-initiatives-api/src/technical-estimates/services/estimates-rounding.service.ts

- [x] T031 Register EstimatesRoundingService and EstimatesSummaryToADFMapper in TechnicalEstimatesModule providers in apps/product-initiatives-api/src/technical-estimates/technical-estimates.module.ts

- [ ] T032 Run affected tests and ensure 80%+ coverage across new files using `npx nx affected:test`

---

## Implementation Strategy

### MVP Delivery (Phases 1-3)

1. **Phase 1**: Setup project structure (15 min)
2. **Phase 2**: Implement rounding + ADF foundation (2-3 hours)
3. **Phase 3**: Implement User Story 1 - core publishing (3-4 hours)
4. **Total MVP**: ~1 day of focused work

### Incremental Delivery (Phases 4-6)

1. **Phase 4**: Add navigation (US2) - 1-2 hours
2. **Phase 5**: Add rounding transparency (US3) - 1-2 hours
3. **Phase 6**: Polish and documentation - 1 hour

### Testing Approach

- **TDD**: Write tests before implementation (T006, T008-T011, T014-T015, T017, T020, T024, T027)
- **Integration tests**: Verify end-to-end flow (T019, T022)
- **Target coverage**: 80%+ across all new files

### Parallel Execution

- Use parallel task markers [P] to maximize efficiency
- Phase 2: 3 parallel tasks (rounding service, ADF mapper, metadata interface)
- Phase 3: 5 parallel test tasks
- Phase 4: 2 parallel tasks
- Phase 5: 2 parallel tasks
- Phase 6: 3 parallel tasks

---

## Validation Checklist

Before marking feature complete:

- [ ] All 3 user stories independently testable
- [ ] All acceptance scenarios from spec.md covered
- [ ] Rounding rules correctly implemented (< 2mo, 2-6mo, 6+mo)
- [ ] ADF validates successfully
- [ ] Confluence publishing works end-to-end
- [ ] MCP tool returns correct responses
- [ ] Error handling comprehensive
- [ ] 80%+ test coverage achieved
- [ ] No TypeScript errors (`npx nx typecheck`)
- [ ] All tests passing (`npx nx affected:test`)

---

## Task Format Validation

✅ **All tasks follow checklist format**:

- Checkbox: `- [ ]`
- Task ID: T001-T032 (sequential)
- [P] marker: 17 parallelizable tasks marked
- [US#] label: All story-phase tasks labeled (US1, US2, US3)
- File paths: Included in all implementation tasks
- Clear descriptions: Action-oriented with context

✅ **Organization by User Story**:

- Phase 3: 12 tasks for US1 (core value)
- Phase 4: 4 tasks for US2 (navigation)
- Phase 5: 4 tasks for US3 (transparency)
- Each phase independently testable

✅ **Dependencies clearly marked**:

- Phase 2 blocks all user stories (foundational)
- Phase 4 depends on Phase 3
- Phase 5 depends on Phase 3
