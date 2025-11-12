# Research: ADR Rating Scale Implementation

**Feature**: ADR Rating Scale Evaluation
**Date**: 2025-11-11
**Status**: Complete

## Overview

This document captures research findings and design decisions for implementing numeric 1-5 rating scales in ADR evaluation criteria, replacing colored circle indicators (red, yellow, green).

---

## 1. Schema Design for Numeric Ratings

### Current State

```json
{
  "evaluationCriteria": {
    "Performance": {
      "weight": "High",
      "options": {
        "1": {
          "rating": "good", // enum: "good" | "okay" | "bad" | "evaluate"
          "assessment": "Excellent throughput"
        }
      }
    }
  }
}
```

Rendered as: 🟢 Excellent throughput

### Proposed State

```json
{
  "evaluationCriteria": {
    "Performance": {
      "weight": "High",
      "options": {
        "1": {
          "score": 5, // integer 1-5
          "rationale": "Excellent throughput with sub-100ms latency"
        }
      }
    }
  }
}
```

Rendered as two rows:

- Row 1 (Score): **5**
- Row 2 (Rationale): Excellent throughput with sub-100ms latency

### Decision: Dual Support with Graceful Migration

**Chosen Approach**: Support both `rating` enum and new `score`/`rationale` fields during transition period

**Rationale**:

1. **Zero Breaking Changes**: Existing ADRs continue working without modification
2. **Gradual Migration**: Teams can migrate ADRs incrementally as they update them
3. **Runtime Detection**: Mapper detects which format is present and renders appropriately
4. **Clear Deprecation Path**: `rating` enum marked as deprecated in schema, documentation guides users to new format

**Schema Changes**:

```json
{
  "properties": {
    "rating": {
      "type": "string",
      "enum": ["good", "okay", "bad", "evaluate"],
      "description": "DEPRECATED: Use 'score' and 'rationale' instead"
    },
    "score": {
      "type": "integer",
      "minimum": 1,
      "maximum": 5,
      "description": "Numeric rating (1=lowest, 5=highest)"
    },
    "rationale": {
      "type": "string",
      "minLength": 10,
      "maxLength": 500,
      "description": "Explanation for the score assigned"
    },
    "assessment": {
      "type": "string",
      "maxLength": 200,
      "description": "DEPRECATED: Merged into 'rationale' for new format"
    }
  },
  "oneOf": [
    { "required": ["rating", "assessment"] }, // Legacy format
    { "required": ["score", "rationale"] } // New format
  ]
}
```

**Alternatives Considered**:

| Approach                  | Pros                                                         | Cons                                                            | Decision                     |
| ------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------- | ---------------------------- |
| **Dual Support** (Chosen) | Zero breaking changes, gradual migration, clear path forward | Slightly more complex mapper logic, temporary schema complexity | ✅ Selected                  |
| **Full Migration Script** | Clean schema, no dual logic                                  | Risk of data loss, requires downtime, all ADRs updated at once  | ❌ Rejected: Too risky       |
| **Version Flag**          | Explicit versioning                                          | More complex, requires flag management                          | ❌ Rejected: Overengineering |

---

## 2. ADF Table Rendering for Two-Row Format

### Current Rendering

```typescript
t.row(r => {
  r.header('Criteria', { background: '#deebff' });
  r.header('Weight', { background: '#deebff' });
  r.header('Option 1', { background: '#deebff' });
  r.header('Option 2', { background: '#deebff' });
});

t.row(r => {
  r.header('Performance', { background: '#deebff' });
  r.cell('High');
  r.cell('🟢 Excellent throughput'); // indicator + assessment
  r.cell('🟡 Moderate performance');
});
```

### Proposed Rendering

```typescript
// Header row (unchanged)
t.row(r => {
  r.header('Criteria', { background: '#deebff' });
  r.header('Weight', { background: '#deebff' });
  r.header('Option 1', { background: '#deebff' });
  r.header('Option 2', { background: '#deebff' });
});

// Score row for "Performance" criterion
t.row(r => {
  r.header('Performance', { background: '#deebff', rowspan: 2 }); // Span 2 rows
  r.cell('High', { rowspan: 2 }); // Span 2 rows
  r.cell('5', { background: '#e3fcef', bold: true }); // Score in bold, green tint
  r.cell('3', { background: '#fff4e6', bold: true }); // Score in bold, yellow tint
});

// Rationale row for "Performance" criterion
t.row(r => {
  // Criteria and Weight cells are row-spanned from above
  r.cell('Excellent throughput with sub-100ms latency'); // Rationale for Option 1
  r.cell('Adequate but may need optimization under load'); // Rationale for Option 2
});

// Total scores row (footer)
t.row(r => {
  r.header('Total Score', { background: '#deebff', bold: true, colspan: 2 });
  r.cell('18', { background: '#e3fcef', bold: true }); // Sum for Option 1
  r.cell('12', { background: '#fff4e6', bold: true }); // Sum for Option 2
});
```

### ADF Table API Research

**Rowspan Support**: ADF tables support `rowspan` attribute for spanning cells across multiple rows

- Used for Criteria and Weight columns to visually group score + rationale

**Cell Styling**: Supports `background`, `bold`, and other text marks

- Score cells use bold text and subtle background colors (green tint for high scores, yellow for medium)
- No colored circles needed - numeric values are self-explanatory

**Visual Grouping**: Two-row format creates clear visual association between score and rationale:

1. First row: Numeric score (bold, colored background)
2. Second row: Text explanation (normal styling)

**Best Practices**:

- Keep rationale concise (max 500 chars) to avoid table overflow
- Use consistent background colors: `#e3fcef` (green tint) for scores 4-5, `#fff4e6` (yellow tint) for scores 2-3, `#ffebe6` (red tint) for score 1
- Bold score values to distinguish from rationale text

---

## 3. Total Score Calculation and Display

### Algorithm

```typescript
private calculateTotalScores(
  criteria: Record<string, EvaluationCriteria>,
  options: ADROption[]
): Record<number, number> {
  const totals: Record<number, number> = {};

  // Initialize totals for each option
  options.forEach(option => {
    totals[option.optionIndex] = 0;
  });

  // Sum scores for each option across all criteria
  Object.values(criteria).forEach(criterion => {
    Object.entries(criterion.options).forEach(([optionIdx, assessment]) => {
      if (assessment.score !== undefined && assessment.score !== null) {
        totals[parseInt(optionIdx)] += assessment.score;
      }
      // Skip if score is missing (not included in total)
    });
  });

  return totals;
}
```

### Display Format

**Footer Row Structure**:

```
| Total Score (colspan=2) | 18 | 12 | 15 |
```

**Styling**:

- Background: `#deebff` (blue header color)
- Bold text for "Total Score" label and scores
- Scores use same color scheme as individual scores (green tint for high, yellow for medium, red for low)

**Sorting/Highlighting**: Consider highlighting the highest total score:

- Bold + underline for winning option
- OR: Green background (`#e3fcef`) only for highest score

**Missing Scores**: If a score is missing for any criterion-option pair:

- Display "N/A" in the score cell
- Exclude from total calculation (treat as 0 contribution)
- Consider adding footnote: "\* Total excludes N/A values"

---

## 4. Backward Compatibility Strategy

### Runtime Detection Logic

```typescript
private buildEvaluationCriteriaSection(
  adr: ADRTemplateContext,
  builder: ADFBuilder
): void {
  builder.heading(2, 'Evaluation Criteria');

  if (!adr.evaluationCriteria) {
    return;
  }

  const criteria = adr.evaluationCriteria;
  const firstCriterion = Object.values(criteria)[0];
  const firstAssessment = Object.values(firstCriterion.options)[0];

  // Detect format
  const usesNewFormat = 'score' in firstAssessment;
  const usesLegacyFormat = 'rating' in firstAssessment;

  if (usesNewFormat) {
    this.renderNumericScoreTable(adr, builder);
  } else if (usesLegacyFormat) {
    this.renderLegacyRatingTable(adr, builder);
  } else {
    builder.paragraph('Invalid evaluation criteria format');
  }
}
```

### Migration Guide (for quickstart.md)

**Step 1**: Add `score` and `rationale` fields to existing criteria assessments
**Step 2**: Remove `rating` and `assessment` fields (or leave for reference)
**Step 3**: Test rendering with updated ADR
**Step 4**: Publish to Confluence and verify display

**Mapping Guide**:
| Old Rating | Suggested Score | Notes |
| --- | --- | --- |
| `good` | 4-5 | High score, positive assessment |
| `okay` | 2-3 | Medium score, neutral or minor concerns |
| `bad` | 1 | Low score, significant concerns |
| `evaluate` | N/A or TBD | Needs further evaluation, score pending |

---

## 5. Key Design Decisions Summary

| Decision                   | Choice                            | Rationale                                             |
| -------------------------- | --------------------------------- | ----------------------------------------------------- |
| **Schema Migration**       | Dual support (both formats)       | Zero breaking changes, gradual migration              |
| **Score Range**            | 1-5 integer scale                 | Simple, familiar, avoids decimal precision debates    |
| **Two-Row Format**         | Score row + Rationale row         | Clear visual separation, easy to scan                 |
| **Rowspan for Criteria**   | Yes, span 2 rows                  | Groups score + rationale visually                     |
| **Total Score Display**    | Footer row with sums              | Quick comparison, decision support                    |
| **Missing Score Handling** | Display "N/A", exclude from total | Graceful degradation, no calculation errors           |
| **Color Scheme**           | Subtle background tints           | Professional, accessible (not relying on color alone) |
| **Backward Compatibility** | Runtime detection + fallback      | Existing ADRs continue working                        |

---

## 6. Alternatives Considered and Rejected

### Alternative: Single Row with Inline Score

**Proposal**: Display score and rationale in single cell: "**5** - Excellent throughput..."

**Rejected Because**:

- Harder to scan and compare scores across options
- Rationale text makes scores less prominent
- Doesn't address user requirement for "two rows" per criterion

### Alternative: Weighted Scores

**Proposal**: Multiply scores by weight factor (High=3x, Medium=2x, Low=1x) before summing

**Rejected Because**:

- Adds complexity without clear user benefit
- Weight is already visually indicated in table
- Users can mentally adjust if needed
- Not explicitly required in spec

### Alternative: Score Colors Matching Old Circles

**Proposal**: Use bright green/yellow/red backgrounds for score cells

**Rejected Because**:

- User explicitly requested removal of "red, yellow, green circles"
- Bright colors reduce professional appearance
- Subtle tints are more modern and accessible

---

## Next Steps

1. Implement schema changes in `architecture-decision-records.schema.json`
2. Update TypeScript interface in `architecture-decision-records.model.ts`
3. Implement mapper changes in `adr-to-adf.mapper.ts`:
   - Add `calculateTotalScores()` method
   - Update `buildEvaluationCriteriaSection()` with format detection
   - Add `renderNumericScoreTable()` for new format
   - Keep `renderLegacyRatingTable()` for backward compatibility
4. Write comprehensive tests for both formats
5. Create migration guide in `quickstart.md`
6. Update agent context with implementation details

---

**Research Complete**: Ready for Phase 1 (Data Model & Implementation)
