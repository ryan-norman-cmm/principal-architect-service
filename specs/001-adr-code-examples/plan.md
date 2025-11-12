# Implementation Plan: ADR Option Code Examples

**Branch**: `001-adr-code-examples` | **Date**: 2025-11-12 | **Spec**: [spec.md](./spec.md)

## Summary

Add code example sections to ADR options with support for multiple code blocks and explanatory text. Each option can include a code examples section containing an ordered array of content items (text paragraphs and code blocks), rendered in Confluence using ADF format with proper syntax highlighting.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, @product-initiatives-api/confluence-client (ADFBuilder, ADFValidator), @product-initiatives-api/architecture-decision-records-models
**Storage**: File-based JSON storage (existing ADR storage service pattern)
**Testing**: Vitest for unit/integration tests, Playwright for E2E Confluence rendering verification
**Target Platform**: Node.js 18+ server, Confluence Cloud API
**Project Type**: NX monorepo - modifications to existing libraries
**Performance Goals**: Code examples render in under 500ms, support up to 20 code blocks per option
**Constraints**: Must preserve existing ADR data structure, ADF format mandatory per constitution, code blocks limited to 50,000 characters each
**Scale/Scope**: Supports 50+ programming languages for syntax highlighting, handles ADRs with 10+ options each containing multiple code examples

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all mapper methods
- [x] **Testing Standards**: TDD approach confirmed with tests co-located in same directory, 80%+ coverage target set
- [x] **MCP Experience** (if applicable): N/A - no MCP tools modified
- [x] **Resource Management** (if applicable): Follows existing ADR CRUD pattern, updates extend existing ADROption interface
- [x] **NX Best Practices**: Library boundaries respected, affected commands will be used, no new libraries needed
- [x] **Schema Architecture** (if applicable): JSON Schema updated in `libs/resource-schemas`, TypeScript interface updated in `@product-initiatives-api/architecture-decision-records-models`, DTOs will be updated to support new fields
- [x] **Confluence Publishing** (if applicable): **CRITICAL** - ADF format only, ADFBuilder.codeBlock() method will be used, ADRToADFMapper extended, no Wiki Markup/HTML

## Project Structure

### Documentation (this feature)

```text
specs/001-adr-code-examples/
├── plan.md              # This file
├── research.md          # Phase 0: ADF code block rendering research
├── data-model.md        # Phase 1: Code example data structures
├── quickstart.md        # Phase 1: Usage guide
└── tasks.md             # Phase 2: Task breakdown (created by /speckit.tasks)
```

### Source Code (repository root)

```text
libs/
├── architecture-decision-records-models/
│   └── src/lib/
│       └── architecture-decision-records.interfaces.ts    # Add CodeExampleContent interfaces
│
├── resource-schemas/
│   └── src/lib/schemas/
│       └── architecture-decision-records.schema.json      # Add codeExamples field to options
│
└── confluence-client/
    └── src/lib/
        └── mappers/
            └── adr-to-adf.mapper.ts                       # Add renderCodeExamples() method
            └── adr-to-adf.mapper.spec.ts                  # Add code examples tests

apps/product-initiatives-api/
└── src/architecture-decision-records/
    ├── dto/
    │   ├── create-architecture-decision-record.dto.ts     # Update to include codeExamples
    │   └── update-architecture-decision-record.dto.ts     # Update to include codeExamples
    └── architecture-decision-records.service.spec.ts      # Add tests for code examples persistence

tests/e2e/
└── confluence/
    └── adr-code-examples.spec.ts                          # E2E test for Confluence rendering
```

**Structure Decision**: Extends existing ADR infrastructure with minimal changes. All code example functionality is additive (optional field), ensuring backward compatibility with existing ADRs.

## Complexity Tracking

No constitution violations detected. All changes align with established patterns:

- Uses existing ADF builder patterns (similar to diagram rendering)
- Follows existing ADROption extension pattern (like diagrams field)
- Maintains file-based JSON storage approach
- Uses established mapper pattern in confluence-client

---

## Phase 0: Outline & Research

### Research Goals

1. **ADF Code Block Specification**: Understand exact ADF structure for code blocks with syntax highlighting
2. **Content Ordering**: Determine best data structure for maintaining order of text and code blocks
3. **Language Support**: Identify complete list of supported CodeBlockLanguage values in ADF
4. **Rendering Strategy**: Research how to interleave text paragraphs and code blocks in ADF
5. **Storage Format**: Design JSON structure that's easy to author and maps cleanly to ADF

### Key Research Questions

- **Q1: Data Structure for Mixed Content**

  - **Decision**: Use array of discriminated union types: `Array<TextContent | CodeBlockContent>`
  - **Rationale**: Preserves ordering, type-safe, easy to iterate in mapper
  - **Alternatives considered**:
    - Separate arrays for text and code (loses ordering)
    - Single string with markdown (harder to validate, parse, and map to ADF)

- **Q2: ADF Code Block Language Support**

  - **Decision**: Reuse existing `CodeBlockLanguage` type from `libs/confluence-client/src/lib/adf/types.ts`
  - **Rationale**: Already supports 50+ languages including typescript, javascript, json, yaml, python, java, sql, etc.
  - **Alternatives considered**: Define new enum (would duplicate existing type)

- **Q3: Text Content Formatting**

  - **Decision**: Support plain text paragraphs (no inline formatting initially)
  - **Rationale**: Keeps initial implementation simple, matches user request for "non-code text"
  - **Alternatives considered**: Full markdown support (over-engineered for initial use case)

- **Q4: Rendering Location in ADR**

  - **Decision**: Render code examples after option overview, before diagrams section
  - **Rationale**: Code examples provide implementation context before architectural diagrams
  - **Alternatives considered**: After diagrams (less intuitive flow), after pros/cons (too late in narrative)

- **Q5: Migration Strategy**
  - **Decision**: Make codeExamples field optional on ADROption interface
  - **Rationale**: Existing ADRs continue to work without modification
  - **Alternatives considered**: Required field with empty array default (forces unnecessary updates)

### Research Artifacts

Phase 0 research will be documented in `research.md` with the following structure:

- ADF Code Block Structure and validation rules
- ADFBuilder usage patterns for code blocks
- Recommended data model (discriminated unions)
- Mapper implementation strategy
- Language support matrix

See `research.md` (generated in Phase 0) for complete details.

---

## Phase 1: Design & Contracts

Phase 1 deliverables will be generated in separate files:

### Data Model

**File**: `data-model.md`

Will document:

- CodeExampleContent discriminated union type
- TextContent and CodeBlockContent interfaces
- JSON Schema extensions for ADR options
- Validation rules and constraints
- Data flow and migration strategy

### Quickstart Guide

**File**: `quickstart.md`

Will document:

- Basic usage examples with code
- Multiple code block examples
- Rendering patterns
- Testing approach
- Best practices

### Agent Context Update

After Phase 1 design is complete, run:

```bash
.specify/scripts/bash/update-agent-context.sh claude
```

This will add the following technologies to CLAUDE.md:

- TypeScript 5.9+ with strict mode enabled + NestJS 11+, @product-initiatives-api/confluence-client (ADFBuilder, ADFValidator), @product-initiatives-api/architecture-decision-records-models

---

## Phase 2: Implementation Tasks

Phase 2 task breakdown will be generated by the `/speckit.tasks` command and saved in `tasks.md`.

Tasks will include:

1. Update TypeScript interfaces in architecture-decision-records-models
2. Update JSON Schema in resource-schemas
3. Update DTOs in product-initiatives-api
4. Extend ADRToADFMapper with renderCodeExamples() method
5. Add unit tests for code examples rendering
6. Add integration tests for ADR persistence with code examples
7. Add E2E tests for Confluence rendering validation
8. Update ADR creation/update flows to support code examples
9. Manual testing in Confluence with multiple code blocks and languages

---

## Completion Criteria

**Phase 0 Complete**: research.md generated with all research questions answered

**Phase 1 Complete**: data-model.md and quickstart.md generated, agent context updated

**Phase 2 Complete**: tasks.md generated by `/speckit.tasks` command

**Implementation Complete** (after /speckit.implement):

- All unit tests passing (80%+ coverage)
- Integration tests passing
- E2E tests passing with real Confluence rendering
- Code examples render correctly in Confluence with syntax highlighting
- Existing ADRs without code examples still work (backward compatibility)

---

## Next Steps

1. Run `/speckit.tasks` to generate Phase 2 task breakdown
2. Run `/speckit.implement` to execute implementation tasks
3. Verify code examples rendering in Confluence manually
4. Create pull request with all changes

## Notes

This plan follows the speckit workflow where detailed design artifacts (research.md, data-model.md, quickstart.md) are generated during execution rather than embedded inline. This keeps the plan focused on structure, decisions, and dependencies rather than full documentation.
