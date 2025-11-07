# Data Model: Miro Diagram Embedding

**Feature**: 001-miro-diagram-embed
**Date**: 2025-11-07

## Overview

This feature extends existing ADR models to support Miro diagram embeds. No new entities or database tables are required - only interface extensions.

## Entity Changes

### ADROptionDiagram (Extension)

**Location**: `libs/architecture-decision-records-models/src/lib/adr-option-diagram.interface.ts`

**Purpose**: Add Miro embed URL field to support inline diagram viewing

**Current Structure** (inferred from mapper usage):

```typescript
export interface ADROptionDiagram {
  title: string;
  description: string;
  mermaidSyntax: string;
  miroLink?: string; // External link to Miro board
}
```

**Extended Structure**:

```typescript
export interface ADROptionDiagram {
  title: string;
  description: string;
  mermaidSyntax: string;
  miroLink?: string; // External link to Miro board (opens in new tab)
  miroLink?: string; // NEW: Miro embed URL for inline viewing
}
```

**Field Details**:

| Field         | Type   | Required | Description                                | Validation                      |
| ------------- | ------ | -------- | ------------------------------------------ | ------------------------------- |
| title         | string | Yes      | Diagram title shown in expand header       | Non-empty string                |
| description   | string | Yes      | Diagram description shown below embed      | Can be empty string             |
| mermaidSyntax | string | Yes      | Fallback Mermaid diagram code              | Valid Mermaid syntax            |
| miroLink      | string | No       | External URL to open Miro board in new tab | Valid URL format                |
| miroLink      | string | No       | Miro embed URL for inline macro rendering  | Valid Miro embed URL with token |

**State Transitions**: N/A (read-only data structure)

**Relationships**:

- Parent: `ADROption.diagrams[]` (array of diagrams per option)
- Used by: `ADRToADFMapper.renderDiagramWithMiroEmbed()`

### ADF Types (New Structures)

**Location**: `libs/confluence-client/src/lib/adf/types.ts`

**Purpose**: Type-safe definitions for expand and extension nodes

**ADFExpand** (verify existence or add):

```typescript
export interface ADFExpand extends ADFNode {
  type: 'expand';
  attrs: {
    title: string;
  };
  content?: ADFNode[];
}
```

**ADFExtension** (verify existence or add):

```typescript
export interface ADFExtension extends ADFNode {
  type: 'extension';
  attrs: {
    extensionKey: string; // MUST be 'miro-macro-resizing' for Miro embeds
    extensionType: string; // MUST be 'com.atlassian.confluence.macro.core' for Miro
    parameters: {
      macroParams: {
        [key: string]: { value: string };
      };
      macroMetadata: {
        schemaVersion: { value: string };
        placeholder?: Array<{
          type: string;
          data: { url: string };
        }>;
        title: string;
        macroId: { value: string };
      };
    };
    layout: 'default' | 'wide' | 'full-width';
    localId: string;
  };
}
```

**Critical Note**: The Miro embed uses Confluence's native Miro macro via the extension node. This is NOT a generic embedCard - it's a specific macro invocation that requires exact extensionKey and extensionType values.

**MiroExtensionConfig** (helper type):

```typescript
export interface MiroExtensionConfig {
  embedUrl: string; // Full Miro embed URL
  macroId: string; // UUID for macro instance
  localId: string; // UUID for node instance
}
```

## Data Flow

### Diagram Rendering Flow

```
ADRTemplateContext (from storage)
  ↓
ADRToADFMapper.buildOptionsSection()
  ↓
For each ADROption:
  ↓
ADRToADFMapper.renderDiagrams()
  ↓
For each ADROptionDiagram:
  ↓
Check diagram.miroLink?
  ├─ Yes → ADRToADFMapper.renderDiagramWithMiroEmbed()
  │          ↓
  │       ADFBuilder.expand(title)
  │          ↓
  │       ADFBuilder.extension(miroConfig)
  │          ↓
  │       ADFBuilder.paragraph(styledDescription)
  │
  └─ No → ADRToADFMapper.renderSingleDiagram() [existing Mermaid rendering]
```

### ADF Structure Output

```json
{
  "type": "expand",
  "attrs": {
    "title": "Diagram: User Authentication Flow"
  },
  "content": [
    {
      "type": "extension",
      "attrs": {
        "extensionKey": "miro-macro-resizing",
        "extensionType": "com.atlassian.confluence.macro.core",
        "parameters": {
          "macroParams": {
            "accessLink": {
              "value": "https://miro.com/app/live-embed/..."
            }
          },
          "macroMetadata": {
            "schemaVersion": { "value": "1" },
            "placeholder": [
              {
                "type": "icon",
                "data": {
                  "url": "https://miro.com/embed/confluence-cloud-app/img/miro.png"
                }
              }
            ],
            "title": "Miro",
            "macroId": { "value": "93ea509d-3b7f-445c-8ab9-886eca1b3ca9" }
          }
        },
        "layout": "default",
        "localId": "93d314e5-1e71-4c17-b016-493ba945bc82"
      }
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": "Detailed flow showing authentication process",
          "marks": [
            { "type": "em" },
            { "type": "textColor", "attrs": { "color": "#97a0af" } }
          ]
        }
      ]
    }
  ]
}
```

## Validation Rules

### Runtime Validation (Mapper)

1. **Miro URL Presence**:

   - If `diagram.miroLink` is undefined/null/empty → use fallback Mermaid rendering
   - No URL validation in mapper (trust data source, let Confluence handle errors)

2. **Title Handling**:

   - If `diagram.title` is empty → use default "Diagram"
   - Title is always required for expand component

3. **Description Handling**:

   - If `diagram.description` is empty → omit paragraph node
   - Only render description if content exists

4. **UUID Generation**:
   - `macroId` and `localId` must be unique UUIDs (use `crypto.randomUUID()`)
   - Different UUIDs for each diagram instance

### ADF Validation (ADFValidator)

1. **Expand Node**:

   - Must have `attrs.title` as non-empty string
   - Content must be valid ADFNode array (or empty)

2. **Extension Node**:

   - Must have valid `extensionKey` string
   - Must have valid `extensionType` string
   - Parameters must match macro schema structure
   - localId must be unique within document

3. **Paragraph with Styled Text**:
   - Text marks must be valid mark types
   - textColor must have valid hex color in attrs

## Migration Considerations

**Backward Compatibility**:

- Existing ADRs without `miroLink` field continue to render with Mermaid diagrams
- New field is optional - no migration required for existing data
- Fallback logic ensures no breaking changes

**Forward Compatibility**:

- If ADFBuilder doesn't have expand/extension methods, implement them following existing builder pattern
- If ADF types don't have Expand/Extension interfaces, add them to types.ts

## Testing Strategy

### Unit Tests (TDD)

1. **Diagram with Miro URL**:

   - Input: ADROptionDiagram with miroLink
   - Expected: Expand component with Miro extension node
   - Assert: Title matches diagram.title, description has correct styling

2. **Diagram without Miro URL**:

   - Input: ADROptionDiagram without miroLink
   - Expected: Fallback to Mermaid code block rendering
   - Assert: No expand component generated

3. **Missing Title**:

   - Input: ADROptionDiagram with empty title
   - Expected: Expand component with "Diagram" as title
   - Assert: Default title applied

4. **Missing Description**:

   - Input: ADROptionDiagram with miroLink but no description
   - Expected: Expand component with Miro embed, no description paragraph
   - Assert: Only extension node in expand content

5. **Multiple Diagrams**:
   - Input: ADROption with multiple diagrams (mixed Miro/Mermaid)
   - Expected: Correct rendering for each type
   - Assert: UUID uniqueness, proper positioning

### Integration Tests

1. **Full ADR Publishing**:

   - Input: Complete ADR with Miro diagrams
   - Expected: Valid ADF published to Confluence
   - Assert: ADFValidator passes, no errors

2. **Confluence API Success**:
   - Input: ADR with Miro embed
   - Expected: Confluence page updated successfully
   - Assert: API returns 200 status

## Summary

**Changes Required**:

1. Extend `ADROptionDiagram` interface with optional `miroLink` field
2. Add/verify `ADFExpand` and `ADFExtension` types in ADF types
3. Implement `expand()` and `extension()` methods in ADFBuilder (if missing)
4. Modify `renderDiagrams()` in ADRToADFMapper to use new rendering logic
5. Add comprehensive unit tests for all scenarios

**No Database Changes**: All modifications are code-level interface extensions

**No Breaking Changes**: Optional field with fallback logic ensures compatibility
