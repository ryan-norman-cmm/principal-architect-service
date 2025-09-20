# Technical Requirements Models

A comprehensive schema management library providing dynamic generation of TypeScript DTOs, Zod schemas, and JSON Schema validation from a single source of truth.

## Overview

This library serves as the central schema registry for the Principal Architect Service, implementing a single source of truth approach where all data models are generated from a master JSON Schema definition.

## Features

- **Single Source of Truth**: JSON Schema as the master definition
- **Dynamic Generation**: Auto-generates TypeScript DTOs, Zod schemas, and validation rules
- **Class Validator Integration**: Generated DTOs include validation decorators
- **Type Safety**: Full TypeScript support with strict typing
- **Schema Registry**: Centralized access to all generated schemas

## Architecture

```
JSON Schema (Single Source of Truth)
        ↓
   Schema Registry
   ↙      ↓      ↘
DTOs   Zod    Validators
```

## Core Components

### Schema Registry

Central hub for all schema operations:

```typescript
import { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';

// Initialize the registry
await SchemaRegistry.initialize();

// Get Zod schema for validation
const schema = SchemaRegistry.getZodSchema('TechnicalRequirement');

// Get DTO definition for code generation
const dtoDefinition = SchemaRegistry.getDTODefinition('TechnicalRequirement');
```

### DTO Generator

Generates TypeScript DTOs with class-validator decorators:

```typescript
import {
  DTOGenerator,
  DTOFileGenerator,
} from '@principal-architect-service/technical-requirements-models';

// Generate all DTOs programmatically
const dtoDefinitions = DTOGenerator.generateAllDTOs();

// Generate DTO files to disk
const generator = new DTOFileGenerator();
const result = await generator.generateDTOFiles({
  outputDir: './src/dto',
  dryRun: false,
  verbose: true,
});
```

### JSON Schema Parser

Parses and validates the master JSON Schema:

```typescript
import { JSONSchemaParser } from '@principal-architect-service/technical-requirements-models';

// Get all schema definitions
const schemas = JSONSchemaParser.getAllSchemaDefinitions();

// Get specific schema
const schema = JSONSchemaParser.getSchemaDefinition('TechnicalRequirement');
```

### Zod Generator

Creates Zod schemas for runtime validation:

```typescript
import { ZodGenerator } from '@principal-architect-service/technical-requirements-models';

// Generate all Zod schemas
const zodSchemas = ZodGenerator.generateAllSchemas();

// Validate data at runtime
const result = zodSchemas.TechnicalRequirement.safeParse(data);
```

## Generated DTOs

The library provides pre-generated DTOs for common use cases:

```typescript
import { MetadataDto, BasicInfoDto } from '@principal-architect-service/technical-requirements-models';

// Use in NestJS controllers
@Post()
create(@Body() metadata: MetadataDto) {
  // metadata is fully validated
}
```

## JSON Schema Definition

The master schema is located at `config/technical-requirements.schema.json`:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Technical Requirements Schema",
  "type": "object",
  "properties": {
    "metadata": {
      "type": "object",
      "properties": {
        "feature": { "type": "string", "minLength": 1, "maxLength": 100 },
        "status": { "enum": ["Draft", "Review", "Approved", "Final"] }
      }
    }
  }
}
```

## Generation Workflow

1. **Define Schema**: Update `config/technical-requirements.schema.json`
2. **Generate DTOs**: Run `npm run migrate:generate-dtos`
3. **Update Code**: Generated DTOs automatically include validation rules
4. **Type Safety**: TypeScript compilation ensures consistency

## CLI Integration

This library integrates with the migration CLI for easy DTO generation:

```bash
# Generate DTOs from schema
npm run migrate:generate-dtos

# Preview generation
npx tsx libs/schema-migrations/src/bin/migrate-schema.ts --generate-dtos --dry-run

# Custom output directory
npx tsx libs/schema-migrations/src/bin/migrate-schema.ts --generate-dtos --output-dir ./custom
```

## Building

```bash
# Build the library
nx build technical-requirements-models

# Run type checking
nx run technical-requirements-models:type-check
```

## Best Practices

1. **Schema First**: Always update the JSON Schema before generating DTOs
2. **Version Control**: Commit both schema changes and generated DTOs
3. **Validation**: Use generated Zod schemas for runtime validation
4. **Testing**: Test generated DTOs with your validation requirements

## Integration Examples

### NestJS Integration

```typescript
import { MetadataDto } from '@principal-architect-service/technical-requirements-models';

@Controller('requirements')
export class RequirementsController {
  @Post()
  create(@Body() createDto: MetadataDto) {
    // DTO is automatically validated by class-validator
    return this.service.create(createDto);
  }
}
```

### Runtime Validation

```typescript
import { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';

const validator = SchemaRegistry.getSafeValidator('TechnicalRequirement');
const result = validator(unknownData);

if (result.success) {
  // Data is valid and typed
  console.log(result.data);
} else {
  // Handle validation errors
  console.error(result.error);
}
```

## Dependencies

- **Zod**: Runtime schema validation
- **class-validator**: DTO validation decorators
- **TypeScript**: Static typing and compilation

## Development

This library follows TDD principles and maintains high test coverage. All generated code is deterministic and version-controllable.
