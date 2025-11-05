# Implementation Plan: Consistent ADF Mapper Pattern

**Branch**: `001-adf-mapper-consistency` | **Date**: 2025-11-04 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-adf-mapper-consistency/spec.md`

## Summary

Establish a consistent, reusable pattern for building ADF (Atlassian Document Format) mappers across all resource types by extracting and standardizing best practices from existing ADR and Product Requirements mappers. This includes creating template documentation, refactoring existing mappers to follow the pattern, and providing developer guidance for creating new mappers that are type-safe, validated, and maintainable.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**:

- `@product-initiatives-api/confluence-client` (existing) - Contains ADFBuilder, ADFValidator, and ADF types
- `@modelcontextprotocol/sdk` (existing) - For MCP tool integration patterns
- `class-validator` (existing) - For DTO validation patterns
- `vitest` (existing) - For unit and integration testing

**Storage**: N/A (documentation and code patterns only)
**Testing**: Vitest with co-located test files (`.spec.ts`)
**Target Platform**: Node.js 18+ / NX monorepo library
**Project Type**: Library enhancement (existing `libs/confluence-client`)
**Performance Goals**: Mapper transformation < 500ms for typical resources, ADF validation < 100ms
**Constraints**:

- Must not break existing ADR and Product Requirements mappers
- Must maintain 100% backward compatibility with existing Confluence publisher services
- Zero new dependencies (use existing tools only)

**Scale/Scope**:

- 2 existing mappers to refactor (ADR, Product Requirements)
- 5+ new mappers to create (Technical Requirements, Initiative Releases, Technology Selections, etc.)
- Pattern applicable to all current and future resource types

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all mapper methods
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located with mappers
- [ ] **MCP Experience** (N/A): Not creating new MCP tools, only mapper patterns
- [ ] **Resource Management** (N/A): Not creating new resources, only transformation patterns
- [x] **NX Best Practices**: Library boundaries respected (all in `libs/confluence-client`), affected commands will be used
- [ ] **Schema Architecture** (N/A): Mappers consume existing schemas, don't define new ones
- [x] **Confluence Publishing**: ADF format only (core requirement), ADFBuilder usage mandatory, no Wiki Markup/HTML in new code

**Gate Status**: ✅ PASS - All applicable constitutional principles satisfied

## Project Structure

### Documentation (this feature)

```text
specs/001-adf-mapper-consistency/
├── plan.md                    # This file
├── research.md                # Phase 0: Analysis of existing patterns
├── data-model.md              # Phase 1: Mapper pattern structure
├── quickstart.md              # Phase 1: Developer guide for creating mappers
└── checklists/
    └── requirements.md        # Quality validation (already complete)
```

### Source Code (repository root)

```text
libs/confluence-client/src/lib/
├── mappers/
│   ├── adr-to-adf.mapper.ts              # Existing (to refactor)
│   ├── adr-to-adf.mapper.spec.ts         # Existing tests (to enhance)
│   ├── requirements-to-confluence.mapper.ts  # Embedded in publisher (to extract)
│   ├── product-requirements-to-adf.mapper.ts # NEW (extracted pattern)
│   ├── product-requirements-to-adf.mapper.spec.ts # NEW
│   └── README.md                          # NEW (pattern documentation)
├── adf/
│   ├── adf.builder.ts                    # Existing (no changes)
│   ├── adf.builder.spec.ts               # Existing (no changes)
│   ├── adf.validator.ts                  # Existing (no changes)
│   ├── adf.validator.spec.ts             # Existing (no changes)
│   └── types.ts                          # Existing (no changes)
└── templates/
    └── mapper-template.md                 # NEW (template for new mappers)

apps/product-initiatives-api/src/product-requirements/services/
└── product-requirements-confluence-publisher.service.ts  # Existing (to refactor)
```

---

## Phase 0: Research & Pattern Analysis

### Objectives

1. Analyze existing ADR and Product Requirements mappers
2. Extract common patterns and best practices
3. Identify anti-patterns and inconsistencies to avoid
4. Document color schemes, helper naming conventions, and validation approaches

### Research Tasks

#### Task 0.1: Analyze ADR Mapper Pattern

**File**: `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`

Extract:

- Class structure (constructor, main method, helper methods)
- Helper method naming pattern (`add{Section}Section` vs `build{Section}Section`)
- ADFValidator usage and error handling
- Color scheme mappings (status → colors, priority → colors)
- Table structure patterns (metadata table, evaluation criteria table)
- Layout patterns (two-column for benefits/risks, TOC sidebar)
- Date formatting approach
- Status badge `localId` generation
- Null/undefined handling for optional fields

#### Task 0.2: Analyze Product Requirements Publisher Pattern

**File**: `apps/product-initiatives-api/src/product-requirements/services/product-requirements-confluence-publisher.service.ts`

Extract:

- Mapper embedded in publisher service (separation of concerns issue)
- Section builder methods (`buildDocumentMetadata`, `buildSummarySection`, etc.)
- Table generation patterns
- Horizontal rule usage between sections
- Null safety patterns for arrays and nested objects
- Error handling in publish method

#### Task 0.3: Compare and Contrast Patterns

Create comparison matrix:
| Aspect | ADR Mapper | Product Req Publisher | Recommended Pattern |
|--------|-----------|----------------------|---------------------|
| Class structure | Dedicated mapper class | Embedded in publisher | Dedicated mapper class |
| Validator usage | Yes, with error details | No (embedded ADF build) | Yes, with descriptive errors |
| Helper naming | `add{Section}Section` | `build{Section}Section` | `build{Section}Section` (more descriptive) |
| Null handling | Conditional rendering | Conditional with fallbacks | Conditional with graceful fallbacks |
| Color scheme | Centralized methods | Inline decisions | Centralized helper methods |
| Testing | Dedicated spec file | No mapper tests | Co-located spec files |

#### Task 0.4: Identify Best Practices

Document proven patterns:

1. **Validation First**: Always validate with ADFValidator before returning
2. **Fail Fast**: Throw errors with node paths when validation fails
3. **Helper Methods**: One helper per major section, named `build{Section}Section`
4. **Color Consistency**: Centralized color mapping methods (e.g., `getStatusColor()`, `getPriorityColor()`)
5. **Null Safety**: Check for null/undefined before accessing nested properties
6. **Date Formatting**: Single `formatDate()` method using ISO 8601
7. **Unique IDs**: `Date.now() + Math.random()` for status badge localIds
8. **Document Structure**: Metadata → Sections → Horizontal rules between major sections

### Deliverable: research.md

Document structure:

```markdown
# Research: ADF Mapper Pattern Analysis

## Executive Summary

[Pattern overview, key findings]

## Existing Patterns Analysis

### ADR Mapper

- Structure: [class design]
- Strengths: [validated output, centralized helpers, test coverage]
- Weaknesses: [helper naming inconsistency]

### Product Requirements Publisher

- Structure: [embedded mapper]
- Strengths: [comprehensive section builders, thorough null handling]
- Weaknesses: [no validation, no separation of concerns, no tests]

## Recommended Pattern

### Class Structure

[Template with constructor, mapToADF(), helpers]

### Helper Method Naming

Decision: Use `build{Section}Section` pattern
Rationale: More descriptive than `add`, indicates construction

### Validation Strategy

Decision: Mandatory ADFValidator with descriptive errors
Rationale: Prevents invalid ADF from reaching Confluence API

### Color Scheme

[Standardized mappings]

### Testing Approach

[Co-located Vitest tests, structure validation, edge cases]

## Alternatives Considered

[Other patterns evaluated and why rejected]
```

---

## Phase 1: Design & Developer Guide

### Objectives

1. Define the canonical mapper pattern structure
2. Create data model for mapper configuration
3. Generate quickstart guide for developers
4. Document color schemes and helper patterns

### Design Tasks

#### Task 1.1: Define Mapper Pattern Structure

Create `data-model.md` with:

**Mapper Class Pattern**:

```typescript
export class {ResourceName}ToADFMapper {
  private validator = new ADFValidator();

  // Main entry point
  mapToADF(resource: {ResourceName}Document): ADFDoc {
    const builder = new ADFBuilder();

    // Build sections in logical order
    this.buildMetadataSection(builder, resource);
    this.buildSummarySection(builder, resource);
    this.buildDetailSections(builder, resource);

    const doc = builder.build();

    // Validate before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(`Generated ADF is invalid: ${result.errors.map(e => `${e.path}: ${e.message}`).join(', ')}`);
    }

    return doc;
  }

  // Section builders (private)
  private buildMetadataSection(builder: ADFBuilder, resource: Resource): void { }
  private buildSummarySection(builder: ADFBuilder, resource: Resource): void { }

  // Helper utilities (private)
  private formatDate(date: Date): string { }
  private getStatusColor(status: string): StatusColor { }
  private getPriorityColor(priority: string): StatusColor { }
}
```

**Color Scheme Standard**:

```typescript
interface ColorScheme {
  status: {
    draft: 'neutral';
    review: 'yellow';
    approved: 'green';
    rejected: 'red';
  };
  priority: {
    critical: 'red';
    high: 'red';
    medium: 'yellow';
    low: 'green';
  };
  panel: {
    info: '#deebff'; // Light blue
    success: '#e3fcef'; // Light green
    warning: '#fffae6'; // Light yellow
    error: '#ffebe6'; // Light red
  };
}
```

#### Task 1.2: Create Developer Quickstart

Generate `quickstart.md`:

```markdown
# Quickstart: Creating a New ADF Mapper

## Prerequisites

- Resource TypeScript interface exists in models library
- Basic understanding of ADFBuilder fluent API
- Vitest testing framework familiarity

## Steps

### 1. Create Mapper Class

File: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.ts`

[Template code with TODO comments]

### 2. Implement mapToADF()

[Code example with builder usage]

### 3. Add Section Builders

[Pattern for metadata, summary, detail sections]

### 4. Add Helper Methods

[formatDate, getStatusColor, etc.]

### 5. Create Tests

File: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.spec.ts`

[Test structure with examples]

### 6. Integration

[How to use mapper in publisher service]

## Complete Example

[Full working mapper for a simple resource]

## Common Patterns

### Two-Column Layouts

[Benefits vs. Risks pattern]

### Tables with Status Badges

[Metadata table pattern]

### Null Handling

[Safe navigation examples]

## Troubleshooting

[Common issues and solutions]
```

#### Task 1.3: Create Mapper Template

Generate `libs/confluence-client/src/lib/templates/mapper-template.md`:

```markdown
# ADF Mapper Template

Use this template to create new ADF mappers for any resource type.

## File Creation

1. Create mapper: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.ts`
2. Create tests: `libs/confluence-client/src/lib/mappers/{resource-name}-to-adf.mapper.spec.ts`

## Template Code

\`\`\`typescript
/\*\*

- {ResourceName} to ADF Mapper
-
- Transforms {ResourceName} entities into Atlassian Document Format for Confluence export.
  \*/

import { ADFBuilder } from '../adf/adf.builder';
import { ADFValidator } from '../adf/adf.validator';
import type { ADFDoc } from '../adf/types';
import type { {ResourceName}Document } from '@product-initiatives-api/{resource-name}-models';

export class {ResourceName}ToADFMapper {
private validator = new ADFValidator();

mapToADF(resource: {ResourceName}Document): ADFDoc {
const builder = new ADFBuilder();

    // TODO: Build sections in logical order
    this.buildMetadataSection(builder, resource);

    const doc = builder.build();

    // Validate before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(\`Generated ADF is invalid: \${result.errors.map(e => \`\${e.path}: \${e.message}\`).join(', ')}\`);
    }

    return doc;

}

// TODO: Implement section builders
private buildMetadataSection(builder: ADFBuilder, resource: {ResourceName}Document): void {
builder.table(t => {
t.row(r => {
r.header('Field', { colwidth: [50] });
r.cell(resource.field || 'Not specified', { colwidth: [0] });
});
});
}

// TODO: Add helper methods
private formatDate(date: Date): string {
return date.toISOString().split('T')[0];
}

private getStatusColor(status: string): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
// TODO: Implement status color mapping
return 'neutral';
}
}
\`\`\`

## Test Template

\`\`\`typescript
import { describe, it, expect } from 'vitest';
import { {ResourceName}ToADFMapper } from './{resource-name}-to-adf.mapper';
import type { {ResourceName}Document } from '@product-initiatives-api/{resource-name}-models';

describe('{ResourceName}ToADFMapper', () => {
const mapper = new {ResourceName}ToADFMapper();

it('should generate valid ADF for complete resource', () => {
const resource: {ResourceName}Document = {
// TODO: Add test data
};

    const adf = mapper.mapToADF(resource);

    expect(adf).toBeDefined();
    expect(adf.type).toBe('doc');
    expect(adf.content).toBeDefined();

});

it('should handle null optional fields gracefully', () => {
const resource: {ResourceName}Document = {
// TODO: Minimal required fields only
};

    const adf = mapper.mapToADF(resource);

    expect(adf).toBeDefined();
    // Should not throw

});
});
\`\`\`
```

#### Task 1.4: Document Pattern in Mapper README

Create `libs/confluence-client/src/lib/mappers/README.md`:

```markdown
# ADF Mappers

This directory contains mappers that transform resource entities into Atlassian Document Format (ADF) for Confluence publishing.

## Architecture

All mappers follow a consistent pattern:

- Class name: `{ResourceName}ToADFMapper`
- Main method: `mapToADF(resource): ADFDoc`
- Validation: Mandatory `ADFValidator` check before returning
- Testing: Co-located `.spec.ts` file with 80%+ coverage

## Creating a New Mapper

See [Mapper Template](../templates/mapper-template.md) and [Quickstart Guide](../../../../specs/001-adf-mapper-consistency/quickstart.md)

## Existing Mappers

- **ADRToADFMapper**: Architecture Decision Records → ADF
- **ProductRequirementsToADFMapper**: Product Requirements → ADF

## Best Practices

1. **Always Validate**: Use `ADFValidator` before returning
2. **Fail Fast**: Throw errors with descriptive messages
3. **Null Safety**: Check for null/undefined before nested access
4. **Consistent Colors**: Use centralized color mapping methods
5. **Co-located Tests**: Test file in same directory as mapper
6. **Helper Methods**: One `build{Section}Section` method per major section

## Color Scheme Standard

[Documented standard colors for status, priority, panels]

## Common Patterns

### Two-Column Layouts

[Example code]

### Status Badges

[Example code with unique localId]

### Tables

[Example code with proper column widths]

### Date Formatting

[ISO 8601 standard]
```

### Deliverables

1. **data-model.md**: Mapper class pattern structure, color schemes, helper patterns
2. **quickstart.md**: Step-by-step guide for creating new mappers
3. **mapper-template.md**: Copy-paste template with TODOs
4. **mappers/README.md**: Architecture overview and best practices

---

## Post-Phase 1: Constitution Check Re-evaluation

After Phase 1 design completion, re-verify constitution compliance:

- [x] **Code Quality & Type Safety**: All mapper patterns use TypeScript strict mode, explicit return types documented
- [x] **Testing Standards**: TDD approach documented in quickstart, 80%+ coverage requirement stated
- [x] **Confluence Publishing**: ADF-only mandate reinforced, ADFBuilder usage mandatory, validation required

**Final Gate Status**: ✅ PASS

---

## Implementation Phases (Not Part of Planning)

**Note**: The following phases are executed separately via `/speckit.tasks` command:

### Phase 2: Task Generation (via `/speckit.tasks`)

- Generate sequential implementation tasks
- Break down into testable units
- Assign dependencies and acceptance criteria

### Phase 3: Implementation (Manual)

- Execute tasks in order
- Follow TDD (Red-Green-Refactor)
- Run quality checks before commits

### Phase 4: E2E Testing (via `/spec:e2e-test-generator`)

- Generate Cucumber feature files
- Create Playwright test scenarios
- Verify end-to-end Confluence publishing

---

## Complexity Tracking

### Technical Complexity: LOW

- **Justification**: Leveraging existing, stable ADFBuilder and ADFValidator. No new dependencies. Pattern extraction and documentation only.

### Scope Complexity: MEDIUM

- **Justification**: Requires refactoring 2 existing mappers and creating comprehensive documentation, but scope is well-defined and bounded.

### Risk Assessment: LOW

- **Risks**:

  - Breaking existing ADR/Product Requirements Confluence publishing
  - **Mitigation**: Comprehensive testing before refactor, backward compatibility requirement

- **Dependencies**:
  - Existing ADFBuilder/ADFValidator must remain stable
  - **Mitigation**: These are well-tested, production-proven components

---

## Success Metrics Alignment

This plan directly addresses all success criteria from the spec:

- **SC-001**: Pattern documentation enables refactoring existing mappers within 1 week
- **SC-002**: Quickstart guide + template enable new mapper creation in under 2 hours
- **SC-003**: Mandatory ADFValidator ensures 100% pass rate
- **SC-005**: TDD approach in quickstart ensures 80%+ test coverage
- **SC-006**: Comprehensive documentation (README, quickstart, template) enables understanding without code review
- **SC-007**: Consistent pattern reduces code review time by 50%

---

## Agent Context Update

Not applicable - this is a pattern/documentation feature that doesn't introduce new technologies. All tools (ADFBuilder, ADFValidator, Vitest) already exist in the project.
