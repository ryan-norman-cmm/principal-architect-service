# Data Model: ADR Code Examples

**Date**: 2025-11-12
**Purpose**: Define data structures for code examples in ADR options

## Overview

Code examples are stored as an ordered array of content items (text and code blocks) within each ADR option. The data model uses discriminated unions to ensure type safety while maintaining flexibility for mixed content.

## Core Entities

### CodeExampleContent (Discriminated Union)

**Type**: `TextContent | CodeBlockContent`

**Purpose**: Union type representing any item in the code examples array

**Discriminator**: `type` field with values 'text' or 'code'

**Usage**:

```typescript
const examples: CodeExampleContent[] = [
  { type: 'text', content: 'Explanation' },
  { type: 'code', language: 'typescript', code: 'const x = 42;' },
];
```

---

### TextContent

**Purpose**: Plain text paragraph providing context or explanation

**TypeScript Interface**:

```typescript
export interface TextContent {
  /**
   * Discriminator field - always 'text'
   */
  readonly type: 'text';

  /**
   * Plain text content (1-10000 characters)
   * Preserves whitespace and line breaks
   */
  readonly content: string;
}
```

**JSON Schema**:

```json
{
  "type": "object",
  "required": ["type", "content"],
  "properties": {
    "type": {
      "const": "text",
      "description": "Discriminator identifying this as text content"
    },
    "content": {
      "type": "string",
      "minLength": 1,
      "maxLength": 10000,
      "description": "Plain text explanatory content with preserved whitespace"
    }
  }
}
```

**Validation Rules**:

- `type` MUST be exactly 'text'
- `content` MUST NOT be empty string
- `content` MUST be 1-10000 characters
- `content` preserves all whitespace and line breaks
- No HTML or special formatting

**Example**:

```json
{
  "type": "text",
  "content": "This example demonstrates JWT authentication with refresh tokens:"
}
```

**ADF Mapping**:

- Rendered as ADFParagraph node
- Content becomes paragraph text
- No inline formatting (plain text only)

---

### CodeBlockContent

**Purpose**: Code block with optional syntax highlighting

**TypeScript Interface**:

```typescript
export interface CodeBlockContent {
  /**
   * Discriminator field - always 'code'
   */
  readonly type: 'code';

  /**
   * Optional programming language for syntax highlighting
   * Must be valid CodeBlockLanguage if provided
   */
  readonly language?: CodeBlockLanguage;

  /**
   * Code content (1-50000 characters)
   * Preserves all whitespace, indentation, and line breaks
   */
  readonly code: string;
}
```

**JSON Schema**:

```json
{
  "type": "object",
  "required": ["type", "code"],
  "properties": {
    "type": {
      "const": "code",
      "description": "Discriminator identifying this as code content"
    },
    "language": {
      "type": "string",
      "description": "Programming language for syntax highlighting (optional)"
    },
    "code": {
      "type": "string",
      "minLength": 1,
      "maxLength": 50000,
      "description": "Code content with preserved whitespace and indentation"
    }
  }
}
```

**Validation Rules**:

- `type` MUST be exactly 'code'
- `code` MUST NOT be empty string
- `code` MUST be 1-50000 characters
- `language` MUST be valid `CodeBlockLanguage` value if provided
- `language` is OPTIONAL (can be omitted for plain text code)
- `code` preserves ALL whitespace, tabs, indentation, line breaks
- No automatic formatting or normalization

**Supported Languages** (CodeBlockLanguage type):

```
typescript | javascript | java | python | sql | json | yaml | xml |
css | html | bash | shell | go | rust | ruby | php | swift | kotlin |
csharp | cpp | c | r | scala | groovy | perl | lua | dart | elixir |
fsharp | haskell | julia | matlab | objectivec | powershell | sass |
scss | vbnet
```

**Examples**:

With language (syntax highlighting):

```json
{
  "type": "code",
  "language": "typescript",
  "code": "interface User {\n  id: string;\n  name: string;\n}"
}
```

Without language (plain text):

```json
{
  "type": "code",
  "code": "Console output:\nStatus: OK\nTime: 42ms"
}
```

**ADF Mapping**:

- Rendered as ADFCodeBlock node
- `language` maps to `attrs.language`
- `code` becomes text node content
- Syntax highlighting applied by Confluence if language specified

---

## Schema Extensions

### ADROption Interface Extension

**File**: `libs/architecture-decision-records-models/src/lib/architecture-decision-records.interfaces.ts`

**Changes**:

```typescript
export interface ADROption {
  optionIndex: number;
  name: string;
  overview: string;
  architectureDiagram?: string;
  diagrams?: ADROptionDiagram[];
  pros: string[];
  cons: string[];
  keyBenefits: string[];
  keyRisks: string[];

  /**
   * Optional array of code examples with explanatory text
   * NEW FIELD - added for code examples feature
   */
  codeExamples?: CodeExampleContent[];
}

/**
 * Discriminated union for code example content
 * NEW TYPE - added for code examples feature
 */
export type CodeExampleContent = TextContent | CodeBlockContent;

/**
 * Plain text paragraph in code examples section
 * NEW INTERFACE - added for code examples feature
 */
export interface TextContent {
  readonly type: 'text';
  readonly content: string;
}

/**
 * Code block with optional syntax highlighting
 * NEW INTERFACE - added for code examples feature
 */
export interface CodeBlockContent {
  readonly type: 'code';
  readonly language?: CodeBlockLanguage;
  readonly code: string;
}
```

**Import Requirements**:

```typescript
import type { CodeBlockLanguage } from '@product-initiatives-api/confluence-client';
```

---

### JSON Schema Extension

**File**: `libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json`

**Location**: Within `properties.options.items.properties`

**Addition**:

```json
{
  "code_examples": {
    "type": "array",
    "description": "Optional array of code examples with explanatory text. Each item is either a text paragraph or a code block.",
    "items": {
      "oneOf": [
        {
          "type": "object",
          "required": ["type", "content"],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "text",
              "description": "Discriminator for text content"
            },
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
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "code",
              "description": "Discriminator for code block content"
            },
            "language": {
              "type": "string",
              "description": "Optional programming language for syntax highlighting"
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

**Validation Behavior**:

- Validates discriminated union with `oneOf`
- Ensures `type` field matches one of the variants
- Enforces required fields per variant
- Validates string lengths
- Rejects additional properties not in schema

---

### DTO Updates

**File**: `apps/product-initiatives-api/src/architecture-decision-records/dto/create-architecture-decision-record.dto.ts`

**Changes**:

```typescript
import type {
  ADROption,
  CodeExampleContent,
} from '@product-initiatives-api/architecture-decision-records-models';

// No changes needed - CreateArchitectureDecisionRecordDto already implements ADRTemplateContext
// which includes ADROption[], and ADROption now has codeExamples field
// TypeScript will automatically include the new optional field
```

**File**: `apps/product-initiatives-api/src/architecture-decision-records/dto/update-architecture-decision-record.dto.ts`

**Changes**:

```typescript
// No changes needed - UpdateArchitectureDecisionRecordDto uses PartialType
// which automatically includes new optional fields from the interface
```

---

## Data Flow

### 1. Creation Flow

```
User provides ADR with code examples
    ↓
DTO validates structure (TypeScript types)
    ↓
JSON Schema validates content (runtime)
    ↓
Service persists to JSON file
    ↓
codeExamples array stored as-is in ADROption
```

### 2. Retrieval Flow

```
Service loads ADR from JSON file
    ↓
ADROption includes codeExamples array (if present)
    ↓
TypeScript ensures type safety
    ↓
Application uses strongly-typed code examples
```

### 3. Rendering Flow

```
ADRToADFMapper receives ADRTemplateContext
    ↓
For each option with codeExamples:
    ↓
Iterate through codeExamples array
    ↓
For each item:
  - if type === 'text' → builder.paragraph(content)
  - if type === 'code' → builder.codeBlock(language, code)
    ↓
ADFValidator validates generated ADF
    ↓
ConfluenceService publishes ADF document
    ↓
Confluence renders code blocks with syntax highlighting
```

---

## State Transitions

**N/A** - Code examples are static data with no lifecycle states.

Code examples exist only as data attributes of ADR options. They do not have independent lifecycle or state machines.

---

## Relationships

### Entity Relationships

```
ADR (1) ----< (many) ADROption
                        ↓
                        | has optional
                        ↓
            (0..1) CodeExampleContent[]
                        ↓
                        | contains
                        ↓
            (many) TextContent | CodeBlockContent
```

**Cardinality**:

- 1 ADR has many ADROptions (1:N)
- 1 ADROption has 0 or 1 code examples array (1:0..1)
- 1 code examples array contains 0 to N content items (1:N)
- Each content item is either TextContent or CodeBlockContent (discriminated union)

**Dependencies**:

- CodeExampleContent depends on CodeBlockLanguage (from confluence-client)
- ADROption depends on CodeExampleContent
- ADRTemplateContext depends on ADROption

---

## Constraints

### Length Constraints

| Field                 | Min | Max    | Reason                                     |
| --------------------- | --- | ------ | ------------------------------------------ |
| TextContent.content   | 1   | 10,000 | Reasonable paragraph length                |
| CodeBlockContent.code | 1   | 50,000 | Supports large code examples without abuse |

### Business Rules

1. **Optional Field**: codeExamples MAY be omitted from ADROption
2. **Empty Array**: If provided, codeExamples MAY be empty array (renders nothing)
3. **Order Preservation**: Array order MUST be preserved during save/load/render
4. **No Duplicates**: No validation against duplicate code blocks (allowed)
5. **Language Validation**: If language provided, MUST be valid CodeBlockLanguage
6. **Whitespace**: Code and text content MUST preserve original whitespace

---

## Migration Strategy

### Backward Compatibility

**Existing ADRs without codeExamples**:

- ✅ Load successfully (optional field)
- ✅ Render correctly (field checked before rendering)
- ✅ Save successfully (no changes required)
- ✅ No data corruption risk

**TypeScript Handling**:

```typescript
// Safe access pattern
if (option.codeExamples && option.codeExamples.length > 0) {
  this.renderCodeExamples(option.codeExamples, builder);
}
```

### Forward Compatibility

**New ADRs with codeExamples**:

- ✅ Validated by JSON Schema
- ✅ Type-safe in TypeScript
- ✅ Rendered correctly in Confluence
- ✅ No impact on old ADRs

### Migration Steps

**No migration required!**

1. Update TypeScript interfaces (additive change)
2. Update JSON Schema (new optional field)
3. Update mapper (checks for field presence)
4. Deploy changes
5. Users can add code examples to new/existing ADRs as needed

---

## Validation Examples

### Valid Examples

**Text only**:

```json
{
  "codeExamples": [{ "type": "text", "content": "This is valid." }]
}
```

**Code only**:

```json
{
  "codeExamples": [{ "type": "code", "code": "const x = 1;" }]
}
```

**Mixed content**:

```json
{
  "codeExamples": [
    { "type": "text", "content": "TypeScript example:" },
    { "type": "code", "language": "typescript", "code": "type X = string;" },
    { "type": "text", "content": "SQL example:" },
    { "type": "code", "language": "sql", "code": "SELECT * FROM users;" }
  ]
}
```

**Empty array (valid)**:

```json
{
  "codeExamples": []
}
```

**Omitted field (valid)**:

```json
{
  "optionIndex": 1,
  "name": "Option",
  "overview": "Overview"
}
```

### Invalid Examples

**Missing discriminator**:

```json
{
  "codeExamples": [
    { "content": "Missing type field" } // ❌ No type discriminator
  ]
}
```

**Wrong discriminator value**:

```json
{
  "codeExamples": [
    { "type": "paragraph", "content": "Wrong type" } // ❌ Invalid type value
  ]
}
```

**Missing required field**:

```json
{
  "codeExamples": [
    { "type": "text" } // ❌ Missing content field
  ]
}
```

**Empty string**:

```json
{
  "codeExamples": [
    { "type": "text", "content": "" } // ❌ Empty content not allowed
  ]
}
```

**Too long**:

```json
{
  "codeExamples": [
    { "type": "text", "content": "x".repeat(10001) }  // ❌ Exceeds 10000 char limit
  ]
}
```

---

## Testing Considerations

### Unit Test Cases

1. **Valid data parsing**: Load ADR with valid code examples
2. **Missing field**: Load ADR without codeExamples field
3. **Empty array**: Load ADR with empty codeExamples array
4. **Text content**: Validate text-only examples
5. **Code content**: Validate code-only examples
6. **Mixed content**: Validate mixed text and code
7. **Language variants**: Test with/without language attribute
8. **Whitespace preservation**: Verify whitespace preserved
9. **Special characters**: Test code with special chars
10. **Length limits**: Test boundary conditions

### Integration Test Cases

1. **Create ADR**: Create ADR with code examples
2. **Update ADR**: Add code examples to existing ADR
3. **Round-trip**: Save → Load → Verify equality
4. **Backward compatibility**: Load old ADR without code examples
5. **Forward compatibility**: Old code ignores code examples gracefully

### E2E Test Cases

1. **Confluence rendering**: Publish ADR, verify code blocks visible
2. **Syntax highlighting**: Verify TypeScript highlights correctly
3. **Multiple languages**: Verify Python, JSON, SQL all highlight
4. **Text interleaving**: Verify text appears between code blocks
5. **Plain code**: Verify code without language renders as plain text

---

## Summary

The data model for ADR code examples uses:

- **Discriminated unions** for type-safe mixed content
- **Optional fields** for backward compatibility
- **JSON Schema validation** for runtime safety
- **Readonly interfaces** for immutability
- **Direct ADF mapping** for simple rendering

This design enables rich code examples in ADRs while maintaining type safety, validation, and compatibility with existing data.
