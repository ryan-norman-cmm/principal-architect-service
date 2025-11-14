# Implementation Plan: ADR Option Updates

**Branch**: `001-adr-option-updates` | **Date**: 2025-11-13 | **Spec**: [spec.md](/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-updates/spec.md)
**Input**: Feature specification from `/specs/001-adr-option-updates/spec.md`

## Summary

Allow partial updates to individual ADR options through a RESTful nested resource endpoint. Uses `PATCH /architecture-decision-records/:id/options/:optionIndex` pattern with `UpdateADROptionDto` for partial updates. All option attributes (name, overview, pros, cons, diagrams, codeExamples) can be updated independently. Follows existing patterns from top-level ADR updates using `@IsOptional()` decorators and class-validator. Exposed through MCP server as dedicated tool.

**Technical Approach**: New controller endpoint + service method + DTO following established patterns. No database schema changes required (options already stored as JSONB array). MCP tool added to `adrs.tools.ts` for programmatic access.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled  
**Primary Dependencies**: NestJS 11+, TypeORM, class-validator, class-transformer, @product-initiatives-api/architecture-decision-records-models  
**Storage**: PostgreSQL with TypeORM (existing ADR entity, options stored as JSONB)  
**Testing**: Vitest for unit tests, Vitest + supertest for integration tests  
**Target Platform**: Node.js 20+ (NestJS REST API)  
**Project Type**: NX monorepo with apps and libs structure  
**Performance Goals**: <500ms for option updates on ADRs with up to 10 options  
**Constraints**: Must maintain backward compatibility with existing ADR update endpoint, must follow ADR template validation rules  
**Scale/Scope**: ~5 files modified (controller, service, dto, MCP tools, tests), 200-300 lines of new code

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all controller/service methods, no `any` types except legacy eslint-disabled sections
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located with implementation files (\*.spec.ts pattern)
- [x] **MCP Experience** (if applicable): Tool naming follows `update_architecture_decision_record_option` pattern (domain_action), JSON Schema validation planned in MCP tool definition
- [x] **Resource Management** (if applicable): CRUD pattern consistent with existing ADR operations, field naming follows camelCase conventions from ADROption interface
- [x] **NX Best Practices**: Library boundaries respected (@product-initiatives-api/architecture-decision-records-models for interfaces), affected commands will be used for testing, no new libraries needed
- [x] **Schema Architecture** (if applicable): JSON Schema exists in UpdateADROptionDto via class-validator decorators, TypeScript interface (ADROption) already in models library, DTO implements partial ADROption, TypeORM entity unchanged, MCP tool uses DTO validation as source of truth
- [x] **Confluence Publishing** (if applicable): Not applicable - this feature does not involve Confluence publishing (option updates only affect stored data, not rendering)

## Project Structure

### Documentation (this feature)

```text
/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-updates/
├── plan.md                           # This file (/speckit.plan command output)
├── spec.md                           # Feature specification (user scenarios, requirements)
├── research.md                       # Phase 0 output - architectural decisions
├── data-model.md                     # Phase 1 output - UpdateADROptionDto structure
├── quickstart.md                     # Phase 1 output - developer guide with examples
├── contracts/
│   └── adr-option-update.yaml        # Phase 1 output - OpenAPI contract
└── tasks.md                          # Phase 2 output (NOT created by /speckit.plan)
```

### Source Code (NX monorepo)

```text
/Users/rnorman/Projects/principal-architect-service/

# Apps - API Implementation
apps/product-initiatives-api/src/architecture-decision-records/
├── controllers/
│   └── adrs.controller.ts            # MODIFY: Add PATCH :id/options/:optionIndex endpoint
├── services/
│   └── adrs.service.ts               # MODIFY: Add updateOption() method
├── dto/
│   ├── update-adr.dto.ts             # EXISTS: Reference for pattern
│   └── update-adr-option.dto.ts      # CREATE: New partial update DTO
├── entities/
│   └── adr.entity.ts                 # EXISTS: No changes needed (options already JSONB)
└── services/
    └── adrs.service.spec.ts          # MODIFY: Add updateOption() unit tests

# Libs - Shared Models (no changes needed)
libs/architecture-decision-records-models/src/lib/
└── architecture-decision-records.interfaces.ts  # EXISTS: ADROption interface defined

# MCP Server - Tool Integration
product-initiatives-mcp/src/tools/
└── adrs.tools.ts                     # MODIFY: Add update_architecture_decision_record_option tool

# Tests
apps/product-initiatives-api/src/architecture-decision-records/
└── controllers/
    └── adrs.controller.integration.spec.ts  # CREATE: Integration tests for new endpoint
```

**Structure Decision**: Using existing NX monorepo structure. No new libraries needed - leveraging existing `@product-initiatives-api/architecture-decision-records-models` for interfaces. Following established pattern of co-located tests (\*.spec.ts files in same directory as implementation). MCP tools added to existing `adrs.tools.ts` file to maintain consistency with other ADR operations.

## Complexity Tracking

> **No violations** - This feature fully complies with all constitution principles.

All checks passed:

- Follows existing patterns (UpdateADRDto pattern for UpdateADROptionDto)
- No new abstractions introduced (uses existing service/controller pattern)
- TDD approach with co-located tests
- TypeScript strict mode throughout
- Schema-first design with class-validator
- MCP tool follows established naming conventions
- No database schema changes required

## Phase 0 Artifacts (Research)

**File**: [research.md](/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-updates/research.md)

**Key Decisions**:

1. **Endpoint Pattern**: Use RESTful nested resource `PATCH /architecture-decision-records/:id/options/:optionIndex`
2. **Indexing**: 0-based option indexing (matches JavaScript array conventions)
3. **DTO Pattern**: Follow `UpdateADRDto` pattern with all `@IsOptional()` fields
4. **Service Layer**: Add `updateOption(adrId, optionIndex, dto)` method
5. **MCP Integration**: New `update_architecture_decision_record_option` tool

**Alternatives Rejected**:

- Embedding option index in request body (less RESTful)
- Full array replacement (inefficient, error-prone)
- Query parameter for index (conflicts with REST best practices)

## Phase 1 Artifacts (Design)

### Data Model

**File**: [data-model.md](/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-updates/data-model.md)

**Key Components**:

- `UpdateADROptionDto` class with 9 optional fields
- All fields use class-validator decorators matching creation rules
- Nested validation for diagrams array (0-4 items, each with 5 validated properties)
- No database schema changes (options array already JSONB)

### API Contract

**File**: [contracts/adr-option-update.yaml](/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-updates/contracts/adr-option-update.yaml)

**Endpoint**: `PATCH /architecture-decision-records/{id}/options/{optionIndex}`

**Request**: Partial UpdateADROptionDto (all fields optional)

**Responses**:

- 200 OK: Full ADR with updated option
- 400 Bad Request: Validation errors
- 404 Not Found: ADR or option index not found
- 500 Internal Server Error: Server errors

### Developer Guide

**File**: [quickstart.md](/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-updates/quickstart.md)

**Contents**:

- 5 quick example scenarios (title update, multiple fields, rating scores, diagrams, code examples)
- Code snippets from controller, service, DTO, MCP handler
- Unit test examples
- Integration test examples
- Common error scenarios with solutions
- Best practices and tips

## Implementation Checklist

### Backend (NestJS API)

- [ ] Create `UpdateADROptionDto` in `/apps/product-initiatives-api/src/architecture-decision-records/dto/update-adr-option.dto.ts`
- [ ] Add `updateOption()` method to `ADRsService` with index validation and partial update logic
- [ ] Add unit tests for `updateOption()` in `adrs.service.spec.ts`
- [ ] Add `PATCH :id/options/:optionIndex` endpoint to `ADRsController`
- [ ] Add integration tests for new endpoint in `adrs.controller.integration.spec.ts`

### MCP Server

- [ ] Add `update_architecture_decision_record_option` tool definition to `adrs.tools.ts`
- [ ] Add tool handler case in `handleADRsToolCall()` function
- [ ] Test MCP tool through Claude Desktop or MCP client

### Testing

- [ ] Unit tests: DTO validation, service logic, option index validation
- [ ] Integration tests: endpoint behavior, error cases, partial updates
- [ ] Contract tests: verify OpenAPI spec matches implementation
- [ ] Manual testing: test through curl, Postman, and MCP tool

### Documentation

- [ ] Update API documentation with new endpoint
- [ ] Update MCP tool listing with new tool
- [ ] Add examples to project README if applicable

## Dependencies

**No new dependencies required**. All needed packages already in use:

- class-validator (DTO validation)
- class-transformer (DTO transformation)
- @nestjs/common (controller/service decorators)
- TypeORM (entity persistence)

## Migration Strategy

**No migration required**:

- Additive API change (new endpoint, no breaking changes)
- No database schema changes
- No data migration needed
- Backward compatible with all existing clients

**Deployment**: Standard deployment, no special steps required.

## Success Metrics

After implementation:

1. All unit tests pass (80%+ coverage on new code)
2. All integration tests pass
3. OpenAPI contract validated against implementation
4. MCP tool successfully tested through Claude Desktop
5. Can update single option field in <10 seconds
6. Can update multiple option fields in single request
7. Validation errors are clear and actionable
8. Non-updated fields and options remain unchanged

## Next Steps

1. Review this plan and all Phase 0/1 artifacts
2. Run `/speckit.tasks` to generate task breakdown
3. Begin implementation following TDD approach
4. Use `nx affected:test` to validate changes
5. Create PR when all tests pass and implementation is complete
