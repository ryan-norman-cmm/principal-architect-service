<!--
Sync Impact Report
==================
Version change: 1.1.0 → 1.2.0
Amendment type: MINOR (new principle added)

Sections added:
  - VII. Confluence Publishing with ADF (Atlassian Document Format mandate)

Modified sections:
  - None

Templates requiring updates:
  ✅ plan-template.md - Constitution Check updated to include Confluence ADF verification checkbox
  ✅ spec-template.md - Requirements align with principles, no changes needed
  ✅ tasks-template.md - Already enforces TDD and schema patterns

Follow-up TODOs: None
-->

# Principal Architect Service Constitution

## Core Principles

### I. Code Quality & Type Safety

**REQUIREMENTS:**

- All code MUST be written in TypeScript with strict mode enabled
- Type safety MUST NOT be bypassed with `any` types except where absolutely necessary with explicit justification
- All functions and methods MUST have explicit return type annotations
- ESLint and Prettier MUST pass before commits are accepted
- Code MUST follow existing patterns and conventions established in the codebase
- No dead code, unused imports, or commented-out code blocks in production branches

**RATIONALE:**
Type safety prevents runtime errors and improves maintainability. Consistent formatting and linting reduce cognitive load during code review and ensure a professional codebase.

### II. Testing Standards (TDD)

**REQUIREMENTS:**

- Test-Driven Development (TDD) is MANDATORY for all new features
- Tests MUST be written before implementation code (Red-Green-Refactor cycle)
- All tests MUST reside in the same directory as the code they test (co-location)
- Minimum test coverage MUST be 80% for new code
- Integration tests MUST be written for:
  - New API endpoints and contracts
  - MCP tool implementations
  - Database operations
  - External service integrations
- Tests MUST run and pass before any commit is merged to main branches
- E2E tests using Playwright MUST cover critical user journeys

**RATIONALE:**
TDD ensures code is testable, well-designed, and correct by default. Co-located tests improve discoverability and maintainability. High coverage protects against regressions and builds confidence in refactoring.

### III. MCP Experience Excellence

**REQUIREMENTS:**

- All MCP tools MUST have clear, descriptive names following the pattern `domain_action` (e.g., `technical_requirements_create`)
- MCP tool descriptions MUST be concise (1-2 sentences) and clearly state what the tool does
- MCP tool parameters MUST use JSON Schema validation with appropriate constraints
- Error messages from MCP tools MUST be user-friendly and actionable
- MCP servers MUST handle API failures gracefully and return meaningful error context
- MCP tools MUST be organized by domain for clarity
- All MCP tools MUST be documented in the respective MCP server README

**RATIONALE:**
Excellent MCP experience ensures Claude Desktop users can efficiently interact with the system. Clear naming, validation, and error handling reduce friction and improve productivity.

### IV. Resource Management Consistency

**REQUIREMENTS:**

- All resource types (Technical Requirements, Product Requirements, Initiative Resources, etc.) MUST follow the same CRUD pattern: `create`, `list`, `get`, `update`
- All resources MUST use consistent field naming across domains:
  - `id` for unique identifiers
  - `createdAt` and `updatedAt` for timestamps
  - `status` for lifecycle state
  - `priority` for importance ranking
- DTOs MUST be validated using class-validator decorators
- Partial updates MUST use PATCH HTTP method and accept partial DTOs
- All resources MUST support filtering by common fields (status, priority, dates)
- Database schemas MUST use TypeORM entities with explicit column definitions

**RATIONALE:**
Consistency across resources reduces cognitive load, makes the codebase predictable, and improves developer velocity. Users benefit from a uniform interface across all resource types.

### V. NX Monorepo Best Practices

**REQUIREMENTS:**

- Libraries MUST be self-contained, independently testable, and documented
- Use NX generators when available (`npx nx g`) rather than manual file creation
- Run affected commands for efficient testing and building: `nx affected:test`, `nx affected:build`
- Respect library boundaries as defined in the NX dependency graph
- All new projects MUST be properly configured in `nx.json` and `project.json`
- Use NX tags to enforce architectural boundaries and module relationships
- Libraries MUST have a clear, single purpose (no organizational-only libraries)

**RATIONALE:**
NX monorepo tooling enables incremental builds, caching, and efficient CI/CD. Proper boundaries prevent circular dependencies and architectural drift. Self-contained libraries enable independent evolution and testing.

### VI. Schema & Interface Architecture

**REQUIREMENTS:**

#### JSON Schema Definition

- Every resource MUST have a JSON Schema file in `libs/resource-schemas/src/lib/schemas/`
- Schema files MUST use Draft-07 JSON Schema specification
- Schema files MUST be named following the pattern: `{resource-name}.schema.json`
- All schemas MUST include:
  - `$schema`: Reference to JSON Schema Draft-07
  - `title`: Descriptive title of the schema
  - `description`: Clear description of the resource purpose
  - `type`: Always "object" for resource schemas
  - `required`: Array of mandatory fields
  - `properties`: Complete field definitions with types and descriptions
- Field naming in schemas MUST use consistent conventions:
  - Use snake_case for field names (aligns with YAML/document formats)
  - Use camelCase for TypeScript interfaces/DTOs
  - Provide clear `description` for every field

#### TypeScript Interface Models

- Every resource MUST have a TypeScript interface in a dedicated models library
- Interface library MUST be named: `@product-initiatives-api/{resource}-models`
- Interfaces MUST be exported from the library's index file
- Interface naming MUST follow the pattern: `{ResourceName}Document`
- Interfaces MUST match the JSON Schema structure exactly (with case conversion)
- All interface fields MUST have explicit type annotations
- Use readonly modifiers for fields that should not be modified after creation

#### DTO (Data Transfer Objects)

- Every resource MUST have Create and Update DTOs
- DTOs MUST be placed in `apps/product-initiatives-api/src/{resource}/dto/`
- DTO naming convention:
  - `Create{ResourceName}Dto` for creation
  - `Update{ResourceName}Dto` for updates
- Create DTOs MUST implement the corresponding TypeScript interface
- Update DTOs MUST use `PartialType` from `@nestjs/mapped-types` to allow partial updates
- DTOs MUST NOT use class-validator decorators (we use interface-based validation)
- DTOs provide compile-time type safety through TypeScript
- Example structure:

  ```typescript
  import type { ResourceDocument } from '@product-initiatives-api/resource-models';

  export class CreateResourceDto implements ResourceDocument {
    // All fields from interface with exact types
  }
  ```

#### Database Entities

- Every resource MUST have a TypeORM entity
- Entities MUST be placed in `apps/product-initiatives-api/src/{resource}/entities/`
- Entity naming convention: `{ResourceName}Entity` (singular form)
- All entities MUST include:
  - `@PrimaryGeneratedColumn('uuid')` for the `id` field
  - `@CreateDateColumn()` for `createdAt`
  - `@UpdateDateColumn()` for `updatedAt`
  - `@Index()` decorators on frequently queried fields
- Column definitions MUST specify explicit types:
  - `@Column({ type: 'varchar', length: 255 })` for short strings
  - `@Column({ type: 'text' })` for long strings
  - `@Column({ type: 'uuid' })` for foreign keys
  - `@Column({ type: 'json' })` for complex nested objects
- Foreign key relationships MUST use `@ManyToOne`, `@OneToMany`, `@JoinColumn` appropriately
- Cascade options MUST be explicitly defined (e.g., `onDelete: 'CASCADE'`)

#### MCP Tool Integration

- MCP tools MUST be generated using `@principal-architect-service/mcp-tool-generator`
- Tool generation MUST use the JSON Schema as the source of truth
- Create tools MUST use minimal create schemas (only required fields)
- Tool naming MUST follow the pattern: `{resource_name}_{action}`
- Available actions: `create`, `list`, `get`, `update`
- Each tool file MUST:
  - Import the full and minimal schemas from `@principal-architect-service/resource-schemas`
  - Use `createCRUDTools()` to generate tool definitions
  - Implement lazy initialization to avoid top-level await
  - Export an initialization function for server startup
  - Implement a handler function for routing tool calls
- Example pattern:

  ```typescript
  import { createCRUDTools } from '@principal-architect-service/mcp-tool-generator';
  import {
    resourceSchema,
    minimalResourceCreateSchema,
  } from '@principal-architect-service/resource-schemas';

  const tools = await createCRUDTools({
    resourceName: 'resource_name',
    schema: resourceSchema,
    createSchema: minimalResourceCreateSchema,
  });
  ```

#### Schema Consistency Rules

- **Single Source of Truth**: JSON Schema in `libs/resource-schemas` is the authoritative definition
- **Derived Artifacts**: TypeScript interfaces, DTOs, and MCP tools are derived from JSON Schema
- **No Duplication**: Field definitions, validation rules, and descriptions MUST NOT be duplicated across files
- **Version Control**: Schema changes MUST increment the schema version in the `$schema` metadata
- **Migration Path**: Breaking schema changes MUST include a migration strategy
- **Documentation**: Schema changes MUST be documented in the resource's README

#### Cross-Resource Consistency

- Field names for common concepts MUST be consistent across all resources:
  - `id` (not `_id`, `uuid`, `identifier`)
  - `createdAt` (not `created`, `created_at`, `creation_date`)
  - `updatedAt` (not `updated`, `modified`, `last_modified`)
  - `status` (not `state`, `lifecycle`)
  - `priority` (not `importance`, `rank`)
- Status values MUST use PascalCase: `Draft`, `Review`, `Approved`, `Final`
- Date fields MUST use ISO 8601 format strings
- All resources with relationships MUST use UUID foreign keys

#### Validation Strategy

- **Compile-time**: TypeScript interfaces provide type safety during development
- **Runtime**: NestJS ValidationPipe validates DTOs against their types
- **MCP Layer**: JSON Schema validates tool inputs before API calls
- **Database Layer**: TypeORM entities enforce column constraints
- NO class-validator decorators (validation through types and schemas)

**RATIONALE:**
A layered architecture with JSON Schema as the source of truth ensures consistency across the entire stack. This approach eliminates duplication, reduces errors, and makes the system easier to maintain and evolve. Clear separation between schemas, interfaces, DTOs, entities, and MCP tools enables independent evolution of each layer while maintaining type safety and validation.

### VII. Confluence Publishing with ADF

**REQUIREMENTS:**

#### ADF Format Mandate

- All Confluence content MUST be published using ADF (Atlassian Document Format)
- Wiki Markup, HTML, and plain text formats are PROHIBITED for new features
- Existing Wiki Markup implementations MUST be migrated to ADF in future iterations
- Content representation MUST use `atlas_doc_format` representation type in Confluence API calls

#### ADF Type Safety

- All ADF documents MUST be built using the `ADFBuilder` fluent API from `@product-initiatives-api/confluence-client`
- ADF documents MUST conform to TypeScript types defined in `libs/confluence-client/src/lib/adf/types.ts`
- Generated ADF MUST be validated using `ADFValidator` before publishing
- Invalid ADF MUST NOT be sent to Confluence API (validation errors must be surfaced early)
- All ADF node types MUST use proper TypeScript interfaces:
  - `ADFDoc` for root document
  - `ADFParagraph`, `ADFHeading`, `ADFCodeBlock`, `ADFTable`, `ADFPanel` for block nodes
  - `ADFText`, `ADFStatus`, `ADFDate`, `ADFMention` for inline nodes
  - `TextMark` for formatting (bold, italic, code, link, etc.)

#### ADF Structure Requirements

- Documents MUST use semantic structure with proper heading hierarchy (h1-h6)
- Tables MUST use `ADFTable` with `tableRow`, `tableCell`, and `tableHeader` nodes
- Panels MUST use valid appearance types: `info`, `note`, `warning`, `error`, `success`
- Code blocks MUST specify language attribute for syntax highlighting
- Lists MUST use proper bullet or ordered list nodes
- Status badges MUST use unique `localId` values within the document
- Layouts MUST use `layoutSection` and `layoutColumn` with explicit width percentages

#### Content Mapper Pattern

- Every resource type that publishes to Confluence MUST have a dedicated mapper class
- Mapper classes MUST be placed in `libs/confluence-client/src/lib/mappers/`
- Mapper naming convention: `{ResourceName}ToADFMapper` (e.g., `ADRToADFMapper`, `ProductRequirementsToADFMapper`)
- Mappers MUST implement a `mapToADF(resource): ADFDoc` method
- Mappers MUST use composition with `ADFBuilder` rather than manual JSON construction
- Example pattern:

  ```typescript
  export class ResourceToADFMapper {
    private validator = new ADFValidator();

    mapToADF(resource: ResourceDocument): ADFDoc {
      const builder = new ADFBuilder();
      // Build document using fluent API
      const doc = builder.build();
      const validation = this.validator.validate(doc);
      if (!validation.isValid) {
        throw new Error(`Invalid ADF: ${validation.errors.join(', ')}`);
      }
      return doc;
    }
  }
  ```

#### Publisher Service Pattern

- Confluence publishing MUST be implemented in dedicated publisher services
- Publisher services MUST be placed in the resource's service directory
- Service naming convention: `{ResourceName}ConfluencePublisherService`
- Publisher services MUST:
  - Inject `ConfluenceService` from `@product-initiatives-api/confluence-client`
  - Use the resource's ADF mapper to transform data
  - Validate Confluence page URL before publishing
  - Extract page ID from URL using standard pattern
  - Call `confluenceService.updatePage()` with `representation: 'atlas_doc_format'`
  - Handle errors gracefully and return structured results
- Publisher services MUST NOT modify page titles (preserve user-created titles)
- Publisher services MUST NOT use `createPage()` (pages must pre-exist with URLs stored)

#### ADF Builder Usage

- Use fluent API methods for all content types:
  - `heading(level, text)` for headings (levels 1-6)
  - `paragraph(text | builder)` for paragraphs
  - `panel(type, builder)` for info/warning/error panels
  - `table(builder, options)` for tables with rows and cells
  - `codeBlock(code, language)` for syntax-highlighted code
  - `bulletList(builder)` and `orderedList(builder)` for lists
  - `layoutSection(builder)` for multi-column layouts
  - `status(text, color, localId)` for status badges
  - `date(timestamp)` for date nodes
- Inline content MUST use `InlineBuilder` for text formatting:
  - `text(content)` for plain text
  - `strong(text)` for bold
  - `em(text)` for italic
  - `code(text)` for inline code
  - `link(text, url)` for hyperlinks
- Build documents systematically from top to bottom (document structure mirrors visual layout)

#### Error Handling

- ADF validation failures MUST throw descriptive errors with node path information
- Confluence API failures MUST be caught and wrapped with user-friendly messages
- Invalid page URLs MUST be rejected before making API calls
- Missing page IDs MUST result in clear error messages
- Network failures MUST be retried with exponential backoff (up to 3 attempts)

#### Testing Requirements

- All ADF mappers MUST have unit tests validating generated structure
- Tests MUST verify ADFValidator passes for all generated documents
- Tests MUST cover all structural elements (headings, tables, panels, lists, code blocks)
- Tests MUST validate proper escaping of special characters
- Integration tests MUST verify successful Confluence API updates
- E2E tests MUST verify published content renders correctly in Confluence UI

**RATIONALE:**
ADF is the modern, type-safe format for Confluence Cloud. It provides programmatic document generation that's fully editable in Confluence UI, unlike Wiki Markup which is deprecated and less maintainable. Type-safe builders and validators prevent malformed content from reaching Confluence, improving reliability and user experience. Standardized mapper and publisher patterns ensure consistency across all resource types.

## Quality Gates

All pull requests and commits MUST pass the following quality gates:

### Pre-Commit Checks

- ESLint with zero errors and zero warnings
- Prettier formatting applied
- TypeScript compilation successful with zero type errors
- All tests passing locally
- Git hooks (Husky) executed successfully

### Pre-Merge Checks

- All affected tests passing in CI: `nx affected:test`
- All affected builds successful: `nx affected:build`
- Code review approval from at least one maintainer
- No merge conflicts with target branch
- All CI checks green (linting, typecheck, tests, build)

### Quality Command

Developers MUST run `npm run quality` before submitting PRs:

```bash
npm run quality  # Runs lint + typecheck + test:coverage
```

## Development Workflow

### Feature Development Process

1. Create feature branch from main: `git checkout -b feature/descriptive-name`
2. Write tests first (TDD): Create test files co-located with implementation
3. Verify tests fail (Red phase)
4. Implement feature to make tests pass (Green phase)
5. Refactor while keeping tests green (Refactor phase)
6. Run quality checks: `npm run quality`
7. Commit with conventional commit message: `feat: add feature description`
8. Push and create pull request
9. Address code review feedback
10. Merge after all checks pass

### Commit Message Format

Follow Conventional Commits specification:

- `feat:` - New features
- `fix:` - Bug fixes
- `refactor:` - Code changes that neither fix bugs nor add features
- `test:` - Adding or updating tests
- `docs:` - Documentation changes
- `chore:` - Maintenance tasks

### Code Review Standards

- Reviewers MUST verify constitution compliance
- Reviewers MUST check for test coverage and test quality
- Reviewers MUST validate error handling and edge cases
- Reviewers MUST ensure consistency with existing patterns
- Complexity increases MUST be justified with clear rationale

## Technology Standards

### Required Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.9+
- **API Framework**: NestJS 11+
- **Database**: TypeORM with SQLite (development) or PostgreSQL/MongoDB (production)
- **Testing**: Vitest for unit/integration, Playwright for E2E
- **Validation**: class-validator and class-transformer
- **MCP**: @modelcontextprotocol/sdk
- **Build Tool**: NX 21+
- **Confluence**: ADF (Atlassian Document Format) via `@product-initiatives-api/confluence-client`

### Dependency Management

- All dependencies MUST be explicitly declared in package.json
- Transitive dependencies MUST be verified for security vulnerabilities: `npm audit`
- Major version upgrades MUST be tested thoroughly before merging
- Unused dependencies MUST be removed immediately

## Governance

### Amendment Process

1. Propose amendment via pull request to `.specify/memory/constitution.md`
2. Document rationale and impact on existing code
3. Update all dependent templates (plan, spec, tasks)
4. Increment version according to semantic versioning:
   - **MAJOR**: Backward incompatible governance/principle removals or redefinitions
   - **MINOR**: New principle/section added or materially expanded guidance
   - **PATCH**: Clarifications, wording improvements, typo fixes
5. Obtain approval from at least two maintainers
6. Update `LAST_AMENDED_DATE` to current date
7. Merge and communicate changes to team

### Compliance Review

- All PRs MUST be reviewed for constitutional compliance
- Violations MUST be documented and justified in "Complexity Tracking" section of plan.md
- Repeated violations trigger architecture review
- Constitution supersedes all other practices and guidelines

### Version History

**Version**: 1.2.0 | **Ratified**: 2025-11-04 | **Last Amended**: 2025-11-04
