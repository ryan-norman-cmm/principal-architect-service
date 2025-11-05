# ADF Mapper Template

Use this template to create new ADF mappers for any resource type following the consistent pattern established in the project.

## File Creation

1. **Create mapper**: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.ts`
2. **Create tests**: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.spec.ts`

Replace `{resource-name}` with your resource name in kebab-case (e.g., `technical-requirements-to-adf.mapper.ts`).

## Template Code

```typescript
/**
 * {ResourceName} to ADF Mapper
 *
 * Transforms {ResourceName} entities into Atlassian Document Format for Confluence export.
 * Follows the canonical pattern established in constitution Principle VII.
 *
 * @see specs/001-adf-mapper-consistency/quickstart.md
 * @see libs/confluence-client/src/lib/mappers/README.md
 */

import { ADFBuilder } from '../adf/adf.builder';
import { ADFValidator } from '../adf/adf.validator';
import type { ADFDoc } from '../adf/types';
import type { {ResourceName}Document } from '@product-initiatives-api/{resource-name}-models';

/**
 * Valid ADF status badge colors
 */
type ADFStatusColor = 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral';

/**
 * Mapper for transforming {ResourceName} entities to ADF format
 */
export class {ResourceName}ToADFMapper {
  /** ADF validator instance for document validation */
  private validator = new ADFValidator();

  /**
   * Transform resource to ADF document
   *
   * @param resource - The resource entity to transform
   * @returns Validated ADF document ready for Confluence publishing
   * @throws Error if generated ADF fails validation
   */
  mapToADF(resource: {ResourceName}Document): ADFDoc {
    const builder = new ADFBuilder();

    // Build document sections in logical order
    // TODO: Add section builder calls here
    this.buildMetadataSection(builder, resource);
    this.buildSummarySection(builder, resource);
    // Add more sections as needed

    const doc = builder.build();

    // Mandatory validation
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

  /**
   * Build metadata section with resource details
   *
   * TODO: Customize metadata fields for your resource
   */
  private buildMetadataSection(
    builder: ADFBuilder,
    resource: {ResourceName}Document
  ): void {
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

      // TODO: Add more metadata rows (owner, created date, etc.)
    }, { width: 760 }); // Fixed width for consistency

    builder.rule(); // Horizontal separator
  }

  /**
   * Build summary section
   *
   * TODO: Implement summary content for your resource
   */
  private buildSummarySection(
    builder: ADFBuilder,
    resource: {ResourceName}Document
  ): void {
    builder.heading(2, 'Summary');

    // TODO: Add summary content
    if (resource.description) {
      builder.paragraph(resource.description);
    } else {
      builder.paragraph('No description provided.');
    }

    builder.rule(); // Horizontal separator
  }

  /**
   * TODO: Add more section builders as needed
   *
   * Example patterns:
   * - buildRequirementsSection()
   * - buildOptionsSection()
   * - buildRisksSection()
   * - buildDecisionSection()
   *
   * Each section should:
   * 1. Add a heading (builder.heading(2, 'Section Title'))
   * 2. Add content (tables, paragraphs, lists, etc.)
   * 3. End with horizontal rule (builder.rule())
   */

  /**
   * Format date to ISO 8601 format (YYYY-MM-DD)
   *
   * @param date - Date to format
   * @returns Formatted date string
   */
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Get status badge color
   *
   * TODO: Customize status mappings for your resource
   *
   * @param status - Status string
   * @returns ADF color name
   */
  private getStatusColor(status: string): ADFStatusColor {
    const lower = status.toLowerCase().trim();

    // Standard status mappings
    if (lower === 'draft') return 'neutral';
    if (lower === 'pending' || lower === 'review' || lower === 'under review') return 'yellow';
    if (lower === 'approved') return 'green';
    if (lower === 'rejected') return 'red';
    if (lower === 'superseded') return 'purple';

    // Default fallback
    return 'neutral';
  }

  /**
   * Get priority badge color
   *
   * TODO: Customize priority mappings for your resource
   *
   * @param priority - Priority string
   * @returns ADF color name
   */
  private getPriorityColor(priority: string): ADFStatusColor {
    const lower = priority.toLowerCase().trim();

    // Standard priority mappings
    if (lower === 'critical' || lower === 'high') return 'red';
    if (lower === 'medium') return 'yellow';
    if (lower === 'low') return 'green';

    // Default fallback
    return 'neutral';
  }
}
```

## Test Template

Create a co-located test file: `{resource-name}-to-adf.mapper.spec.ts`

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
        // TODO: Add all required and optional fields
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
        // TODO: Only required fields
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      expect(adf.type).toBe('doc');
    });

    it('should handle null/undefined optional fields gracefully', () => {
      const resource: {ResourceName}Document = {
        id: 'test-null',
        status: 'draft',
        // Explicitly set optional fields to undefined
        description: undefined,
        // TODO: Add other optional fields
      };

      expect(() => mapper.mapToADF(resource)).not.toThrow();
    });

    it('should handle empty arrays', () => {
      const resource: {ResourceName}Document = {
        id: 'test-empty',
        status: 'draft',
        // TODO: Add array fields set to empty arrays
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
    });

    it('should throw error for invalid ADF', () => {
      // This test verifies validation is working
      // You may need to mock the validator to force an invalid response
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

    it('getPriorityColor should default to neutral for unknown priority', () => {
      expect((mapper as any).getPriorityColor('unknown-priority')).toBe('neutral');
    });
  });

  // TODO: Add tests for each section builder
  // describe('buildMetadataSection', () => { });
  // describe('buildSummarySection', () => { });
});
```

## Common Patterns to Add

### Two-Column Layout (Benefits vs. Risks)

```typescript
private buildOptionsSection(
  builder: ADFBuilder,
  resource: {ResourceName}Document
): void {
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

### Table with Multiple Columns

```typescript
private buildRequirementsSection(
  builder: ADFBuilder,
  resource: {ResourceName}Document
): void {
  builder.heading(2, 'Requirements');

  const requirements = resource.requirements || [];

  if (requirements.length === 0) {
    builder.paragraph('No requirements defined.');
  } else {
    builder.table(t => {
      // Header row
      t.row(r => {
        r.header('Requirement', { background: '#deebff' });
        r.header('Priority', { background: '#deebff' });
        r.header('Status', { background: '#deebff' });
      });

      // Data rows
      requirements.forEach(req => {
        t.row(r => {
          r.cell(req.description || 'Not specified');
          r.cell(
            p => {
              const color = this.getPriorityColor(req.priority);
              const localId = `priority-${Date.now()}-${Math.random()}`;
              p.getNodes().push({
                type: 'status',
                attrs: { text: req.priority, color, localId },
              });
            }
          );
          r.cell(req.status || 'Not specified');
        });
      });
    });
  }

  builder.rule();
}
```

### Null-Safe Array Rendering

```typescript
// Pattern 1: Fallback message
const items = resource.items || [];
if (items.length === 0) {
  builder.paragraph('No items defined.');
} else {
  builder.table(t => {
    items.forEach(item => {
      t.row(r => {
        r.cell(item.name);
        r.cell(item.description || 'Not specified');
      });
    });
  });
}

// Pattern 2: Conditional section
const hasContent =
  resource.description || (resource.items && resource.items.length > 0);
if (hasContent) {
  builder.heading(3, 'Details');
  // ... render content
}
```

## Integration with Publisher Service

After creating your mapper, integrate it with the publisher service:

```typescript
import { {ResourceName}ToADFMapper } from '@product-initiatives-api/confluence-client';

@Injectable()
export class {ResourceName}ConfluencePublisherService {
  private mapper = new {ResourceName}ToADFMapper();

  constructor(private readonly confluenceService: ConfluenceService) {}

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

## Checklist

Before submitting your mapper:

- [ ] Class name follows `{ResourceName}ToADFMapper` pattern
- [ ] Main method is `mapToADF(resource): ADFDoc`
- [ ] ADFValidator used with descriptive error messages
- [ ] All section builders named `build{Section}Section`
- [ ] Horizontal rules (`builder.rule()`) between major sections
- [ ] Centralized color helper methods (`getStatusColor`, `getPriorityColor`)
- [ ] Date formatting using `formatDate()` method (ISO 8601)
- [ ] Unique `localId` for all status badges
- [ ] Null/undefined handling for all optional fields
- [ ] Empty array handling with fallback messages
- [ ] Co-located test file created
- [ ] Tests cover: complete resource, minimal resource, null fields, empty arrays
- [ ] Test coverage ≥ 80%
- [ ] All tests pass: `npx nx test confluence-client`
- [ ] Mapper README updated with link to new mapper
- [ ] Documentation includes example usage

## Next Steps

1. Create your mapper using this template
2. Follow the [Quickstart Guide](../../../specs/001-adf-mapper-consistency/quickstart.md) for detailed instructions
3. Run tests: `npx nx test confluence-client`
4. Integrate with publisher service
5. Update mapper README with your new mapper

## Resources

- **Quickstart Guide**: `specs/001-adf-mapper-consistency/quickstart.md`
- **Mapper README**: `libs/confluence-client/src/lib/mappers/README.md`
- **Data Model**: `specs/001-adf-mapper-consistency/data-model.md`
- **Pattern Research**: `specs/001-adf-mapper-consistency/research.md`
- **ADFBuilder API**: `libs/confluence-client/src/lib/adf/adf.builder.ts`
- **ADFValidator**: `libs/confluence-client/src/lib/adf/adf.validator.ts`
