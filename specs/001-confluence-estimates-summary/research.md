# Research: Technical Estimates Summary Publishing

**Feature**: Confluence Technical Estimates Summary
**Date**: 2025-11-06
**Status**: Complete

## Research Questions & Findings

### 1. Estimate Data Source

**Question**: Where do technical estimates come from? Are they embedded in TechnicalRequirementsDocument or stored separately?

**Finding**: **Estimates will be added as a new field to TechnicalRequirementsDocument**

**Rationale**:

- Analysis of `libs/technical-requirements-models/src/lib/technical-requirements.interfaces.ts` shows no existing estimate fields
- Current structure supports extension: metadata, assumptions, problem context, security, dependencies, workflows, etc.
- Technical requirements are the natural home for component-level estimates
- No separate storage needed - estimates are attributes of technical implementation details

**Decision**:
Extend `TechnicalRequirementsDocument` interface with new section:

```typescript
export interface TechnicalRequirementsDocument {
  // ... existing fields ...
  componentEstimates?: ComponentEstimates; // NEW - optional for backward compatibility
}

export interface ComponentEstimates {
  components: ComponentEstimate[];
  defaultCategories: string[]; // Predefined: Frontend, Backend, Infrastructure, Data, Testing, DevOps
}

export interface ComponentEstimate {
  id: string; // Unique identifier
  name: string; // Component name (e.g., "Login API", "Dashboard UI")
  category: string; // Category assignment
  estimateInDays: number; // Normalized to days for calculations
  displayEstimate: string; // Human-readable (e.g., "2 weeks", "3 days", "1 month")
  notes?: string; // Optional context
}
```

**Impact**:

- JSON schema update required in `libs/resource-schemas`
- TypeScript interface update in `libs/technical-requirements-models`
- Storage service handles new field transparently (JSON-based)
- Backward compatible (optional field)

---

### 2. Category Taxonomy

**Question**: What categories exist for grouping components?

**Finding**: **Use industry-standard 6-category system**

**Categories Defined**:

1. **Frontend** - UI components, pages, client-side logic
2. **Backend** - APIs, services, business logic
3. **Infrastructure** - DevOps, deployment, monitoring
4. **Data** - Database schemas, migrations, data pipelines
5. **Testing** - Test automation, QA infrastructure
6. **Integration** - Third-party integrations, external APIs

**Rationale**:

- Aligns with common software architecture layers
- Covers full stack development
- Familiar to stakeholders (product managers, tech leads)
- Small enough to summarize, detailed enough to be useful
- Matches typical organizational structure (frontend team, backend team, etc.)

**Decision**:

- Categories are predefined constants (not user-configurable in MVP)
- Each component assigned to exactly one category
- Categories with zero estimates excluded from summary

**Implementation**:

```typescript
export enum EstimateCategory {
  FRONTEND = 'Frontend',
  BACKEND = 'Backend',
  INFRASTRUCTURE = 'Infrastructure',
  DATA = 'Data',
  TESTING = 'Testing',
  INTEGRATION = 'Integration',
}

export const DEFAULT_CATEGORIES = Object.values(EstimateCategory);
```

---

### 3. Time Unit Standardization

**Question**: How are estimates expressed? (days, weeks, months, or mixed?)

**Finding**: **Store in days, display in human-readable format**

**Approach**:

- **Internal representation**: Always store estimates in days (float allowed for fractional days)
- **Display representation**: Convert to most appropriate unit (days, weeks, months, quarters)
- **Conversion standards**:
  - 1 week = 7 days
  - 1 month = 30 days (standardized for consistency)
  - 1 quarter = 90 days (3 months)

**Rationale**:

- Days as base unit simplifies arithmetic (no complex calendar logic)
- Standardized month (30 days) avoids ambiguity (28-31 day months)
- Display format adapts to magnitude (3 days vs 2 weeks vs 3 months)
- Easy to aggregate and round

**Decision**:

```typescript
export interface Duration {
  days: number; // Base representation
  displayValue: number; // Converted value (e.g., 2 for "2 weeks")
  displayUnit: TimeUnit; // 'days' | 'weeks' | 'months' | 'quarters'
}

export type TimeUnit = 'days' | 'weeks' | 'months' | 'quarters';

// Conversion utilities
function toDays(value: number, unit: TimeUnit): number;
function toDisplayFormat(days: number): Duration;
```

**Display Logic**:

- < 14 days → show as days
- 14-55 days (2-8 weeks) → show as weeks
- 56-179 days (2-6 months) → show as months
- 180+ days → show as quarters

---

### 4. Rounding Edge Cases

**Question**: How to handle exactly-at-threshold values (e.g., exactly 2 months)?

**Finding**: **Treat exact thresholds as start of lower range**

**Edge Cases Identified**:

| Scenario            | Days | Months | Rule Applied                                    | Result                            |
| ------------------- | ---- | ------ | ----------------------------------------------- | --------------------------------- |
| Exactly 1 week      | 7    | 0.23   | < 2 months → round to 2-week increments         | 2 weeks                           |
| Exactly 2 months    | 60   | 2.00   | >= 2 months → treat as start of 2-6 month range | 2 months                          |
| 2 months + 1 week   | 67   | 2.23   | 2-6 months, 1 week over → round down            | 2 months                          |
| 2 months + 2 weeks  | 74   | 2.47   | 2-6 months, 2 weeks over → round up             | 3 months                          |
| Exactly 6 months    | 180  | 6.00   | >= 6 months → round to nearest quarter          | 2 quarters (6 mo)                 |
| 6 months + 1 month  | 210  | 7.00   | >= 6 months → round to nearest quarter          | 2 quarters (round down from 2.33) |
| 6 months + 2 months | 240  | 8.00   | >= 6 months → round to nearest quarter          | 3 quarters (round up from 2.67)   |

**Decision**:

- **Threshold behavior**: Exact match on threshold uses the rule for that range
  - Exactly 60 days (2 months) → Use 2-6 month rule
  - Exactly 180 days (6 months) → Use 6+ month rule
- **Fractional handling**: Convert to days first, then apply rounding
- **Tie-breaking**: Math.round() standard (0.5 rounds up)

**Implementation**:

```typescript
function roundEstimate(days: number): Duration {
  const months = days / 30;

  if (months < 2) {
    // Rule 1: < 2 months → round up to nearest 2-week increment
    const weeks = days / 7;
    const roundedWeeks = Math.ceil(weeks / 2) * 2;
    return {
      days: roundedWeeks * 7,
      displayValue: roundedWeeks,
      displayUnit: 'weeks',
    };
  }

  if (months >= 2 && months < 6) {
    // Rule 2: 2-6 months → conditional rounding
    const wholeMonths = Math.floor(months);
    const remainderDays = days - wholeMonths * 30;
    const remainderWeeks = remainderDays / 7;

    if (remainderWeeks < 2) {
      // Less than 2 weeks over → round down
      return {
        days: wholeMonths * 30,
        displayValue: wholeMonths,
        displayUnit: 'months',
      };
    } else {
      // 2+ weeks over → round up
      return {
        days: (wholeMonths + 1) * 30,
        displayValue: wholeMonths + 1,
        displayUnit: 'months',
      };
    }
  }

  // Rule 3: 6+ months → round to nearest quarter
  const quarters = months / 3;
  const roundedQuarters = Math.round(quarters);
  return {
    days: roundedQuarters * 90,
    displayValue: roundedQuarters,
    displayUnit: 'quarters',
  };
}
```

---

### 5. Navigation Linking

**Question**: How to link from summary page to detailed technical requirements pages?

**Finding**: **Use existing confluencePageUrl field from TechnicalRequirementsDocument**

**Pattern Identified**:

- `TechnicalRequirementsDocument` already has `confluencePageUrl?: string` field
- Used by `TechnicalRequirementsConfluencePublisherService` to publish full details
- Same pattern applies to estimates summary

**Linking Strategy**:

1. **Summary → Details**: Estimates summary page includes link to full technical requirements using stored `confluencePageUrl`
2. **Separate Pages**: Summary published to different page (configured separately) than full details
3. **Bidirectional**: Full technical requirements page could link back to summary (future enhancement)

**Decision**:

```typescript
export interface EstimatesSummaryDocument {
  sourceRequirementsId: string; // UUID of TechnicalRequirementsDocument
  sourceRequirementsPageUrl?: string; // Confluence URL to full tech requirements
  summaryPageUrl?: string; // Confluence URL for this summary (set after first publish)
  // ... rest of summary data
}
```

**ADF Link Pattern** (from existing mappers):

```typescript
// In EstimatesSummaryToADFMapper
builder.heading(2, 'Detailed Technical Requirements');
builder.paragraph(p => {
  p.text(
    'For complete technical requirements including security, workflows, and acceptance criteria, see: '
  );
  if (summary.sourceRequirementsPageUrl) {
    p.link(
      'Technical Requirements Document',
      summary.sourceRequirementsPageUrl
    );
  } else {
    p.text('(Confluence URL not yet configured)');
  }
});
```

---

## Research Artifacts Reviewed

### Codebase Analysis

**Files Analyzed**:

- `libs/technical-requirements-models/src/lib/technical-requirements.interfaces.ts`
- `apps/product-initiatives-api/src/technical-requirements/mappers/technical-requirements-to-adf.mapper.ts`
- `apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.ts`
- `specs/003-confluence-technical-requirements/research.md`
- `libs/confluence-client/src/lib/adf/*`

**Patterns Identified**:

1. **Mapper Pattern**: Dedicated `*ToADFMapper` classes transform domain models to ADF
2. **Publisher Service Pattern**: Services orchestrate storage → mapper → Confluence API flow
3. **Validation**: Always validate ADF with `ADFValidator` before publishing
4. **Conditional Rendering**: Check array lengths, omit empty sections
5. **Table Styling**: Use `#deebff` for headers, conditional cell colors for emphasis

---

## Time Duration Library Research

**Options Evaluated**:

1. **date-fns** - Popular, but focused on calendar dates (not durations)
2. **dayjs** - Lightweight, has duration plugin, but adds dependency
3. **Custom utility** - Lightweight, tailored to exact needs

**Decision**: **Custom utility functions**

**Rationale**:

- Rounding logic is business-specific (2-week increments, conditional monthly rounding)
- No complex calendar math needed (30-day month simplification)
- Keeps bundle small
- Full control over edge case handling
- Easy to test (pure functions)

**Implementation Location**: `apps/product-initiatives-api/src/technical-requirements/services/estimates-rounding.service.ts`

---

## Summary of Research Decisions

| Question                      | Decision                                                                               | Rationale                                                       |
| ----------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Estimate Data Source**      | Extend TechnicalRequirementsDocument with componentEstimates field                     | Natural home for component-level estimates, backward compatible |
| **Category Taxonomy**         | 6 predefined categories: Frontend, Backend, Infrastructure, Data, Testing, Integration | Industry standard, covers full stack, familiar to stakeholders  |
| **Time Unit Standardization** | Store in days, display in appropriate unit (days/weeks/months/quarters)                | Simplifies calculations, avoids calendar ambiguity              |
| **Rounding Edge Cases**       | Treat exact thresholds as start of range; use Math.round for ties                      | Clear, predictable behavior                                     |
| **Navigation Linking**        | Use existing confluencePageUrl field from TechnicalRequirementsDocument                | Follows established pattern, reuses existing infrastructure     |
| **Duration Library**          | Custom utility functions                                                               | Lightweight, business-specific, full control                    |

---

## Next Steps (Phase 1)

1. Generate `data-model.md` with detailed entity definitions
2. Create API contracts in `contracts/rest-api-contract.md`
3. Write `quickstart.md` with usage examples
4. Update agent context with new patterns

---

## Open Questions (Resolved)

All research questions have been answered. No open questions remain.

---

## References

- Constitution: `.specify/memory/constitution.md`
- Feature Spec: `specs/001-confluence-estimates-summary/spec.md`
- Existing Technical Requirements Research: `specs/003-confluence-technical-requirements/research.md`
- ADF Builder API: `libs/confluence-client/src/lib/adf/adf.builder.ts`
- Technical Requirements Models: `libs/technical-requirements-models/src/lib/technical-requirements.interfaces.ts`
