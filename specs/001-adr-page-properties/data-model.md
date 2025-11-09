# Data Model: ADR Page Properties

**Feature**: 001-adr-page-properties
**Date**: 2025-11-08
**Status**: Design Phase

## Overview

This feature doesn't introduce new database entities or data storage. Instead, it defines new TypeScript interfaces for representing page properties in ADF (Atlassian Document Format) and extends existing ADFBuilder with a new method.

## ADF Type Definitions

### ADFPageProperties Interface

**File**: `libs/confluence-client/src/lib/adf/types.ts`

```typescript
/**
 * Page Properties macro as a bodied extension node
 * Creates a queryable property table for Confluence Page Properties Report
 *
 * @see https://confluence.atlassian.com/doc/page-properties-macro-184550024.html
 */
export interface ADFPageProperties {
  type: 'extension';
  attrs: {
    extensionType: 'com.atlassian.confluence.macro.core';
    extensionKey: 'details'; // Page properties macro key
    parameters: {
      macroParams: Record<string, never>; // Empty for page properties
      macroMetadata: {
        macroId: { value: string }; // Unique UUID per macro instance
        schemaVersion: { value: '1' }; // Current Confluence schema version
        title: 'Page Properties'; // Display name
      };
    };
    layout: 'default';
    localId: string; // Unique UUID per ADF node
  };
  content: ADFTable[]; // Contains single table with property rows
}
```

**Rationale**:

- Follows existing extension node pattern (Miro, TOC)
- Explicit `extensionKey: 'details'` identifies page properties macro
- `content` array contains table with property rows
- Metadata structure matches Confluence requirements

### PagePropertyField Type

**File**: `libs/confluence-client/src/lib/adf/types.ts`

```typescript
/**
 * Single property field for page properties macro
 */
export interface PagePropertyField {
  /** Display name of the property (e.g., "Status", "Owner") */
  name: string;
  /** Value of the property, null for empty/missing values */
  value: string | null;
}
```

**Rationale**:

- Simple key-value pair structure
- Explicit null support for optional properties
- No type field needed (all rendered as text in MVP)

### PagePropertiesConfig Type

**File**: `libs/confluence-client/src/lib/adf/adf.builder.ts`

```typescript
/**
 * Configuration for page properties macro
 * Map of property names to values
 */
export type PagePropertiesConfig = Record<string, string | null>;
```

**Rationale**:

- Most intuitive API for users: simple object literal
- TypeScript Record ensures string keys
- Null values explicitly supported for optional properties

## ADFBuilder Method Signature

### pageProperties() Method

**File**: `libs/confluence-client/src/lib/adf/adf.builder.ts`

```typescript
/**
 * Add page properties macro to the document
 *
 * Creates a bodied extension node containing a table of property rows.
 * Compatible with Confluence Page Properties Report macro for aggregation.
 *
 * Property values:
 * - null or empty string: Renders as empty cell
 * - Property names use Title Case by convention
 * - Order of properties is preserved as defined
 *
 * @param properties - Map of property names to values
 * @returns this - For method chaining
 *
 * @example
 * builder.pageProperties({
 *   'Status': 'Approved',
 *   'Owner': 'Jane Smith',
 *   'Priority': 'High',
 *   'Decision': null, // Renders as empty
 *   'Approval Date': '2025-11-08'
 * });
 */
pageProperties(properties: PagePropertiesConfig): this
```

**Implementation Pseudocode**:

```typescript
pageProperties(properties: PagePropertiesConfig): this {
  // 1. Generate unique IDs
  const macroId = crypto.randomUUID();
  const localId = crypto.randomUUID();

  // 2. Build table rows for each property
  const tableRows: ADFTableRow[] = Object.entries(properties).map(
    ([name, value]) => ({
      type: 'tableRow',
      content: [
        // Header cell: property name
        {
          type: 'tableHeader',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: name }],
            },
          ],
        },
        // Data cell: property value (empty if null)
        {
          type: 'tableCell',
          content: [
            {
              type: 'paragraph',
              content: value
                ? [{ type: 'text', text: value }]
                : [], // Empty paragraph for null
            },
          ],
        },
      ],
    })
  );

  // 3. Create table node
  const table: ADFTable = {
    type: 'table',
    attrs: { layout: 'default' },
    content: tableRows,
  };

  // 4. Create extension node with table body
  const extension: ADFPageProperties = {
    type: 'extension',
    attrs: {
      extensionType: 'com.atlassian.confluence.macro.core',
      extensionKey: 'details',
      parameters: {
        macroParams: {},
        macroMetadata: {
          macroId: { value: macroId },
          schemaVersion: { value: '1' },
          title: 'Page Properties',
        },
      },
      layout: 'default',
      localId,
    },
    content: [table],
  };

  // 5. Add to document content
  this.content.push(extension as BlockNode);
  return this;
}
```

## ADR Metadata Mapping

### Mapping Table

| ADR Field Path                   | Property Name | Value Transformation                                         | Optional |
| -------------------------------- | ------------- | ------------------------------------------------------------ | -------- |
| `title`                          | Title         | Use as-is                                                    | No       |
| `status`                         | Status        | `formatStatus()` → "Draft", "Under Review", "Approved", etc. | No       |
| `overview.owner`                 | Owner         | Use as-is                                                    | No       |
| `overview.priority`              | Priority      | Use as-is, null if missing                                   | Yes      |
| `overview.approvalDate`          | Approval Date | `formatDate()` → YYYY-MM-DD, null if missing                 | Yes      |
| `decisionOutcome.selectedOption` | Decision      | Use as-is, null if no decision yet                           | Yes      |

### Transformation Functions

**In ADRToADFMapper**:

```typescript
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

private formatDate(date: Date | string): string {
  if (typeof date === 'string') {
    return new Date(date).toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
}
```

## ADRToADFMapper Integration

### Updated Document Structure

```typescript
mapToADF(adr: ADRTemplateContext): ADFDoc {
  const builder = new ADFBuilder();

  // *** NEW: Add page properties FIRST ***
  builder.pageProperties({
    'Title': adr.title,
    'Status': this.formatStatus(adr.status),
    'Owner': adr.overview.owner,
    'Priority': adr.overview.priority || null,
    'Approval Date': adr.overview.approvalDate
      ? this.formatDate(adr.overview.approvalDate)
      : null,
    'Decision': adr.decisionOutcome?.selectedOption || null,
  });

  // Existing content (two-column layout, metadata table, etc.)
  builder.layoutSection(section => {
    section.column(col => {
      this.addMetadataTableToBuilder(adr, col);
    }, 66.66);
    section.column(col => {
      col.panel('info', p => p.paragraph(b => b.bold('On This Page')));
      col.tableOfContents();
    }, 33.33);
  });

  // ... rest of document (problem statement, options, etc.)
}
```

**Key Change**: Page properties added as **first element** before all other content, ensuring it appears at the top of the rendered Confluence page.

## Validation Rules

### ADFValidator Extensions

**File**: `libs/confluence-client/src/lib/adf/adf.validator.ts`

New validation method:

```typescript
private validatePageProperties(node: ADFPageProperties, path: string): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validate extension attributes
  if (node.attrs.extensionKey !== 'details') {
    errors.push({
      path,
      message: 'Page properties must use extensionKey "details"',
    });
  }

  if (node.attrs.extensionType !== 'com.atlassian.confluence.macro.core') {
    errors.push({
      path,
      message: 'Page properties must use extensionType "com.atlassian.confluence.macro.core"',
    });
  }

  // Validate content (must have table)
  if (!node.content || node.content.length === 0) {
    errors.push({
      path: `${path}.content`,
      message: 'Page properties must contain a table',
    });
    return errors;
  }

  const table = node.content[0];
  if (table.type !== 'table') {
    errors.push({
      path: `${path}.content[0]`,
      message: 'Page properties content must be a table',
    });
    return errors;
  }

  // Validate table has rows
  if (!table.content || table.content.length === 0) {
    errors.push({
      path: `${path}.content[0].content`,
      message: 'Page properties table must have at least one row',
    });
  }

  // Validate each row has 2 cells (header + data)
  table.content.forEach((row, rowIndex) => {
    if (row.content.length !== 2) {
      errors.push({
        path: `${path}.content[0].content[${rowIndex}]`,
        message: 'Page property row must have exactly 2 cells (name and value)',
      });
    }

    // Validate property name (header) not empty
    const headerCell = row.content[0];
    if (headerCell.type === 'tableHeader') {
      const paragraph = headerCell.content?.[0];
      const textNode = paragraph?.content?.[0];
      if (!textNode || textNode.type !== 'text' || !textNode.text.trim()) {
        errors.push({
          path: `${path}.content[0].content[${rowIndex}].content[0]`,
          message: 'Page property name cannot be empty',
        });
      }
    }
  });

  return errors;
}
```

## Summary

This data model defines:

1. **TypeScript Interfaces**: `ADFPageProperties`, `PagePropertyField`, `PagePropertiesConfig`
2. **Builder Method**: `pageProperties(properties)` with intuitive Record<string, string|null> API
3. **ADR Mapping**: Clear transformation from ADR metadata to page properties
4. **Validation**: Comprehensive rules ensuring correct ADF structure

**No Database Changes**: This feature is purely presentation layer, affecting only ADF document generation.

**Next Step**: Implement these interfaces and methods following TDD approach in Phase 2 (tasks.md).
