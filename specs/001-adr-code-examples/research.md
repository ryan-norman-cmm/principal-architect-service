# Research: ADR Code Examples with ADF

**Date**: 2025-11-12
**Purpose**: Research ADF code block rendering and determine optimal data model for code examples

## Research Questions & Decisions

### Q1: Data Structure for Mixed Content

**Question**: How should we store mixed text and code content while preserving order?

**Decision**: Use array of discriminated union types: `Array<TextContent | CodeBlockContent>`

**Rationale**:

- Preserves ordering naturally (array index = display order)
- Type-safe with discriminated unions (type field as discriminator)
- Easy to iterate in mapper (simple forEach with type checking)
- JSON serialization is straightforward
- Matches TypeScript best practices for variant types

**Alternatives Considered**:

1. **Separate arrays for text and code**

   - ❌ Loses ordering information
   - ❌ Complex to merge during rendering
   - ❌ Requires external index tracking

2. **Single markdown string**

   - ❌ Harder to validate structure
   - ❌ Requires markdown parsing
   - ❌ More error-prone mapping to ADF
   - ❌ Loses structured language metadata

3. **Flat array with type field** (SELECTED)
   - ✅ Simple, clear ordering
   - ✅ Type-safe discriminated union
   - ✅ Easy validation and iteration
   - ✅ Direct mapping to ADF nodes

### Q2: ADF Code Block Language Support

**Question**: What languages should we support for syntax highlighting?

**Decision**: Reuse existing `CodeBlockLanguage` type from `libs/confluence-client/src/lib/adf/types.ts`

**Rationale**:

- Already defined with 50+ languages
- Includes all common languages: typescript, javascript, json, yaml, python, java, sql, bash, etc.
- Matches Confluence's native syntax highlighting support
- Avoids duplication and maintenance burden
- Type-safe with TypeScript union type

**Supported Languages** (from CodeBlockLanguage type):

```
typescript | javascript | java | python | sql | json | yaml | xml |
css | html | bash | shell | go | rust | ruby | php | swift | kotlin |
csharp | cpp | c | r | scala | groovy | perl | lua | dart | elixir |
fsharp | haskell | julia | matlab | objectivec | powershell | sass |
scss | vbnet
```

**Alternatives Considered**:

1. **Define new enum with limited languages**

   - ❌ Duplicates existing type
   - ❌ Requires maintenance
   - ❌ May exclude languages users need

2. **Allow any string** (no validation)

   - ❌ No type safety
   - ❌ Runtime errors for invalid languages
   - ❌ Poor developer experience

3. **Reuse existing CodeBlockLanguage** (SELECTED)
   - ✅ Already comprehensive
   - ✅ Type-safe
   - ✅ Zero duplication
   - ✅ Matches Confluence capabilities

### Q3: Text Content Formatting

**Question**: Should text content support inline formatting (bold, italic, links)?

**Decision**: Support plain text paragraphs initially (no inline formatting)

**Rationale**:

- Keeps initial implementation simple
- Matches user requirement: "non-code text before and after each code block"
- ADF paragraph nodes can be enhanced later if needed
- Most use cases need simple explanatory text, not rich formatting
- Can extend to support InlineBuilder later without breaking changes

**Alternatives Considered**:

1. **Full markdown support**

   - ❌ Over-engineered for initial use case
   - ❌ Requires markdown parsing
   - ❌ Adds complexity to validation

2. **Rich text with InlineBuilder**

   - ❌ More complex API for users
   - ❌ Not requested in requirements
   - ✅ Could be added later

3. **Plain text paragraphs** (SELECTED)
   - ✅ Simple to implement and use
   - ✅ Matches user requirements
   - ✅ Can be extended later
   - ✅ Sufficient for explanatory text

### Q4: Rendering Location in ADR

**Question**: Where should code examples appear within an ADR option section?

**Decision**: Render code examples after option overview, before diagrams section

**Rationale**:

- Code examples provide implementation context
- Should appear early to inform understanding of diagrams
- Logical flow: Overview → Code Examples → Diagrams → Pros/Cons → Benefits/Risks
- Code is more concrete than diagrams, helps readers ground understanding
- Matches natural reading order (abstract → concrete → visual)

**Rendering Order**:

```
Option Name (h3)
├── Overview (paragraph)
├── Code Examples (h4) ← NEW
│   ├── Text (paragraph)
│   ├── Code Block (codeBlock)
│   ├── Text (paragraph)
│   └── Code Block (codeBlock)
├── Diagrams (expand components)
├── Pros/Cons (two-column layout with panels)
└── Key Benefits/Risks (two-column layout with panels)
```

**Alternatives Considered**:

1. **After diagrams**

   - ❌ Less intuitive flow
   - ❌ Code provides context for diagrams

2. **After pros/cons**

   - ❌ Too late in narrative
   - ❌ Readers need code context earlier

3. **Before overview**

   - ❌ Lacks context
   - ❌ Overview should introduce the option first

4. **After overview, before diagrams** (SELECTED)
   - ✅ Logical progression
   - ✅ Code informs diagram understanding
   - ✅ Natural reading flow

### Q5: Migration Strategy

**Question**: How should we handle existing ADRs without code examples?

**Decision**: Make codeExamples field optional on ADROption interface

**Rationale**:

- Existing ADRs continue to work without modification
- No breaking changes to data model
- Gradual adoption - users add code examples as needed
- No migration script required
- TypeScript enforces optional field handling

**Alternatives Considered**:

1. **Required field with empty array default**

   - ❌ Forces updates to all existing ADRs
   - ❌ Adds noise to JSON files
   - ❌ Breaking change

2. **Separate CodeExamples entity**

   - ❌ Over-engineered
   - ❌ Adds complexity
   - ❌ Not needed for file-based storage

3. **Optional field** (SELECTED)
   - ✅ Backward compatible
   - ✅ Forward compatible
   - ✅ No migration needed
   - ✅ Clean JSON for ADRs without examples

## ADF Code Block Structure

### Type Definition

From `libs/confluence-client/src/lib/adf/types.ts`:

```typescript
export interface ADFCodeBlock {
  type: 'codeBlock';
  attrs: {
    language?: CodeBlockLanguage; // Optional language for syntax highlighting
  };
  content: ADFText[]; // Array with single text node containing code
}

export interface ADFText {
  type: 'text';
  text: string;
}
```

### Example ADF Output

```json
{
  "type": "codeBlock",
  "attrs": {
    "language": "typescript"
  },
  "content": [
    {
      "type": "text",
      "text": "interface User {\n  id: string;\n  name: string;\n}"
    }
  ]
}
```

### Key Properties

1. **Language Attribute**: Optional, but strongly recommended for syntax highlighting
2. **Content**: Always array with single text node (Confluence requirement)
3. **Whitespace Preservation**: Text content preserves all whitespace, indentation, line breaks
4. **Special Characters**: No escaping needed - ADF handles special characters automatically

## ADFBuilder Usage Pattern

### Creating Code Blocks

From `libs/confluence-client/src/lib/adf/adf.builder.ts`:

```typescript
// Code block with language (syntax highlighting)
builder.codeBlock('typescript', 'const x = 42;');

// Code block without language (plain text)
builder.codeBlock('console output or logs');

// Multi-line code
builder.codeBlock(
  'javascript',
  `
function hello() {
  console.log("Hello");
}
`
);
```

### Creating Text Paragraphs

```typescript
// Simple paragraph
builder.paragraph('This is explanatory text.');

// Paragraph with inline content
builder.paragraph(p => {
  p.text('Before ').bold('bold text').text(' after.');
});
```

### Combining Text and Code

```typescript
builder.heading(4, 'Code Examples');
builder.paragraph('TypeScript interface definition:');
builder.codeBlock('typescript', 'interface User { id: string; }');
builder.paragraph('Corresponding SQL schema:');
builder.codeBlock('sql', 'CREATE TABLE users (id UUID PRIMARY KEY);');
```

## Recommended Data Model

### TypeScript Interfaces

```typescript
/**
 * Discriminated union for code example content items
 */
export type CodeExampleContent = TextContent | CodeBlockContent;

/**
 * Plain text paragraph within code examples section
 */
export interface TextContent {
  readonly type: 'text';
  readonly content: string; // 1-10000 characters
}

/**
 * Code block with optional syntax highlighting
 */
export interface CodeBlockContent {
  readonly type: 'code';
  readonly language?: CodeBlockLanguage; // Optional language
  readonly code: string; // 1-50000 characters
}

/**
 * ADR Option with code examples field
 */
export interface ADROption {
  // ... existing fields ...
  readonly codeExamples?: CodeExampleContent[]; // NEW - optional field
}
```

### JSON Schema

```json
{
  "code_examples": {
    "type": "array",
    "description": "Optional array of code examples with explanatory text",
    "items": {
      "oneOf": [
        {
          "type": "object",
          "required": ["type", "content"],
          "properties": {
            "type": { "const": "text" },
            "content": {
              "type": "string",
              "minLength": 1,
              "maxLength": 10000,
              "description": "Plain text explanatory content"
            }
          }
        },
        {
          "type": "object",
          "required": ["type", "code"],
          "properties": {
            "type": { "const": "code" },
            "language": {
              "type": "string",
              "description": "Programming language for syntax highlighting"
            },
            "code": {
              "type": "string",
              "minLength": 1,
              "maxLength": 50000,
              "description": "Code content with preserved whitespace"
            }
          }
        }
      ]
    }
  }
}
```

### Example JSON Data

```json
{
  "optionIndex": 1,
  "name": "REST API with Express",
  "overview": "Build API using Express framework",
  "codeExamples": [
    {
      "type": "text",
      "content": "Basic Express server setup with TypeScript:"
    },
    {
      "type": "code",
      "language": "typescript",
      "code": "import express from 'express';\n\nconst app = express();\napp.listen(3000);"
    },
    {
      "type": "text",
      "content": "Environment configuration:"
    },
    {
      "type": "code",
      "language": "json",
      "code": "{\n  \"port\": 3000,\n  \"database\": \"postgresql://localhost/db\"\n}"
    }
  ],
  "pros": ["Simple", "Widely used"],
  "cons": ["Less type safety"]
}
```

## Mapper Implementation Strategy

### Integration Point

Extend `ADRToADFMapper.buildOptionsSection()` method in:
`libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`

### Rendering Logic

```typescript
private buildOptionsSection(adr: ADRTemplateContext, builder: ADFBuilder): void {
  builder.heading(2, 'Options Considered');

  adr.options.forEach((option: ADROption, index: number) => {
    const optionName = this.removeOptionPrefix(option.name);
    builder.heading(3, optionName);

    // Overview
    if (option.overview) {
      builder.paragraph(option.overview);
    }

    // CODE EXAMPLES - NEW SECTION
    if (option.codeExamples && option.codeExamples.length > 0) {
      this.renderCodeExamples(option.codeExamples, builder);
    }

    // Diagrams (existing)
    this.renderDiagrams(option, builder);

    // Pros/Cons layout (existing)
    // ... rest of method
  });
}

/**
 * Render code examples section with text and code blocks
 */
private renderCodeExamples(
  codeExamples: CodeExampleContent[],
  builder: ADFBuilder
): void {
  builder.heading(4, 'Code Examples');

  codeExamples.forEach(item => {
    if (item.type === 'text') {
      builder.paragraph(item.content);
    } else {
      // item.type === 'code'
      if (item.language) {
        builder.codeBlock(item.language, item.code);
      } else {
        builder.codeBlock(item.code);
      }
    }
  });
}
```

### Type Guards

```typescript
function isTextContent(item: CodeExampleContent): item is TextContent {
  return item.type === 'text';
}

function isCodeBlockContent(
  item: CodeExampleContent
): item is CodeBlockContent {
  return item.type === 'code';
}
```

## Validation Strategy

### TypeScript Compile-Time

- Discriminated unions ensure type safety
- Optional field prevents accidental undefined access
- Readonly fields prevent mutation

### Runtime (JSON Schema)

- `oneOf` validates discriminator field
- String length constraints prevent abuse
- Required fields enforced by schema

### ADF Validation

- ADFValidator checks generated ADF structure
- Validates code block node structure
- Ensures language values are valid (if provided)

## Performance Considerations

### Constraints

- **Code Block Limit**: 50,000 characters per block (reasonable for documentation)
- **Text Block Limit**: 10,000 characters per paragraph
- **Total Examples**: No hard limit, but 20 blocks is practical maximum
- **Rendering Time**: Target <500ms for typical ADR with 5-10 code blocks

### Optimization Strategies

1. **Lazy Rendering**: Only render code examples if field exists
2. **No Parsing**: Direct string-to-ADF mapping (no markdown parsing)
3. **Streaming**: ADFBuilder accumulates nodes efficiently
4. **Validation**: Single-pass validation after document generation

## Testing Strategy

### Unit Tests

1. **Mapper Tests**: Verify ADF structure generation
2. **Type Guard Tests**: Ensure discriminated unions work correctly
3. **Validation Tests**: Test JSON schema validation
4. **Edge Cases**: Empty arrays, missing languages, special characters

### Integration Tests

1. **Persistence Tests**: Verify code examples save/load correctly
2. **Round-Trip Tests**: Create ADR → Save → Load → Verify
3. **Backward Compatibility**: Load old ADRs without code examples

### E2E Tests

1. **Confluence Rendering**: Publish ADR, verify code blocks render
2. **Syntax Highlighting**: Test multiple languages render correctly
3. **Text Interleaving**: Verify text appears between code blocks

## Research Conclusions

### Key Findings

1. **ADF Support**: Confluence ADF fully supports code blocks with syntax highlighting
2. **Type Safety**: Discriminated unions provide excellent type safety for mixed content
3. **Simplicity**: Direct array iteration is simple and performant
4. **Compatibility**: Optional field ensures zero breaking changes
5. **Extensibility**: Model can be extended (e.g., add inline formatting) without breaking changes

### Recommendations

1. ✅ Use discriminated union: `Array<TextContent | CodeBlockContent>`
2. ✅ Reuse existing `CodeBlockLanguage` type
3. ✅ Keep text content plain (no inline formatting initially)
4. ✅ Render after overview, before diagrams
5. ✅ Make codeExamples optional field
6. ✅ Use ADFBuilder.codeBlock() for rendering
7. ✅ Validate with JSON Schema and ADFValidator

### Next Steps

Proceed to Phase 1 (Design & Contracts):

- Generate data-model.md with detailed entity specifications
- Generate quickstart.md with usage examples and best practices
- Update agent context with new technologies
