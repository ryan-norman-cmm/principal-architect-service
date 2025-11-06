# Implementation Plan: Publish Initiative Releases to Confluence

**Branch**: `002-confluence-releases` | **Date**: 2025-11-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-confluence-releases/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Enable publishing of initiative release documents (JSON schema format) to Confluence using ADF (Atlassian Document Format). Users will be able to publish release breakdowns with metadata, release overview tables, and detailed release information to existing Confluence pages. The implementation follows the established pattern from product-requirements and ADR publishing, ensuring consistency across all Confluence publishing features.

**User Input Context**: "Ensure our MCP server makes this easy to publish when used with an MCP client like Claude desktop and follow other best practices for structuring the document"

This means we need to:

1. Add a `publish_initiative_releases` MCP tool with clear description and simple parameters
2. Structure the ADF document with proper hierarchy (heading levels, tables, panels)
3. Make the summary table scannable and easy to navigate
4. Handle large documents efficiently (50+ releases edge case)
5. Follow ADF best practices for readability in Confluence UI

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, TypeORM, @modelcontextprotocol/sdk, @product-initiatives-api/confluence-client
**Storage**: File-based storage (initiative-releases-storage.service.ts) - no TypeORM entity exists currently
**Testing**: Vitest for unit/integration, E2E tests for MCP tool and Confluence publishing flow
**Target Platform**: NX monorepo, Node.js 18+ server
**Project Type**: NX monorepo with multiple apps and libraries
**Performance Goals**: Publishing completes in <15 seconds, handles documents with 50+ releases
**Constraints**: Must use ADF format only (no Wiki Markup), must not modify page titles, page must exist before publishing
**Scale/Scope**: ~200-500 lines of TypeScript code (mapper + publisher service + MCP tool updates), 3-4 test files

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all mapper and publisher methods
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located with implementation
- [x] **MCP Experience** (if applicable): Tool naming follows `domain_action` pattern (`publish_initiative_releases`), JSON Schema validation planned (simple: `{ id: string }`)
- [x] **Resource Management** (if applicable): Following existing CRUD pattern, initiative releases already have `create`, `list`, `get`, `update` tools
- [x] **NX Best Practices**: Library boundaries respected (using `@product-initiatives-api/confluence-client`, `@principal-architect-service/resource-schemas`), affected commands will be used
- [x] **Schema Architecture** (if applicable): JSON Schema already exists at `libs/resource-schemas/src/lib/schemas/initiative-releases.schema.json`, will be used as source of truth for mapper
- [x] **Confluence Publishing** (if applicable): ADF format only, ADFBuilder usage planned, mapper class will be `InitiativeReleasesToADFMapper`, publisher service will be `InitiativeReleasesConfluencePublisherService`, no Wiki Markup/HTML

**Status**: ✅ All checks passed - ready for Phase 0

## Project Structure

### Documentation (this feature)

```text
specs/002-confluence-releases/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (ADF structure decisions, table formatting best practices)
├── data-model.md        # Phase 1 output (mapper structure, ADF document sections)
├── quickstart.md        # Phase 1 output (how to use the publish tool from Claude Desktop)
├── contracts/           # Phase 1 output (API endpoint contract for POST /initiative-releases/:id/publish)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
# NX Monorepo Structure (relevant to this feature)

apps/product-initiatives-api/src/initiative-releases/
├── services/
│   ├── initiative-releases.service.ts                        # Existing - CRUD operations
│   ├── initiative-releases-storage.service.ts               # Existing - file storage
│   └── initiative-releases-confluence-publisher.service.ts  # NEW - Confluence publishing
├── mappers/
│   └── initiative-releases-to-adf.mapper.ts                 # NEW - ADF transformation
├── controllers/
│   └── initiative-releases.controller.ts                    # MODIFY - add publish endpoint
├── dto/
│   └── create-initiative-release.dto.ts                     # Existing - no changes
└── initiative-releases.module.ts                            # MODIFY - register new services

libs/confluence-client/src/lib/
├── mappers/
│   ├── README.md                                            # MODIFY - document new mapper
│   └── initiative-releases-to-adf.mapper.ts                 # NEW - or in app? (see research.md)
└── adf/
    ├── builders.ts                                          # Existing - ADFBuilder
    ├── validator.ts                                         # Existing - ADFValidator
    └── types.ts                                             # Existing - ADF types

product-initiatives-mcp/src/tools/
└── initiative-releases.tools.ts                             # MODIFY - add publish tool

libs/resource-schemas/src/lib/
├── schemas/
│   └── initiative-releases.schema.json                      # Existing - source of truth
└── initiative-releases-schemas.ts                           # Existing - TypeScript exports
```

**Structure Decision**: Follow the established pattern from product-requirements publishing:

1. Publisher service lives in `apps/product-initiatives-api/src/initiative-releases/services/`
2. Mapper lives in `apps/product-initiatives-api/src/initiative-releases/mappers/` (co-located with feature, not in shared lib)
3. MCP tool registration in `product-initiatives-mcp/src/tools/initiative-releases.tools.ts`
4. Reuse existing `@product-initiatives-api/confluence-client` library for ADF building and Confluence API calls

**Rationale**: Co-locating mappers with their features allows feature-specific customization while keeping shared ADF utilities in the confluence-client library. This matches the product-requirements-to-adf.mapper.ts pattern.

## Complexity Tracking

No violations detected. The implementation follows all constitution principles and reuses established patterns.
