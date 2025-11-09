# Quickstart: Using Page Properties in ADF Documents

**Feature**: 001-adr-page-properties
**Date**: 2025-11-08
**Audience**: Developers working with Confluence ADF publishing

## Overview

This guide shows how to add page properties to Confluence pages using the ADFBuilder. Page properties enable Confluence's Page Properties Report macro to aggregate and filter pages by metadata fields.

## Basic Usage

### 1. Add Page Properties to a Document

```typescript
import { ADFBuilder } from '@product-initiatives-api/confluence-client';

const builder = new ADFBuilder();

// Add page properties at the top of the document
builder.pageProperties({
  Status: 'Approved',
  Owner: 'Jane Smith',
  Priority: 'High',
  Decision: 'Option 2: Cloud Architecture',
  'Approval Date': '2025-11-08',
});

// Continue building rest of document
builder.heading(1, 'My Document');
builder.paragraph('Document content...');

const doc = builder.build();
```

**Key Points**:

- Always call `pageProperties()` **first** (before other content)
- Property names use **Title Case** by convention
- Property values are strings or `null`
- Null values render as empty cells in Confluence

### 2. Handling Optional Properties

```typescript
builder.pageProperties({
  Status: status, // Required field
  Owner: owner, // Required field
  Priority: priority || null, // Optional - null if missing
  'Approval Date': approvalDate ? formatDate(approvalDate) : null, // Optional
  Decision: decision?.selectedOption || null, // Optional - may not exist yet
});
```

**Pattern**:

- Use `|| null` for optional primitive values
- Use `?.` optional chaining for nested optional values
- Use ternary `? :` for conditional formatting

### 3. Integration with ADRToADFMapper

**File**: `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`

```typescript
export class ADRToADFMapper {
  mapToADF(adr: ADRTemplateContext): ADFDoc {
    const builder = new ADFBuilder();

    // ADD: Page properties section (FIRST)
    builder.pageProperties({
      Title: adr.title,
      Status: this.formatStatus(adr.status),
      Owner: adr.overview.owner,
      Priority: adr.overview.priority || null,
      'Approval Date': this.formatApprovalDate(adr),
      Decision: adr.decisionOutcome?.selectedOption || null,
    });

    // Existing content continues...
    builder.layoutSection(section => {
      // Metadata table, TOC, etc.
    });

    // Build and validate
    const doc = builder.build();
    const validation = this.validator.validate(doc);
    if (!validation.valid) {
      throw new Error(
        `Invalid ADF: ${validation.errors.map(e => e.message).join(', ')}`
      );
    }

    return doc;
  }

  private formatStatus(status: ADRStatus): string {
    const statusMap: Record<ADRStatus, string> = {
      [ADRStatus.DRAFT]: 'Draft',
      [ADRStatus.UNDER_REVIEW]: 'Under Review',
      [ADRStatus.APPROVED]: 'Approved',
      [ADRStatus.REJECTED]: 'Rejected',
      [ADRStatus.SUPERSEDED]: 'Superseded',
    };
    return statusMap[status] || status;
  }

  private formatApprovalDate(adr: ADRTemplateContext): string | null {
    const extendedOverview = adr.overview as unknown as ExtendedOverview;
    if (!extendedOverview.approvalDate) return null;

    const date = new Date(extendedOverview.approvalDate);
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  }
}
```

## Common Patterns

### Date Formatting

```typescript
function formatDate(date: Date | string): string {
  if (typeof date === 'string') {
    return new Date(date).toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
}

builder.pageProperties({
  'Due Date': formatDate(dueDate),
  'Approval Date': formatDate(approvalDate),
});
```

**Format**: ISO 8601 date (YYYY-MM-DD)

### Status Badges (Future Enhancement)

Currently page properties render as plain text. Future versions may support status badges:

```typescript
// Future API (not yet implemented)
builder.pageProperties({
  Status: { type: 'status', text: 'Approved', color: 'green' },
  Priority: { type: 'status', text: 'High', color: 'red' },
});
```

For now, use plain text values.

### Property Naming Conventions

**Recommended** (Title Case):

- `'Status'` ✓
- `'Owner'` ✓
- `'Approval Date'` ✓
- `'Decision Outcome'` ✓

**Not Recommended**:

- `'status'` (lowercase) ✗
- `'OWNER'` (all caps) ✗
- `'approval_date'` (snake_case) ✗
- `'approvalDate'` (camelCase) ✗

Confluence UI displays property names as-is, so Title Case provides the best readability.

## Testing

### Unit Test Example

```typescript
describe('ADFBuilder.pageProperties()', () => {
  it('should generate valid page properties extension node', () => {
    const builder = new ADFBuilder();

    builder.pageProperties({
      Status: 'Approved',
      Owner: 'Jane Smith',
      Priority: 'High',
    });

    const doc = builder.build();

    // Verify structure
    expect(doc.content).toHaveLength(1);
    const extension = doc.content[0];

    expect(extension.type).toBe('extension');
    expect(extension.attrs.extensionKey).toBe('details');
    expect(extension.attrs.extensionType).toBe(
      'com.atlassian.confluence.macro.core'
    );

    // Verify table content
    const table = extension.content[0];
    expect(table.type).toBe('table');
    expect(table.content).toHaveLength(3); // 3 properties

    // Verify first row
    const firstRow = table.content[0];
    const headerCell = firstRow.content[0];
    const dataCell = firstRow.content[1];

    expect(headerCell.type).toBe('tableHeader');
    expect(headerCell.content[0].content[0].text).toBe('Status');

    expect(dataCell.type).toBe('tableCell');
    expect(dataCell.content[0].content[0].text).toBe('Approved');
  });

  it('should handle null values as empty cells', () => {
    const builder = new ADFBuilder();

    builder.pageProperties({
      Status: 'Draft',
      Decision: null, // No decision yet
    });

    const doc = builder.build();
    const table = doc.content[0].content[0];
    const secondRow = table.content[1];
    const dataCell = secondRow.content[1];

    // Empty paragraph for null value
    expect(dataCell.content[0].content).toEqual([]);
  });
});
```

### Integration Test Example

```typescript
describe('ADRToADFMapper with page properties', () => {
  it('should add page properties before other content', () => {
    const adr: ADRTemplateContext = {
      title: 'Test ADR',
      status: ADRStatus.APPROVED,
      overview: {
        owner: 'Test Owner',
        priority: 'High',
        // ... other fields
      },
      decisionOutcome: {
        selectedOption: 'Option 1',
        // ... other fields
      },
      // ... other sections
    };

    const mapper = new ADRToADFMapper();
    const doc = mapper.mapToADF(adr);

    // First node should be page properties extension
    expect(doc.content[0].type).toBe('extension');
    expect(doc.content[0].attrs.extensionKey).toBe('details');

    // Second node should be layout section (existing content)
    expect(doc.content[1].type).toBe('layoutSection');
  });
});
```

### E2E Test Example

```typescript
describe('ADR publishing with page properties (E2E)', () => {
  it('should publish ADR with page properties to Confluence', async () => {
    // 1. Create test ADR
    const adr = await createTestADR({
      title: 'E2E Test ADR',
      status: ADRStatus.APPROVED,
      overview: { owner: 'E2E Test', priority: 'High' },
      decisionOutcome: { selectedOption: 'Option 1' },
    });

    // 2. Publish to Confluence
    const result = await adrPublisher.publish(adr);
    expect(result.success).toBe(true);

    // 3. Verify page properties in Confluence
    // (Requires Confluence API access or browser automation)
    const page = await confluenceService.getPage(result.pageId);

    // Check ADF contains page properties extension
    const adfContent = page.body.atlas_doc_format.value;
    const parsedADF = JSON.parse(adfContent);

    expect(parsedADF.content[0].type).toBe('extension');
    expect(parsedADF.content[0].attrs.extensionKey).toBe('details');
  });
});
```

## Verifying in Confluence

### 1. View Published Page

After publishing an ADR with page properties:

1. Open the Confluence page in browser
2. Page properties should appear as a **table at the top**
3. Table has two columns: property name (left) and value (right)
4. Empty properties show blank cells (not "N/A")

### 2. Create Page Properties Report

To aggregate multiple ADRs:

1. Create a new Confluence page
2. Insert **Page Properties Report** macro
3. Configure filter (e.g., show only "Status=Approved")
4. Report displays all ADR pages with their properties in a table

Example macro configuration:

```
CQL: type=page AND space=ADR
Columns: Title, Status, Owner, Priority, Decision
Filter: Status = "Approved"
```

### 3. Troubleshooting

**Problem**: Page properties don't appear

- Check ADF structure: Extension must have `extensionKey: 'details'`
- Verify extension is first node in document content
- Validate table structure (2 columns per row)

**Problem**: Page Properties Report doesn't detect page

- Ensure extension uses `extensionType: 'com.atlassian.confluence.macro.core'`
- Verify property names match exactly in report filter
- Re-index Confluence page (Edit > Save without changes)

**Problem**: Property values truncated

- Long values (>100 chars) may wrap in UI
- No hard limit, but keep values concise for readability
- Consider abbreviating or using links for long text

## API Reference

### ADFBuilder.pageProperties()

```typescript
pageProperties(properties: Record<string, string | null>): this
```

**Parameters**:

- `properties`: Map of property names (Title Case strings) to values (strings or null)

**Returns**: `this` for method chaining

**Throws**: None (errors caught during validation)

**Example**:

```typescript
builder.pageProperties({
  Status: 'Approved',
  Owner: 'Jane Smith',
  Priority: null,
});
```

**Notes**:

- Call before other content (page properties appear at top)
- Property order preserved as defined
- Null values render as empty cells
- Generates unique UUIDs for macro ID and local ID

## Next Steps

1. **Implement**: Follow TDD approach in tasks.md
2. **Test**: Write unit tests before implementation
3. **Validate**: Use ADFValidator to ensure correct structure
4. **Publish**: Test with real Confluence instance
5. **Report**: Verify Page Properties Report macro detection

## Additional Resources

- [Confluence Page Properties Macro](https://confluence.atlassian.com/doc/page-properties-macro-184550024.html)
- [Confluence Page Properties Report Macro](https://confluence.atlassian.com/doc/page-properties-report-macro-186089616.html)
- [ADF Specification](https://developer.atlassian.com/cloud/confluence/apis/document/structure/)
- [ADFBuilder Documentation](../../libs/confluence-client/README.md)
