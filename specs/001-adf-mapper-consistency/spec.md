# Feature Specification: Consistent ADF Mapper Pattern for All Resources

**Feature Branch**: `001-adf-mapper-consistency`
**Created**: 2025-11-04
**Status**: Draft
**Input**: User description: "Create a consistent way to build mapper files for all our resources to ADF using the same pattern as our architecture decision records but also steal best practices from product requirements confluent publisher"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Create New ADF Mapper Following Standard Pattern (Priority: P1)

A developer needs to create a new ADF mapper for a resource type (Technical Requirements, Initiative Releases, Technology Selections, etc.) and wants to follow a consistent, proven pattern that includes all necessary validation and structure.

**Why this priority**: This is the foundation for all Confluence publishing. Without a standard pattern, each mapper will be inconsistent, harder to maintain, and prone to errors.

**Independent Test**: Can be fully tested by creating a new mapper class, running it against sample data, validating the ADF output structure, and verifying it publishes successfully to Confluence.

**Acceptance Scenarios**:

1. **Given** a developer needs to create a mapper for Technical Requirements, **When** they review the mapper template and examples, **Then** they can implement a complete mapper in under 2 hours without consulting the ADF spec directly
2. **Given** a mapper is created following the pattern, **When** the mapper transforms resource data to ADF, **Then** the output passes ADFValidator without errors
3. **Given** multiple mappers exist using the pattern, **When** reviewing the codebase, **Then** all mappers follow the same structure, naming conventions, and validation approach

---

### User Story 2 - Maintain Consistent Structure Across All Resource Mappers (Priority: P2)

A developer maintaining existing mappers needs to ensure consistency across all resource types so that debugging, testing, and extending mappers follows predictable patterns.

**Why this priority**: Consistency reduces cognitive load and makes the codebase more maintainable. Developers can work on any mapper without learning a new pattern each time.

**Independent Test**: Can be fully tested by auditing all existing mappers against a checklist of required patterns and verifying they all use the same methods, class structure, and validation approach.

**Acceptance Scenarios**:

1. **Given** 5+ different resource types with ADF mappers, **When** comparing their implementation, **Then** all use the same base pattern with minimal variation
2. **Given** a developer needs to debug an ADF generation issue, **When** they examine any mapper, **Then** they find the same validation checkpoints, error handling, and helper methods in the same locations
3. **Given** new ADF features are added (new node types, layouts, etc.), **When** updating mappers, **Then** all mappers can adopt the new features using the same approach

---

### User Story 3 - Generate Type-Safe, Validated ADF Documents (Priority: P1)

The system must generate ADF documents that are always valid, properly structured, and fully editable in Confluence's WYSIWYG editor, without requiring manual validation or debugging.

**Why this priority**: Invalid ADF causes Confluence API failures and poor user experience. Type safety and validation catch errors at compile-time and runtime before content reaches Confluence.

**Independent Test**: Can be fully tested by generating ADF for 100+ sample resources, validating each output, and verifying successful Confluence updates.

**Acceptance Scenarios**:

1. **Given** a resource is mapped to ADF, **When** the mapper executes, **Then** ADFValidator passes with zero errors before returning the document
2. **Given** ADF is published to Confluence, **When** users open the page in Confluence editor, **Then** all content elements are editable without switching to source view
3. **Given** invalid data is provided to the mapper, **When** transformation occurs, **Then** clear error messages indicate exactly what data is invalid and why

---

### Edge Cases

- What happens when optional resource fields are null or undefined?
- How does the mapper handle very long text that might need truncation?
- What happens when arrays are empty (no benefits, no risks, no options)?
- How are special characters (quotes, ampersands, markdown syntax) escaped in ADF text nodes?
- What happens when nested objects have inconsistent depth (missing properties)?
- How are circular references in resource data detected and prevented?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST provide a base mapper pattern that all resource-specific mappers follow
- **FR-002**: All mappers MUST use `ADFBuilder` fluent API for document construction (no manual JSON)
- **FR-003**: All mappers MUST validate generated ADF using `ADFValidator` before returning documents
- **FR-004**: Mappers MUST be placed in `libs/confluence-client/src/lib/mappers/` directory
- **FR-005**: Mapper classes MUST be named following the pattern: `{ResourceName}ToADFMapper`
- **FR-006**: Each mapper MUST implement a `mapToADF(resource): ADFDoc` method as the main entry point
- **FR-007**: Mappers MUST throw descriptive errors when validation fails, including node path and error details
- **FR-008**: Mappers MUST use composition with `ADFBuilder` rather than inheritance
- **FR-009**: Mappers MUST include private helper methods for building each major section of the document
- **FR-010**: Helper methods MUST follow naming convention: `add{SectionName}Section` or `build{SectionName}Section`
- **FR-011**: Mappers MUST handle null/undefined optional fields gracefully without throwing errors
- **FR-012**: Mappers MUST use consistent color schemes for status badges, panels, and table backgrounds across all resource types
- **FR-013**: Mappers MUST include table of contents when documents exceed 3 major sections
- **FR-014**: Mappers MUST use two-column layouts for related content pairs (benefits vs. risks, data vs. actions)
- **FR-015**: Mappers MUST format dates consistently using ISO 8601 format (YYYY-MM-DD)
- **FR-016**: Mappers MUST generate unique `localId` values for status badges using `Date.now() + Math.random()`
- **FR-017**: Mappers MUST include horizontal rules (`builder.rule()`) to separate major document sections
- **FR-018**: Mappers MUST use proper heading hierarchy (h2 for major sections, h3 for subsections, h4 for details)
- **FR-019**: All mappers MUST have co-located unit tests validating generated ADF structure
- **FR-020**: Mappers MUST escape special characters in text content to prevent ADF syntax errors

### Key Entities

- **Mapper Class**: Class responsible for transforming a specific resource type to ADF format
- **ADFBuilder**: Fluent API for constructing ADF documents with type safety
- **ADFValidator**: Validation service that ensures generated ADF conforms to specification
- **Section Helper**: Private method within mapper that builds a specific section of the ADF document
- **Color Scheme**: Consistent mapping of resource states to Confluence colors (green/red/yellow/blue/neutral)
- **Resource Document**: Source data structure (TypeScript interface) representing the resource to be mapped

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: All existing mappers (ADR, Product Requirements) refactored to follow consistent pattern within 1 week
- **SC-002**: New developers can create a compliant mapper in under 2 hours using the pattern
- **SC-003**: 100% of mappers pass ADFValidator with zero errors for all test cases
- **SC-004**: Zero ADF validation failures occur in production after pattern adoption
- **SC-005**: All mappers achieve 80%+ test coverage with passing unit tests
- **SC-006**: Documentation enables developers to understand the pattern without code review
- **SC-007**: Code review time for new mappers reduced by 50% due to consistent structure
- **SC-008**: All Confluence-published content is fully editable in WYSIWYG editor without source view

## Assumptions

- All resources already have TypeScript interfaces defined in their models libraries
- `ADFBuilder` and `ADFValidator` classes are stable and well-tested
- Developers have basic understanding of fluent API patterns
- Confluence Cloud API v2 is the target platform (not Server/Data Center)
- All mappers will be written in TypeScript with strict mode enabled
- Unit tests use Vitest as the testing framework
- Mappers do not need to handle legacy Wiki Markup conversion (ADF only)
- The Constitution Principle VII (Confluence Publishing with ADF) is the authoritative standard
- Existing ADR and Product Requirements mappers represent best practices to be standardized
