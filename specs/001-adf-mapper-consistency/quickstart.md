# Quickstart: Creating a New ADF Mapper

**Last Updated**: 2025-11-04
**Estimated Time**: 90-120 minutes

## Prerequisites

Before starting, ensure you have:

✅ Resource TypeScript interface in `@product-initiatives-api/{resource-name}-models` library
✅ Basic understanding of TypeScript classes and methods
✅ Familiarity with ADFBuilder fluent API (see `libs/confluence-client/src/lib/adf/adf.builder.ts`)
✅ Vitest testing framework installed and configured

## Steps

### Step 1: Create Mapper Class File

**Location**: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.ts`

**Template**:

```typescript
/**
 * {ResourceName} to ADF Mapper
 *
 * Transforms {ResourceName} entities into Atlassian Document Format for Confluence export.
 */

import { ADFBuilder } from '../adf/adf.builder';
import { ADFValidator } from '../adf/adf.validator';
import type { ADFDoc } from '../adf/types';
import type { {ResourceName}Document } from '@product-initiatives-api/{resource-name}-models';

export class {ResourceName}ToADFMapper {
  private validator = new ADFValidator();

  /**
   * Transform resource to ADF document
   * @param resource - The resource entity to transform
   * @returns Validated ADF document ready for Confluence publishing
   * @throws Error if generated ADF fails validation
   */
  mapToADF(resource: {ResourceName}Document): ADFDoc {
    const builder = new ADFBuilder();

    // TODO: Build sections in logical order
    this.buildMetadataSection(builder, resource);
    this.buildSummarySection(builder, resource);

    const doc = builder.build();

    // Validate before returning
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

  // TODO: Add section builders below
  private buildMetadataSection(builder: ADFBuilder, resource: {ResourceName}Document): void {
    // See Step 3
  }

  private buildSummarySection(builder: ADFBuilder, resource: {ResourceName}Document): void {
    // See Step 3
  }

  // TODO: Add helper methods below
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private getStatusColor(status: string): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const lower = status.toLowerCase();
    if (lower === 'draft') return 'neutral';
    if (lower === 'review' || lower === 'pending') return 'yellow';
    if (lower === 'approved') return 'green';
    if (lower === 'rejected') return 'red';
    return 'neutral';
  }

  private getPriorityColor(priority: string): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const lower = priority.toLowerCase();
    if (lower === 'critical' || lower === 'high') return 'red';
    if (lower === 'medium') return 'yellow';
    if (lower === 'low') return 'green';
    return 'neutral';
  }
}
```

### Step 2: Implement mapToADF() Method

The main method is already structured in the template. Add calls to your section builders:

```typescript
mapToADF(resource: {ResourceName}Document): ADFDoc {
  const builder = new ADFBuilder();

  // 1. Metadata (always first)
  this.buildMetadataSection(builder, resource);

  // 2. Summary (recommended)
  this.buildSummarySection(builder, resource);

  // 3. Detail sections (resource-specific)
  this.buildDetailsSection(builder, resource);
  this.buildRequirementsSection(builder, resource);
  this.buildRisksSection(builder, resource);

  // 4. Appendix (if applicable)
  if (resource.glossary) {
    this.buildGlossarySection(builder, resource);
  }

  const doc = builder.build();

  // Validation (mandatory)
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
```

### Step 3: Add Section Builders

Each section builder follows this pattern:

```typescript
private build{SectionName}Section(builder: ADFBuilder, resource: {ResourceName}Document): void {
  // 1. Add section heading
  builder.heading(2, 'Section Title');

  // 2. Add content (tables, paragraphs, lists, etc.)
  builder.table(t => {
    t.row(r => {
      r.header('Column 1');
      r.header('Column 2');
    });
    t.row(r => {
      r.cell(resource.field1 || 'Not specified');
      r.cell(resource.field2 || 'Not specified');
    });
  });

  // 3. Add horizontal rule after major sections
  builder.rule();
}
```

**Example**: Metadata Table

```typescript
private buildMetadataSection(builder: ADFBuilder, resource: {ResourceName}Document): void {
  builder.table(t => {
    // ID row
    t.row(r => {
      r.header('ID', { colwidth: [50] });
      r.cell(resource.id || 'Not specified', { colwidth: [0] });
    });

    // Status row with badge
    t.row(r => {
      r.header('Status', { colwidth: [50] });
      r.cell(
        p => {
          const statusColor = this.getStatusColor(resource.status);
          const localId = `status-${Date.now()}-${Math.random()}`;
          p.getNodes().push({
            type: 'status',
            attrs: {
              text: resource.status,
              color: statusColor,
              localId,
            },
          });
        },
        { colwidth: [0] }
      );
    });

    // Owner row
    if (resource.owner) {
      t.row(r => {
        r.header('Owner', { colwidth: [50] });
        r.cell(resource.owner, { colwidth: [0] });
      });
    }

    // Created date row
    t.row(r => {
      r.header('Created', { colwidth: [50] });
      r.cell(this.formatDate(new Date(resource.createdAt)), { colwidth: [0] });
    });
  }, { width: 760 });

  builder.rule(); // Horizontal separator
}
```

**Example**: Two-Column Layout

```typescript
private buildOptionsSection(builder: ADFBuilder, resource: {ResourceName}Document): void {
  builder.heading(2, 'Options');

  const options = resource.options || [];

  options.forEach(option => {
    builder.heading(3, option.name);

    if (option.description) {
      builder.paragraph(option.description);
    }

    // Two columns: Benefits (50%) | Risks (50%)
    builder.layoutSection(section => {
      // Left column
      section.column(col => {
        const benefits = option.benefits || [];
        if (benefits.length > 0) {
          col.panel('success', p => {
            p.paragraph(b => b.bold('Key Benefits'));
            p.bulletList(list => {
              benefits.forEach(b => list.item(b));
            });
          });
        }
      }, 50);

      // Right column
      section.column(col => {
        const risks = option.risks || [];
        if (risks.length > 0) {
          col.panel('error', p => {
            p.paragraph(b => b.bold('Key Risks'));
            p.bulletList(list => {
              risks.forEach(r => list.item(r));
            });
          });
        }
      }, 50);
    });
  });

  builder.rule();
}
```

### Step 4: Add Helper Methods (Already in Template)

The template includes standard helpers. Customize as needed:

```typescript
// Date formatting (standard)
private formatDate(date: Date): string {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

// Status color mapping (customize for your resource)
private getStatusColor(status: string): ADFStatusColor {
  const lower = status.toLowerCase();
  if (lower === 'draft') return 'neutral';
  if (lower === 'review') return 'yellow';
  if (lower === 'approved') return 'green';
  if (lower === 'rejected') return 'red';
  return 'neutral';
}

// Priority color mapping (standard)
private getPriorityColor(priority: string): ADFStatusColor {
  const lower = priority.toLowerCase();
  if (lower === 'critical' || lower === 'high') return 'red';
  if (lower === 'medium') return 'yellow';
  if (lower === 'low') return 'green';
  return 'neutral';
}
```

### Step 5: Create Tests

**Location**: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.spec.ts`

**Template**:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { {ResourceName}ToADFMapper } from './{resource-name}-to-adf.mapper';
import type { {ResourceName}Document } from '@product-initiatives-api/{resource-name}-models';

describe('{ResourceName}ToADFMapper', () => {
  let mapper: {ResourceName}ToADFMapper;

  beforeEach(() => {
    mapper = new {ResourceName}ToADFMapper();
  });

  describe('mapToADF', () => {
    it('should generate valid ADF for complete resource', () => {
      const resource: {ResourceName}Document = {
        id: 'test-1',
        status: 'approved',
        priority: 'high',
        owner: 'test-owner',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        // Add all required and optional fields
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      expect(adf.type).toBe('doc');
      expect(adf.content).toBeDefined();
      expect(adf.content.length).toBeGreaterThan(0);
    });

    it('should handle minimal resource with only required fields', () => {
      const resource: {ResourceName}Document = {
        id: 'test-minimal',
        status: 'draft',
        createdAt: new Date().toISOString(),
        // Only required fields
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      // Should not throw
    });

    it('should handle null/undefined optional fields gracefully', () => {
      const resource: {ResourceName}Document = {
        id: 'test-null',
        status: 'draft',
        createdAt: new Date().toISOString(),
        // Explicitly set optional fields to undefined
        owner: undefined,
        description: undefined,
        options: undefined,
      };

      expect(() => mapper.mapToADF(resource)).not.toThrow();
    });

    it('should handle empty arrays', () => {
      const resource: {ResourceName}Document = {
        id: 'test-empty',
        status: 'draft',
        createdAt: new Date().toISOString(),
        requirements: [],
        options: [],
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
    });
  });

  describe('helper methods', () => {
    it('formatDate should return ISO 8601 format', () => {
      const date = new Date('2025-11-04T12:00:00Z');
      const formatted = (mapper as any).formatDate(date);
      expect(formatted).toBe('2025-11-04');
    });

    it('getStatusColor should map known statuses', () => {
      expect((mapper as any).getStatusColor('draft')).toBe('neutral');
      expect((mapper as any).getStatusColor('approved')).toBe('green');
      expect((mapper as any).getStatusColor('rejected')).toBe('red');
      expect((mapper as any).getStatusColor('pending')).toBe('yellow');
    });

    it('getStatusColor should default to neutral for unknown status', () => {
      expect((mapper as any).getStatusColor('unknown-status')).toBe('neutral');
    });

    it('getPriorityColor should map known priorities', () => {
      expect((mapper as any).getPriorityColor('critical')).toBe('red');
      expect((mapper as any).getPriorityColor('high')).toBe('red');
      expect((mapper as any).getPriorityColor('medium')).toBe('yellow');
      expect((mapper as any).getPriorityColor('low')).toBe('green');
    });
  });
});
```

**Run Tests**:

```bash
npx nx test confluence-client --testNamePattern="{ResourceName}ToADFMapper"
```

**Coverage Goal**: 80%+

### Step 6: Integration with Publisher Service

**Location**: `apps/product-initiatives-api/src/{resource}/services/{resource}-confluence-publisher.service.ts`

**Pattern**:

```typescript
import { {ResourceName}ToADFMapper } from '@product-initiatives-api/confluence-client';

@Injectable()
export class {ResourceName}ConfluencePublisherService {
  private mapper = new {ResourceName}ToADFMapper();

  constructor(
    private readonly confluenceService: ConfluenceService,
    // ... other dependencies
  ) {}

  async publish(resourceId: string): Promise<PublishResult> {
    try {
      // 1. Fetch resource
      const resource = await this.fetchResource(resourceId);

      // 2. Validate Confluence URL exists
      if (!resource.confluencePageUrl) {
        throw new BadRequestException('Confluence page URL required');
      }

      // 3. Extract page ID
      const pageId = this.extractPageId(resource.confluencePageUrl);

      // 4. Transform to ADF using mapper
      const adfDoc = this.mapper.mapToADF(resource);
      const content = JSON.stringify(adfDoc);

      // 5. Update Confluence page
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined, // title (don't change)
        'atlas_doc_format'
      );

      return {
        success: true,
        pageUrl: resource.confluencePageUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to publish: ${error.message}`,
      };
    }
  }
}
```

## Common Patterns

### Pattern 1: Metadata Table with Status Badges

```typescript
builder.table(
  t => {
    t.row(r => {
      r.header('Status', { colwidth: [50] });
      r.cell(
        p => {
          const color = this.getStatusColor(resource.status);
          p.getNodes().push({
            type: 'status',
            attrs: {
              text: resource.status,
              color,
              localId: `status-${Date.now()}-${Math.random()}`,
            },
          });
        },
        { colwidth: [0] }
      );
    });
  },
  { width: 760 }
);
```

### Pattern 2: Null-Safe Array Rendering

```typescript
const items = resource.items || [];

if (items.length === 0) {
  builder.paragraph('No items defined.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('Name');
      r.header('Description');
    });
    items.forEach(item => {
      t.row(r => {
        r.cell(item.name);
        r.cell(item.description || 'Not specified');
      });
    });
  });
}
```

### Pattern 3: Two-Column Layout (Benefits vs. Risks)

```typescript
builder.layoutSection(section => {
  // Left: Benefits (50%)
  section.column(col => {
    col.panel('success', p => {
      p.paragraph(b => b.bold('Benefits'));
      p.bulletList(list => {
        benefits.forEach(b => list.item(b));
      });
    });
  }, 50);

  // Right: Risks (50%)
  section.column(col => {
    col.panel('error', p => {
      p.paragraph(b => b.bold('Risks'));
      p.bulletList(list => {
        risks.forEach(r => list.item(r));
      });
    });
  }, 50);
});
```

### Pattern 4: Conditional Section Rendering

```typescript
// Only render if content exists
const hasContent =
  resource.description || (resource.items && resource.items.length > 0);

if (hasContent) {
  builder.heading(2, 'Details');

  if (resource.description) {
    builder.paragraph(resource.description);
  }

  if (resource.items && resource.items.length > 0) {
    builder.table(t => {
      // ... table content
    });
  }

  builder.rule();
}
```

## Troubleshooting

### Issue: "ADF validation failed"

**Cause**: Generated ADF doesn't conform to specification

**Solution**:

1. Check the error message for specific path: `doc.content[2].content[0]`
2. Verify the section builder at that index
3. Common issues:
   - Missing required fields in nodes
   - Invalid color values for status badges
   - Incorrect node types

### Issue: "Status badges not rendering"

**Cause**: Missing or invalid `localId`

**Solution**:

```typescript
const localId = `status-${Date.now()}-${Math.random()}`;
p.getNodes().push({
  type: 'status',
  attrs: {
    text: statusText,
    color: statusColor,
    localId, // Must be unique
  },
});
```

### Issue: "Content not editable in Confluence"

**Cause**: Using unsupported ADF node types or invalid structure

**Solution**:

- Only use supported node types (`paragraph`, `heading`, `table`, `panel`, `bulletList`, etc.)
- Validate all generated ADF with `ADFValidator`
- Avoid manual JSON construction (use `ADFBuilder`)

### Issue: "Tests failing with 'Cannot read property of undefined'"

**Cause**: Not handling null/undefined optional fields

**Solution**:

```typescript
// Before: resource.items.forEach(...)
// After:
const items = resource.items || [];
items.forEach(...);

// Or:
if (resource.items && resource.items.length > 0) {
  resource.items.forEach(...);
}
```

## Complete Example

See `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` for a complete, production-ready example.

Key features demonstrated:

- ✅ Dedicated mapper class
- ✅ Comprehensive validation
- ✅ Centralized color helpers
- ✅ Two-column layouts
- ✅ Table of contents
- ✅ Status badges with unique IDs
- ✅ Proper null handling
- ✅ Horizontal rules between sections
- ✅ Co-located tests with 80%+ coverage

## Next Steps

After completing your mapper:

1. ✅ Run tests: `npx nx test confluence-client`
2. ✅ Build library: `npx nx build confluence-client`
3. ✅ Integrate with publisher service
4. ✅ Test E2E: Publish to Confluence and verify rendering
5. ✅ Create pull request
6. ✅ Request code review

## Resources

- **ADFBuilder API**: `libs/confluence-client/src/lib/adf/adf.builder.ts`
- **ADF Types**: `libs/confluence-client/src/lib/adf/types.ts`
- **ADFValidator**: `libs/confluence-client/src/lib/adf/adf.validator.ts`
- **Pattern Research**: `specs/001-adf-mapper-consistency/research.md`
- **Data Model**: `specs/001-adf-mapper-consistency/data-model.md`
- **Constitution**: `.specify/memory/constitution.md` (Principle VII)
