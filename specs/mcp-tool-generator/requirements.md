# Requirements Specification

## Feature Overview

**Feature Name:** MCP Tool Generator Library (PoC)
**Description:** A shared NX library that generates standardized MCP CRUD tool definitions from JSON schemas, eliminating duplicate code across multiple MCP servers. This is a proof-of-concept implementation with simplified scope.
**Priority:** High
**Implementation Status:** Completed as PoC (single resource migration)

## User Stories

### Story 1: Generate CRUD Tool Definitions from JSON Schema

**As a** MCP server developer
**I want** to generate standard CRUD tool definitions using factory functions
**So that** I don't have to manually write repetitive tool definition code

#### Acceptance Criteria (EARS Format)

- **Given** a valid JSON schema for a data model
- **When** I call the CRUD factory function with the schema
- **Then** the system generates type-safe MCP tool definitions for create, list, get, and update operations
- **And** each tool definition includes proper parameter validation based on the JSON schema
- **And** the generated tools follow MCP protocol standards

### Story 2: Load and Cache JSON Schemas

**As a** MCP server developer
**I want** the library to efficiently load and cache JSON schemas
**So that** schema parsing happens once and performance is optimized

#### Acceptance Criteria (EARS Format)

- **Given** a directory containing JSON schema files
- **When** I initialize the tool generator with a schema path
- **Then** the system loads all schemas from the specified directory
- **And** caches the parsed schemas in memory for reuse
- **And** throws descriptive errors for invalid or missing schemas

### Story 3: Maintain Type Safety for Tool Definitions

**As a** MCP server developer
**I want** generated tool definitions to be fully type-safe
**So that** TypeScript catches type mismatches at compile time

#### Acceptance Criteria (EARS Format)

- **Given** a JSON schema with typed properties
- **When** the factory generates tool definitions
- **Then** each tool's parameter types match the schema property types
- **And** return types are properly inferred from the schema
- **And** TypeScript provides full intellisense for generated tools

### Story 4: Migrate Single Resource (PoC)

**As a** MCP server maintainer
**I want** to migrate one resource in principal-architect-mcp to use the new library
**So that** we validate the library works with real-world usage

#### Acceptance Criteria (EARS Format)

- **Given** the existing principal-architect-mcp server with manual tool definitions
- **When** I refactor product-requirements resource to use the mcp-tool-generator library
- **Then** all existing CRUD operations for that resource continue to work identically
- **And** the codebase is reduced by at least 50% in tool definition code for that resource
- **And** all existing E2E tests pass without modification
- **Note:** Only 1 of 6 resources migrated for PoC validation

### Story 5: Test Tool Generation

**As a** library maintainer
**I want** comprehensive unit tests for the tool generator
**So that** we ensure reliability and catch regressions

#### Acceptance Criteria (EARS Format)

- **Given** various JSON schema configurations (required fields, optional fields, nested objects)
- **When** I run the test suite
- **Then** each factory function is tested with multiple schema variations
- **And** edge cases like invalid schemas are properly handled
- **And** generated tool outputs are validated against expected structures

## Business Rules

- Factory functions must generate only CRUD operations (create, list, get, update) - no delete or custom operations
- All generated tools must comply with MCP (Model Context Protocol) specification
- JSON schemas must follow JSON Schema Draft 7 or later specifications
- The library must be packaged as a publishable NX library for internal monorepo use
- Generated tool names must follow the pattern: `{resource}.{operation}` (e.g., "initiative.create")

## Non-Functional Requirements

- **Performance:** Schema loading must complete in < 100ms for directories with up to 50 schemas
- **Security:** No external network calls; all schemas loaded from local filesystem only
- **Accessibility:** N/A (backend library)
- **Compatibility:** Must work with Node.js 18+ and TypeScript 5.0+

## Testing Requirements

- **Unit Tests:**
  - Test each factory function with various schema configurations
  - Test schema loading with valid and invalid schemas
  - Test caching mechanism for performance
  - Test type generation accuracy
- **Integration Tests:**
  - Test complete CRUD flow generation for sample schemas
  - Test migration of principal-architect-mcp server
- **Test Environment:** Local Node.js environment with mock file system for schema loading
- **Test Data:**
  - Sample schemas: simple object, nested objects, arrays, all primitive types
  - Invalid schemas: malformed JSON, missing required properties, circular references

## Dependencies

- NX workspace infrastructure for library creation and building
- JSON Schema validation library (e.g., ajv or similar)
- MCP protocol types/interfaces (from existing MCP implementation)
- TypeScript 5.0+ for type generation capabilities
- Existing principal-architect-mcp server for migration proof of concept

## Out of Scope

- Delete operations (not included in CRUD requirement)
- Custom tool operations beyond standard CRUD
- Fluent builder API or method chaining patterns
- Schema migration or versioning capabilities
- Runtime schema modification or hot-reloading
- GraphQL or REST API generation
- Database integration or ORM functionality
- Authentication/authorization logic in generated tools

## Success Metrics (PoC Results)

- ✅ Reduction of duplicate code by 78% in migrated resource (exceeded 70% target)
- ✅ Zero runtime errors from generated tool definitions
- ✅ Migration of single resource completed in < 2 hours (exceeded < 4 hour target)
- ✅ 100% backward compatibility - all E2E tests passing
- ✅ Developer satisfaction: tool definition time reduced from ~30 minutes to < 5 minutes
- ✅ 36/36 unit tests passing for library
- ✅ E2E validation with real MCP server confirmed successful
