# API Contracts

**Feature**: 001-miro-diagram-embed
**Date**: 2025-11-07

## Overview

This feature does not introduce new API endpoints or external API contracts. It extends internal ADF generation logic within the existing ADR publishing flow.

## Internal Contracts

### ADRToADFMapper Interface

**Method Signature** (new private method):

```typescript
private renderDiagramWithMiroEmbed(
  diagram: ADROptionDiagram,
  builder: ADFBuilder
): void
```

**Input**:

- `diagram`: ADROptionDiagram interface with optional miroLink field
- `builder`: ADFBuilder instance for fluent ADF construction

**Output**: None (void) - modifies builder state

**Behavior**:

1. If diagram.miroLink is present → generate expand component with Miro embed
2. If diagram.miroLink is absent → delegate to existing renderSingleDiagram()
3. Handle missing title with "Diagram" default
4. Handle missing description by omitting description paragraph

**Error Handling**:

- No exceptions thrown for missing optional fields
- Graceful fallback to Mermaid rendering if miroLink absent
- ADF validation errors surface at mapper.mapToADF() level (existing pattern)

### ADFBuilder Extensions

**Expand Method**:

```typescript
expand(
  title: string,
  builder: (b: ADFBuilder) => void
): ADFBuilder
```

**Extension Method**:

```typescript
extension(
  config: {
    extensionKey: string;
    extensionType: string;
    parameters: ExtensionParameters;
    layout?: 'default' | 'wide' | 'full-width';
    localId?: string;
  }
): ADFBuilder
```

**Helper Type**:

```typescript
interface ExtensionParameters {
  macroParams: Record<string, { value: string }>;
  macroMetadata: {
    schemaVersion: { value: string };
    placeholder?: Array<{ type: string; data: { url: string } }>;
    title: string;
    macroId: { value: string };
  };
}
```

## ADF Contract (Output Structure)

The mapper generates ADF nodes conforming to Atlassian's Document Format specification:

### Expand Node Contract

```typescript
interface ADFExpandNode {
  type: 'expand';
  attrs: {
    title: string; // Required, non-empty
  };
  content: ADFNode[]; // Array of child nodes
}
```

**Validation Rules**:

- `attrs.title` must be non-empty string
- `content` must be valid ADFNode array (can be empty)

### Extension Node Contract

```typescript
interface ADFExtensionNode {
  type: 'extension';
  attrs: {
    extensionKey: string; // Must be 'miro-macro-resizing' for Miro
    extensionType: string; // Must be 'com.atlassian.confluence.macro.core'
    parameters: {
      macroParams: {
        accessLink: { value: string }; // Miro embed URL
      };
      macroMetadata: {
        schemaVersion: { value: string }; // "1"
        placeholder: Array<{
          type: string; // "icon"
          data: { url: string }; // Miro icon URL
        }>;
        title: string; // "Miro"
        macroId: { value: string }; // UUID v4
      };
    };
    layout: 'default' | 'wide' | 'full-width';
    localId: string; // UUID v4, unique per node
  };
}
```

**Validation Rules**:

- All string fields must be non-null
- macroId and localId must be valid UUIDs
- accessLink.value must be a complete Miro embed URL (validation delegated to Confluence)

## Confluence API Contract (Unchanged)

This feature uses the existing Confluence update page endpoint:

**Endpoint**: `PUT /rest/api/content/{pageId}`

**Headers**:

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body**:

```json
{
  "version": {
    "number": <current_version + 1>
  },
  "type": "page",
  "title": "<preserved_title>",
  "body": {
    "atlas_doc_format": {
      "value": "<stringified_ADF_JSON>",
      "representation": "atlas_doc_format"
    }
  }
}
```

**Response**: Standard Confluence page response with updated content

**No Changes**: Miro diagram feature doesn't alter API contract - only the ADF payload structure changes

## Testing Contracts

### Unit Test Interface

Tests verify mapper behavior through:

**Input**: ADRTemplateContext with varying diagram configurations
**Output**: Valid ADF JSON structure
**Assertions**:

- ADF structure matches expected node types
- UUID uniqueness verified
- Styling attributes correct
- Fallback behavior works as expected

### Integration Test Interface

Tests verify end-to-end publishing:

**Input**: Complete ADR document with Miro diagrams
**Output**: Confluence API success response
**Assertions**:

- API returns 200 status
- Published page contains Miro embeds
- Expand components render correctly in Confluence UI

## Summary

**No New Public APIs**: Internal mapper extension only
**No Database Contracts**: Read-only data transformation
**ADF Output Contract**: Well-defined expand and extension node structures
**Backward Compatible**: Optional fields with fallback logic
