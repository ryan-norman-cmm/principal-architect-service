# Data Model: ADR Rating Scale

**Feature**: ADR Rating Scale Evaluation
**Date**: 2025-11-11

## Schema Changes

### Evaluation Criteria Assessment (Updated)

**File**: `libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json`

**Location**: `evaluationCriteria.{criterionName}.options.{optionIndex}`

#### New Fields

```json
{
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
  }
}
```

#### Deprecated Fields (kept for backward compatibility)

```json
{
  "rating": {
    "type": "string",
    "enum": ["good", "okay", "bad", "evaluate"],
    "description": "DEPRECATED: Use 'score' and 'rationale' instead"
  },
  "assessment": {
    "type": "string",
    "maxLength": 200,
    "description": "DEPRECATED: Use 'rationale' instead"
  }
}
```

#### Validation Rules

```json
{
  "oneOf": [
    {
      "required": ["rating", "assessment"],
      "description": "Legacy format"
    },
    {
      "required": ["score", "rationale"],
      "description": "New numeric format"
    }
  ]
}
```

## TypeScript Interface

**File**: `libs/architecture-decision-records-models/src/lib/architecture-decision-records.model.ts`

```typescript
export interface CriteriaAssessment {
  // New fields
  score?: number; // 1-5 scale
  rationale?: string; // Explanation for score

  // Legacy fields (deprecated)
  rating?: CriteriaRating; // enum: "good" | "okay" | "bad" | "evaluate"
  assessment?: string; // Legacy text assessment
}

export interface EvaluationCriteria {
  weight: 'High' | 'Medium' | 'Low';
  description?: string;
  options: Record<number, CriteriaAssessment>; // Keyed by option index
}
```

## Data Examples

### New Format (Numeric Scores)

```json
{
  "evaluationCriteria": {
    "Performance": {
      "weight": "High",
      "options": {
        "1": {
          "score": 5,
          "rationale": "Excellent throughput with sub-100ms p95 latency"
        },
        "2": {
          "score": 3,
          "rationale": "Adequate performance but may need optimization under load"
        }
      }
    },
    "Cost": {
      "weight": "Medium",
      "options": {
        "1": {
          "score": 2,
          "rationale": "Higher infrastructure costs due to additional services"
        },
        "2": {
          "score": 4,
          "rationale": "Cost-effective with minimal infrastructure overhead"
        }
      }
    }
  }
}
```

### Legacy Format (Colored Ratings)

```json
{
  "evaluationCriteria": {
    "Performance": {
      "weight": "High",
      "options": {
        "1": {
          "rating": "good",
          "assessment": "Excellent throughput"
        },
        "2": {
          "rating": "okay",
          "assessment": "Adequate performance"
        }
      }
    }
  }
}
```

## Rendering Logic

### Format Detection

```typescript
function detectFormat(
  assessment: CriteriaAssessment
): 'numeric' | 'legacy' | 'invalid' {
  if (assessment.score !== undefined && assessment.rationale !== undefined) {
    return 'numeric';
  }
  if (assessment.rating !== undefined && assessment.assessment !== undefined) {
    return 'legacy';
  }
  return 'invalid';
}
```

### Total Score Calculation

```typescript
interface TotalScores {
  [optionIndex: number]: {
    total: number;
    criteriaCount: number;
    missingCount: number;
  };
}

function calculateTotalScores(
  criteria: Record<string, EvaluationCriteria>,
  options: ADROption[]
): TotalScores {
  const totals: TotalScores = {};

  // Initialize
  options.forEach(opt => {
    totals[opt.optionIndex] = { total: 0, criteriaCount: 0, missingCount: 0 };
  });

  // Sum scores
  Object.values(criteria).forEach(criterion => {
    Object.entries(criterion.options).forEach(([idx, assessment]) => {
      const optionIdx = parseInt(idx);
      if (assessment.score !== undefined && assessment.score !== null) {
        totals[optionIdx].total += assessment.score;
        totals[optionIdx].criteriaCount++;
      } else {
        totals[optionIdx].missingCount++;
      }
    });
  });

  return totals;
}
```

## Migration Path

1. **Phase 1** (Current): Dual support - both formats work
2. **Phase 2** (Future): All new ADRs use numeric format
3. **Phase 3** (6+ months): Legacy format deprecated, migration script provided
4. **Phase 4** (12+ months): Legacy format removed from schema

## Validation Rules

- `score` must be integer between 1-5 (inclusive)
- `rationale` must be 10-500 characters
- At least one format (legacy OR numeric) must be present
- Cannot mix formats within same ADR (all criteria must use same format)

---

**Data Model Complete**: Ready for implementation in `/speckit.tasks`
