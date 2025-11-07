# Data Model: ADR Option Diagrams

**Feature**: 001-adr-option-diagrams
**Date**: 2025-11-06
**Purpose**: Define data structures, relationships, and validation rules for ADR option diagrams

## Entity Overview

This feature adds diagram support to the existing ADR (Architecture Decision Record) data model. Diagrams are embedded within ADR options as an array property.

## Entities

### ADROptionDiagram (New Entity)

**Purpose**: Represents a single diagram (Mermaid visualization with optional Miro link) associated with an ADR option

**Attributes**:

| Field         | Type   | Required | Validation                                                        | Description                                               |
| ------------- | ------ | -------- | ----------------------------------------------------------------- | --------------------------------------------------------- |
| title         | string | Yes      | 3-200 chars                                                       | Heading for the diagram, rendered as h4 in Confluence     |
| description   | string | Yes      | 10-2000 chars                                                     | Explanatory text about the diagram, rendered as paragraph |
| diagramType   | enum   | Yes      | One of: system_c4, container_c4, component_c4, sequence, workflow | Type of diagram for categorization and guidance           |
| mermaidSyntax | string | Yes      | 1-50000 chars, non-empty                                          | Mermaid diagram code, rendered in Confluence code block   |
| miroLink      | string | No       | Valid URL format                                                  | Optional link to Miro board, rendered as clickable link   |

**Relationships**:

- Belongs to exactly one ADROption (embedded in options array)
- No foreign keys (embedded document)

**Lifecycle**:

- Created when added to ADR option's diagrams array
- Updated in place within the array
- Deleted by removal from array (array splice operation)

**Example JSON**:

```json
{
  "title": "System Context - Authentication Flow",
  "description": "High-level view of how the authentication service interacts with external identity providers and internal services.",
  "diagramType": "system_c4",
  "mermaidSyntax": "graph TD\n  A[User] -->|Login Request| B[Auth Service]\n  B -->|Verify| C[Identity Provider]\n  B -->|Create Session| D[Session Store]",
  "miroLink": "https://miro.com/app/board/abc123"
}
```

### ADROption (Modified Entity)

**Purpose**: Represents a single option in an architectural decision, now with diagram support

**New/Modified Attributes**:

| Field    | Type               | Required | Validation | Description                                                            |
| -------- | ------------------ | -------- | ---------- | ---------------------------------------------------------------------- |
| diagrams | ADROptionDiagram[] | No       | 0-4 items  | Array of diagrams for this option, rendered in Confluence with layouts |

**All other fields remain unchanged** (optionIndex, name, overview, keyBenefits, keyRisks)

**Validation Rules**:

- diagrams array is optional (can be empty or omitted)
- Maximum 4 diagrams per option (enforced by JSON Schema maxItems)
- Each diagram in array must be valid ADROptionDiagram
- Diagram order is array index (0-3)

**Example JSON**:

```json
{
  "optionIndex": 1,
  "name": "OAuth2 with JWT Tokens",
  "overview": "Implement authentication using OAuth2 protocol with JWT tokens for session management.",
  "diagrams": [
    {
      "title": "System Context - Authentication Flow",
      "description": "High-level view of authentication flow",
      "diagramType": "system_c4",
      "mermaidSyntax": "graph TD\n  A[User] -->|Login| B[Auth Service]",
      "miroLink": "https://miro.com/app/board/abc123"
    },
    {
      "title": "Container Diagram - Auth Service Components",
      "description": "Internal structure of authentication service",
      "diagramType": "container_c4",
      "mermaidSyntax": "graph TD\n  A[API Gateway] --> B[Auth Controller]\n  B --> C[Token Service]"
    }
  ],
  "keyBenefits": ["Industry standard", "Scalable", "Secure"],
  "keyRisks": ["Complex setup", "Token management overhead"]
}
```

### ArchitectureDecisionRecord (Modified Entity)

**Purpose**: Main ADR entity containing all decision information

**Modified Relationships**:

- options array now contains ADROption objects with optional diagrams arrays
- No schema changes at top level

**Storage Implications**:

- TypeORM entity stores options as JSON column
- diagrams nested within options JSON structure
- Single database write includes all diagrams

## JSON Schema Definitions

### ADROptionDiagram Schema

```json
{
  "type": "object",
  "required": ["title", "description", "diagramType", "mermaidSyntax"],
  "properties": {
    "title": {
      "type": "string",
      "minLength": 3,
      "maxLength": 200,
      "description": "Title of the diagram (3-200 characters)"
    },
    "description": {
      "type": "string",
      "minLength": 10,
      "maxLength": 2000,
      "description": "Description explaining the diagram's purpose and key insights (10-2000 characters)"
    },
    "diagramType": {
      "type": "string",
      "enum": [
        "system_c4",
        "container_c4",
        "component_c4",
        "sequence",
        "workflow"
      ],
      "description": "Type of diagram: system_c4 (high-level architecture), container_c4 (containers/services), component_c4 (internal components), sequence (interactions), workflow (process flow). Choose the type that best represents your architectural view."
    },
    "mermaidSyntax": {
      "type": "string",
      "minLength": 1,
      "maxLength": 50000,
      "description": "Mermaid diagram syntax. Must be valid Mermaid code. Validation occurs at Confluence rendering time. Keep diagrams focused and under 15 nodes for readability."
    },
    "miroLink": {
      "type": "string",
      "format": "uri",
      "maxLength": 500,
      "description": "Optional link to Miro board for additional context. Ensure board is accessible to stakeholders."
    }
  },
  "additionalProperties": false
}
```

### Modified options array schema

```json
{
  "options": {
    "type": "array",
    "minItems": 2,
    "items": {
      "type": "object",
      "required": [
        "optionIndex",
        "name",
        "overview",
        "keyBenefits",
        "keyRisks"
      ],
      "properties": {
        "optionIndex": { "type": "integer", "minimum": 1 },
        "name": { "type": "string", "minLength": 3 },
        "overview": { "type": "string", "minLength": 20 },
        "diagrams": {
          "type": "array",
          "maxItems": 4,
          "items": { "$ref": "#/definitions/ADROptionDiagram" },
          "description": "Optional array of diagrams (0-4) to visualize this option. Use diagrams to show high-value architectural insights, not every detail."
        },
        "keyBenefits": {
          "type": "array",
          "items": { "type": "string" },
          "minItems": 1
        },
        "keyRisks": {
          "type": "array",
          "items": { "type": "string" },
          "minItems": 1
        }
      }
    }
  }
}
```

## TypeScript Interfaces

### ADROptionDiagram Interface

```typescript
/**
 * Diagram associated with an ADR option
 * Used to visualize architectural concepts using Mermaid syntax
 */
export interface ADROptionDiagram {
  /** Title of the diagram (3-200 characters) */
  readonly title: string;

  /** Description explaining the diagram's purpose (10-2000 characters) */
  readonly description: string;

  /** Type of diagram for categorization */
  readonly diagramType:
    | 'system_c4'
    | 'container_c4'
    | 'component_c4'
    | 'sequence'
    | 'workflow';

  /** Mermaid diagram syntax (1-50000 characters) */
  readonly mermaidSyntax: string;

  /** Optional link to Miro board */
  readonly miroLink?: string;
}
```

### Modified ADROption Interface

```typescript
export interface ADROption {
  optionIndex: number;
  name: string;
  overview: string;

  /** Optional array of diagrams (0-4) to visualize this option */
  diagrams?: ADROptionDiagram[];

  keyBenefits: string[];
  keyRisks: string[];
}
```

## Database Schema (TypeORM)

### No Entity Changes Required

The existing `ArchitectureDecisionRecordEntity` stores options as a JSON column:

```typescript
@Entity('architecture_decision_records')
export class ArchitectureDecisionRecordEntity {
  // ... other fields ...

  @Column({ type: 'json' })
  options: ADROption[]; // diagrams now nested within options

  // ... other fields ...
}
```

**Migration**: No database migration needed. The JSON column already supports nested objects. Existing ADRs without diagrams remain valid (diagrams field is optional).

## Data Transfer Objects (DTOs)

### CreateArchitectureDecisionRecordDto (Modified)

```typescript
import type {
  ADROption,
  ADROptionDiagram,
} from '@product-initiatives-api/architecture-decision-records-models';

export class CreateArchitectureDecisionRecordDto {
  // ... other fields ...

  options!: ADROption[]; // Now includes optional diagrams array

  // ... other fields ...
}
```

### UpdateArchitectureDecisionRecordDto (Modified)

```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateArchitectureDecisionRecordDto } from './create-architecture-decision-record.dto';

export class UpdateArchitectureDecisionRecordDto extends PartialType(
  CreateArchitectureDecisionRecordDto
) {
  // Inherits partial options field, allowing diagram updates
}
```

## Validation Rules

### Field-Level Validation (JSON Schema)

| Field         | Rule             | Error Message                                                                            |
| ------------- | ---------------- | ---------------------------------------------------------------------------------------- |
| title         | minLength: 3     | "Diagram title must be at least 3 characters"                                            |
| title         | maxLength: 200   | "Diagram title cannot exceed 200 characters"                                             |
| description   | minLength: 10    | "Diagram description must be at least 10 characters"                                     |
| description   | maxLength: 2000  | "Diagram description cannot exceed 2000 characters"                                      |
| diagramType   | enum             | "Diagram type must be one of: system_c4, container_c4, component_c4, sequence, workflow" |
| mermaidSyntax | minLength: 1     | "Mermaid syntax cannot be empty"                                                         |
| mermaidSyntax | maxLength: 50000 | "Mermaid syntax cannot exceed 50,000 characters"                                         |
| miroLink      | format: uri      | "Miro link must be a valid URL"                                                          |
| miroLink      | maxLength: 500   | "Miro link cannot exceed 500 characters"                                                 |

### Array-Level Validation

| Rule     | Validation  | Error Message                                                                            |
| -------- | ----------- | ---------------------------------------------------------------------------------------- |
| diagrams | optional    | No error if omitted                                                                      |
| diagrams | maxItems: 4 | "Cannot add more than 4 diagrams per option"                                             |
| diagrams | items valid | "Each diagram must have required fields: title, description, diagramType, mermaidSyntax" |

### Business Logic Validation (Service Layer)

```typescript
// Example validation in ADR service
function validateDiagrams(option: ADROption): void {
  if (!option.diagrams) return; // Optional field

  if (option.diagrams.length > 4) {
    throw new BadRequestException('Cannot add more than 4 diagrams per option');
  }

  option.diagrams.forEach((diagram, index) => {
    if (!diagram.mermaidSyntax.trim()) {
      throw new BadRequestException(
        `Diagram ${index + 1}: Mermaid syntax cannot be empty`
      );
    }

    if (diagram.miroLink && !isValidUrl(diagram.miroLink)) {
      throw new BadRequestException(
        `Diagram ${index + 1}: Invalid Miro link format`
      );
    }
  });
}
```

## State Transitions

ADROptionDiagram has no explicit state machine (it's a value object). State is managed by presence in the diagrams array:

- **Created**: Added to diagrams array
- **Updated**: Modified in place within array
- **Deleted**: Removed from array (array splice)

Parent ADROption state transitions remain unchanged.

## Data Constraints

### Immutability Constraints

- Diagram title, description, type, and Mermaid syntax should be immutable once published (update creates new version)
- Miro link can be added/updated/removed independently

### Uniqueness Constraints

- No uniqueness constraints on diagrams (titles can repeat across options)

### Referential Integrity

- No foreign keys (diagrams are embedded documents)
- Parent ADR must exist for diagrams to exist

### Performance Constraints

- Maximum 4 diagrams per option limits JSON payload size
- 50,000 character limit on Mermaid syntax prevents massive payloads
- Confluence rendering timeout if diagrams are too complex (architect responsibility)

## Example Queries

### Get ADR with all diagrams

```typescript
const adr = await adrRepository.findOne({ where: { id: adrId } });
// diagrams automatically included in options JSON
```

### Filter options with diagrams

```typescript
const adr = await adrRepository.findOne({ where: { id: adrId } });
const optionsWithDiagrams = adr.options.filter(
  opt => opt.diagrams && opt.diagrams.length > 0
);
```

### Count diagrams across all options

```typescript
const adr = await adrRepository.findOne({ where: { id: adrId } });
const totalDiagrams = adr.options.reduce(
  (sum, opt) => sum + (opt.diagrams?.length || 0),
  0
);
```

### Find options with specific diagram type

```typescript
const adr = await adrRepository.findOne({ where: { id: adrId } });
const optionsWithC4 = adr.options.filter(opt =>
  opt.diagrams?.some(d => d.diagramType.startsWith('container_c4'))
);
```

## Migration Strategy

### Backward Compatibility

- Existing ADRs without diagrams remain valid (diagrams field is optional)
- No data migration required
- New ADRs can be created with or without diagrams

### Forward Compatibility

- Schema allows easy extension (e.g., increase maxItems from 4 to 6)
- Could add new diagram types to enum without breaking existing data
- Could add optional metadata fields (author, createdDate) in future

## Summary

- **New entity**: ADROptionDiagram (embedded in ADROption)
- **Modified entity**: ADROption (adds optional diagrams array)
- **No database changes**: JSON column already supports nested structures
- **Validation**: JSON Schema + TypeScript types + service-layer business logic
- **Storage**: diagrams nested in options JSON, single write operation
- **Compatibility**: Fully backward compatible with existing ADRs
