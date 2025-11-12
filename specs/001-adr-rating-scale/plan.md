# Implementation Plan: ADR Rating Scale Evaluation

**Branch**: `001-adr-rating-scale` | **Date**: 2025-11-11 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-adr-rating-scale/spec.md`

## Summary

Replace colored circle indicators (red, yellow, green) in ADR evaluation criteria with a 1-5 numeric rating scale. Each criterion row will display scores with corresponding rationales in a two-row format, and include a total score sum at the bottom of the table. Implementation involves:

- Updating JSON schema to support numeric scores (1-5) and rationales
- Modifying ADF mapper to render two-row format per criterion with scores and explanations
- Implementing total score calculation and display in table footer
- Maintaining backward compatibility with existing "good/okay/bad" ratings during migration

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, @product-initiatives-api/confluence-client (ADFBuilder, ADFValidator), @product-initiatives-api/architecture-decision-records-models
**Storage**: File-based JSON storage (existing ADR storage service pattern)
**Testing**: Vitest for unit tests (co-located with implementation), existing mapper test suite
**Target Platform**: Node.js 18+ server with Confluence Cloud API integration
**Project Type**: NX monorepo - updates to existing library (`confluence-client`) and schema library (`resource-schemas`)
**Performance Goals**: No performance degradation from current implementation, ADF generation <100ms
**Constraints**: Must maintain backward compatibility with existing ADRs using "good/okay/bad" ratings, ADF must validate successfully before publishing
**Scale/Scope**: ~10 evaluation criteria per ADR, 2-5 options per ADR, affects all published ADRs

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all new methods, rating enum changed to support 1-5 scale
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located in mapper directory, existing test suite will be extended
- [ ] **MCP Experience** (if applicable): N/A - no MCP tool changes required, only data model and rendering changes
- [ ] **Resource Management** (if applicable): N/A - no new CRUD operations, only schema field updates
- [x] **NX Best Practices**: Library boundaries respected (changes isolated to confluence-client and resource-schemas), affected commands will be used (`nx affected:test`, `nx affected:build`)
- [x] **Schema Architecture**: JSON Schema will be updated in `libs/resource-schemas`, TypeScript interface in `@product-initiatives-api/architecture-decision-records-models` will be updated, backward compatibility maintained
- [x] **Confluence Publishing**: ADF format only, ADFBuilder usage in mapper, no Wiki Markup, validation with ADFValidator before publishing

## Project Structure

### Documentation (this feature)

```text
specs/001-adr-rating-scale/
├── plan.md              # This file
├── research.md          # Phase 0 output: schema design decisions, ADF rendering approach
├── data-model.md        # Phase 1 output: schema changes, rating scale structure
├── quickstart.md        # Phase 1 output: migration guide for existing ADRs
└── checklists/
    └── requirements.md  # Quality checklist (already created)
```

### Source Code (repository root)

```text
libs/resource-schemas/src/lib/schemas/
└── architecture-decision-records.schema.json  # Update evaluationCriteria to support numeric scores + rationale

libs/architecture-decision-records-models/src/lib/
└── architecture-decision-records.model.ts  # Update EvaluationCriteria interface for new rating structure

libs/confluence-client/src/lib/
├── mappers/
│   ├── adr-to-adf.mapper.ts              # Update buildEvaluationCriteriaSection() for two-row format with scores/rationales
│   └── adr-to-adf.mapper.spec.ts         # Add test cases for numeric scoring and total calculation
└── adf/
    └── types.ts                           # No changes needed, existing ADF types sufficient

tests/ (co-located)
└── libs/confluence-client/src/lib/mappers/
    └── adr-to-adf.mapper.spec.ts         # Extended test coverage for rating scale feature
```

**Structure Decision**: NX monorepo with library-based architecture. Changes are isolated to two libraries:

1. `resource-schemas` - Single source of truth for ADR JSON schema
2. `confluence-client` - ADF mapping logic for Confluence publishing

No new libraries or services needed. Existing patterns (JSON schema as source, ADF builder for rendering) will be followed.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations. All changes align with established patterns and principles.

---

## Phase 0: Research & Design Decisions

**Status**: Pending
**Output**: `research.md`

### Research Tasks

1. **Schema Design for Numeric Ratings**

   - Current: `rating: enum["good", "okay", "bad", "evaluate"]` with colored circle indicators
   - New: `score: integer (1-5)` + `rationale: string` fields
   - Decision needed: Keep `rating` enum for backward compatibility or full migration?
   - Research: How to handle existing ADRs with old format during transition

2. **ADF Table Rendering for Two-Row Format**

   - Current: Single row per criterion with indicator + assessment
   - New: Two sub-rows per criterion (score in row 1, rationale in row 2)
   - Research: ADF table API for row spanning, cell styling, and sub-rows
   - Best practice: Ensure visual grouping of score + rationale per option

3. **Total Score Calculation and Display**

   - Calculate sum of all criterion scores per option
   - Display in table footer row with proper styling
   - Research: ADF table footer capabilities, number formatting

4. **Backward Compatibility Strategy**
   - Approach 1: Dual support (keep both rating enums and new score fields)
   - Approach 2: Migration script to convert all existing ADRs
   - Approach 3: Runtime detection and fallback rendering
   - Decision: Document pros/cons of each approach

### Research Deliverables

- `research.md` with:
  - Schema migration strategy (chosen approach with rationale)
  - ADF rendering examples for two-row format
  - Total score calculation algorithm
  - Backward compatibility plan
  - Alternatives considered and why rejected

---

## Phase 1: Data Model & Contracts

**Status**: Pending
**Output**: `data-model.md`, `/contracts/*`, `quickstart.md`, updated agent context

### Data Model Tasks

1. **Update ADR JSON Schema**

   - File: `libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json`
   - Changes:
     - Add `score` field (integer, 1-5) to evaluation criteria options
     - Add `rationale` field (string, max 500 chars) for score justification
     - Keep `rating` enum for backward compatibility (mark as optional/deprecated)
     - Add validation: score required if rating not provided
   - Deliverable: Updated schema with inline documentation

2. **Update TypeScript Interface**

   - File: `libs/architecture-decision-records-models/src/lib/architecture-decision-records.model.ts`
   - Changes:
     - Add `score?: number` (1-5 scale)
     - Add `rationale?: string` for score explanation
     - Keep `rating?: CriteriaRating` for backward compatibility
   - Deliverable: Updated interface matching JSON schema

3. **ADF Mapper Updates**

   - File: `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`
   - Changes:
     - Modify `buildEvaluationCriteriaSection()` to:
       - Detect if using new `score` format or legacy `rating` format
       - Render two sub-rows per criterion (score row + rationale row)
       - Calculate and render total scores in footer row
       - Remove calls to `getRatingIndicator()` for new format
     - Add `buildCriterionScoreRow()` helper method
     - Add `buildCriterionRationaleRow()` helper method
     - Add `calculateTotalScores()` method
     - Keep `getRatingIndicator()` for backward compatibility
   - Deliverable: Updated mapper with both formats supported

4. **Test Coverage**
   - File: `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`
   - New test cases:
     - Numeric score rendering (1-5 scale)
     - Rationale text display below scores
     - Total score calculation and footer row
     - Backward compatibility with legacy rating enum
     - Missing scores (N/A handling)
     - Edge cases: empty rationale, long rationale text
   - Deliverable: 80%+ coverage for new code paths

### Contracts

No API contracts needed - this is a data model and rendering change only. No new endpoints or MCP tools required.

### Quickstart Guide

Create `quickstart.md` with:

- Overview of rating scale change (colored circles → numeric scores)
- Schema field reference (`score`, `rationale`, deprecated `rating`)
- Migration guide for existing ADRs
- Examples: Before (rating enum) vs After (numeric score + rationale)
- Best practices for writing good rationales

### Agent Context Update

Run: `.specify/scripts/bash/update-agent-context.sh claude`

Add to context:

- JSON schema changes for evaluation criteria
- ADF mapper two-row rendering pattern
- Backward compatibility approach

---

## Phase 2: Task Generation

**Status**: Not started (handled by `/speckit.tasks` command)
**Output**: `tasks.md`

This phase will be executed via `/speckit.tasks` command after plan approval. Tasks will follow TDD approach:

1. Write tests for numeric score rendering
2. Implement schema changes
3. Update TypeScript interfaces
4. Modify ADF mapper for two-row format
5. Add total score calculation
6. Verify backward compatibility
7. Run all quality checks

---

## Implementation Notes

### Key Design Decisions (from research phase)

**To be filled after Phase 0 research is complete**

### Risk Mitigation

1. **Backward Compatibility Risk**: Existing ADRs may break if schema is incompatible

   - Mitigation: Dual support for both rating enum and numeric score, runtime detection

2. **ADF Rendering Complexity**: Two-row format may not render correctly in Confluence

   - Mitigation: Test ADF structure with ADFValidator, verify in Confluence sandbox

3. **Total Score Calculation**: Scores may be missing or invalid

   - Mitigation: Handle missing scores gracefully (N/A or skip from total), validate score range (1-5)

4. **Migration Effort**: Updating existing ADRs manually is time-consuming
   - Mitigation: Document migration guide, consider migration script if needed

### Success Metrics

- All existing tests pass (no regressions)
- New tests achieve 80%+ coverage
- ADF validation passes for both old and new formats
- Confluence rendering verified with real ADR
- Zero breaking changes to existing ADRs

---

## Next Steps

1. Execute Phase 0: Run research tasks, document findings in `research.md`
2. Execute Phase 1: Update schema, interfaces, mapper, and tests based on research
3. Update agent context with implementation details
4. Run `/speckit.tasks` to generate task breakdown for implementation

**Branch**: `001-adr-rating-scale`
**Plan File**: `/Users/rnorman/Projects/principal-architect-service/specs/001-adr-rating-scale/plan.md`
**Spec File**: `/Users/rnorman/Projects/principal-architect-service/specs/001-adr-rating-scale/spec.md`
