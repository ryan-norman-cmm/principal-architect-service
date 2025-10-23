# Technical Design Document

## System Overview

**Component:** MCP Tool Generator Library
**Purpose:** Shared NX library that generates standardized MCP CRUD tool definitions from JSON schemas
**Type:** Library

## Architecture Approach

### Design Philosophy

- **Factory Pattern**: Use factory functions to generate tool definitions from schemas
- **Singleton Pattern**: Schema registry with caching for performance optimization
- **Builder Pattern**: Fluent API for constructing tool configurations
- **Type Safety**: Leverage TypeScript generics for compile-time type checking

### Key Design Decisions

1. **Schema-First Approach**: JSON schemas drive all tool generation
2. **Lazy Loading**: Schemas loaded on-demand with caching for performance
3. **Modular Architecture**: Separate concerns into distinct modules (schema loading, tool generation, type inference)
4. **NX Library Structure**: Follow existing patterns from product-requirements-models and other libs

## Component Architecture

```mermaid
graph TB
    subgraph "mcp-tool-generator Library"
        A[ToolGeneratorFactory] --> B[SchemaRegistry]
        A --> C[ToolBuilder]
        C --> D[TypeGenerator]
        B --> E[SchemaLoader]
        B --> F[SchemaCache]

        G[CrudToolFactory] --> A
        H[ToolValidator] --> C
    end

    subgraph "MCP Server (Consumer)"
        I[principal-architect-mcp] --> G
        J[technical-requirements-mcp] --> G
    end

    subgraph "External Dependencies"
        K[JSON Schemas] --> E
        L[@modelcontextprotocol/sdk] --> C
    end
```

## Component Specifications

### 1. ToolGeneratorFactory

**Purpose:** Main factory for generating MCP tool definitions
**Location:** `libs/mcp-tool-generator/src/lib/factories/tool-generator.factory.ts`
**Dependencies:** SchemaRegistry, ToolBuilder, TypeGenerator

**Interface:**

```typescript
export interface ToolGeneratorOptions {
  schemaPath: string;
  resourceName: string;
  apiBasePath?: string;
  customHandlers?: Record<string, HandlerFunction>;
}

export class ToolGeneratorFactory {
  static generateCrudTools(options: ToolGeneratorOptions): McpToolDefinition[];
  static generateSingleTool(
    operation: CrudOperation,
    options: ToolGeneratorOptions
  ): McpToolDefinition;
}
```

**Responsibilities:**

- Coordinate tool generation process
- Apply default configurations
- Validate input options
- Return type-safe tool definitions

### 2. SchemaRegistry

**Purpose:** Singleton registry for loading and caching JSON schemas
**Location:** `libs/mcp-tool-generator/src/lib/registry/schema-registry.ts`
**Dependencies:** SchemaLoader, SchemaCache

**Interface:**

```typescript
export class SchemaRegistry {
  private static instance: SchemaRegistry;

  static getInstance(): SchemaRegistry;
  loadSchema(path: string): JsonSchema;
  getSchema(name: string): JsonSchema | undefined;
  clearCache(): void;
}
```

**Responsibilities:**

- Implement singleton pattern for global schema access
- Lazy load schemas from filesystem
- Cache parsed schemas in memory
- Provide thread-safe schema access

### 3. CrudToolFactory

**Purpose:** High-level factory for generating complete CRUD tool sets
**Location:** `libs/mcp-tool-generator/src/lib/factories/crud-tool.factory.ts`
**Dependencies:** ToolGeneratorFactory

**Interface:**

```typescript
export interface CrudToolsConfig {
  schemaPath: string;
  resourceName: string;
  apiEndpoint: string;
  includeOperations?: ('create' | 'list' | 'get' | 'update')[];
}

export class CrudToolFactory {
  static generateTools(config: CrudToolsConfig): {
    tools: McpToolDefinition[];
    handlers: Map<string, HandlerFunction>;
  };
}
```

**Responsibilities:**

- Generate complete CRUD tool sets
- Map operations to API endpoints
- Provide default handler implementations
- Support selective operation generation

### 4. ToolBuilder

**Purpose:** Builder for constructing individual tool definitions
**Location:** `libs/mcp-tool-generator/src/lib/builders/tool-builder.ts`
**Dependencies:** TypeGenerator, ToolValidator

**Interface:**

```typescript
export class ToolBuilder {
  constructor(private schema: JsonSchema);

  withName(name: string): this;
  withDescription(description: string): this;
  withInputSchema(schema: JsonSchema): this;
  withOperation(operation: CrudOperation): this;
  build(): McpToolDefinition;
}
```

**Responsibilities:**

- Fluent API for tool construction
- Apply schema-based validation
- Generate appropriate input schemas
- Ensure MCP protocol compliance

### 5. TypeGenerator

**Purpose:** Generate TypeScript types from JSON schemas
**Location:** `libs/mcp-tool-generator/src/lib/generators/type-generator.ts`
**Dependencies:** None

**Interface:**

```typescript
export class TypeGenerator {
  static generateInterfaceFromSchema(schema: JsonSchema): string;
  static inferTypeFromProperty(property: JsonSchemaProperty): TypeScriptType;
  static generateValidationSchema(schema: JsonSchema): ValidationSchema;
}
```

**Responsibilities:**

- Convert JSON Schema to TypeScript types
- Handle nested objects and arrays
- Generate validation schemas
- Provide type inference utilities

## Data Models

### Core Types

```typescript
// Tool Definition
export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: JsonSchema;
}

// Handler Function
export type HandlerFunction = (args: unknown) => Promise<McpToolResponse>;

// CRUD Operations
export type CrudOperation = 'create' | 'list' | 'get' | 'update';

// JSON Schema Types
export interface JsonSchema {
  type: string;
  properties?: Record<string, JsonSchemaProperty>;
  required?: string[];
  description?: string;
}

// MCP Response
export interface McpToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
}
```

## API Design

### Public API

#### Generate CRUD Tools

```typescript
// Generate all CRUD tools for a resource
const tools = CrudToolFactory.generateTools({
  schemaPath: './schemas/product-requirements.json',
  resourceName: 'product-requirements',
  apiEndpoint: '/api/product-requirements',
});
```

#### Generate Single Tool

```typescript
// Generate a specific tool
const createTool = ToolGeneratorFactory.generateSingleTool('create', {
  schemaPath: './schemas/technical-requirements.json',
  resourceName: 'technical-requirements',
});
```

#### Custom Tool Building

```typescript
// Build custom tool with fluent API
const customTool = new ToolBuilder(schema)
  .withName('custom.operation')
  .withDescription('Custom tool operation')
  .withInputSchema(customSchema)
  .build();
```

### Internal APIs

#### Schema Loading

```typescript
// Internal schema registry usage
const registry = SchemaRegistry.getInstance();
const schema = registry.loadSchema('./schemas/initiative.json');
```

#### Type Generation

```typescript
// Internal type generation
const typeString = TypeGenerator.generateInterfaceFromSchema(schema);
```

## Sequence Diagrams

### Primary Flow: Generate CRUD Tools

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant CTF as CrudToolFactory
    participant TGF as ToolGeneratorFactory
    participant SR as SchemaRegistry
    participant TB as ToolBuilder
    participant TG as TypeGenerator

    Dev->>CTF: generateTools(config)
    CTF->>SR: getInstance()
    SR-->>CTF: registry instance

    CTF->>SR: loadSchema(path)
    SR->>SR: Check cache
    alt Schema not cached
        SR->>SR: Read file from disk
        SR->>SR: Parse JSON
        SR->>SR: Cache schema
    end
    SR-->>CTF: schema

    loop For each CRUD operation
        CTF->>TGF: generateSingleTool(op, options)
        TGF->>TB: new ToolBuilder(schema)
        TB->>TB: withName(name)
        TB->>TB: withDescription(desc)
        TB->>TG: inferTypeFromProperty(prop)
        TG-->>TB: TypeScript type
        TB->>TB: withInputSchema(schema)
        TB->>TB: build()
        TB-->>TGF: McpToolDefinition
        TGF-->>CTF: tool
    end

    CTF->>CTF: Generate handlers map
    CTF-->>Dev: { tools, handlers }
```

### Secondary Flow: Schema Caching

```mermaid
sequenceDiagram
    participant SR as SchemaRegistry
    participant Cache as SchemaCache
    participant FS as FileSystem

    Note over SR: First request for schema
    SR->>Cache: get(schemaPath)
    Cache-->>SR: null (cache miss)
    SR->>FS: readFileSync(path)
    FS-->>SR: raw JSON string
    SR->>SR: JSON.parse()
    SR->>Cache: set(schemaPath, schema)
    SR-->>SR: return schema

    Note over SR: Subsequent request
    SR->>Cache: get(schemaPath)
    Cache-->>SR: cached schema
    SR-->>SR: return schema (no disk I/O)
```

## Technology Decisions

### Decision 1: Singleton Pattern for Schema Registry

**Rationale:** Ensures single source of truth for schema management and efficient memory usage through centralized caching

### Decision 2: Factory Pattern for Tool Generation

**Rationale:** Follows existing pattern in MCP servers, provides clean abstraction for tool creation

### Decision 3: Builder Pattern for Tool Construction

**Rationale:** Enables flexible, readable tool configuration with compile-time validation

### Decision 4: TypeScript Generics for Type Safety

**Rationale:** Leverages TypeScript's type system to ensure type safety at compile time, preventing runtime errors

### Decision 5: Vite for Library Building

**Rationale:** Consistent with other libraries in the workspace (product-requirements-models uses Vite)

## Test Strategy

### Unit Testing

**Framework:** Vitest (following workspace pattern)
**Location:** Co-located with source files

**Test Coverage:**

- Factory functions with various schema configurations
- Schema loading with valid/invalid paths
- Cache hit/miss scenarios
- Type generation for all JSON Schema types
- Tool validation against MCP spec
- Error handling for malformed schemas

### Integration Testing

**Focus:** End-to-end tool generation flow
**Environment:** Node.js with mock filesystem

**Test Scenarios:**

- Generate complete CRUD tool set from real schema
- Migrate principal-architect-mcp to use library
- Verify generated tools match existing manual definitions
- Performance testing with 50+ schemas

### E2E Testing Approach

**Test Stack:** Cucumber + Playwright + Docker Compose
**Real Services:** Use actual MCP servers, not mocks
**Test Environment:**

- Docker container with Node.js runtime
- Volume mount for schema files
- Real MCP server instances

**Test Data Management:**

- Sample schemas in test/fixtures
- Schema reset between test runs
- Cleanup of generated artifacts

## Implementation Plan

### Phase 1: Core Infrastructure

1. Create NX library scaffold
2. Implement SchemaRegistry with caching
3. Add SchemaLoader with file system access
4. Create basic TypeGenerator

### Phase 2: Tool Generation

1. Implement ToolBuilder with fluent API
2. Create ToolGeneratorFactory
3. Add CrudToolFactory for CRUD operations
4. Implement validation logic

### Phase 3: Type Safety

1. Enhance TypeGenerator with full JSON Schema support
2. Add TypeScript generic interfaces
3. Implement compile-time type checking

### Phase 4: Migration & Testing

1. Migrate principal-architect-mcp as proof of concept
2. Add comprehensive unit tests
3. Create integration test suite
4. Document public API

## Risk Mitigation

### Risk 1: Schema Compatibility

**Mitigation:** Support JSON Schema Draft 7+ with graceful degradation for older versions

### Risk 2: Performance with Large Schemas

**Mitigation:** Implement lazy loading and efficient caching with LRU eviction

### Risk 3: Type Generation Complexity

**Mitigation:** Start with basic types, incrementally add complex type support

### Risk 4: Breaking Changes to MCP Protocol

**Mitigation:** Abstract MCP interfaces, version lock SDK dependency

## Success Metrics

- Code reduction: 70%+ in tool definition code
- Performance: < 100ms schema loading for 50 schemas
- Type safety: 100% TypeScript coverage
- Migration time: < 4 hours for principal-architect-mcp
- Test coverage: > 90% for critical paths
