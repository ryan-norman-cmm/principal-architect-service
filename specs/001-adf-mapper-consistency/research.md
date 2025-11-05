# Research: ADF Mapper Pattern Analysis

**Date**: 2025-11-04
**Objective**: Analyze existing ADF mappers to extract best practices and establish a consistent pattern

## Executive Summary

Analysis of two existing ADF transformation approaches reveals complementary strengths:

- **ADR Mapper** (`adr-to-adf.mapper.ts`): Dedicated class with validation, centralized helpers, comprehensive test coverage
- **Product Requirements Publisher** (embedded in `product-requirements-confluence-publisher.service.ts`): Thorough section builders, excellent null handling, detailed table structures

**Recommended Pattern**: Combine ADR's architectural approach (dedicated mapper class with validation) with Product Requirements' implementation techniques (comprehensive section builders and null safety).

## Existing Patterns Analysis

### ADR Mapper (libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts)

**Structure**:

```typescript
export class ADRToADFMapper {
  private validator = new ADFValidator();

  mapToADF(adr: ADRTemplateContext): ADFDoc {
    const builder = new ADFBuilder();
    // Build sections
    const doc = builder.build();
    // Validate before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(/* detailed error */);
    }
    return doc;
  }

  private addMetadataTableToBuilder(...) { }
  private addProblemStatementSection(...) { }
  // ... more section helpers
}
```

**Strengths**:

1. ✅ Dedicated mapper class (separation of concerns)
2. ✅ Mandatory validation with descriptive errors
3. ✅ Centralized color mapping methods (`getStatusColor`, `getPriorityColor`, `getApprovalColor`)
4. ✅ Comprehensive test coverage (`.spec.ts` file)
5. ✅ Type-safe with ADFBuilder fluent API
6. ✅ Helper methods for date formatting, status mapping
7. ✅ Two-column layouts for benefits/risks
8. ✅ Table of contents in sidebar layout
9. ✅ Proper heading hierarchy (h2→h3→h4)

**Weaknesses**:

1. ⚠️ Inconsistent helper naming (`add{Section}Section` vs `add{Section}ToBuilder`)
2. ⚠️ Some helpers take builder as parameter, others don't
3. ⚠️ No horizontal rules between sections

**Key Patterns**:

- **Color Scheme**:

  ```typescript
  private getStatusColor(status: ADRStatus): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const colorMap = {
      [ADRStatus.DRAFT]: 'neutral',
      [ADRStatus.UNDER_REVIEW]: 'yellow',
      [ADRStatus.APPROVED]: 'green',
      [ADRStatus.REJECTED]: 'red',
      [ADRStatus.SUPERSEDED]: 'purple',
    };
    return colorMap[status] || 'neutral';
  }
  ```

- **Status Badge LocalId**:

  ```typescript
  const localId = `status-${Date.now()}-${Math.random()}`;
  ```

- **Date Formatting**:

  ```typescript
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  }
  ```

- **Validation Pattern**:

  ```typescript
  const result = this.validator.validate(doc);
  if (!result.valid) {
    throw new Error(
      `Generated ADF is invalid: ${result.errors
        .map(e => `${e.path}: ${e.message}`)
        .join(', ')}`
    );
  }
  ```

- **Table with Status Badges**:

  ```typescript
  builder.table(t => {
    t.row(r => {
      r.header('Status', { colwidth: [50] });
      r.cell(
        p => {
          const statusText = this.formatStatus(adr.status);
          const statusColor = this.getStatusColor(adr.status);
          const localId = `status-${Date.now()}-${Math.random()}`;
          p.getNodes().push({
            type: 'status',
            attrs: { text: statusText, color: statusColor, localId },
          });
        },
        { colwidth: [0] }
      );
    });
  });
  ```

- **Two-Column Layout**:

  ```typescript
  builder.layoutSection(section => {
    // Left column: Benefits (50%)
    section.column(col => {
      col.panel('success', p => {
        p.paragraph(b => b.bold('Key Benefits'));
        p.bulletList(list => {
          benefits.forEach(b => list.item(b));
        });
      });
    }, 50);

    // Right column: Risks (50%)
    section.column(col => {
      col.panel('error', p => {
        p.paragraph(b => b.bold('Key Risks'));
        p.bulletList(list => {
          risks.forEach(r => list.item(r));
        });
      });
    }, 50);
  });
  ```

### Product Requirements Publisher (apps/product-initiatives-api/src/product-requirements/services/product-requirements-confluence-publisher.service.ts)

**Structure**:

```typescript
@Injectable()
export class ProductRequirementsConfluencePublisherService {
  async publish(requirementId: string): Promise<PublishResult> {
    // 1. Fetch requirement entity
    // 2. Load document from storage
    // 3. Transform to ADF (buildADF method)
    // 4. Update Confluence page
  }

  private buildADF(req: ProductRequirementsDocument) {
    const builder = new ADFBuilder();
    this.buildDocumentMetadata(builder, req);
    this.buildSummarySection(builder, req);
    // ... more sections
    return builder.build(); // NO VALIDATION ⚠️
  }

  private buildDocumentMetadata(...) { }
  private buildSummarySection(...) { }
  // ... more section builders
}
```

**Strengths**:

1. ✅ Comprehensive section builders (12+ distinct sections)
2. ✅ Excellent null handling for arrays and nested objects
3. ✅ Consistent helper naming (`build{Section}Section`)
4. ✅ Horizontal rules (`builder.rule()`) between major sections
5. ✅ Detailed table structures with proper column widths
6. ✅ Thorough error handling in publish method
7. ✅ Clear separation of publish logic from ADF generation

**Weaknesses**:

1. ❌ No dedicated mapper class (embedded in publisher service)
2. ❌ No ADF validation before publishing
3. ❌ No mapper unit tests (only E2E tests for publisher)
4. ❌ Color decisions inline (not centralized)
5. ❌ Tight coupling between publisher and ADF generation

**Key Patterns**:

- **Null-Safe Array Handling**:

  ```typescript
  const openItems = req.requirement_open_items || [];
  if (openItems.length === 0) {
    builder.paragraph('No missing requirements identified.');
  } else {
    builder.table(t => {
      // ... table with openItems
    });
  }
  ```

- **Conditional Section Rendering**:

  ```typescript
  const hasSolutionContent =
    proposedSolution ||
    userFacingCapabilities.length > 0 ||
    coreServices.length > 0 ||
    expectedBenefits.length > 0;

  if (hasSolutionContent) {
    builder.heading(3, 'Solution Overview');
    // ... render section
  }
  ```

- **Horizontal Rules**:

  ```typescript
  // After each major section
  builder.rule();
  ```

- **Metadata Table with Bold Labels**:

  ```typescript
  builder.paragraph(p => p.bold('Initiative ID:').text(` ${initiativeId}`));
  builder.paragraph(p => p.bold('Document Status:').text(` ${status}`));
  ```

- **Complex Nested Tables**:
  ```typescript
  builder.table(t => {
    t.row(r => {
      r.header('Missing Requirement');
      r.header('Answer');
      r.header('Answered By');
      r.header('Answered On');
    });
    openItems.forEach((item: RequirementOpenItem) => {
      t.row(r => {
        r.cell(item.open_item || 'Not specified');
        r.cell(item.answer || '');
        r.cell(item.answered_by || '');
        r.cell(item.answered_on || '');
      });
    });
  });
  ```

## Pattern Comparison Matrix

| Aspect                     | ADR Mapper                | Product Req Publisher      | Recommended Pattern                    |
| -------------------------- | ------------------------- | -------------------------- | -------------------------------------- |
| **Architecture**           | Dedicated mapper class    | Embedded in publisher      | ✅ Dedicated mapper class              |
| **Validation**             | Yes, with detailed errors | No                         | ✅ Mandatory ADFValidator              |
| **Helper Naming**          | `add{Section}Section`     | `build{Section}Section`    | ✅ `build{Section}Section`             |
| **Null Handling**          | Conditional rendering     | Conditional with fallbacks | ✅ Conditional with graceful fallbacks |
| **Color Scheme**           | Centralized methods       | Inline decisions           | ✅ Centralized helper methods          |
| **Horizontal Rules**       | No                        | Yes                        | ✅ Yes (between major sections)        |
| **Testing**                | Dedicated spec file       | No mapper tests            | ✅ Co-located spec files               |
| **Date Formatting**        | Centralized method        | Centralized method         | ✅ Single `formatDate()` method        |
| **Status Badges**          | Unique localId            | Not used                   | ✅ `Date.now() + Math.random()`        |
| **Table Structures**       | Basic                     | Complex with details       | ✅ Complex with proper column widths   |
| **Separation of Concerns** | Yes                       | No                         | ✅ Mapper separate from publisher      |

## Recommended Pattern

### Class Structure

```typescript
/**
 * {ResourceName} to ADF Mapper
 *
 * Transforms {ResourceName} entities into Atlassian Document Format for Confluence export.
 */
export class {ResourceName}ToADFMapper {
  private validator = new ADFValidator();

  /**
   * Main entry point: Transform resource to ADF
   */
  mapToADF(resource: {ResourceName}Document): ADFDoc {
    const builder = new ADFBuilder();

    // Build document sections in logical order
    this.buildMetadataSection(builder, resource);
    this.buildSummarySection(builder, resource);
    this.buildDetailSections(builder, resource);

    const doc = builder.build();

    // Mandatory validation before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(
        `Generated ADF is invalid: ${result.errors
          .map(e => `${e.path}: ${e.message}`)
          .join(', ')}`
      );
    }

    return doc;
  }

  // Section builders (private)
  private buildMetadataSection(builder: ADFBuilder, resource: {ResourceName}Document): void {
    builder.table(t => {
      // Metadata rows
    });
    builder.rule(); // Separator after major section
  }

  private buildSummarySection(builder: ADFBuilder, resource: {ResourceName}Document): void {
    builder.heading(2, 'Summary');
    // Content
    builder.rule(); // Separator
  }

  private buildDetailSections(builder: ADFBuilder, resource: {ResourceName}Document): void {
    // Multiple detail sections
  }

  // Helper utilities (private)
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0]; // ISO 8601: YYYY-MM-DD
  }

  private getStatusColor(status: string): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const lowerStatus = status.toLowerCase();
    if (lowerStatus === 'draft') return 'neutral';
    if (lowerStatus === 'review' || lowerStatus === 'pending') return 'yellow';
    if (lowerStatus === 'approved') return 'green';
    if (lowerStatus === 'rejected') return 'red';
    return 'neutral';
  }

  private getPriorityColor(priority: string): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const lowerPriority = priority.toLowerCase();
    if (lowerPriority === 'critical' || lowerPriority === 'high') return 'red';
    if (lowerPriority === 'medium') return 'yellow';
    if (lowerPriority === 'low') return 'green';
    return 'neutral';
  }
}
```

### Decision: Helper Method Naming

**Pattern**: `build{SectionName}Section`

**Rationale**:

- More descriptive than `add` (indicates construction, not mutation)
- Consistent with Product Requirements approach
- Clearer intent: "build a section" vs "add to builder"

**Examples**:

- `buildMetadataSection()`
- `buildSummarySection()`
- `buildProblemStatementSection()`

### Decision: Validation Strategy

**Pattern**: Mandatory ADFValidator with descriptive errors

**Rationale**:

- Prevents invalid ADF from reaching Confluence API
- Fail-fast approach catches errors immediately
- Descriptive errors (path + message) aid debugging
- Type safety at compile-time + validation at runtime

**Implementation**:

```typescript
const result = this.validator.validate(doc);
if (!result.valid) {
  throw new Error(
    `Generated ADF is invalid: ${result.errors
      .map(e => `${e.path}: ${e.message}`)
      .join(', ')}`
  );
}
```

### Decision: Color Scheme Standard

**Standardized Mappings**:

```typescript
// Status Colors
{
  draft: 'neutral',
  pending: 'yellow',
  review: 'yellow',
  approved: 'green',
  rejected: 'red',
  superseded: 'purple'
}

// Priority Colors
{
  critical: 'red',
  high: 'red',
  medium: 'yellow',
  low: 'green'
}

// Panel Background Colors
{
  info: '#deebff',       // Light blue
  success: '#e3fcef',    // Light green
  warning: '#fffae6',    // Light yellow
  error: '#ffebe6'       // Light red
}

// Table Background Colors
{
  header: '#deebff',     // Light blue
  metadata: '#e3fcef',   // Light green (decision/outcome sections)
  problem: '#ffebe6',    // Light red (problem statement)
}
```

### Decision: Testing Approach

**Pattern**: Co-located Vitest tests with structure validation

**Test Structure**:

```typescript
import { describe, it, expect } from 'vitest';
import { {ResourceName}ToADFMapper } from './{resource-name}-to-adf.mapper';

describe('{ResourceName}ToADFMapper', () => {
  const mapper = new {ResourceName}ToADFMapper();

  describe('mapToADF', () => {
    it('should generate valid ADF for complete resource', () => {
      const resource = { /* complete data */ };
      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      expect(adf.type).toBe('doc');
      expect(adf.content).toBeDefined();
      expect(adf.content.length).toBeGreaterThan(0);
    });

    it('should handle null/undefined optional fields', () => {
      const resource = { /* minimal required fields */ };
      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      // Should not throw
    });

    it('should throw error for invalid ADF generation', () => {
      // Test validation failure scenario
    });
  });

  describe('helper methods', () => {
    it('formatDate should return ISO 8601 format', () => {
      const mapper = new {ResourceName}ToADFMapper();
      const date = new Date('2025-11-04T12:00:00Z');
      const formatted = (mapper as any).formatDate(date);
      expect(formatted).toBe('2025-11-04');
    });
  });
});
```

**Coverage Goals**:

- 80%+ overall coverage
- 100% coverage for helper methods (easy to test)
- Edge cases: null fields, empty arrays, missing nested properties

### Decision: Null Handling Pattern

**Pattern**: Conditional rendering with graceful fallbacks

**Implementation**:

```typescript
// For optional strings
builder.paragraph(resource.description || 'Not specified');

// For optional arrays
const items = resource.items || [];
if (items.length === 0) {
  builder.paragraph('No items defined.');
} else {
  builder.table(t => {
    items.forEach(item => {
      // ... table rows
    });
  });
}

// For optional nested objects
if (resource.overview?.details) {
  builder.paragraph(resource.overview.details);
}

// For conditional sections
const hasContent =
  resource.field1 ||
  (resource.array1 && resource.array1.length > 0) ||
  resource.object1?.prop;

if (hasContent) {
  builder.heading(3, 'Section');
  // ... render section
}
```

## Best Practices Identified

### 1. Validation First

**Always** validate generated ADF before returning. Invalid ADF causes Confluence API failures.

### 2. Fail Fast

Throw errors immediately with descriptive messages including node paths.

### 3. Helper Methods

One helper method per major section, named `build{SectionName}Section`.

### 4. Color Consistency

Centralize color mapping in helper methods. Never inline color decisions.

### 5. Null Safety

Always check for null/undefined before accessing nested properties. Provide fallback values.

### 6. Date Formatting

Single `formatDate()` method using ISO 8601 format (YYYY-MM-DD).

### 7. Unique IDs

Generate unique `localId` for status badges: `Date.now() + Math.random()`.

### 8. Document Structure

Follow consistent structure: Metadata table → Sections → Horizontal rules between major sections.

### 9. Table Column Widths

Specify column widths for consistent layout: `{ colwidth: [50] }` for labels, `{ colwidth: [0] }` for content.

### 10. Testing

Co-locate tests with mapper. Test complete resources, minimal resources, and edge cases.

## Alternatives Considered

### Alternative 1: Base Mapper Class (Inheritance)

**Approach**: Create `BaseADFMapper` with common methods, extend for each resource.

**Rejected Because**:

- Composition (ADFBuilder) is more flexible than inheritance
- Helper methods are resource-specific, not reusable
- Adds unnecessary abstraction layer
- Constitution requires composition over inheritance

### Alternative 2: Functional Approach

**Approach**: Pure functions instead of classes: `mapResourceToADF(resource): ADFDoc`

**Rejected Because**:

- Less TypeScript-idiomatic
- Harder to organize helper methods
- No clear place for ADFValidator instance
- Existing codebase uses class-based approach

### Alternative 3: Embedded Mappers (Current Product Requirements Approach)

**Approach**: Embed mapper logic directly in publisher services.

**Rejected Because**:

- Violates separation of concerns
- Impossible to unit test mapper independently
- Duplicates logic if multiple publishers use same mapper
- Harder to maintain and refactor

## Implementation Recommendations

### Refactoring Existing Mappers

1. **ADR Mapper** (minimal changes):

   - Rename `add{Section}` methods to `build{Section}Section`
   - Add horizontal rules between major sections
   - No other changes needed (already following pattern)

2. **Product Requirements** (moderate changes):
   - Extract mapper from publisher service into dedicated class
   - Add ADFValidator validation
   - Create co-located test file
   - Keep all section builder methods (they're excellent)

### Creating New Mappers

1. Copy template from `libs/confluence-client/src/lib/templates/mapper-template.md`
2. Replace `{ResourceName}` placeholders
3. Implement section builders following pattern
4. Add helper methods (formatDate, getStatusColor, etc.)
5. Create co-located test file
6. Run tests, achieve 80%+ coverage
7. Integrate with publisher service

## Conclusion

The recommended pattern combines the best of both worlds:

- **From ADR Mapper**: Architecture (dedicated class), validation, testing
- **From Product Requirements**: Implementation techniques (section builders, null handling, horizontal rules)

This pattern is:

- ✅ Type-safe (TypeScript strict mode)
- ✅ Validated (ADFValidator mandatory)
- ✅ Testable (co-located tests)
- ✅ Maintainable (consistent structure)
- ✅ Documented (clear patterns and examples)
- ✅ Consistent with Constitution Principle VII (Confluence Publishing with ADF)
