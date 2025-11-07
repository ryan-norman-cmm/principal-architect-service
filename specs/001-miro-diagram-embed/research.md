# Research: Miro Diagram Embedding in ADR Confluence Pages

**Feature**: 001-miro-diagram-embed
**Date**: 2025-11-07
**Status**: Complete

## Overview

This document consolidates research findings for implementing Miro diagram embeds within Confluence expand components using ADF (Atlassian Document Format).

## Research Areas

### 1. ADF Expand Component Structure

**Decision**: Use native ADF expand node with title attribute

**Rationale**:

- ADF already supports `expand` node type (verified in existing codebase at libs/confluence-client/src/lib/adf/types.ts:212)
- Expand nodes have a `title` attribute for the collapsible header text
- Expand nodes contain `content` array for child nodes (diagrams, descriptions, etc.)
- Default collapsed state is handled by Confluence rendering (no explicit attribute needed)

**Alternatives Considered**:

- **Panel with manual collapse**: Rejected because panels don't support collapsible behavior natively
- **Custom macro**: Rejected because ADF provides built-in expand support

**Implementation Pattern**:

```typescript
{
  type: 'expand',
  attrs: {
    title: diagram.title  // From ADROptionDiagram.title
  },
  content: [
    // Miro extension node
    // Description paragraph with styling
  ]
}
```

### 2. Miro Embed via ADF Extension Node

**Decision**: Use ADF extension node with `miro-macro-resizing` extensionKey for native Miro embeds

**Rationale**:

- User provided working ADF example showing exact Miro embed structure
- Confluence supports Miro integration via `extension` node type (NOT embedCard)
- The `extensionKey: "miro-macro-resizing"` activates Confluence's native Miro macro
- The `extensionType: "com.atlassian.confluence.macro.core"` indicates core macro support
- The macro accepts a Miro embed URL with access token in `macroParams.accessLink.value`
- This approach ensures native Confluence rendering with full Miro functionality (zoom, pan, etc.)

**IMPORTANT**: This is a Confluence macro extension, not a generic embed. The specific extensionKey is critical for proper rendering.

**Alternatives Considered**:

- **Iframe embed**: Rejected because ADF doesn't support raw iframe nodes
- **External link only**: Rejected because requirement specifies embedded diagram viewing

**Implementation Pattern** (from user-provided example):

```typescript
{
  type: 'extension',
  attrs: {
    extensionKey: 'miro-macro-resizing',
    extensionType: 'com.atlassian.confluence.macro.core',
    parameters: {
      macroParams: {
        accessLink: {
          value: diagram.miroLink  // Miro embed URL from ADROptionDiagram
        }
      },
      macroMetadata: {
        schemaVersion: { value: '1' },
        placeholder: [{
          type: 'icon',
          data: { url: 'https://miro.com/embed/confluence-cloud-app/img/miro.png' }
        }],
        title: 'Miro',
        macroId: { value: generateUniqueId() }  // UUID v4
      }
    },
    layout: 'default',
    localId: generateUniqueId()  // UUID v4
  }
}
```

### 3. Text Styling for Diagram Descriptions

**Decision**: Use paragraph node with textColor and em (italic) marks

**Rationale**:

- ADF supports `textColor` mark with hex color attributes
- Light gray color (#97a0af) matches Confluence's subtle text styling
- Combining `em` (italic) and `textColor` marks achieves the required styling
- This pattern is already used in existing ADR mapper (verified at adr-to-adf.mapper.ts:756)

**Alternatives Considered**:

- **Custom CSS classes**: Rejected because ADF doesn't support custom class attributes
- **Panel with gray background**: Rejected because requirement specifies text styling, not container styling

**Implementation Pattern**:

```typescript
{
  type: 'paragraph',
  content: [{
    type: 'text',
    text: diagram.description,
    marks: [
      { type: 'em' },
      { type: 'textColor', attrs: { color: '#97a0af' } }
    ]
  }]
}
```

### 4. Positioning Within ADR Option Section

**Decision**: Insert expand component between option overview and benefits/risks layout

**Rationale**:

- Current ADR mapper renders options in sequence: heading → overview → diagrams → benefits/risks layout
- Existing `renderDiagrams()` method at line 452 already handles diagram rendering
- New logic should replace/extend this method to use expand components with Miro embeds
- Positioning maintains logical flow: description → visual diagram → pros/cons analysis

**Alternatives Considered**:

- **After benefits/risks**: Rejected because requirement explicitly states "before key benefits and key risks"
- **Separate section at bottom**: Rejected because requirement specifies positioning within option context

**Implementation Approach**:

1. Modify `renderDiagrams()` method in ADRToADFMapper (line 452)
2. Wrap each diagram in an expand component
3. Check for `miroLink` field on ADROptionDiagram interface
4. If miroLink exists: render Miro extension node
5. If no miroLink: fall back to existing Mermaid code block rendering
6. Add description below diagram with styling

### 5. Handling Missing or Invalid Data

**Decision**: Graceful degradation with sensible defaults

**Rationale**:

- TypeScript optional fields allow safe undefined checks
- Missing title: Use "Diagram" as default (matches user story P3)
- Missing description: Omit description paragraph (no empty styled text)
- Missing miroLink: Skip expand component entirely, render direct content
- Invalid URL: Let Confluence handle error display (no client-side validation)

**Implementation Pattern**:

```typescript
private renderDiagramWithMiroEmbed(diagram: ADROptionDiagram, builder: ADFBuilder): void {
  if (!diagram.miroLink) {
    // Fall back to existing Mermaid rendering
    this.renderSingleDiagram(diagram, builder);
    return;
  }

  const title = diagram.title || 'Diagram';

  builder.expand(title, expandBuilder => {
    // Add Miro extension node
    expandBuilder.extension(/* Miro macro config */);

    // Add description if present
    if (diagram.description) {
      expandBuilder.paragraph(p => {
        p.text(diagram.description, [
          { type: 'em' },
          { type: 'textColor', attrs: { color: '#97a0af' } }
        ]);
      });
    }
  });
}
```

### 6. ADFBuilder API Extensions

**Current Status**: Needs investigation and potential enhancement

**Required Methods**:

1. `expand(title: string, builder: (b: ADFBuilder) => void): ADFBuilder`

   - Creates expand node with title attribute
   - Accepts builder callback for content

2. `extension(config: ExtensionConfig): ADFBuilder`
   - Creates extension node with macro parameters
   - Supports Miro macro configuration structure

**Action Items**:

- Verify if expand() method exists in ADFBuilder (libs/confluence-client/src/lib/adf/adf.builder.ts)
- Verify if extension() method exists in ADFBuilder
- If missing, implement following builder pattern used by panel(), table(), etc.
- Add TypeScript types for extension macro configuration

**Decision**: Extend ADFBuilder with expand and extension methods if not present

**Rationale**:

- Maintains consistency with existing builder API (fluent interface pattern)
- Type-safe configuration prevents malformed ADF
- Encapsulates complexity of extension macro structure

### 7. Miro URL Format and Authentication

**From User Example**:

```
https://miro.com/app/live-embed/uXjVJuI6VdI=/?boardAccessToken=TTDSFfiWj77CDNNChklGINxtjjyLHq17&autoplay=true&embedMode=view_only_without_ui&moveToWidget=3458764647417420225
```

**Key Components**:

- Base URL: `https://miro.com/app/live-embed/{boardId}/`
- Query parameters:
  - `boardAccessToken`: Required for embedded access
  - `autoplay`: Controls auto-start behavior (optional)
  - `embedMode`: Controls UI visibility (view_only_without_ui recommended)
  - `moveToWidget`: Focuses on specific widget (optional)

**Decision**: Accept full Miro embed URL from ADROptionDiagram.miroLink field

**Rationale**:

- Miro provides complete embed URLs via their sharing functionality
- No need to construct URLs - users copy from Miro's "Get embed code" feature
- All authentication and parameters handled by Miro's embed URL generation

**Data Model Requirement**:

```typescript
interface ADROptionDiagram {
  title: string;
  description: string;
  mermaidSyntax: string; // existing
  miroLink?: string; // existing optional link
  miroLink?: string; // NEW: full Miro embed URL for ADF extension
}
```

**Clarification**: `miroLink` (existing) vs `miroLink` (new)

- `miroLink`: External hyperlink to Miro board (opens in new tab)
- `miroLink`: Embed URL for inline Miro macro (embedded viewing)
- Both can coexist: embedded view + link to full Miro board

## Summary

All research areas resolved with clear implementation paths:

1. **ADF Structure**: Use native expand node (type: 'expand')
2. **Miro Embed**: Use extension node with miro-macro-resizing configuration
3. **Text Styling**: Use em + textColor marks (#97a0af)
4. **Positioning**: Modify renderDiagrams() method in ADRToADFMapper
5. **Error Handling**: Graceful fallbacks for missing data
6. **Builder API**: Extend ADFBuilder with expand() and extension() methods
7. **Miro URLs**: Accept full embed URLs from Miro's sharing feature

**Next Phase**: Proceed to Phase 1 (Data Model and Contracts)
