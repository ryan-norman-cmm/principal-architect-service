# Implementation Tasks

## Feature: Technology Selection Resource Enhancement

**Status:** Not Started
**Start Date:** TBD
**Target Completion:** 1-2 days total

## MVP Constraints

- **Max Tables:** 0 new tables (enhancement to existing)
- **Max Tasks:** 5 implementation tasks
- **Timeline:** 1-2 days total
- **Complexity Check:** Simple additive enhancement with backward compatibility

## Critical Path

Schema Definition → Entity Updates → Database Migration → Schema Exports → Comprehensive Testing

## MVP Implementation (1-2 Days)

### Task 1: Create JSON Schema File and Type Definitions

- **Status:** [ ] Not Started
- **Estimated Time:** 2-3 hours
- **Dependencies:** None
- **Acceptance Criteria:**
  - [ ] Tests written for schema validation (Red)
  - [ ] JSON schema file created following pattern from design.md
  - [ ] Schema includes usageGuidelines and resources properties
  - [ ] All sub-fields properly typed as optional
  - [ ] TypeScript interfaces created for new types
  - [ ] Tests passing (Green)
  - [ ] Code follows existing schema patterns (Refactor)
- **Files to Create:**
  - [ ] `libs/resource-schemas/src/lib/schemas/technology-selections.schema.json` - Complete JSON schema
  - [ ] `libs/resource-schemas/src/lib/schemas/technology-selections.schema.spec.ts` - Schema validation tests
  - [ ] `apps/product-initiatives-api/src/technology-selections/interfaces/usage-guidelines.interface.ts` - UsageGuidelines interface
  - [ ] `apps/product-initiatives-api/src/technology-selections/interfaces/resources.interface.ts` - Resources interface

### Task 2: Update Entity and DTOs

- **Status:** [ ] Not Started
- **Estimated Time:** 2-3 hours
- **Dependencies:** Task 1
- **Acceptance Criteria:**
  - [ ] Tests written for entity with new fields (Red)
  - [ ] Entity updated with usageGuidelines column (simple-json, nullable)
  - [ ] Entity updated with resources column (simple-json, nullable)
  - [ ] CreateTechnologySelectionDto includes optional usageGuidelines
  - [ ] CreateTechnologySelectionDto includes optional resources
  - [ ] UpdateTechnologySelectionDto includes optional usageGuidelines
  - [ ] UpdateTechnologySelectionDto includes optional resources
  - [ ] Tests passing (Green)
  - [ ] Types properly imported from interfaces (Refactor)
- **Files to Modify:**
  - [ ] `apps/product-initiatives-api/src/technology-selections/entities/technology-selection.entity.ts` - Add new columns
  - [ ] `apps/product-initiatives-api/src/technology-selections/entities/technology-selection.entity.spec.ts` - Entity tests
  - [ ] `apps/product-initiatives-api/src/technology-selections/dto/create-technology-selection.dto.ts` - Add optional fields
  - [ ] `apps/product-initiatives-api/src/technology-selections/dto/update-technology-selection.dto.ts` - Add optional fields
  - [ ] `apps/product-initiatives-api/src/technology-selections/dto/create-technology-selection.dto.spec.ts` - DTO tests
  - [ ] `apps/product-initiatives-api/src/technology-selections/dto/update-technology-selection.dto.spec.ts` - DTO tests

### Task 3: Create Database Migration

- **Status:** [ ] Not Started
- **Estimated Time:** 2 hours
- **Dependencies:** Task 2
- **Acceptance Criteria:**
  - [ ] Tests written for migration up/down (Red)
  - [ ] Migration adds usageGuidelines column (TEXT, nullable)
  - [ ] Migration adds resources column (TEXT, nullable)
  - [ ] Up migration tested successfully
  - [ ] Down migration (rollback) tested successfully
  - [ ] Migration preserves existing data
  - [ ] Tests passing (Green)
  - [ ] Migration follows naming conventions (Refactor)
- **Files to Create:**
  - [ ] `apps/product-initiatives-api/src/migrations/[timestamp]-AddUsageGuidelinesAndResources.ts` - Migration script
  - [ ] `apps/product-initiatives-api/src/migrations/[timestamp]-AddUsageGuidelinesAndResources.spec.ts` - Migration tests

### Task 4: Update Schema Exports and Registry

- **Status:** [ ] Not Started
- **Estimated Time:** 2 hours
- **Dependencies:** Task 1, Task 2
- **Acceptance Criteria:**
  - [ ] Tests written for schema exports (Red)
  - [ ] technology-selections.schema.json imported in technology-selection-schemas.ts
  - [ ] Full schema exported as technologySelectionsSchema
  - [ ] minimalTechnologySelectionCreateSchema updated with new properties
  - [ ] technologySelectionUpdateSchema updated with new properties
  - [ ] Schema exports properly reference JSON schema definitions
  - [ ] Tests verify schema structure (Green)
  - [ ] Exports follow existing patterns (Refactor)
- **Files to Modify:**
  - [ ] `libs/resource-schemas/src/lib/technology-selection-schemas.ts` - Update exports
  - [ ] `libs/resource-schemas/src/lib/technology-selection-schemas.spec.ts` - Schema export tests
- **Files to Verify (no changes needed):**
  - [ ] `apps/mcp-server/src/tools/technology-selections.tools.ts` - Should auto-detect schema changes via registry

### Task 5: Comprehensive Unit and E2E Tests

- **Status:** [ ] Not Started
- **Estimated Time:** 4-6 hours
- **Dependencies:** Task 3, Task 4
- **Acceptance Criteria:**
  - [ ] Unit tests written for service operations (Red)
  - [ ] Unit tests cover creating with full guidelines and resources
  - [ ] Unit tests cover partial updates (only guidelines, only resources)
  - [ ] Unit tests verify null handling for optional fields
  - [ ] E2E test scenarios written in Cucumber (Red)
  - [ ] E2E: Create technology selection with complete guidelines and resources
  - [ ] E2E: Update existing record to add guidelines
  - [ ] E2E: Retrieve records with and without new fields (backward compatibility)
  - [ ] E2E: Query through MCP tools with new fields present and absent
  - [ ] All unit tests passing (Green)
  - [ ] All E2E tests passing (Green)
  - [ ] Tests use real database and services (minimal mocking)
  - [ ] Test code refactored for clarity (Refactor)
- **Files to Create:**
  - [ ] `apps/product-initiatives-api/src/technology-selections/technology-selections.service.spec.ts` - Service unit tests for new fields
  - [ ] `apps/product-initiatives-api-e2e/src/features/technology-selections-enhancement.feature` - Cucumber scenarios
  - [ ] `apps/product-initiatives-api-e2e/src/step-definitions/technology-selections-enhancement.steps.ts` - Step definitions
  - [ ] `apps/product-initiatives-api-e2e/src/support/fixtures/technology-selections-with-guidelines.fixture.ts` - Test fixtures
- **Files to Verify:**
  - [ ] Existing E2E tests still pass (backward compatibility)
  - [ ] MCP server tests detect new schema fields

## Test Data Fixtures

### Record Without New Fields (Backward Compatibility)

```typescript
{
  category: 'framework',
  name: 'Express',
  version: '4.18.0',
  rationale: 'Lightweight and flexible Node.js framework for building REST APIs',
  decisionDate: '2023-06-01'
}
```

### Record With Complete Guidelines and Resources

```typescript
{
  category: 'database',
  name: 'PostgreSQL',
  version: '15.0',
  rationale: 'Robust relational database with advanced features and strong ACID compliance',
  decisionDate: '2023-07-01',
  usageGuidelines: {
    whenToUse: ['Complex relational data', 'ACID compliance required', 'Advanced queries needed'],
    whenNotToUse: ['Simple key-value storage', 'Document-oriented data', 'High-volume time-series data'],
    gettingStarted: 'Install via Docker: docker run --name postgres -e POSTGRES_PASSWORD=mysecret -p 5432:5432 -d postgres:15',
    bestPractices: ['Use connection pooling', 'Regular backups', 'Index frequently queried columns', 'Use prepared statements'],
    commonPitfalls: ['N+1 queries', 'Missing indexes on foreign keys', 'Not using transactions', 'Over-normalization'],
    exampleUseCases: ['E-commerce platforms', 'Financial systems', 'Content management systems', 'Multi-tenant SaaS applications']
  },
  resources: {
    documentation: ['https://www.postgresql.org/docs/15/'],
    training: ['https://www.postgresql.org/docs/online-resources/', 'https://www.postgresqltutorial.com/'],
    onboarding: ['https://wiki.postgresql.org/wiki/New_To_PostgreSQL%3F'],
    communityResources: ['https://www.postgresql.org/community/', 'https://stackoverflow.com/questions/tagged/postgresql']
  }
}
```

### Record With Partial Guidelines

```typescript
{
  category: 'library',
  name: 'Lodash',
  version: '4.17.21',
  rationale: 'Utility library for common JavaScript operations',
  decisionDate: '2023-08-15',
  usageGuidelines: {
    whenToUse: ['Complex array/object manipulations', 'Need for consistent utility functions'],
    bestPractices: ['Use ES6 imports for tree-shaking', 'Prefer native methods when available']
  }
  // Note: resources field is omitted (partial data)
}
```

## Completion Checklist

- [ ] All tasks completed
- [ ] All acceptance criteria met
- [ ] Unit tests passing
- [ ] E2E tests passing with real services
- [ ] Backward compatibility verified
- [ ] Migration tested (up and down)
- [ ] MCP tools correctly expose new fields
- [ ] Code follows TDD approach (Red-Green-Refactor)
- [ ] No breaking changes to existing API

## Notes

- All new fields are optional to maintain backward compatibility
- Using simple-json column type for SQLite compatibility (consistent with existing alternatives and references fields)
- MCP tools should automatically detect schema changes via schema registry (no manual updates needed)
- Tests must verify both presence and absence of new fields
- Migration must be reversible (down migration tested)

## Risk Assessment

- **High Risk:** Breaking backward compatibility with existing consumers
  - **Mitigation:** All fields optional, extensive backward compatibility testing
- **Medium Risk:** Migration failure on existing data
  - **Mitigation:** Test migration on database copy, nullable columns ensure no data corruption
- **Low Risk:** MCP tools not detecting new schema fields
  - **Mitigation:** Verify schema registry integration, test MCP tools explicitly

## Definition of Done

- [ ] All tests written before implementation (TDD)
- [ ] All tests passing (unit + E2E)
- [ ] Migration successfully applied to test database
- [ ] Existing records work without new fields
- [ ] New records can be created with full or partial guidelines/resources
- [ ] MCP tools expose new fields correctly
- [ ] Code reviewed and follows project conventions
- [ ] No performance degradation (< 200ms response time maintained)
