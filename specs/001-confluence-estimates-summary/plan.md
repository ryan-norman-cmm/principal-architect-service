# Implementation Plan: Confluence Technical Estimates Summary

**Branch**: `001-confluence-estimates-summary` | **Date**: 2025-11-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-confluence-estimates-summary/spec.md`

## Summary

Publish technical estimates summary to Confluence with intelligent rounding rules. Uses existing TechnicalEstimatesDocument.summary data (category totals already aggregated), applies duration-based rounding (2-week increments for <2 months, monthly for 2-6 months, quarterly for 6+ months), and displays both precise and rounded totals. Leverages existing ADFBuilder/mapper patterns to generate clean, navigable Confluence pages.

**Key Insight**: Technical estimates module already exists with summary.totalsByCategory[] - we just need to add rounding + Confluence publishing, NOT create new data structures.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, @product-initiatives-api/confluence-client (ADFBuilder, ADFValidator), @product-initiatives-api/technical-estimates-models
**Storage**: File-based JSON storage (existing TechnicalEstimatesFileStorage)
**Testing**: Vitest for unit/integration tests, co-located with implementation
**Target Platform**: Node.js 18+, NX monorepo
**Project Type**: Extend existing technical-estimates module
**Performance Goals**: Summary generation completes in <5 seconds; page load <3 seconds
**Constraints**: Use existing TechnicalEstimatesDocument structure; manual re-publishing required after updates; must validate ADF before publishing
**Scale/Scope**: Handle existing category totals (10-15 categories typical); generate Confluence pages 3000-8000 words

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned, no `any` types except where justified
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located with mapper/publisher services
- [x] **MCP Experience** (if applicable): Tool naming follows `domain_action` pattern (`technical_estimates_summary_publish`), JSON Schema validation planned
- [x] **Resource Management** (N/A): This feature extends existing technical-estimates resource, no new CRUD needed
- [x] **NX Best Practices**: Library boundaries respected (use @product-initiatives-api/\* imports), affected commands will be used, NX generators preferred
- [x] **Schema Architecture** (N/A for this feature): Estimates are derived/computed from existing technical requirements, no new schema needed
- [x] **Confluence Publishing** (applicable): ADF format only, ADFBuilder usage planned, EstimatesSummaryToADFMapper designed, ConfluencePublisherService pattern follows existing TechnicalRequirementsConfluencePublisherService, no Wiki Markup/HTML

**Constitution Status**: ✅ ALL REQUIREMENTS MET

## Project Structure

### Documentation (this feature)

```text
specs/001-confluence-estimates-summary/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── rest-api-contract.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
apps/product-initiatives-api/src/technical-estimates/
├── mappers/
│   ├── estimates-summary-to-adf.mapper.ts (NEW)
│   └── estimates-summary-to-adf.mapper.spec.ts (NEW)
├── services/
│   ├── technical-estimates.service.ts (existing)
│   ├── estimates-rounding.service.ts (NEW)
│   └── estimates-rounding.service.spec.ts (NEW)
├── storage/
│   └── technical-estimates-file.storage.ts (existing)
├── technical-estimates.controller.ts (EXTEND - add POST /:id/publish-summary)
├── technical-estimates.controller.spec.ts (EXTEND)
└── integration/
    └── estimates-summary-confluence-publisher.integration.spec.ts (NEW)

product-initiatives-mcp/src/tools/
├── technical-estimates.tools.ts (EXTEND - add publish_summary tool)
└── technical-estimates.tools.spec.ts (EXTEND)

libs/technical-estimates-models/src/lib/
└── technical-estimates.interfaces.ts (EXTEND - add confluenceSummaryPageUrl to Metadata)
```

**Structure Decision**: Extend existing `technical-estimates` module which already has Summary interface with totalsByCategory[]. We only need to add:

1. Rounding service to apply smart rounding to existing week totals
2. ADF mapper to transform summary to Confluence format
3. Controller endpoint to trigger publishing
4. MCP tool for Claude Desktop integration

**Key Simplification**: No aggregation service needed - TechnicalEstimatesDocument.summary already contains pre-aggregated category totals.

## Complexity Tracking

> **No violations** - all Constitution requirements met without exceptions.

---

## Phase 0: Outline & Research

### Research Questions

1. **Estimate Data Source** - Where do technical estimates come from? Are they embedded in TechnicalRequirementsDocument or stored separately?
2. **Category Taxonomy** - What categories exist for grouping components? (Frontend, Backend, Infrastructure, etc.)
3. **Time Unit Standardization** - How are estimates expressed? (days, weeks, months, or mixed?)
4. **Rounding Edge Cases** - How to handle exactly-at-threshold values (e.g., exactly 2 months)?
5. **Navigation Linking** - How to link from summary page to detailed technical requirements pages?

### Research Tasks

- [ ] **Task R1**: Search codebase for existing estimate fields in TechnicalRequirementsDocument
- [ ] **Task R2**: Identify predefined component categories (check existing data, schemas, or constants)
- [ ] **Task R3**: Research time duration libraries for TypeScript (date-fns, dayjs, or custom)
- [ ] **Task R4**: Review existing Confluence page linking patterns in ADR and product requirements mappers
- [ ] **Task R5**: Clarify threshold boundary handling with stakeholders (round up vs round down for exact matches)

### Expected Findings (to be captured in research.md)

- **Decision**: Estimates source location (embedded in tech requirements vs separate storage)
- **Decision**: Category enumeration (Frontend, Backend, Data, Infrastructure, Testing, DevOps, etc.)
- **Decision**: Time conversion approach (standardize to days, then convert for display)
- **Decision**: Threshold handling (treat exact match as lower range start)
- **Decision**: Link format (Confluence page IDs or URLs stored in tech requirements)

**Output**: `specs/001-confluence-estimates-summary/research.md`

---

## Phase 1: Design & Contracts

### Prerequisites

- `research.md` complete with all decisions documented
- Understand estimates data model from research findings

### Data Model (data-model.md)

**Entities**:

1. **EstimatesSummary** (view/computed entity)

   - `categories`: Array of CategoryEstimate
   - `grandTotal`: EstimateTotal
   - `generatedAt`: ISO8601 timestamp
   - `sourceRequirements`: Reference to TechnicalRequirementsDocument

2. **CategoryEstimate**

   - `categoryName`: string (e.g., "Frontend", "Backend")
   - `componentCount`: number
   - `preciseTotal`: Duration (days/weeks/months)
   - `roundedTotal`: Duration
   - `roundingRule`: string (description of which rule applied)
   - `components`: Array of ComponentEstimate

3. **ComponentEstimate**

   - `componentName`: string
   - `estimate`: Duration
   - `category`: string

4. **Duration**

   - `value`: number
   - `unit`: 'days' | 'weeks' | 'months' | 'quarters'

5. **EstimateTotal**
   - `preciseTotal`: Duration
   - `roundedTotal`: Duration
   - `roundingRule`: string

**Rounding Rules** (business logic):

```typescript
function roundEstimate(durationInDays: number): Duration {
  const months = durationInDays / 30;
  const weeks = durationInDays / 7;

  // Rule 1: < 2 months → round up to nearest 2-week increment
  if (months < 2) {
    const twoWeekIncrements = Math.ceil(weeks / 2) * 2;
    return { value: twoWeekIncrements, unit: 'weeks' };
  }

  // Rule 2: 2-6 months → round down if 1 week over, round up if 2+ weeks over
  if (months >= 2 && months < 6) {
    const wholeMonths = Math.floor(months);
    const remainderDays = durationInDays - wholeMonths * 30;
    const remainderWeeks = remainderDays / 7;

    if (remainderWeeks < 2) {
      return { value: wholeMonths, unit: 'months' };
    } else {
      return { value: wholeMonths + 1, unit: 'months' };
    }
  }

  // Rule 3: 6+ months → round to nearest quarter
  const quarters = months / 3;
  const roundedQuarters = Math.round(quarters);
  return { value: roundedQuarters, unit: 'quarters' };
}
```

**Validation Rules**:

- All component estimates must be non-negative
- Categories must not be empty (exclude zero-estimate categories)
- Rounded total must be >= precise total (round up, never down beyond rounding rule)

**Output**: `specs/001-confluence-estimates-summary/data-model.md`

### API Contracts (contracts/)

**REST Endpoint**: Extend TechnicalRequirementsController

```yaml
POST /api/technical-requirements/:id/publish-estimates-summary
Description: Publish estimates summary to Confluence
Parameters:
  - id (path): UUID of technical requirements document
Request Body: None (uses estimates embedded in tech requirements)
Response:
  200 OK:
    {
      "success": true,
      "pageUrl": "https://confluence.example.com/pages/123456"
    }
  404 Not Found:
    {
      "success": false,
      "error": "Technical requirements document not found"
    }
  400 Bad Request:
    {
      "success": false,
      "error": "Confluence page URL not configured"
    }
  500 Internal Server Error:
    {
      "success": false,
      "error": "Failed to publish: {details}"
    }
```

**MCP Tool**: Extend technical-requirements.tools.ts

```yaml
Tool Name: technical_estimates_summary_publish
Description: Publish technical estimates summary to Confluence with intelligent rounding
Input Schema:
  type: object
  required: [technical_requirements_id]
  properties:
    technical_requirements_id:
      type: string
      format: uuid
      description: UUID of the technical requirements document
Output:
  success: boolean
  page_url: string (if success)
  error: string (if failure)
```

**Output**: `specs/001-confluence-estimates-summary/contracts/rest-api-contract.md`

### Quickstart Guide (quickstart.md)

**Purpose**: Enable developers to use estimates summary publishing quickly

**Contents**:

1. Prerequisites (technical requirements with estimates data)
2. API usage examples (curl, Postman)
3. MCP tool usage examples (Claude Desktop)
4. ADF preview (sample generated Confluence page structure)
5. Troubleshooting common issues

**Output**: `specs/001-confluence-estimates-summary/quickstart.md`

### Agent Context Update

Run agent context update script after data model and contracts are generated:

```bash
.specify/scripts/bash/update-agent-context.sh claude
```

This updates `.specify/memory/claude.md` with new technologies/patterns from this plan.

**Output**: Updated `.specify/memory/claude.md`

---

## Phase 2: Tasks (NOT in this command)

Tasks will be generated via `/speckit.tasks` command after planning is complete.

---

## Implementation Notes

**CORRECTION (2025-11-06)**: Initial plan incorrectly targeted technical-requirements module. This feature actually extends the existing **technical-estimates** module which already has all necessary data structures (Summary interface with totalsByCategory[]). Implementation is much simpler than initially planned - we only need rounding + ADF generation + publishing, NO new data aggregation.

### Key Design Decisions

1. **Use Existing Data**: TechnicalEstimatesDocument.summary already has totalsByCategory[] - no new aggregation needed
2. **Minimal Service Layer**: Only EstimatesRoundingService needed to apply rounding rules to existing week totals
3. **Mapper Pattern**: EstimatesSummaryToADFMapper transforms summary.totalsByCategory to ADF with:
   - Conditional section rendering (check array lengths)
   - Multi-column tables with header styling (category, precise, rounded, rule)
   - Hierarchical headings (H2 for summary table, H3 for rounding methodology)
4. **Rounding Transparency**: Display both precise and rounded totals in summary table
5. **Metadata Extension**: Add confluenceSummaryPageUrl to TechnicalEstimatesDocument.Metadata interface

### ADF Document Structure (Simplified)

```
H1: Technical Estimates Summary: {feature name}

Info Panel:
  - Generated: {timestamp}
  - Source Document: {technical estimates ID}
  - Estimator: {metadata.estimator}
  - Status: {metadata.status}

H2: Category Summary
Table:
  | Category | Precise Total (weeks) | Rounded Total | Rounding Rule |
  | Security & Authentication | 8.5 weeks | 10 weeks | <2mo: round to 2-week increments |
  | Service Dependencies | 12.3 weeks | 3 months | 2-6mo: round up (2+ weeks over) |
  | Healthcare Standards | 6.0 weeks | 6 weeks | <2mo: already 2-week increment |
  | ...                 | ...       | ...      | ... |

H2: Grand Total
Panel (info):
  Precise Total: {summary.grandTotalWeeks} weeks ({X} months)
  Rounded Total: {rounded value}
  Rounding Rule: {which rule applied}

H2: Rounding Methodology
Paragraph: Explanation of rounding rules with examples
Bullet List:
  - < 2 months (8 weeks): Round up to nearest 2-week increment
  - 2-6 months (8-26 weeks): Round down if 1 week over month boundary, up if 2+ weeks
  - 6+ months (26+ weeks): Round to nearest quarter

H2: Detailed Estimates
Paragraph: "For complete technical estimates with component breakdowns, see the full Technical Estimates document."
```

**Note**: Since TechnicalEstimatesDocument doesn't track individual components per category (only category totals), we show category-level summary only. Detailed component breakdowns would require extending the data model (out of scope for MVP).

### Testing Strategy

1. **Unit Tests** (co-located):

   - `estimates-rounding.service.spec.ts`: Test rounding logic for all thresholds and edge cases (weeks → rounded weeks/months/quarters)
   - `estimates-summary-to-adf.mapper.spec.ts`: Test ADF structure generation and validation

2. **Integration Tests**:

   - `estimates-summary-confluence-publisher.integration.spec.ts`: End-to-end flow from technical estimates ID to published Confluence page

3. **Test Coverage**: Target 80%+ with emphasis on rounding edge cases (exactly at thresholds, fractional weeks, etc.)

### Performance Considerations

- **Rounding**: O(k) where k = number of categories, typically 10-15, negligible (<1ms)
- **ADF Generation**: Streaming via ADFBuilder callbacks, should complete in <500ms for typical summaries
- **Confluence API**: Network-bound, expected 2-4 seconds for page update
- **Total**: <5 seconds end-to-end for summary publishing

### Migration Path

No migration needed - this is a new feature extending existing TechnicalEstimates functionality. Only requires adding confluenceSummaryPageUrl field to Metadata (optional, backward compatible).

### Rollout Plan

1. Implement services and mapper (TDD)
2. Add REST endpoint to controller
3. Add MCP tool definition
4. Integration test with real Confluence instance
5. Document usage in quickstart.md
6. Deploy and announce to users
