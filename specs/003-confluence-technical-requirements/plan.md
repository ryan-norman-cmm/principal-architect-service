# Implementation Plan: Publish Technical Requirements to Confluence

**Branch**: `003-confluence-technical-requirements` | **Date**: 2025-11-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-confluence-technical-requirements/spec.md`

## Summary

Enable publishing of technical requirements documents to Confluence in ADF format through the MCP server. The feature follows the established pattern of `InitiativeReleasesConfluencePublisherService` and `ProductRequirementsConfluencePublisherService`, creating a mapper to transform the complex technical-requirements schema into structured, navigable Confluence documents. This enables technical leads to share specifications with engineers and stakeholders in the central documentation system.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**: NestJS 11+, TypeORM, @modelcontextprotocol/sdk, @product-initiatives-api/confluence-client
**Storage**: File-based JSON storage (existing TechnicalRequirementsStorageService)
**Testing**: Vitest for unit/integration tests, Playwright for E2E tests
**Target Platform**: Node.js 18+ server, MCP tools for Claude Desktop
**Project Type**: NX monorepo - extending existing product-initiatives-api application
**Performance Goals**: Publish complete technical requirements document to Confluence in under 15 seconds
**Constraints**: Must use ADF format only (no Wiki Markup), must not create pages (only update existing), must handle complex table structures (RBAC, workflows, decision tables)
**Scale/Scope**: Support technical requirements documents with 100+ RBAC rules, 50+ workflow steps, and complex nested decision tables

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all service and mapper methods
- [x] **Testing Standards**: TDD approach confirmed with co-located test files, 80%+ coverage target for publisher service and mapper
- [x] **MCP Experience**: Existing MCP tool pattern for `technical_requirements_publish` to be added following `publish_initiative_releases` pattern
- [x] **Resource Management**: Existing technical-requirements resource follows CRUD pattern, `confluencePageUrl` field already in schema
- [x] **NX Best Practices**: Working within existing NX structure, using affected commands, respecting library boundaries
- [x] **Schema Architecture**: JSON Schema exists at `libs/resource-schemas/src/lib/schemas/technical-requirements.schema.json`, TypeScript interface exists in models library, no schema changes needed for this feature
- [x] **Confluence Publishing**: ADF format exclusively via ADFBuilder, TechnicalRequirementsToADFMapper class to be created in mappers directory, TechnicalRequirementsConfluencePublisherService following established publisher pattern, no Wiki Markup

## Project Structure

### Documentation (this feature)

```text
specs/003-confluence-technical-requirements/
├── plan.md              # This file
├── research.md          # Phase 0: ADF table patterns for complex structures
├── data-model.md        # Phase 1: ADF document structure mapping
├── quickstart.md        # Phase 1: How to use the publish tool
└── contracts/           # Phase 1: MCP tool contract for publish
```

### Source Code (repository root)

```text
apps/product-initiatives-api/src/technical-requirements/
├── mappers/
│   ├── technical-requirements-to-adf.mapper.ts       # NEW: ADF transformation logic
│   └── technical-requirements-to-adf.mapper.spec.ts  # NEW: Mapper unit tests
├── services/
│   ├── technical-requirements-confluence-publisher.service.ts       # NEW: Publisher service
│   └── technical-requirements-confluence-publisher.service.spec.ts  # NEW: Publisher tests
│   └── technical-requirements-storage.service.ts    # EXISTS: Used for loading documents
└── technical-requirements.controller.ts              # MODIFIED: Add publish endpoint

apps/product-initiatives-mcp/src/tools/
└── technical-requirements/
    └── publish-technical-requirements.tool.ts        # NEW: MCP tool for publishing

libs/confluence-client/src/lib/
├── adf/
│   ├── types.ts                                      # EXISTS: ADF type definitions
│   └── builder.ts                                    # EXISTS: ADFBuilder fluent API
└── services/
    └── confluence.service.ts                         # EXISTS: Confluence API client

apps/product-initiatives-api/src/technical-requirements/
└── integration/
    └── technical-requirements-confluence-publisher.integration.spec.ts  # NEW: E2E test
```

**Structure Decision**: Extending the existing `technical-requirements` module within `product-initiatives-api` following the same pattern as `initiative-releases` and `product-requirements`. All new code co-located with existing technical requirements domain logic. The mapper and publisher service follow established Confluence publishing patterns from the constitution.

## Complexity Tracking

> **No violations** - This implementation fully complies with the constitution:
>
> - Uses existing ADF patterns and ADFBuilder
> - Follows established publisher service pattern
> - No new infrastructure or patterns required
> - Leverages existing MCP tool generation patterns

## Phase 0: Research & Design Decisions

### Research Tasks

1. **ADF Table Patterns for Complex Structures**

   - Research how to represent large tables (100+ rows) in ADF
   - Investigate optimal column layouts for RBAC tables (6 columns)
   - Study decision table rendering patterns (dynamic columns based on inputs/outputs)
   - Determine best practices for workflow step tables with conditional columns

2. **ADF Code Block Usage**

   - Research syntax highlighting options for FHIR paths and technical notation
   - Investigate inline code vs code blocks for OAuth2 scopes and API endpoints
   - Determine best formatting for JSON payloads in event specifications

3. **Table Size and Performance**

   - Research Confluence ADF table rendering limits
   - Investigate pagination strategies if needed for large RBAC/workflow tables
   - Study performance implications of deeply nested panel structures

4. **Existing Mapper Patterns**
   - Analyze `InitiativeReleasesToADFMapper` for table generation patterns
   - Review `ADRToADFMapper` for panel and code block usage
   - Extract reusable patterns for heading hierarchy and conditional sections

### Design Decisions

See [research.md](./research.md) for detailed findings and decisions.

## Phase 1: Implementation Design

### Data Model

The technical requirements document structure is already defined in `libs/resource-schemas/src/lib/schemas/technical-requirements.schema.json`. The ADF mapping strategy will transform this nested structure into a hierarchical Confluence document.

See [data-model.md](./data-model.md) for the complete ADF document structure and mapping strategy.

### API Contracts

#### MCP Tool: `technical_requirements_publish`

```typescript
{
  name: "technical_requirements_publish",
  description: "Publish a technical requirements document to Confluence in ADF format",
  inputSchema: {
    type: "object",
    properties: {
      id: {
        type: "string",
        description: "UUID of the technical requirements document to publish"
      }
    },
    required: ["id"]
  }
}
```

**Output**:

```json
{
  "success": true,
  "pageUrl": "https://confluence.example.com/pages/123456"
}
```

or

```json
{
  "success": false,
  "error": "Confluence page URL is required. Please set it via update_technical_requirements first."
}
```

#### REST Endpoint (Internal)

```
POST /api/technical-requirements/:id/publish-to-confluence
```

**Response**: Same as MCP tool output

See [contracts/](./contracts/) for complete API specifications.

### Component Design

#### TechnicalRequirementsToADFMapper

**Responsibilities**:

- Transform technical requirements JSON to ADF document
- Generate complex tables (OAuth2 scopes, RBAC, workflows, decision tables)
- Handle conditional sections (only include populated data)
- Validate generated ADF before returning

**Key Methods**:

```typescript
mapToADF(resource: TechnicalRequirementsDocument): ADFDoc
private buildMetadataSection(builder: ADFBuilder, metadata): void
private buildAssumptions(builder: ADFBuilder, assumptions: string[]): void
private buildProblemSolutionContext(builder: ADFBuilder, context): void
private buildSecurityAuthentication(builder: ADFBuilder, security): void
private buildOAuth2ScopesTable(builder: ADFBuilder, scopes): void
private buildRBACTable(builder: ADFBuilder, controls): void
private buildServiceDependencies(builder: ADFBuilder, deps): void
private buildWorkflowOrchestration(builder: ADFBuilder, workflows): void
private buildWorkflowDetailsTable(builder: ADFBuilder, workflow): void
private buildDecisionTable(builder: ADFBuilder, table): void
private buildEventsNotifications(builder: ADFBuilder, events): void
private buildUITechnicalRequirements(builder: ADFBuilder, uiReqs): void
private buildPerformanceScale(builder: ADFBuilder, performance): void
private buildTestingQuality(builder: ADFBuilder, testing): void
private buildRisksMitigations(builder: ADFBuilder, risks): void
private buildOpenQuestions(builder: ADFBuilder, questions): void
```

**Table Generation Patterns**:

- OAuth2 Scopes: 3-column table (Scope, Purpose, User Roles)
- RBAC: 6-column table (Role, Control Name, Resource, Access Level, Context, Required Scope)
- Workflow Definitions: 7-column table (Name, Type, BPM Elements, DMN Tables, External Calls, Human Tasks, Error Paths)
- Decision Tables: Dynamic columns (Table Name header, then input columns, output columns, action column)
- Service Dependencies: Separate tables for internal services, outgoing/incoming external integrations

#### TechnicalRequirementsConfluencePublisherService

**Responsibilities**:

- Load technical requirements from storage
- Validate confluencePageUrl field is set
- Extract page ID from URL
- Transform document using mapper
- Call ConfluenceService to update page
- Return success/error result

**Pattern**: Identical to `InitiativeReleasesConfluencePublisherService` but using technical requirements domain models.

```typescript
@Injectable()
export class TechnicalRequirementsConfluencePublisherService {
  private mapper = new TechnicalRequirementsToADFMapper();

  constructor(
    private readonly storage: TechnicalRequirementsStorageService,
    private readonly confluenceService: ConfluenceService
  ) {}

  async publish(id: string): Promise<PublishResult> {
    // 1. Load document
    // 2. Validate confluencePageUrl
    // 3. Extract page ID
    // 4. Map to ADF
    // 5. Update Confluence page
    // 6. Return result
  }

  private extractPageIdFromUrl(url: string): string | null {
    // Regex: /\/pages\/(\d+)/
  }
}
```

### Testing Strategy

**Unit Tests** (TDD - write first):

1. `TechnicalRequirementsToADFMapper.spec.ts`:

   - Test each section builder method independently
   - Verify table structure for OAuth2 scopes (3 columns, proper headers)
   - Verify RBAC table structure (6 columns, all fields present)
   - Verify decision table with dynamic columns
   - Verify conditional sections (only rendered when data present)
   - Verify ADFValidator passes for generated documents
   - Test empty/minimal documents (only required fields)

2. `TechnicalRequirementsConfluencePublisherService.spec.ts`:
   - Test successful publish flow
   - Test missing confluencePageUrl error
   - Test invalid URL format error
   - Test document not found error
   - Test Confluence API failure handling
   - Test page ID extraction logic

**Integration Tests**:

1. `technical-requirements-confluence-publisher.integration.spec.ts`:
   - Create test technical requirements document
   - Set confluencePageUrl
   - Call publish service
   - Verify Confluence API called with correct parameters
   - Verify ADF structure is valid
   - Verify success result returned

**E2E Tests** (Playwright):

1. Full publish workflow via MCP tool
2. Verify published content renders correctly in Confluence UI
3. Test table rendering for large datasets

### Quickstart Guide

See [quickstart.md](./quickstart.md) for developer onboarding and usage examples.

## Phase 2: Task Generation

**Note**: Task generation happens via `/speckit.tasks` command after Phase 1 is complete. Tasks will be prioritized following the user story priorities from the specification (P1: core publishing, P2: formatting, P3: navigation).

## Dependencies

**External**:

- `@product-initiatives-api/confluence-client` - Existing library with ADFBuilder and ConfluenceService
- Confluence Cloud API - Existing authentication and access

**Internal**:

- `apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-storage.service.ts` - Load documents
- `libs/resource-schemas/src/lib/schemas/technical-requirements.schema.json` - Source schema
- `@product-initiatives-api/technical-requirements-models` - TypeScript interfaces
- `product-initiatives-mcp` - MCP server for tool registration

**No Breaking Changes**: All new code, no modifications to existing schemas or APIs except:

- Add publish endpoint to `TechnicalRequirementsController`
- Register new MCP tool in MCP server

## Risks & Mitigations

| Risk                                                              | Impact                                  | Probability | Mitigation                                                                                |
| ----------------------------------------------------------------- | --------------------------------------- | ----------- | ----------------------------------------------------------------------------------------- |
| Large tables (100+ RBAC rules) exceed Confluence rendering limits | High - feature unusable for large specs | Medium      | Research Confluence table limits in Phase 0; implement pagination or sectioning if needed |
| Decision table dynamic column logic is complex                    | Medium - delays delivery                | Low         | Study existing table generation patterns; start with fixed columns and iterate            |
| ADF validation failures for complex nested structures             | High - publish failures                 | Medium      | Implement comprehensive unit tests; validate incrementally during mapper development      |
| Performance degradation for large documents                       | Low - slow but functional               | Low         | Benchmark mapper performance; optimize if transformation exceeds 5 seconds                |

## Success Criteria (from Spec)

- SC-001: Technical leads can publish in under 15 seconds
- SC-002: Engineers can locate sections in under 30 seconds (heading hierarchy)
- SC-003: 95% success rate on first attempt
- SC-004: No manual formatting fixes required
- SC-005: Successful update and republish without duplicate pages
- SC-006: Complex tables render correctly without horizontal scrolling

## Next Steps

1. ✅ Plan complete - review and approve
2. ⏭️ Run `/speckit.tasks` to generate implementation tasks
3. ⏭️ Begin TDD implementation starting with mapper unit tests
4. ⏭️ Integration tests and E2E validation
5. ⏭️ MCP tool registration and documentation
