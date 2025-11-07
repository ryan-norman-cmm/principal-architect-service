# Research: ADR Option Diagrams with Mermaid and Miro Integration

**Feature**: 001-adr-option-diagrams
**Date**: 2025-11-06
**Purpose**: Resolve technical unknowns and establish implementation patterns

## Research Questions

### Q1: How to render Mermaid diagrams in Confluence using ADF?

**Decision**: Use ADF code block nodes with language="mermaid" parameter

**Rationale**:

- Confluence Cloud supports Mermaid rendering natively when code blocks specify `language: "mermaid"`
- ADF code block structure: `{ type: "codeBlock", attrs: { language: "mermaid" }, content: [{ type: "text", text: "mermaid syntax" }] }`
- ADFBuilder already supports `codeBlock(code, language)` method
- No need for custom macros or external plugins

**Alternatives considered**:

- Confluence Mermaid macro: Requires additional plugins, not native to Confluence Cloud
- Embed as images: Loses editability and requires external rendering service
- Use Confluence diagrams.net: Different syntax, requires conversion from Mermaid

**Implementation approach**:

```typescript
// In ADRToADFMapper
builder.codeBlock(diagram.mermaidSyntax, 'mermaid');
```

### Q2: How to implement 2-column layouts for diagram pairs in ADF?

**Decision**: Use layoutSection with two layoutColumn nodes (50% width each)

**Rationale**:

- ADF supports `layoutSection` nodes containing multiple `layoutColumn` children
- Each `layoutColumn` has a `width` attribute (percentage as number, e.g., 50 for 50%)
- For pairs of diagrams: create layoutSection with 2 columns at 50% width each
- For odd diagrams: render last diagram outside layoutSection at full width

**Alternatives considered**:

- Table-based layouts: Less semantic, harder to maintain, not designed for content layout
- Nested panels: No native 2-column support in panels, would require custom CSS

**Implementation approach**:

```typescript
// For 2 diagrams (pair)
builder.layoutSection(section => {
  section.layoutColumn(50, col1 => {
    col1.heading(4, diagram1.title);
    col1.paragraph(diagram1.description);
    col1.codeBlock(diagram1.mermaidSyntax, 'mermaid');
    if (diagram1.miroLink) {
      col1.paragraph(p => p.link('View in Miro', diagram1.miroLink));
    }
  });
  section.layoutColumn(50, col2 => {
    col2.heading(4, diagram2.title);
    col2.paragraph(diagram2.description);
    col2.codeBlock(diagram2.mermaidSyntax, 'mermaid');
    if (diagram2.miroLink) {
      col2.paragraph(p => p.link('View in Miro', diagram2.miroLink));
    }
  });
});

// For odd diagram (full width)
builder.heading(4, diagram3.title);
builder.paragraph(diagram3.description);
builder.codeBlock(diagram3.mermaidSyntax, 'mermaid');
if (diagram3.miroLink) {
  builder.paragraph(p => p.link('View in Miro', diagram3.miroLink));
}
```

### Q3: What is the JSON Schema structure for diagram types enum validation?

**Decision**: Use `enum` with snake_case values for C4 diagram types

**Rationale**:

- JSON Schema `enum` provides strict validation and clear error messages
- Snake_case (system_c4, container_c4, component_c4) aligns with common naming conventions
- Enum values directly map to documentation and architect understanding
- TypeScript interfaces can use type unions for compile-time safety

**Alternatives considered**:

- String pattern regex: Less clear error messages, harder to document allowed values
- Separate boolean flags: Redundant, allows multiple types per diagram (incorrect)
- Hierarchical structure (c4: { type: "system" }): Over-engineered for 5 simple types

**Implementation approach**:

```json
{
  "diagramType": {
    "type": "string",
    "enum": [
      "system_c4",
      "container_c4",
      "component_c4",
      "sequence",
      "workflow"
    ],
    "description": "Type of diagram: system_c4 (high-level architecture), container_c4 (containers/services), component_c4 (internal components), sequence (interactions), workflow (process flow)"
  }
}
```

### Q4: How to validate Mermaid syntax without external dependencies?

**Decision**: Basic non-empty string validation only; rely on Confluence rendering for syntax validation

**Rationale**:

- Mermaid syntax validation requires parsing, which needs mermaid.js library (adds significant dependency)
- Confluence will render or show error on invalid syntax, providing immediate feedback to users
- Basic validation (non-empty, max length 50,000 chars) prevents obviously broken data
- Over-validation at schema level could block valid edge cases

**Alternatives considered**:

- Full Mermaid parser: 2MB+ dependency, complex integration, slower validation
- Regex pattern matching: Brittle, doesn't catch all syntax errors, high maintenance
- External validation API: Network dependency, latency, availability concerns

**Implementation approach**:

```json
{
  "mermaidSyntax": {
    "type": "string",
    "minLength": 1,
    "maxLength": 50000,
    "description": "Mermaid diagram syntax. Validation occurs at Confluence rendering time."
  }
}
```

### Q5: How to handle diagram ordering and renumbering when diagrams are removed?

**Decision**: Use array index as implicit order; renumbering happens naturally through array operations

**Rationale**:

- Diagrams stored as JSON array in `options[].diagrams`
- Array index (0-3) is the natural order for rendering
- Removing diagram at index 1 shifts indices 2,3 → 1,2 automatically
- No need for explicit `order` field or reordering logic

**Alternatives considered**:

- Explicit order field: Redundant with array index, adds complexity
- Linked list structure: Over-engineered, harder to serialize to JSON
- UUID-based ordering: Requires separate sort field, more complex queries

**Implementation approach**:

```typescript
// TypeScript interface
export interface ADROption {
  optionIndex: number;
  name: string;
  overview: string;
  diagrams?: ADROptionDiagram[]; // Order is array index
  keyBenefits: string[];
  keyRisks: string[];
}

export interface ADROptionDiagram {
  title: string;
  description: string;
  diagramType:
    | 'system_c4'
    | 'container_c4'
    | 'component_c4'
    | 'sequence'
    | 'workflow';
  mermaidSyntax: string;
  miroLink?: string;
}
```

## Best Practices

### Mermaid Diagram Best Practices

- **Keep diagrams focused**: Each diagram should convey one clear concept
- **Use appropriate diagram types**: C4 for architecture, sequence for interactions, workflow for processes
- **Limit complexity**: Aim for <15 nodes per diagram for readability
- **Include clear labels**: Node names should be self-explanatory without lengthy descriptions
- **Test rendering**: Validate Mermaid syntax in Confluence before committing

### ADF Layout Best Practices

- **Consistent column widths**: Always use 50/50 splits for pairs
- **Heading hierarchy**: Use h4 for diagram titles to maintain document structure
- **Whitespace**: Paragraph breaks between diagrams improve readability
- **Link formatting**: Use inline links rather than separate link sections

### Schema Design Best Practices

- **Optional vs Required**: Diagrams array is optional (0 diagrams allowed), but each diagram's core fields are required
- **Validation at boundaries**: Validate at schema level (structure), at service level (business rules), at UI level (UX)
- **Clear descriptions**: Each schema field includes usage guidance for developers and AI agents
- **Future-proofing**: maxItems: 4 allows easy increase to 5+ in future if needed

## Integration Patterns

### Pattern 1: ADR Storage → Schema → Interface → DTO → Entity

1. JSON Schema defines `diagrams` array in option objects
2. TypeScript interface `ADROptionDiagram` mirrors schema structure
3. CreateADRDto and UpdateADRDto include diagrams array
4. TypeORM entity stores diagrams as JSON column
5. Validation occurs at DTO level via NestJS ValidationPipe

### Pattern 2: ADR Data → Mapper → ADF → Confluence API

1. ADR data loaded from storage with diagrams array
2. ADRToADFMapper transforms diagrams to ADF nodes
3. Diagram pairs wrapped in layoutSection with 2 columns
4. Odd diagrams rendered at full width outside sections
5. Miro links added as paragraph links below code blocks
6. ADFValidator confirms structure before API call
7. ConfluenceService publishes to existing ADR page

### Pattern 3: Diagram Rendering Logic

```typescript
// Pseudo-code for diagram layout logic
function renderDiagrams(
  diagrams: ADROptionDiagram[],
  builder: ADFBuilder
): void {
  if (!diagrams || diagrams.length === 0) return;

  // Process diagrams in pairs
  for (let i = 0; i < diagrams.length; i += 2) {
    const diagram1 = diagrams[i];
    const diagram2 = diagrams[i + 1];

    if (diagram2) {
      // Pair: use 2-column layout
      builder.layoutSection(section => {
        section.layoutColumn(50, col => renderDiagram(diagram1, col));
        section.layoutColumn(50, col => renderDiagram(diagram2, col));
      });
    } else {
      // Odd diagram: full width
      renderDiagram(diagram1, builder);
    }
  }
}

function renderDiagram(
  diagram: ADROptionDiagram,
  builder: InlineBuilder | ADFBuilder
): void {
  builder.heading(4, diagram.title);
  builder.paragraph(diagram.description);
  builder.codeBlock(diagram.mermaidSyntax, 'mermaid');
  if (diagram.miroLink) {
    builder.paragraph(p => p.link('View in Miro →', diagram.miroLink));
  }
}
```

## Technical Decisions Summary

| Decision           | Choice                                       | Rationale                                                          |
| ------------------ | -------------------------------------------- | ------------------------------------------------------------------ |
| Mermaid rendering  | ADF code block with language="mermaid"       | Native Confluence support, no plugins needed                       |
| 2-column layout    | layoutSection with 2 layoutColumn (50% each) | Semantic ADF structure, proper responsive rendering                |
| Diagram types      | Enum with 5 values                           | Clear validation, maps to architect understanding                  |
| Mermaid validation | Basic non-empty check only                   | Confluence provides rendering validation, avoid heavy dependencies |
| Diagram ordering   | Array index implicit                         | Simple, natural JSON structure, automatic renumbering              |
| Storage location   | diagrams array in ADROption                  | Co-located with option data, single JSON write                     |
| Miro links         | Optional string field                        | Supports hybrid Mermaid+Miro workflow without forcing Miro         |

## Dependencies and Requirements

### Required Updates

- `libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json`: Add diagrams array to options
- `libs/architecture-decision-records-models/src/lib/architecture-decision-records.interfaces.ts`: Add ADROptionDiagram interface
- `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`: Implement diagram rendering logic
- `apps/product-initiatives-api/src/architecture-decision-records/dto/*.dto.ts`: Update DTOs to include diagrams

### No New Dependencies

- Existing ADF builder handles all rendering needs
- Mermaid.js not needed (Confluence provides runtime rendering)
- No new libraries required

### Testing Requirements

- Unit tests: Schema validation, diagram array operations, ADFMapper diagram rendering
- Integration tests: Full ADR with diagrams → ADF generation → validation pass
- E2E tests: Publish ADR with diagrams to Confluence, verify rendering and layouts

## Risks and Mitigations

| Risk                                            | Impact | Mitigation                                                                                             |
| ----------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------ |
| Invalid Mermaid syntax breaks rendering         | High   | Document Mermaid validation tools, add guidance in schema description, test with common invalid syntax |
| 2-column layout doesn't render responsively     | Medium | Test on mobile Confluence view, verify ADF layoutSection responsive behavior                           |
| Miro links expire or become inaccessible        | Low    | Make Miro links optional, document as architect responsibility                                         |
| Diagram limit of 4 is too restrictive           | Low    | Can easily increase maxItems in schema if needed in future                                             |
| Large Mermaid diagrams cause performance issues | Medium | Add maxLength validation (50,000 chars), document best practices for diagram complexity                |

## Next Steps

Phase 0 research complete. Proceed to Phase 1:

1. Generate data-model.md with complete ADROptionDiagram entity definition
2. Update JSON schema with diagrams array and validation rules
3. Document API contracts for diagram CRUD operations (inherited from ADR CRUD)
4. Create quickstart guide for architects on writing effective Mermaid diagrams
