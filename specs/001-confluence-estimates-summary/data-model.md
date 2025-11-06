# Data Model: Technical Estimates Summary

**Feature**: Confluence Technical Estimates Summary
**Date**: 2025-11-06
**Version**: 1.0

## Overview

This document defines the data structures for technical estimates summary publishing. All entities are TypeScript interfaces following the project's Schema & Interface Architecture constitution guidelines.

---

## Core Entities

### 1. ComponentEstimates (Extension to TechnicalRequirementsDocument)

```typescript
/**
 * Component estimates section added to TechnicalRequirementsDocument
 * Location: libs/technical-requirements-models/src/lib/technical-requirements.interfaces.ts
 */
export interface ComponentEstimates {
  components: ComponentEstimate[];
  categories: EstimateCategory[]; // Predefined categories used
  lastUpdated?: string; // ISO8601 timestamp
  totalEstimateInDays: number; // Precalculated total
}
```

---

### 2. ComponentEstimate

```typescript
/**
 * Individual component estimate
 * Represents a single piece of work with time estimate and category
 */
export interface ComponentEstimate {
  id: string; // UUID
  name: string; // Component name (e.g., "Login API", "Dashboard UI")
  description?: string; // Optional description
  category: EstimateCategory; // Category assignment
  estimateInDays: number; // Normalized estimate (base unit: days)
  displayEstimate: string; // Human-readable (e.g., "2 weeks", "3 days")
  assignee?: string; // Optional: who will implement
  dependencies?: string[]; // Optional: depends on component IDs
  notes?: string; // Optional: additional context
}
```

**Validation Rules**:

- `id`: Must be valid UUID
- `name`: Required, 1-200 characters
- `category`: Must be valid EstimateCategory value
- `estimateInDays`: Must be >= 0, allows fractional days (e.g., 0.5 days)
- `displayEstimate`: Must match estimateInDays when parsed

---

### 3. EstimateCategory (Enum)

```typescript
/**
 * Predefined categories for component classification
 * Location: libs/technical-requirements-models/src/lib/estimates-summary.interfaces.ts
 */
export enum EstimateCategory {
  FRONTEND = 'Frontend',
  BACKEND = 'Backend',
  INFRASTRUCTURE = 'Infrastructure',
  DATA = 'Data',
  TESTING = 'Testing',
  INTEGRATION = 'Integration',
}

export const ALL_CATEGORIES = Object.values(EstimateCategory);
```

**Category Definitions**:

- **Frontend**: UI components, pages, client-side logic, styling
- **Backend**: APIs, services, business logic, server-side processing
- **Infrastructure**: DevOps, deployment, CI/CD, monitoring, logging
- **Data**: Database schemas, migrations, data pipelines, ETL
- **Testing**: Test automation, QA infrastructure, test data setup
- **Integration**: Third-party integrations, external APIs, webhooks

---

### 4. EstimatesSummary (Computed/View Entity)

```typescript
/**
 * Aggregated summary of all component estimates
 * Not stored - computed on demand from ComponentEstimates
 */
export interface EstimatesSummary {
  sourceRequirementsId: string; // UUID of TechnicalRequirementsDocument
  sourceRequirementsPageUrl?: string; // Confluence URL to full details
  summaryPageUrl?: string; // Confluence URL for this summary
  generatedAt: string; // ISO8601 timestamp
  featureName: string; // From TechnicalRequirementsDocument.metadata.feature
  categories: CategoryEstimate[]; // Per-category breakdowns
  grandTotal: EstimateTotal; // Overall totals
  componentCount: number; // Total number of components
}
```

---

### 5. CategoryEstimate

```typescript
/**
 * Aggregated estimates for a single category
 */
export interface CategoryEstimate {
  categoryName: EstimateCategory;
  componentCount: number;
  components: ComponentEstimate[]; // Components in this category
  preciseTotal: Duration; // Exact sum of estimates
  roundedTotal: Duration; // After applying rounding rules
  roundingRule: string; // Description of rule applied
}
```

---

### 6. EstimateTotal

```typescript
/**
 * Grand total across all categories
 */
export interface EstimateTotal {
  preciseTotal: Duration; // Exact sum of all estimates
  roundedTotal: Duration; // After applying rounding rules
  roundingRule: string; // Description of rule applied
  breakdown: {
    // Breakdown by category
    [key in EstimateCategory]?: Duration;
  };
}
```

---

### 7. Duration

```typescript
/**
 * Time duration with multiple representations
 */
export interface Duration {
  days: number; // Base representation (always stored)
  displayValue: number; // Converted value for display
  displayUnit: TimeUnit; // Unit for display
  displayString: string; // Human-readable (e.g., "2 weeks")
}

export type TimeUnit = 'days' | 'weeks' | 'months' | 'quarters';
```

**Conversion Standards**:

- 1 week = 7 days
- 1 month = 30 days (standardized)
- 1 quarter = 90 days (3 months)

---

## Rounding Rules (Business Logic)

### Rule 1: Less than 2 months

**Condition**: `months < 2`
**Action**: Round up to nearest 2-week increment

```typescript
Example:
  Input: 10 days (1.43 weeks)
  Output: 2 weeks (14 days)

  Input: 15 days (2.14 weeks)
  Output: 4 weeks (28 days)

  Input: 35 days (5 weeks)
  Output: 6 weeks (42 days)
```

### Rule 2: 2 to 6 months

**Condition**: `2 <= months < 6`
**Action**: Round down if 1 week over month boundary, round up if 2+ weeks over

```typescript
Example:
  Input: 60 days (exactly 2 months)
  Output: 2 months (60 days)

  Input: 67 days (2 months + 1 week)
  Output: 2 months (round down)

  Input: 74 days (2 months + 2 weeks)
  Output: 3 months (round up)

  Input: 150 days (5 months)
  Output: 5 months (150 days)
```

### Rule 3: 6 months or more

**Condition**: `months >= 6`
**Action**: Round to nearest quarter

```typescript
Example:
  Input: 180 days (exactly 6 months, 2 quarters)
  Output: 2 quarters (180 days)

  Input: 210 days (7 months, 2.33 quarters)
  Output: 2 quarters (round down to 180 days)

  Input: 240 days (8 months, 2.67 quarters)
  Output: 3 quarters (round up to 270 days)

  Input: 365 days (12.17 months, 4.06 quarters)
  Output: 4 quarters (round down to 360 days)
```

---

## Aggregation Logic

### Category Aggregation

```typescript
function aggregateByCategory(
  components: ComponentEstimate[]
): CategoryEstimate[] {
  const grouped = groupBy(components, 'category');

  return Object.entries(grouped).map(([category, comps]) => {
    const preciseTotalDays = sum(comps.map(c => c.estimateInDays));
    const preciseTotal = toDuration(preciseTotalDays);
    const roundedTotal = roundEstimate(preciseTotalDays);

    return {
      categoryName: category as EstimateCategory,
      componentCount: comps.length,
      components: comps,
      preciseTotal,
      roundedTotal,
      roundingRule: getRoundingRuleDescription(preciseTotalDays),
    };
  });
}
```

### Grand Total Calculation

```typescript
function calculateGrandTotal(
  categoryEstimates: CategoryEstimate[]
): EstimateTotal {
  const preciseTotalDays = sum(categoryEstimates.map(c => c.preciseTotal.days));
  const preciseTotal = toDuration(preciseTotalDays);
  const roundedTotal = roundEstimate(preciseTotalDays);

  const breakdown: Record<EstimateCategory, Duration> = {};
  categoryEstimates.forEach(cat => {
    breakdown[cat.categoryName] = cat.roundedTotal;
  });

  return {
    preciseTotal,
    roundedTotal,
    roundingRule: getRoundingRuleDescription(preciseTotalDays),
    breakdown,
  };
}
```

---

## Validation Rules

### Component Estimate Validation

```typescript
function validateComponentEstimate(
  estimate: ComponentEstimate
): ValidationResult {
  const errors: string[] = [];

  // ID validation
  if (!isValidUUID(estimate.id)) {
    errors.push('Component ID must be a valid UUID');
  }

  // Name validation
  if (!estimate.name || estimate.name.trim().length === 0) {
    errors.push('Component name is required');
  }
  if (estimate.name && estimate.name.length > 200) {
    errors.push('Component name must be 200 characters or less');
  }

  // Category validation
  if (!Object.values(EstimateCategory).includes(estimate.category)) {
    errors.push(`Invalid category: ${estimate.category}`);
  }

  // Estimate validation
  if (estimate.estimateInDays < 0) {
    errors.push('Estimate must be non-negative');
  }
  if (estimate.estimateInDays > 3650) {
    // 10 years
    errors.push('Estimate exceeds maximum (10 years)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
```

### Summary Validation

```typescript
function validateEstimatesSummary(summary: EstimatesSummary): ValidationResult {
  const errors: string[] = [];

  // Must have at least one category
  if (summary.categories.length === 0) {
    errors.push('Summary must have at least one category with estimates');
  }

  // Grand total must match sum of categories
  const categorySum = sum(summary.categories.map(c => c.preciseTotal.days));
  if (Math.abs(categorySum - summary.grandTotal.preciseTotal.days) > 0.01) {
    errors.push('Grand total does not match sum of category totals');
  }

  // Rounded total must be >= precise total (allowing rounding rules)
  if (
    summary.grandTotal.roundedTotal.days <
    summary.grandTotal.preciseTotal.days - 1
  ) {
    errors.push(
      'Rounded total cannot be significantly less than precise total'
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
```

---

## Service Layer Architecture

### EstimatesAggregationService

**Responsibility**: Group components by category, calculate totals

```typescript
@Injectable()
export class EstimatesAggregationService {
  aggregate(components: ComponentEstimate[]): EstimatesSummary;
  aggregateByCategory(components: ComponentEstimate[]): CategoryEstimate[];
  calculateGrandTotal(categoryEstimates: CategoryEstimate[]): EstimateTotal;
}
```

### EstimatesRoundingService

**Responsibility**: Apply rounding rules to duration values

```typescript
@Injectable()
export class EstimatesRoundingService {
  roundEstimate(durationInDays: number): Duration;
  getRoundingRuleDescription(durationInDays: number): string;
  toDuration(days: number): Duration;
  toDisplayFormat(days: number): string;
}
```

### EstimatesSummaryToADFMapper

**Responsibility**: Transform EstimatesSummary to ADF for Confluence

```typescript
export class EstimatesSummaryToADFMapper {
  private validator = new ADFValidator();

  mapToADF(summary: EstimatesSummary): ADFDoc;

  private buildMetadataSection(
    builder: ADFBuilder,
    summary: EstimatesSummary
  ): void;
  private buildExecutiveSummary(
    builder: ADFBuilder,
    summary: EstimatesSummary
  ): void;
  private buildGrandTotal(builder: ADFBuilder, total: EstimateTotal): void;
  private buildCategoryBreakdown(
    builder: ADFBuilder,
    categories: CategoryEstimate[]
  ): void;
  private buildRoundingMethodology(builder: ADFBuilder): void;
  private buildDetailedRequirementsLink(
    builder: ADFBuilder,
    pageUrl?: string
  ): void;
}
```

---

## Data Flow

```
TechnicalRequirementsDocument (with componentEstimates)
  ↓
EstimatesAggregationService.aggregate()
  ↓
EstimatesSummary (in-memory computed)
  ↓
EstimatesSummaryToADFMapper.mapToADF()
  ↓
ADFDoc (validated)
  ↓
ConfluenceService.updatePage()
  ↓
Published Confluence Page
```

---

## Example Data

### Sample ComponentEstimate

```json
{
  "id": "a1b2c3d4-e5f6-4a5b-8c7d-9e0f1a2b3c4d",
  "name": "User Login API",
  "description": "REST API endpoint for user authentication",
  "category": "Backend",
  "estimateInDays": 5,
  "displayEstimate": "1 week",
  "assignee": "Jane Developer",
  "notes": "Includes OAuth2 integration and session management"
}
```

### Sample EstimatesSummary

```json
{
  "sourceRequirementsId": "550e8400-e29b-41d4-a716-446655440000",
  "sourceRequirementsPageUrl": "https://confluence.example.com/pages/123456",
  "summaryPageUrl": "https://confluence.example.com/pages/789012",
  "generatedAt": "2025-11-06T10:30:00Z",
  "featureName": "User Authentication System",
  "componentCount": 15,
  "categories": [
    {
      "categoryName": "Frontend",
      "componentCount": 5,
      "preciseTotal": {
        "days": 42,
        "displayValue": 6,
        "displayUnit": "weeks",
        "displayString": "6 weeks"
      },
      "roundedTotal": {
        "days": 42,
        "displayValue": 6,
        "displayUnit": "weeks",
        "displayString": "6 weeks"
      },
      "roundingRule": "<2mo: rounded to 2-week increments (no change needed)"
    },
    {
      "categoryName": "Backend",
      "componentCount": 8,
      "preciseTotal": {
        "days": 95,
        "displayValue": 3.17,
        "displayUnit": "months",
        "displayString": "3.2 months"
      },
      "roundedTotal": {
        "days": 90,
        "displayValue": 3,
        "displayUnit": "months",
        "displayString": "3 months"
      },
      "roundingRule": "2-6mo: rounded down (1 week over month boundary)"
    }
  ],
  "grandTotal": {
    "preciseTotal": {
      "days": 137,
      "displayValue": 4.57,
      "displayUnit": "months",
      "displayString": "4.6 months"
    },
    "roundedTotal": {
      "days": 150,
      "displayValue": 5,
      "displayUnit": "months",
      "displayString": "5 months"
    },
    "roundingRule": "2-6mo: rounded up (2+ weeks over month boundary)",
    "breakdown": {
      "Frontend": {
        "days": 42,
        "displayValue": 6,
        "displayUnit": "weeks",
        "displayString": "6 weeks"
      },
      "Backend": {
        "days": 90,
        "displayValue": 3,
        "displayUnit": "months",
        "displayString": "3 months"
      }
    }
  }
}
```

---

## Database Considerations

**Storage**: No new database tables required. ComponentEstimates embedded in TechnicalRequirementsDocument JSON.

**Migration**: Backward compatible. Existing documents without `componentEstimates` field remain valid.

**Indexing**: No additional indexes needed. Queries use existing `_id` lookup on TechnicalRequirementsDocument.

---

## Performance Characteristics

- **Aggregation**: O(n) where n = number of components
- **Rounding**: O(1) per duration value
- **Category grouping**: O(n) with single pass
- **Expected load**: 1-100 components per document
- **Target performance**: <10ms for aggregation + rounding

---

## Future Enhancements (Out of Scope for MVP)

- Custom categories (user-defined beyond 6 predefined)
- Historical tracking of estimate changes over time
- Confidence intervals (pessimistic/optimistic/likely estimates)
- Comparison with actuals after completion
- Export to CSV/Excel for analysis
- Team velocity tracking
