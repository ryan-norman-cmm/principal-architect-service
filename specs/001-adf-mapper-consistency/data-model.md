# Data Model: ADF Mapper Pattern Structure

**Date**: 2025-11-04
**Purpose**: Define the canonical structure for ADF mappers

## Overview

This document defines the data structures, interfaces, and patterns that constitute a consistent ADF mapper implementation.

## Mapper Class Pattern

### Class Definition

```typescript
/**
 * {ResourceName} to ADF Mapper
 *
 * Transforms {ResourceName} entities into Atlassian Document Format for Confluence export.
 * Follows the canonical pattern established in constitution Principle VII.
 */
export class {ResourceName}ToADFMapper {
  /** ADF validator instance for document validation */
  private validator = new ADFValidator();

  /**
   * Transform resource to ADF document
   * @param resource - The resource entity to transform
   * @returns Validated ADF document ready for Confluence publishing
   * @throws Error if generated ADF fails validation
   */
  mapToADF(resource: {ResourceName}Document): ADFDoc {
    const builder = new ADFBuilder();

    // Build document sections in logical order
    this.buildMetadataSection(builder, resource);
    this.buildSummarySection(builder, resource);
    // ... additional sections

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

  // Section builders (private methods)
  private buildMetadataSection(builder: ADFBuilder, resource: {ResourceName}Document): void { }
  private buildSummarySection(builder: ADFBuilder, resource: {ResourceName}Document): void { }

  // Helper utilities (private methods)
  private formatDate(date: Date): string { }
  private getStatusColor(status: string): ADFStatusColor { }
  private getPriorityColor(priority: string): ADFStatusColor { }
}
```

### Type Definitions

```typescript
/** Valid ADF status badge colors */
type ADFStatusColor =
  | 'blue'
  | 'green'
  | 'red'
  | 'yellow'
  | 'purple'
  | 'neutral';

/** Panel appearance types */
type ADFPanelType = 'info' | 'note' | 'warning' | 'error' | 'success';

/** Table column width specification */
interface TableColumnWidth {
  colwidth: [number]; // 0 = auto-width, >0 = fixed width in pixels
}

/** Table cell background color */
interface TableCellStyle {
  background?: string; // Hex color code (e.g., '#deebff')
  colwidth?: [number];
}
```

## Standard Color Schemes

### Status Colors

```typescript
const STATUS_COLORS: Record<string, ADFStatusColor> = {
  draft: 'neutral',
  pending: 'yellow',
  review: 'yellow',
  'under review': 'yellow',
  approved: 'green',
  rejected: 'red',
  superseded: 'purple',
};

function getStatusColor(status: string): ADFStatusColor {
  const normalized = status.toLowerCase().trim();
  return STATUS_COLORS[normalized] || 'neutral';
}
```

### Priority Colors

```typescript
const PRIORITY_COLORS: Record<string, ADFStatusColor> = {
  critical: 'red',
  high: 'red',
  medium: 'yellow',
  low: 'green',
};

function getPriorityColor(priority: string): ADFStatusColor {
  const normalized = priority.toLowerCase().trim();
  return PRIORITY_COLORS[normalized] || 'neutral';
}
```

### Panel Background Colors

```typescript
const PANEL_COLORS = {
  info: '#deebff', // Light blue - informational content
  success: '#e3fcef', // Light green - positive outcomes, decisions
  warning: '#fffae6', // Light yellow - warnings, constraints
  error: '#ffebe6', // Light red - problems, risks
} as const;
```

### Table Background Colors

```typescript
const TABLE_COLORS = {
  header: '#deebff', // Light blue - table headers
  metadata: '#e3fcef', // Light green - metadata, decision tables
  problem: '#ffebe6', // Light red - problem statement tables
} as const;
```

## Helper Method Patterns

### Date Formatting

```typescript
/**
 * Format date to ISO 8601 format (YYYY-MM-DD)
 * @param date - Date to format
 * @returns Formatted date string
 */
private formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
```

**Usage**:

```typescript
builder.cell(this.formatDate(new Date(resource.createdAt)));
```

### Status Badge Generation

```typescript
/**
 * Generate unique localId for status badge
 * @returns Unique identifier string
 */
private generateStatusId(): string {
  return `status-${Date.now()}-${Math.random()}`;
}

/**
 * Add status badge to paragraph builder
 * @param builder - Paragraph inline builder
 * @param text - Status text to display
 * @param color - Badge color
 */
private addStatusBadge(
  builder: InlineBuilder,
  text: string,
  color: ADFStatusColor
): void {
  builder.getNodes().push({
    type: 'status',
    attrs: {
      text,
      color,
      localId: this.generateStatusId(),
    },
  });
}
```

**Usage**:

```typescript
builder.table(t => {
  t.row(r => {
    r.header('Status', { colwidth: [50] });
    r.cell(
      p =>
        this.addStatusBadge(
          p,
          resource.status,
          this.getStatusColor(resource.status)
        ),
      { colwidth: [0] }
    );
  });
});
```

### Null-Safe Rendering

```typescript
/**
 * Render optional array as table or fallback message
 */
private renderArrayTable<T>(
  builder: ADFBuilder,
  items: T[] | undefined,
  fallbackMessage: string,
  tableBuilder: (t: TableStructureBuilder, items: T[]) => void
): void {
  const safeItems = items || [];

  if (safeItems.length === 0) {
    builder.paragraph(fallbackMessage);
  } else {
    builder.table(t => tableBuilder(t, safeItems));
  }
}
```

**Usage**:

```typescript
this.renderArrayTable(
  builder,
  resource.risks,
  'No risks identified.',
  (t, risks) => {
    t.row(r => {
      r.header('Risk');
      r.header('Mitigation');
    });
    risks.forEach(risk => {
      t.row(r => {
        r.cell(risk.description);
        r.cell(risk.mitigation || 'Not specified');
      });
    });
  }
);
```

## Section Builder Patterns

### Metadata Table Pattern

**Use Case**: Display resource metadata (ID, status, owner, dates)

```typescript
private buildMetadataSection(builder: ADFBuilder, resource: ResourceDocument): void {
  builder.table(t => {
    // Title/ID
    t.row(r => {
      r.header('ID', { colwidth: [50] });
      r.cell(resource.id || 'Not specified', { colwidth: [0] });
    });

    // Status with badge
    t.row(r => {
      r.header('Status', { colwidth: [50] });
      r.cell(
        p => this.addStatusBadge(p, resource.status, this.getStatusColor(resource.status)),
        { colwidth: [0] }
      );
    });

    // Owner
    if (resource.owner) {
      t.row(r => {
        r.header('Owner', { colwidth: [50] });
        r.cell(resource.owner, { colwidth: [0] });
      });
    }

    // Dates
    t.row(r => {
      r.header('Created', { colwidth: [50] });
      r.cell(this.formatDate(new Date(resource.createdAt)), { colwidth: [0] });
    });
  }, { width: 760 }); // Fixed width for consistency

  builder.rule(); // Horizontal separator
}
```

### Two-Column Layout Pattern

**Use Case**: Display related content side-by-side (benefits/risks, pros/cons)

```typescript
private buildOptionsSection(builder: ADFBuilder, resource: ResourceDocument): void {
  builder.heading(2, 'Options');

  resource.options?.forEach(option => {
    builder.heading(3, option.name);

    if (option.description) {
      builder.paragraph(option.description);
    }

    // Two-column layout: Benefits (left 50%) | Risks (right 50%)
    builder.layoutSection(section => {
      // Left column: Benefits
      section.column(col => {
        if (option.benefits && option.benefits.length > 0) {
          col.panel('success', p => {
            p.paragraph(b => b.bold('Key Benefits'));
            p.bulletList(list => {
              option.benefits.forEach(benefit => list.item(benefit));
            });
          });
        }
      }, 50);

      // Right column: Risks
      section.column(col => {
        if (option.risks && option.risks.length > 0) {
          col.panel('error', p => {
            p.paragraph(b => b.bold('Key Risks'));
            p.bulletList(list => {
              option.risks.forEach(risk => list.item(risk));
            });
          });
        }
      }, 50);
    });
  });

  builder.rule(); // Horizontal separator
}
```

### Table with Nested Data Pattern

**Use Case**: Display complex tabular data with multiple columns

```typescript
private buildRequirementsSection(builder: ADFBuilder, resource: ResourceDocument): void {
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
        r.header('Owner', { background: '#deebff' });
      });

      // Data rows
      requirements.forEach(req => {
        t.row(r => {
          r.cell(req.description || 'Not specified');
          r.cell(
            p => this.addStatusBadge(p, req.priority, this.getPriorityColor(req.priority))
          );
          r.cell(req.status || 'Not specified');
          r.cell(req.owner || 'Not specified');
        });
      });
    });
  }

  builder.rule(); // Horizontal separator
}
```

### List with Conditional Sections Pattern

**Use Case**: Display lists with optional subsections

```typescript
private buildUserRolesSection(builder: ADFBuilder, resource: ResourceDocument): void {
  builder.heading(2, 'User Roles');

  const roles = resource.userRoles || [];

  if (roles.length === 0) {
    builder.paragraph('No user roles defined.');
    builder.rule();
    return;
  }

  // Summary table
  builder.table(t => {
    t.row(r => {
      r.header('Role');
      r.header('Description');
      r.header('Permissions');
    });
    roles.forEach(role => {
      t.row(r => {
        r.cell(role.name);
        r.cell(role.description || 'Not specified');
        r.cell(role.permissions?.join(', ') || 'None');
      });
    });
  });

  // Detailed sections (if additional data exists)
  roles.forEach(role => {
    const hasDetails = role.responsibilities?.length > 0 || role.constraints?.length > 0;

    if (hasDetails) {
      builder.heading(3, role.name);

      if (role.responsibilities && role.responsibilities.length > 0) {
        builder.paragraph(p => p.bold('Responsibilities:'));
        builder.bulletList(list => {
          role.responsibilities.forEach(resp => list.item(resp));
        });
      }

      if (role.constraints && role.constraints.length > 0) {
        builder.paragraph(p => p.bold('Constraints:'));
        builder.bulletList(list => {
          role.constraints.forEach(constraint => list.item(constraint));
        });
      }
    }
  });

  builder.rule(); // Horizontal separator
}
```

## Document Structure Pattern

### Standard Section Order

1. **Metadata Table** (always first)

   - Resource ID, status, owner, dates
   - Horizontal rule after

2. **Summary/Overview** (recommended)

   - Brief description, key metrics
   - Horizontal rule after

3. **Problem/Context** (if applicable)

   - Problem statement, background
   - Horizontal rule after

4. **Details Sections** (resource-specific)

   - Requirements, options, decisions, etc.
   - Horizontal rule after each major section

5. **Appendix** (optional)

   - Glossary, references, notes
   - Horizontal rule after

6. **No trailing horizontal rule** (end cleanly)

### Example Structure

```typescript
mapToADF(resource: ResourceDocument): ADFDoc {
  const builder = new ADFBuilder();

  // 1. Metadata (always)
  this.buildMetadataSection(builder, resource);

  // 2. Summary (recommended)
  this.buildSummarySection(builder, resource);

  // 3. Problem/Context (conditional)
  if (resource.problemStatement) {
    this.buildProblemSection(builder, resource);
  }

  // 4. Details sections (resource-specific)
  this.buildRequirementsSection(builder, resource);
  this.buildOptionsSection(builder, resource);
  this.buildDecisionSection(builder, resource);

  // 5. Appendix (conditional)
  if (resource.glossary || resource.references) {
    this.buildAppendixSection(builder, resource);
  }

  // Build and validate
  const doc = builder.build();
  this.validate(doc);
  return doc;
}
```

## Testing Patterns

### Test Structure

```typescript
describe('{ResourceName}ToADFMapper', () => {
  let mapper: {ResourceName}ToADFMapper;

  beforeEach(() => {
    mapper = new {ResourceName}ToADFMapper();
  });

  describe('mapToADF', () => {
    it('should generate valid ADF for complete resource', () => {
      const resource: ResourceDocument = createCompleteResource();
      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      expect(adf.type).toBe('doc');
      expect(adf.content).toBeDefined();
      expect(adf.content.length).toBeGreaterThan(0);
    });

    it('should handle minimal resource with only required fields', () => {
      const resource: ResourceDocument = createMinimalResource();
      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      // Should not throw
    });

    it('should handle null/undefined optional fields', () => {
      const resource: ResourceDocument = {
        id: 'test-1',
        status: 'draft',
        createdAt: new Date().toISOString(),
        // All optional fields null/undefined
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      // Should not throw
    });

    it('should throw error for invalid ADF', () => {
      // Mock validator to return invalid
      // Expect error to be thrown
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
    });

    it('getStatusColor should handle unknown statuses', () => {
      expect((mapper as any).getStatusColor('unknown')).toBe('neutral');
    });
  });
});
```

### Test Data Factories

```typescript
function createCompleteResource(): ResourceDocument {
  return {
    id: 'resource-001',
    title: 'Test Resource',
    status: 'approved',
    priority: 'high',
    owner: 'test-owner',
    createdAt: '2025-11-04T00:00:00Z',
    updatedAt: '2025-11-04T12:00:00Z',
    description: 'Complete test resource with all fields',
    requirements: [
      {
        id: 'req-1',
        description: 'Requirement 1',
        priority: 'high',
        status: 'approved',
        owner: 'owner-1',
      },
      {
        id: 'req-2',
        description: 'Requirement 2',
        priority: 'medium',
        status: 'pending',
        owner: 'owner-2',
      },
    ],
    options: [
      {
        name: 'Option A',
        description: 'First option',
        benefits: ['Benefit 1', 'Benefit 2'],
        risks: ['Risk 1'],
      },
    ],
    // ... all other fields
  };
}

function createMinimalResource(): ResourceDocument {
  return {
    id: 'resource-min',
    status: 'draft',
    createdAt: new Date().toISOString(),
    // Only required fields
  };
}
```

## Summary

This data model provides:

- ✅ Consistent class structure across all mappers
- ✅ Standardized color schemes for visual consistency
- ✅ Reusable helper method patterns
- ✅ Common section builder templates
- ✅ Comprehensive testing patterns
- ✅ Type safety with TypeScript

All patterns align with Constitution Principle VII (Confluence Publishing with ADF).
