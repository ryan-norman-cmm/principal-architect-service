# Quickstart: ADR Rating Scale Migration

**Feature**: ADR Rating Scale Evaluation
**Last Updated**: 2025-11-11

## Overview

ADR evaluation criteria now support **numeric scoring (1-5)** instead of colored circles (🟢/🟡/🔴). This provides objective, quantifiable comparisons across options.

### Visual Comparison

**Before (Legacy)**:

```
| Criteria    | Weight | Option 1               | Option 2           |
|-------------|--------|------------------------|-------------------|
| Performance | High   | 🟢 Excellent throughput | 🟡 Adequate perf  |
```

**After (Numeric)**:

```
| Criteria    | Weight | Option 1               | Option 2           |
|-------------|--------|------------------------|-------------------|
| Performance | High   | 5                      | 3                  |
|             |        | Excellent throughput... | Adequate perf...   |
| **Total**   |        | **18**                 | **12**             |
```

---

## For New ADRs

Use the new `score` and `rationale` fields:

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
          "rationale": "Adequate but may need optimization under load"
        }
      }
    }
  }
}
```

### Score Guidelines

| Score | Meaning      | When to Use                                         |
| ----- | ------------ | --------------------------------------------------- |
| **5** | Excellent    | Exceeds requirements, best-in-class                 |
| **4** | Good         | Meets requirements well, minor room for improvement |
| **3** | Acceptable   | Meets minimum requirements, some concerns           |
| **2** | Poor         | Significant concerns, workarounds needed            |
| **1** | Unacceptable | Major issues, not recommended                       |

### Rationale Best Practices

- **Be specific**: "Sub-100ms latency" not "Fast"
- **Explain the score**: Why 5 instead of 4? What's missing for higher score?
- **Keep concise**: 10-500 characters, focus on key points
- **Avoid jargon**: Write for all stakeholders, not just technical audience

---

## Migrating Existing ADRs

### Step 1: Identify Format

Check your ADR's `evaluationCriteria`:

```json
// Legacy format (has "rating" field)
{
  "options": {
    "1": {
      "rating": "good",
      "assessment": "Excellent throughput"
    }
  }
}

// New format (has "score" field)
{
  "options": {
    "1": {
      "score": 5,
      "rationale": "Excellent throughput with sub-100ms latency"
    }
  }
}
```

### Step 2: Convert Ratings to Scores

Use this mapping as a starting point, then adjust based on context:

| Old Rating      | Suggested Score | Notes                                                |
| --------------- | --------------- | ---------------------------------------------------- |
| `good` (🟢)     | **4-5**         | High score, decide based on how strong the "good" is |
| `okay` (🟡)     | **2-3**         | Medium score, lean toward 3 if mostly positive       |
| `bad` (🔴)      | **1**           | Low score, significant concerns                      |
| `evaluate` (⚪) | _Leave empty_   | Not yet scored, remove row or add TBD note           |

### Step 3: Expand Rationales

The old `assessment` field was limited to 200 chars. The new `rationale` field supports up to 500 chars. Use the extra space to add:

- **Quantitative details**: "99th percentile < 200ms"
- **Trade-offs**: "Higher cost but better reliability"
- **Context**: "Based on load testing with 10k concurrent users"

### Step 4: Update JSON

Replace the legacy fields:

```json
// BEFORE
{
  "options": {
    "1": {
      "rating": "good",
      "assessment": "Excellent throughput"
    }
  }
}

// AFTER
{
  "options": {
    "1": {
      "score": 5,
      "rationale": "Excellent throughput with sub-100ms p95 latency, tested under 10k concurrent users"
    }
  }
}
```

### Step 5: Verify and Publish

1. Save your updated ADR JSON
2. Re-publish to Confluence via API or MCP tool
3. Verify the table renders correctly with:
   - Numeric scores in first row
   - Rationales in second row
   - Total scores in footer

---

## FAQ

### Q: Can I mix legacy and new formats in the same ADR?

**A**: No. All criteria in an ADR must use the same format (either all legacy or all numeric). The system will detect which format is used and render accordingly.

### Q: What happens to my existing ADRs?

**A**: They continue working unchanged. The system supports both formats indefinitely. You can migrate at your own pace.

### Q: Do I need to migrate all ADRs at once?

**A**: No. Migrate incrementally as you update ADRs. There's no deadline or forced migration.

### Q: Can I leave a score empty?

**A**: Yes. If a criterion hasn't been evaluated yet, omit the entire option entry or use a placeholder. The total score will exclude missing values.

### Q: How are ties handled in total scores?

**A**: Ties are displayed as-is. Use the individual criterion scores and rationales to break ties, or add weight to more important criteria (manually, not in calculation).

### Q: Can I add weights to the total score calculation?

**A**: Not currently. All criteria contribute equally to the total. The `weight` field (High/Medium/Low) is informational only.

---

## Examples

### Example 1: Simple 2-Option ADR

```json
{
  "evaluationCriteria": {
    "Performance": {
      "weight": "High",
      "options": {
        "1": { "score": 5, "rationale": "Handles 100k RPS with 50ms latency" },
        "2": { "score": 3, "rationale": "Handles 50k RPS with 100ms latency" }
      }
    },
    "Cost": {
      "weight": "Medium",
      "options": {
        "1": { "score": 2, "rationale": "$10k/month due to premium tier" },
        "2": { "score": 5, "rationale": "$2k/month on standard tier" }
      }
    },
    "Maintainability": {
      "weight": "High",
      "options": {
        "1": { "score": 4, "rationale": "Well-documented, active community" },
        "2": { "score": 4, "rationale": "Simple codebase, easy to debug" }
      }
    }
  }
}
```

**Rendered Total Scores**: Option 1 = 11, Option 2 = 12

---

## Need Help?

- **Schema Reference**: See `data-model.md` for complete schema details
- **Implementation Plan**: See `plan.md` for technical architecture
- **Research Decisions**: See `research.md` for design rationale

---

**Migration Status**: Gradual (both formats supported indefinitely)
**Recommended**: Use numeric format for all new ADRs
