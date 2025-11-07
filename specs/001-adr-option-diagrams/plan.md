# Implementation Plan: ADR Option Diagrams with Mermaid and Miro Integration

**Branch**: `001-adr-option-diagrams` | **Date**: 2025-11-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/Users/rnorman/Projects/principal-architect-service/specs/001-adr-option-diagrams/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add support for 0-4 Mermaid diagrams per ADR option with optional Miro links. Each diagram requires Mermaid syntax, title, description, and type (system_c4, container_c4, component_c4, sequence, workflow). Diagrams render in Confluence using ADF with 2-column layouts for pairs, full width for odd-numbered diagrams, and Miro links as clickable hyperlinks.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, @product-initiatives-api/confluence-client (ADFBuilder, ADFValidator), @product-initiatives-api/architecture-decision-records-models
**Storage**: File-based JSON storage (existing ADR storage service pattern)
**Testing**: Vitest for unit/integration tests, Playwright for E2E Confluence rendering tests
**Target Platform**: NX monorepo, Node.js 18+, Confluence Cloud
**Project Type**: NX Monorepo library + API enhancement
**Performance Goals**: Diagram rendering in Confluence <3 seconds, validation <100ms per diagram
**Constraints**: Maximum 4 diagrams per option, Mermaid syntax must be non-empty, ADF-only rendering (no Wiki Markup)
**Scale/Scope**: Enhance existing ADR system affecting ~20 ADR option records, 5 diagram types supported

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located
- [x] **MCP Experience** (if applicable): N/A - No new MCP tools, uses existing ADR MCP endpoints
- [x] **Resource Management** (if applicable): Extends existing ADR resource CRUD pattern, field naming consistent (diagrams array in options)
- [x] **NX Best Practices**: Library boundaries respected (confluence-client, architecture-decision-records-models), affected commands will be used, NX generators preferred
- [x] **Schema Architecture** (if applicable): JSON Schema update in `libs/resource-schemas/src/lib/schemas/architecture-decision-records.schema.json`, TypeScript interface update in `@product-initiatives-api/architecture-decision-records-models`, DTOs updated, existing ADR MCP tools regenerated
- [x] **Confluence Publishing** (if applicable): ADF format only, ADFBuilder usage planned for Mermaid code blocks and layouts, update existing ADRToADFMapper, leverage existing ADRConfluencePublisherService pattern

## Project Structure

### Documentation (this feature)

```text
specs/001-adr-option-diagrams/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
libs/resource-schemas/src/lib/schemas/
└── architecture-decision-records.schema.json  # Add diagrams array to options schema

libs/architecture-decision-records-models/src/lib/
└── architecture-decision-records.interfaces.ts  # Add ADROptionDiagram interface, update ADROption

libs/confluence-client/src/lib/
├── adf/
│   └── types.ts  # Verify Mermaid code block support in ADF types
└── mappers/
    └── adr-to-adf.mapper.ts  # Update to render diagrams with layout sections

apps/product-initiatives-api/src/architecture-decision-records/
├── dto/
│   ├── create-architecture-decision-record.dto.ts  # Update to include diagrams in options
│   └── update-architecture-decision-record.dto.ts  # Update to support diagram updates
├── entities/
│   └── architecture-decision-record.entity.ts  # Update options JSON column schema
└── services/
    ├── adr-confluence-publisher.service.ts  # Verify diagram rendering integration
    └── adr-confluence-publisher.service.spec.ts  # Add diagram rendering tests
```

**Structure Decision**: This feature enhances the existing ADR system within the NX monorepo. Changes are isolated to the architecture-decision-records domain, with schema updates in resource-schemas, interface updates in architecture-decision-records-models, and Confluence rendering enhancements in confluence-client. No new libraries or apps required.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

_No constitutional violations. All changes follow established patterns._
