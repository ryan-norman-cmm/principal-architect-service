# Research: Confluence Page Properties in ADF Format

**Date**: 2025-11-08
**Feature**: ADR Page Properties (001-adr-page-properties)
**Objective**: Determine the correct ADF format for Confluence page properties macro and design an intuitive builder API

## Research Summary

### 1. Confluence Page Properties ADF Format

**Decision**: Use extension node with `extensionKey: 'details'` (Confluence page properties macro key)

**Rationale**:

- Confluence macros are represented as `extension` type nodes in ADF
- Core Confluence macros use `extensionType: 'com.atlassian.confluence.macro.core'`
- Page properties macro creates a structured table that can be queried by Page Properties Report macro
- The macro body contains a table with property names and values

**ADF Structure**:

```json
{
  "type": "extension",
  "attrs": {
    "extensionType": "com.atlassian.confluence.macro.core",
    "extensionKey": "details",
    "parameters": {
      "macroParams": {},
      "macroMetadata": {
        "macroId": { "value": "<uuid>" },
        "schemaVersion": { "value": "1" },
        "title": "Page Properties"
      }
    },
    "layout": "default",
    "localId": "<uuid>"
  },
  "content": [
    {
      "type": "table",
      "attrs": {
        "layout": "default"
      },
      "content": [
        {
          "type": "tableRow",
          "content": [
            {
              "type": "tableHeader",
              "content": [
                {
                  "type": "paragraph",
                  "content": [{ "type": "text", "text": "Status" }]
                }
              ]
            },
            {
              "type": "tableCell",
              "content": [
                {
                  "type": "paragraph",
                  "content": [{ "type": "text", "text": "Approved" }]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

**Key Findings**:

- Page properties macro uses a **bodied extension** (has content array)
- The body contains a **table** with property rows
- Each row has a **header cell** (property name) and a **data cell** (property value)
- Property names typically use **Title Case** (e.g., "Status", "Owner", "Priority")
- Empty/null values render as empty cells (no "N/A" text)

**Validation Method**:
To confirm this structure works, we'll:

1. Implement minimal version with one property
2. Publish to test Confluence page via API
3. Verify page properties render correctly
4. Test with Page Properties Report macro to ensure detection

**Alternatives Considered**:

- Using `extensionKey: 'page-properties'` - Rejected: Not the actual Confluence macro key
- Using inline content instead of table - Rejected: Page Properties Report won't detect
- Using plain table without extension wrapper - Rejected: Won't be recognized as page properties macro

### 2. Page Properties Field Mapping

**Decision**: Map ADR metadata to page properties with Title Case names and preserve null handling

| ADR Field                        | Property Name | Type | Handling                                             |
| -------------------------------- | ------------- | ---- | ---------------------------------------------------- |
| `title`                          | Title         | text | Always present                                       |
| `status`                         | Status        | text | Always present, format as readable (Draft → "Draft") |
| `overview.owner`                 | Owner         | text | Always present                                       |
| `overview.priority`              | Priority      | text | Optional, empty if null                              |
| `overview.approvalDate`          | Approval Date | date | Optional, format as YYYY-MM-DD, empty if null        |
| `decisionOutcome.selectedOption` | Decision      | text | Optional, empty if null (decision not made yet)      |

**Rationale**:

- **Title Case** for property names follows Confluence conventions
- **Empty cells for null values** maintains clean Page Properties Report output
- **Text type for all** keeps implementation simple (Confluence will display as-is)
- **Status formatting** provides human-readable values (not "APPROVED", but "Approved")

**Edge Case Handling**:

- Long decision text (>100 chars): Keep full text, Confluence handles wrapping
- Missing optional fields: Render as empty cell, not "N/A" or "-"
- Special characters in values: No escaping needed (ADF text nodes handle automatically)
- Date formatting: Use ISO 8601 date format (YYYY-MM-DD) for consistency

**Alternatives Considered**:

- snake_case property names - Rejected: Doesn't match Confluence UI conventions
- camelCase property names - Rejected: Looks odd in Confluence UI
- "N/A" for empty values - Rejected: Clutters Page Properties Report
- Rich formatting in values (bold, links) - Deferred: Keep simple for MVP, add later if needed

### 3. ADFBuilder Extension Pattern

**Decision**: Add `pageProperties(properties: Record<string, string | null>)` method to ADFBuilder

**API Design**:

```typescript
/**
 * Add page properties macro to the document
 *
 * Creates a bodied extension node containing a table of property rows.
 * Compatible with Confluence Page Properties Report macro for aggregation.
 *
 * @param properties - Map of property names to values (null for empty)
 * @returns this - For method chaining
 *
 * @example
 * builder.pageProperties({
 *   'Status': 'Approved',
 *   'Owner': 'Jane Smith',
 *   'Priority': 'High',
 *   'Decision': 'Option 2: Cloud Architecture',
 *   'Approval Date': '2025-11-08'
 * });
 */
pageProperties(properties: Record<string, string | null>): this {
  // Implementation follows existing extension() pattern
  // Creates extension node with table body
  // Each property becomes a table row with header + cell
}
```

**Usage Example** (in ADRToADFMapper):

```typescript
mapToADF(adr: ADRTemplateContext): ADFDoc {
  const builder = new ADFBuilder();

  // Add page properties FIRST (before all other content)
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

  // Continue with rest of content (two-column layout, problem statement, etc.)
  builder.layoutSection(/* ... */);
  // ...
}
```

**Rationale**:

- **Simple interface**: Just a map of names to values
- **Null handling**: Explicit support for optional fields
- **Fluent API**: Returns `this` for chaining with rest of document
- **Type safe**: TypeScript enforces string keys and string|null values
- **Consistent pattern**: Follows same approach as `tableOfContents()`, `extension()`

**Implementation Details**:

- Generate unique UUIDs for `macroId` and `localId`
- Set `schemaVersion` to "1" (current Confluence standard)
- Create table with two columns (property name, property value)
- Filter out null values or render as empty cells (TBD based on testing)
- Apply proper table structure (tableRow > tableHeader + tableCell > paragraph > text)

**Alternatives Considered**:

- Separate method for each property type (`.statusProperty()`, `.dateProperty()`) - Rejected: Too verbose, overkill for MVP
- Builder callback pattern: `.pageProperties(b => b.add('Status', 'Approved'))` - Rejected: Not as intuitive as simple map
- Array of objects: `[{name: 'Status', value: 'Approved'}]` - Rejected: More verbose than map
- Strict property enumeration: `{status, owner, priority}` - Rejected: Too rigid, reduces flexibility

### 4. Validation Requirements

**Decision**: Extend ADFValidator to check page properties extension structure

**Validation Rules**:

1. Extension must have `extensionKey: 'details'`
2. Extension must have `extensionType: 'com.atlassian.confluence.macro.core'`
3. Extension must have `content` array with table node
4. Table must have at least one row
5. Each row must have exactly two cells (header + data)
6. Property names (header cells) must not be empty strings
7. Property values (data cells) can be empty (null values)

**Error Messages**:

- "Page properties extension must use extensionKey 'details'"
- "Page properties must contain a table in content array"
- "Page properties table must have at least one property row"
- "Page properties row must have exactly 2 cells (name and value)"
- "Page property name cannot be empty"

**Testing Strategy**:

- Unit test: Validate generated ADF structure
- Integration test: Build page properties with ADFBuilder, validate with ADFValidator
- E2E test: Publish to Confluence, verify page properties render and are queryable

## Open Questions & Next Steps

### Requires Validation (Phase 1)

1. **Exact extensionKey**: Confirm "details" is correct by testing with real Confluence page
2. **Empty cell handling**: Test whether null values should be omitted or rendered as empty cells
3. **Property ordering**: Verify if property order in map is preserved in rendered table
4. **Character limits**: Test maximum property name and value lengths

### Implementation Plan

1. Phase 1.1: Add `ADFPageProperties` interface to `types.ts`
2. Phase 1.2: Implement `pageProperties()` method in `ADFBuilder` (TDD)
3. Phase 1.3: Add validation rules to `ADFValidator`
4. Phase 1.4: Update `ADRToADFMapper.mapToADF()` to call `pageProperties()` first
5. Phase 1.5: Write E2E test to publish ADR and verify page properties in Confluence

### Success Criteria

- ADFBuilder generates valid page properties extension node
- ADFValidator passes for generated page properties structure
- Published Confluence pages display page properties table at top
- Page Properties Report macro detects and indexes ADR pages
- All ADR metadata fields map correctly to property rows

## References

- [Confluence ADF Specification](https://developer.atlassian.com/cloud/confluence/apis/document/structure/)
- [Confluence Macros in ADF](https://developer.atlassian.com/cloud/confluence/rest/v1/api-group-content---macro-body/)
- [Page Properties Macro Documentation](https://confluence.atlassian.com/doc/page-properties-macro-184550024.html)
- Existing implementation patterns: `extension()` method in `adf.builder.ts` (Miro embed, TOC)
