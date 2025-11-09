# Implementation Plan: ADR Page Properties

**Branch**: `001-adr-page-properties` | **Date**: 2025-11-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-adr-page-properties/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add Confluence page properties macro to the top of ADR pages using ADF (Atlassian Document Format). This will enable ADRs to be filtered and aggregated using Confluence's Page Properties Report macro. The implementation will extend the existing ADFBuilder with a new `pageProperties()` method and update the ADRToADFMapper to include page properties before all other content.

**Technical Approach**: Leverage existing ADF infrastructure (ADFBuilder, ADFValidator, ADRToADFMapper) to add a page properties extension node using the same pattern established for Miro embeds and Table of Contents. Research the correct extensionKey and parameter structure for Confluence page properties macro.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, @product-initiatives-api/confluence-client (ADFBuilder, ADFValidator), @product-initiatives-api/architecture-decision-records-models
**Storage**: File-based JSON storage (existing ADR storage service pattern)
**Testing**: Vitest (unit tests), Playwright (E2E tests for Confluence publishing)
**Target Platform**: Node.js 18+ server, Confluence Cloud API
**Project Type**: NX monorepo library extension + service update
**Performance Goals**: Page properties generation <50ms, no impact on existing ADR publish performance
**Constraints**: Must use ADF format only (no Wiki Markup), must be compatible with Confluence Page Properties Report macro, page properties must appear before all other content
**Scale/Scope**: Extends existing confluence-client library, modifies ADRToADFMapper, impacts all ADR publications

**User Input Consideration**: "Ensure there is an intuitive builder object for handling page properties in our mapper for ADF format" - This means we need to create a dedicated `pageProperties()` method on ADFBuilder that provides a clean, type-safe API for defining page property fields.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all new methods
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located with builder and mapper files
- [x] **MCP Experience** (if applicable): N/A - No MCP tools affected by this change
- [x] **Resource Management** (if applicable): N/A - No new resources created, only modifying existing ADR publishing
- [x] **NX Best Practices**: Library boundaries respected (confluence-client), affected commands will be used for testing
- [x] **Schema Architecture** (if applicable): N/A - No schema changes, only ADF document structure changes
- [x] **Confluence Publishing**: ✅ ADF format only, ADFBuilder extension planned, mapper class updated, publisher service unchanged, no Wiki Markup/HTML

**Post-Design Re-check**: _(To be completed after Phase 1)_

- [ ] All new methods have explicit return types
- [ ] Tests written before implementation (TDD)
- [ ] ADFBuilder extension follows existing patterns (Miro, TOC)
- [ ] ADF validation covers page properties structure

## Project Structure

### Documentation (this feature)

```text
specs/001-adr-page-properties/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output: Page properties ADF format research
├── data-model.md        # Phase 1 output: N/A (no data model changes)
├── quickstart.md        # Phase 1 output: How to use page properties builder
├── checklists/
│   └── requirements.md  # Requirements checklist (already created)
└── spec.md              # Feature specification (already created)
```

### Source Code (repository root)

```text
libs/confluence-client/src/lib/adf/
├── types.ts                      # ADD: ADFPageProperties interface
├── adf.builder.ts                # MODIFY: Add pageProperties() method
├── adf.builder.spec.ts           # ADD: Tests for pageProperties()
└── adf.validator.ts              # MODIFY: Add validation for page properties extension

libs/confluence-client/src/lib/mappers/
├── adr-to-adf.mapper.ts          # MODIFY: Add page properties at top of document
└── adr-to-adf.mapper.spec.ts     # MODIFY: Add tests for page properties rendering

apps/product-initiatives-api/src/architecture-decision-records/
└── services/
    └── adr-confluence-publisher.service.spec.ts  # MODIFY: E2E test for page properties
```

**Structure Decision**: This is a library extension to the existing confluence-client library, not a new feature requiring separate directory structure. We're adding new capabilities to ADFBuilder and updating the ADRToADFMapper to use them.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations - all constitution requirements met.

## Phase 0: Research & Unknowns

**Objective**: Resolve all NEEDS CLARIFICATION items and research best practices for implementing Confluence page properties in ADF format.

### Research Tasks

1. **Confluence Page Properties ADF Format**:

   - Determine the correct `extensionKey` for page properties macro
   - Identify required `parameters.macroParams` structure
   - Find examples of page properties in ADF JSON format
   - Validate compatibility with Page Properties Report macro

2. **Page Properties Field Mapping**:

   - Map ADR metadata fields to page properties fields
   - Determine field types (text, date, status, user)
   - Research how to handle optional/nullable fields
   - Identify best practices for property naming (camelCase vs snake_case vs Title Case)

3. **ADFBuilder Extension Pattern**:
   - Study existing extension() method implementation (Miro, TOC)
   - Design page properties builder API for intuitive usage
   - Determine if properties should be passed as key-value pairs or structured object
   - Consider whether to support property groups or single flat list

### Deliverable

`research.md` containing:

- Confluence page properties ADF format specification
- Recommended field structure and naming conventions
- Builder API design (method signature and usage examples)
- Validation requirements for page properties

## Phase 1: Design & Contracts

**Prerequisites:** `research.md` complete

### 1. Data Model

**File**: `data-model.md`

Since this feature doesn't introduce new entities or database changes, the data model document will focus on:

- ADF structure for page properties extension node
- TypeScript interfaces for page properties configuration
- Mapping from ADR metadata to page properties fields

**Key Interfaces** (to be defined in `libs/confluence-client/src/lib/adf/types.ts`):

```typescript
interface ADFPageProperties {
  type: 'extension';
  attrs: {
    extensionType: 'com.atlassian.confluence.macro.core';
    extensionKey: string; // To be determined in research
    parameters: {
      macroParams: Record<string, { value: string }>;
      macroMetadata: {
        // Structure to be determined in research
      };
    };
    layout: 'default';
    localId: string;
  };
}

interface PagePropertyField {
  name: string;
  value: string | null;
  type?: 'text' | 'date' | 'status' | 'user';
}
```

### 2. API Contracts

**Directory**: `contracts/`

No external API contracts needed - this is an internal library extension.

**Internal Contract** (ADFBuilder method signature):

```typescript
/**
 * Add page properties macro to the document
 * @param properties - Map of property names to values
 * @example
 * builder.pageProperties({
 *   'Status': 'Approved',
 *   'Owner': 'Jane Smith',
 *   'Priority': 'High',
 *   'Decision': 'Option 2: Cloud Architecture'
 * });
 */
pageProperties(properties: Record<string, string | null>): this;
```

### 3. Quickstart Guide

**File**: `quickstart.md`

Content:

- How to add page properties to an ADF document using ADFBuilder
- Example code showing integration with ADRToADFMapper
- How to verify page properties in published Confluence pages
- How to create Page Properties Report dashboards

### 4. Agent Context Update

Run `.specify/scripts/bash/update-agent-context.sh claude` to update `CLAUDE.md` with:

- New ADFBuilder pageProperties() method
- Updated ADRToADFMapper pattern showing page properties usage

**Output**: `data-model.md`, `quickstart.md`, updated `CLAUDE.md`

## Implementation Notes

### Key Design Decisions (from User Input)

The user specifically requested "an intuitive builder object for handling page properties". This means:

1. **Fluent API**: The `pageProperties()` method should return `this` to allow chaining
2. **Simple Interface**: Accept a plain `Record<string, string | null>` for properties
3. **Type Safety**: Use TypeScript interfaces to ensure correct structure
4. **Consistent Pattern**: Follow the same pattern as `extension()`, `tableOfContents()`, etc.

### Testing Strategy

1. **Unit Tests** (TDD):

   - Write tests for `pageProperties()` method before implementation
   - Verify generated ADF structure matches expected format
   - Test validation with ADFValidator
   - Cover edge cases (null values, empty properties, long values)

2. **Integration Tests**:

   - Test ADRToADFMapper generates page properties before other content
   - Verify all ADR metadata fields map correctly
   - Test with ADRs missing optional metadata

3. **E2E Tests**:
   - Publish test ADR to Confluence and verify page properties render
   - Create Page Properties Report and verify ADR appears in results
   - Test filtering by status, priority, owner

### Risks & Mitigations

| Risk                                                   | Mitigation                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Confluence page properties ADF format undocumented     | Research existing Confluence pages with page properties, use Confluence API to inspect ADF |
| Page Properties Report macro doesn't detect properties | Test with minimal example first, validate extensionKey and parameter structure             |
| Long property values break layout                      | Add truncation or wrapping logic, test with realistic data                                 |
| Property naming inconsistencies                        | Establish conventions in research phase, document in quickstart                            |

## Next Steps

1. Complete Phase 0 research (generate `research.md`)
2. Update this plan with research findings
3. Complete Phase 1 design (generate `data-model.md` and `quickstart.md`)
4. Run `/speckit.tasks` to generate implementation tasks
5. Execute tasks following TDD approach
