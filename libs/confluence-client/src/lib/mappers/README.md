# ADF Mappers

This directory contains mappers that transform resource entities into Atlassian Document Format (ADF) for Confluence publishing.

## Architecture

All mappers follow a consistent pattern established in the project constitution (Principle VII: Confluence Publishing with ADF):

- **Class name**: `{ResourceName}ToADFMapper`
- **Main method**: `mapToADF(resource): ADFDoc`
- **Validation**: Mandatory `ADFValidator` check before returning
- **Testing**: Co-located `.spec.ts` file with 80%+ coverage
- **Helper naming**: `build{Section}Section` pattern for all section builders

## Creating a New Mapper

See:

- **Template**: [../templates/mapper-template.md](../templates/mapper-template.md) - Copy-paste starting point
- **Quickstart Guide**: `specs/001-adf-mapper-consistency/quickstart.md` - Step-by-step instructions
- **Pattern Research**: `specs/001-adf-mapper-consistency/research.md` - Design rationale
- **Data Model**: `specs/001-adf-mapper-consistency/data-model.md` - Detailed patterns

### Quick Start Steps

1. Copy template from `../templates/mapper-template.md`
2. Replace `{ResourceName}` placeholders with your resource name
3. Implement section builders (`build{Section}Section` methods)
4. Add helper methods (formatDate, getStatusColor, getPriorityColor)
5. Create co-located test file with 80%+ coverage
6. Run tests: `npx nx test confluence-client`
7. Integrate with publisher service

## Existing Mappers

- **ADRToADFMapper** (`adr-to-adf.mapper.ts`): Architecture Decision Records → ADF

  - Features: Two-column layouts, table of contents, status badges, evaluation criteria tables
  - Test coverage: 80%+
  - Location: `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`

- **ProductRequirementsToADFMapper** (`product-requirements-to-adf.mapper.ts`): Product Requirements → ADF
  - Features: 12 comprehensive sections, metadata tables, null-safe rendering, workflow/decision point handling
  - Test coverage: 14 comprehensive tests covering all sections
  - Location: `apps/product-initiatives-api/src/product-requirements/mappers/product-requirements-to-adf.mapper.ts`
  - **NOTE**: Lives in app (not lib) due to TypeScript rootDir constraints with monorepo type dependencies

## Best Practices

### 1. Always Validate

Use `ADFValidator` before returning documents. Invalid ADF causes Confluence API failures.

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

### 2. Fail Fast

Throw errors immediately with descriptive messages including node paths for easy debugging.

### 3. Helper Methods

One helper method per major section, named `build{Section}Section`:

```typescript
private buildMetadataSection(builder: ADFBuilder, resource: Resource): void {
  builder.table(t => {
    // Metadata rows
  });
  builder.rule(); // Horizontal separator
}
```

### 4. Color Consistency

Centralize color mapping in helper methods. Never inline color decisions:

```typescript
private getStatusColor(status: string): ADFStatusColor {
  const lower = status.toLowerCase();
  if (lower === 'draft') return 'neutral';
  if (lower === 'approved') return 'green';
  if (lower === 'rejected') return 'red';
  return 'neutral';
}
```

### 5. Null Safety

Always check for null/undefined before accessing nested properties. Provide fallback values:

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
      /* ... */
    });
  });
}

// For optional nested objects
if (resource.overview?.details) {
  builder.paragraph(resource.overview.details);
}
```

### 6. Date Formatting

Single `formatDate()` method using ISO 8601 format (YYYY-MM-DD):

```typescript
private formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
```

### 7. Unique IDs

Generate unique `localId` for status badges using timestamp + random:

```typescript
const localId = `status-${Date.now()}-${Math.random()}`;
```

### 8. Document Structure

Follow consistent structure: Metadata table → Sections → Horizontal rules between major sections:

```typescript
mapToADF(resource: Resource): ADFDoc {
  const builder = new ADFBuilder();

  // 1. Metadata (always first)
  this.buildMetadataSection(builder, resource);

  // 2. Summary (recommended)
  this.buildSummarySection(builder, resource);

  // 3. Detail sections (resource-specific)
  this.buildDetailsSection(builder, resource);

  // 4. Build and validate
  const doc = builder.build();
  this.validate(doc);
  return doc;
}
```

### 9. Table Column Widths

Specify column widths for consistent layout:

- Label columns: `{ colwidth: [50] }` (50px fixed width)
- Content columns: `{ colwidth: [0] }` (auto-width)

### 10. Testing

Co-locate tests with mapper. Test complete resources, minimal resources, and edge cases:

```typescript
describe('ResourceToADFMapper', () => {
  it('should generate valid ADF for complete resource', () => {});
  it('should handle minimal resource with only required fields', () => {});
  it('should handle null/undefined optional fields', () => {});
  it('should handle empty arrays', () => {});
});
```

## Color Scheme Standard

### Status Colors

```typescript
const STATUS_COLORS = {
  draft: 'neutral',
  pending: 'yellow',
  review: 'yellow',
  'under review': 'yellow',
  approved: 'green',
  rejected: 'red',
  superseded: 'purple',
};
```

### Priority Colors

```typescript
const PRIORITY_COLORS = {
  critical: 'red',
  high: 'red',
  medium: 'yellow',
  low: 'green',
};
```

### Panel Background Colors

```typescript
const PANEL_COLORS = {
  info: '#deebff', // Light blue - informational content
  success: '#e3fcef', // Light green - positive outcomes, decisions
  warning: '#fffae6', // Light yellow - warnings, constraints
  error: '#ffebe6', // Light red - problems, risks
};
```

### Table Background Colors

```typescript
const TABLE_COLORS = {
  header: '#deebff', // Light blue - table headers
  metadata: '#e3fcef', // Light green - metadata, decision tables
  problem: '#ffebe6', // Light red - problem statement tables
};
```

## Common Patterns

### Two-Column Layouts

Use for related content side-by-side (benefits/risks, pros/cons):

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

### Status Badges

Use in table cells for visual status indicators:

```typescript
builder.table(t => {
  t.row(r => {
    r.header('Status', { colwidth: [50] });
    r.cell(
      p => {
        const color = this.getStatusColor(resource.status);
        const localId = `status-${Date.now()}-${Math.random()}`;
        p.getNodes().push({
          type: 'status',
          attrs: { text: resource.status, color, localId },
        });
      },
      { colwidth: [0] }
    );
  });
});
```

### Tables with Nested Data

Use for complex tabular data with multiple columns:

```typescript
builder.table(t => {
  // Header row
  t.row(r => {
    r.header('Name', { background: '#deebff' });
    r.header('Status', { background: '#deebff' });
    r.header('Owner', { background: '#deebff' });
  });

  // Data rows
  items.forEach(item => {
    t.row(r => {
      r.cell(item.name || 'Not specified');
      r.cell(item.status || 'Not specified');
      r.cell(item.owner || 'Not specified');
    });
  });
});
```

### Null-Safe Rendering

Use conditional rendering with graceful fallbacks:

```typescript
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

**Solution**: Ensure unique `localId` for each status badge:

```typescript
const localId = `status-${Date.now()}-${Math.random()}`;
```

### Issue: "Content not editable in Confluence"

**Cause**: Using unsupported ADF node types or invalid structure

**Solution**:

- Only use supported node types from ADFBuilder
- Validate all generated ADF with `ADFValidator`
- Avoid manual JSON construction (use `ADFBuilder`)

### Issue: "Tests failing with 'Cannot read property of undefined'"

**Cause**: Not handling null/undefined optional fields

**Solution**: Always use null-safe access patterns:

```typescript
// Before: resource.items.forEach(...)
// After:
const items = resource.items || [];
items.forEach(...);
```

## References

- **ADFBuilder API**: `../adf/adf.builder.ts` - Fluent API for ADF construction
- **ADF Types**: `../adf/types.ts` - TypeScript types for ADF nodes
- **ADFValidator**: `../adf/adf.validator.ts` - ADF validation service
- **Mapper Template**: `../templates/mapper-template.md` - Copy-paste starting point
- **Pattern Research**: `specs/001-adf-mapper-consistency/research.md` - Design decisions
- **Data Model**: `specs/001-adf-mapper-consistency/data-model.md` - Detailed patterns
- **Quickstart Guide**: `specs/001-adf-mapper-consistency/quickstart.md` - Step-by-step tutorial
- **Constitution**: `.specify/memory/constitution.md` - Principle VII (Confluence Publishing)

## Maintenance

When adding a new mapper:

1. Follow the template and quickstart guide
2. Achieve 80%+ test coverage
3. Update this README with a link to the new mapper
4. Add the mapper to the "Existing Mappers" section above
5. Ensure all tests pass: `npx nx test confluence-client`
