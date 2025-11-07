# Implementation Plan: Miro Diagram Embedding in ADR Confluence Pages

**Branch**: `001-miro-diagram-embed` | **Date**: 2025-11-07 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-miro-diagram-embed/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Extend the existing ADR to ADF mapper to embed Miro diagrams within Confluence expand components. When an ADR option includes a Miro diagram reference, the system will generate ADF that positions a collapsible expand component (collapsed by default) after the option description and before key benefits/risks. The expand uses the diagram title as header text, embeds the Miro board using Confluence's native Miro macro extension, and displays the description below the embed in styled text (light gray, italic).

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, @product-initiatives-api/confluence-client (ADFBuilder, ADFValidator), @product-initiatives-api/architecture-decision-records-models
**Storage**: File-based JSON storage (existing ADR storage service pattern)
**Testing**: Vitest for unit tests (co-located with mapper), integration tests for Confluence publishing
**Target Platform**: Node.js 18+ server (NX monorepo)
**Project Type**: NX monorepo library extension (existing Confluence client library)
**Performance Goals**: ADF generation under 100ms per ADR, Confluence API updates under 2 seconds
**Constraints**: Must use ADF format exclusively (no Wiki Markup), must validate all generated ADF before publishing
**Scale/Scope**: Support multiple diagrams per ADR option, handle missing/invalid diagram data gracefully

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all new methods
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located with mapper
- [ ] **MCP Experience** (N/A): No new MCP tools required - feature extends existing ADF mapper
- [ ] **Resource Management** (N/A): No new resource types - extends existing ADR resource
- [x] **NX Best Practices**: Library boundaries respected (confluence-client lib), affected commands will be used for testing
- [x] **Schema Architecture**: Uses existing ADR models from @product-initiatives-api/architecture-decision-records-models, extends ADROptionDiagram interface if needed for Miro URL field
- [x] **Confluence Publishing**: ADF format only, ADFBuilder usage with expand and extension nodes, extends existing ADRToADFMapper, no Wiki Markup/HTML

**Gate Status**: ✅ PASSED - All applicable constitutional requirements met

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
libs/confluence-client/src/lib/
├── mappers/
│   ├── adr-to-adf.mapper.ts           # MODIFY: Add Miro embed rendering method
│   └── adr-to-adf.mapper.spec.ts      # MODIFY: Add tests for Miro embed
├── adf/
│   ├── types.ts                        # VERIFY: Ensure ADFExpand and ADFExtension types exist
│   ├── adf.builder.ts                  # MODIFY: Add expand() and extension() methods if missing
│   └── adf.validator.ts                # VERIFY: Validation covers expand and extension nodes

libs/architecture-decision-records-models/src/lib/
├── adr-template-context.interface.ts   # VERIFY: ADROptionDiagram has miroLink field
└── adr-option-diagram.interface.ts     # MODIFY: Add miroLink optional field if missing
```

**Structure Decision**: This feature extends the existing confluence-client library by modifying the ADRToADFMapper class. The changes are localized to:

1. The mapper class (adding Miro embed rendering logic)
2. The mapper tests (TDD coverage for new functionality)
3. The ADR models (ensuring miroLink field exists on diagrams)
4. The ADF builder (adding expand/extension node support if needed)

No new libraries or services are required - this is an enhancement to existing publishing infrastructure.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitutional violations. This feature follows all established patterns:

- Uses existing ADF builder infrastructure
- Extends existing mapper following Single Responsibility Principle
- Maintains TDD approach with co-located tests
- Leverages existing type-safe models and interfaces

## Phase 0: Research (Complete)

**Artifacts**: `research.md`

**Key Findings**:

1. ADF expand node structure validated (native support confirmed)
2. **Miro embed uses extension node with `miro-macro-resizing` extensionKey** (NOT embedCard)
3. Extension node invokes Confluence's native Miro macro for full embed functionality
4. Text styling uses em + textColor marks (pattern verified in existing code)
5. Positioning logic identified in renderDiagrams() method (line 452 of mapper)
6. UUID generation needed for macroId and localId (crypto.randomUUID())

**Decisions Made**:

- Use expand node for collapsible container
- Use extension node for Miro macro embedding
- Extend ADROptionDiagram with optional miroLink field
- Modify existing renderDiagrams() to dispatch to new renderDiagramWithMiroEmbed()
- Graceful fallback to Mermaid when miroLink absent

## Phase 1: Design & Contracts (Complete)

**Artifacts**:

- `data-model.md` - Interface extensions and data flow
- `contracts/README.md` - Internal contracts and ADF output structure
- `quickstart.md` - Developer implementation guide
- `CLAUDE.md` (updated) - Agent context with new technologies

**Data Model Changes**:

1. `ADROptionDiagram.miroLink?: string` - Optional Miro embed URL field
2. `ADFExpand` interface - Type definition for expand nodes
3. `ADFExtension` interface - Type definition for extension nodes
4. `MiroExtensionConfig` helper type - Configuration structure

**Builder API Extensions**:

1. `ADFBuilder.expand(title, builder)` - Collapsible section builder
2. `ADFBuilder.extension(config)` - Extension node builder

**Mapper Changes**:

1. New method: `renderDiagramWithMiroEmbed(diagram, builder)` - Miro embed rendering
2. Modified method: `renderDiagrams(option, builder)` - Dispatch logic
3. Validation: Existing ADFValidator covers new node types

**Testing Strategy**:

- TDD approach with tests before implementation
- Unit tests for all scenarios (with/without miroLink, missing fields, UUID uniqueness)
- Integration tests for full ADR publishing flow
- Target: 80%+ code coverage

## Constitution Check (Post-Design Re-evaluation)

**Status**: ✅ PASSED - No new violations introduced

**Verification**:

- [x] **Type Safety**: All new methods have explicit return types, no `any` types used
- [x] **TDD**: Quickstart guide specifies RED-GREEN-REFACTOR workflow
- [x] **Code Quality**: ESLint/Prettier checks required before commit
- [x] **Testing**: 80%+ coverage target maintained with co-located tests
- [x] **ADF Compliance**: All new ADF nodes validated before publishing
- [x] **Backward Compatibility**: Optional fields with fallback ensure no breaking changes

## Next Steps

**Command**: `/speckit.tasks`

This will generate `tasks.md` with a dependency-ordered implementation checklist based on this plan.

**Implementation Order** (recommended):

1. Extend ADROptionDiagram interface with miroLink field
2. Add ADF type definitions (Expand, Extension) if missing
3. Implement ADFBuilder.expand() and extension() methods
4. Write failing tests for Miro embed rendering
5. Implement renderDiagramWithMiroEmbed() method
6. Modify renderDiagrams() to use new method
7. Add edge case tests (missing fields, fallback logic)
8. Run integration tests with Confluence test page
9. Quality checks (lint, typecheck, coverage)
10. Create PR with implementation and test evidence

**Estimated Effort**: 4-6 hours (based on code complexity analysis)

- Interface extensions: 30 minutes
- Builder methods: 1 hour
- Mapper implementation: 2 hours
- Testing: 2-3 hours
- Integration validation: 30 minutes
