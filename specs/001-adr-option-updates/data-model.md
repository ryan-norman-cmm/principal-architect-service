# Data Model: ADR Option Updates

## UpdateADROptionDto

TypeScript DTO for partial option updates using class-validator decorators.

### Location

`/Users/rnorman/Projects/principal-architect-service/apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr-option.dto.ts`

### Source Interface

Based on `ADROption` interface from `@product-initiatives-api/architecture-decision-records-models`:

```typescript
interface ADROption {
  optionIndex: number;
  name: string;
  overview: string;
  architectureDiagram?: string;
  diagrams?: ADROptionDiagram[];
  codeExamples?: CodeExampleContent[];
  pros: string[];
  cons: string[];
  keyBenefits: string[];
  keyRisks: string[];
}
```

### DTO Definition

```typescript
import {
  IsOptional,
  IsString,
  IsArray,
  MinLength,
  MaxLength,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import type {
  ADROptionDiagram,
  CodeExampleContent,
} from '@product-initiatives-api/architecture-decision-records-models';

/**
 * UpdateADROptionDto
 *
 * Data Transfer Object for partial updates to a single ADR option.
 * All fields are optional - provide only the fields you want to update.
 *
 * Validation rules match those enforced during ADR creation to ensure
 * data consistency.
 */
export class UpdateADROptionDto {
  /**
   * Option name/title (3-100 characters)
   *
   * @example "Microservices Architecture"
   * @example "Monolithic Application"
   */
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Option name must be at least 3 characters' })
  @MaxLength(100, { message: 'Option name must not exceed 100 characters' })
  name?: string;

  /**
   * High-level overview of this option (20-2000 characters)
   *
   * Should explain what this option entails and how it addresses the problem.
   *
   * @example "Adopt a microservices architecture where each business domain is a separate deployable service..."
   */
  @IsOptional()
  @IsString()
  @MinLength(20, {
    message: 'Option overview must be at least 20 characters',
  })
  @MaxLength(2000, {
    message: 'Option overview must not exceed 2000 characters',
  })
  overview?: string;

  /**
   * Legacy architecture diagram URL (deprecated - use diagrams array instead)
   *
   * @deprecated Use diagrams array for better structured diagram support
   */
  @IsOptional()
  @IsString()
  architectureDiagram?: string;

  /**
   * Array of structured diagrams (0-4 diagrams)
   *
   * Each diagram includes title, description, type, Mermaid syntax, and optional Miro link.
   * See ADROptionDiagram interface for full specification.
   */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4, {
    message:
      'Maximum of 4 diagrams allowed. Focus on high-value insights, not every detail.',
  })
  @ValidateNested({ each: true })
  @Type(() => Object)
  diagrams?: ADROptionDiagram[];

  /**
   * Array of code examples with text and code blocks
   *
   * Can include individual text/code items or grouped examples.
   * See CodeExampleContent type for full specification.
   */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Object)
  codeExamples?: CodeExampleContent[];

  /**
   * Advantages of this option (1-3 items)
   *
   * Short bullet points highlighting the main benefits.
   *
   * @example ["Fast implementation", "Low cost", "Uses existing skills"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 pro is required' })
  @ArrayMaxSize(3, { message: 'Maximum of 3 pros allowed' })
  pros?: string[];

  /**
   * Disadvantages of this option (1-3 items)
   *
   * Short bullet points highlighting the main drawbacks or risks.
   *
   * @example ["Technical debt", "Limited scalability", "Vendor lock-in"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 con is required' })
  @ArrayMaxSize(3, { message: 'Maximum of 3 cons allowed' })
  cons?: string[];

  /**
   * Key benefits of this option (1+ items)
   *
   * Detailed benefits - more comprehensive than pros.
   *
   * @example ["Enables independent team scaling and deployment", "Reduces blast radius of failures"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 key benefit is required' })
  keyBenefits?: string[];

  /**
   * Key risks of this option (1+ items)
   *
   * Detailed risks - more comprehensive than cons.
   *
   * @example ["Increased operational complexity", "Data consistency challenges across services"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 key risk is required' })
  keyRisks?: string[];
}
```

## Validation Rules

### Field-Level Validation (Class Validator)

| Field               | Required | Type     | Min      | Max        | Notes                               |
| ------------------- | -------- | -------- | -------- | ---------- | ----------------------------------- |
| name                | No       | string   | 3 chars  | 100 chars  | Option title                        |
| overview            | No       | string   | 20 chars | 2000 chars | Option description                  |
| architectureDiagram | No       | string   | -        | -          | Deprecated, legacy support only     |
| diagrams            | No       | array    | 0 items  | 4 items    | Structured diagrams with validation |
| codeExamples        | No       | array    | 0 items  | -          | Text and code blocks                |
| pros                | No       | string[] | 1 item   | 3 items    | Each item is a string               |
| cons                | No       | string[] | 1 item   | 3 items    | Each item is a string               |
| keyBenefits         | No       | string[] | 1 item   | -          | Each item is a string               |
| keyRisks            | No       | string[] | 1 item   | -          | Each item is a string               |

### Nested Validation (Diagrams)

When `diagrams` array is provided, each `ADROptionDiagram` object is validated (see service layer in `adrs.service.ts`, lines 432-603):

- **title**: 3-200 characters, must be a string
- **description**: 10-2000 characters, must be a string
- **diagramType**: Must be one of: `system_c4`, `container_c4`, `component_c4`, `sequence`, `workflow`
- **mermaidSyntax**: 1-50000 characters, basic security validation for script injection
- **miroLink** (optional): Must be valid HTTPS URL, max 500 characters

### Service-Level Validation

After DTO validation passes, the service layer performs additional validation:

1. **Option Index Validation**: Ensure `optionIndex` parameter is within bounds (0 to `options.length - 1`)
2. **Template Compliance**: If provided fields would violate template requirements (e.g., removing all pros), validation fails
3. **Deep Diagram Validation**: Full diagram validation as shown above
4. **Rating Score Validation**: If evaluation criteria exists and option has scores, validate consistency

## Request/Response Flow

### Request Example

```http
PATCH /architecture-decision-records/550e8400-e29b-41d4-a716-446655440000/options/1
Content-Type: application/json

{
  "name": "Event-Driven Microservices",
  "overview": "Updated overview with more details about async communication patterns...",
  "pros": [
    "Decoupled services",
    "Better fault tolerance",
    "Supports event sourcing"
  ]
}
```

### Response Example (Success - 200 OK)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "adrId": "ADR-2025-001",
  "title": "Service Architecture Decision",
  "status": "draft",
  "overview": { ... },
  "problemStatement": { ... },
  "options": [
    {
      "optionIndex": 0,
      "name": "Monolithic Architecture",
      "overview": "Original overview...",
      ...
    },
    {
      "optionIndex": 1,
      "name": "Event-Driven Microservices",
      "overview": "Updated overview with more details about async communication patterns...",
      "pros": [
        "Decoupled services",
        "Better fault tolerance",
        "Supports event sourcing"
      ],
      "cons": ["Increased complexity", "Distributed transactions"],
      "keyBenefits": ["Scalability", "Team autonomy"],
      "keyRisks": ["Network latency", "Data consistency"]
    }
  ],
  "evaluationCriteria": { ... },
  "updatedAt": "2025-11-13T23:45:00.000Z",
  ...
}
```

### Error Response Example (400 Bad Request)

```json
{
  "statusCode": 400,
  "message": [
    "Option name must be at least 3 characters",
    "At least 1 pro is required"
  ],
  "error": "Bad Request"
}
```

### Error Response Example (404 Not Found)

```json
{
  "statusCode": 404,
  "message": "Option at index 5 not found in ADR ADR-2025-001 (only 3 options exist)",
  "error": "Not Found"
}
```

## Database Persistence

**No Schema Changes Required**

- ADR entity already has `options` column as JSONB
- Partial update modifies the options array in memory
- TypeORM saves the entire updated ADR entity
- updatedAt timestamp automatically updated by TypeORM

## Type Safety

### Import Chain

```
UpdateADROptionDto (DTO with validation)
    ↓ implements partial
ADROption (interface from models library)
    ↓ used by
ArchitectureDecisionRecord entity
    ↓ persisted to
PostgreSQL (JSONB column)
```

### Compile-Time Safety

- TypeScript strict mode enforces type correctness
- DTO fields must align with `ADROption` interface
- Service layer operates on strongly-typed entities
- No type assertions or `any` types allowed (per constitution)

## MCP Schema Integration

The MCP tool will accept the same structure as the DTO:

```typescript
// In update_architecture_decision_record_option tool handler
const updateResponse = await apiClient.patch(
  `/architecture-decision-records/${id}/options/${optionIndex}`,
  updates // UpdateADROptionDto structure
);
```

This ensures consistency between REST API and MCP server interfaces.
