# Initiative Association - Implementation Tasks

## Overview

Implement hierarchical association between initiatives and their related resources (product requirements, technical requirements, business rules) through database foreign key relationships while maintaining file-based storage for detailed content.

## Critical Path

Database Schema → Product Requirements Module → Technical Requirements Module → Business Rules Module → Integration Endpoint → E2E Tests

## Task Breakdown

### Task 1: Database Migrations and Core Infrastructure

- Status: [ ] Not Started
- Estimated Time: 3 hours
- Dependencies: None
- Acceptance Criteria:
  - [ ] Tests written and failing (Red)
    - Migration rollback tests
    - Entity validation tests
    - Foreign key constraint tests
  - [ ] Implementation passes tests (Green)
    - TypeORM migration for `product_requirements` table
    - TypeORM migration for `technical_requirements` table
    - TypeORM migration for `business_rules` table
    - All tables have foreign keys to `initiative_resources` with CASCADE delete
    - All tables have unique constraint on `file_path`
  - [ ] Code refactored (Refactor)
    - Migration files follow naming conventions
    - SQL properly formatted
  - [ ] Database migrations are reversible (up/down)
  - [ ] Foreign key constraints enforced at database level
- Files to Create:
  - [ ] `/apps/principal-architect-service/src/migrations/[timestamp]-create-product-requirements-table.ts`
  - [ ] `/apps/principal-architect-service/src/migrations/[timestamp]-create-technical-requirements-table.ts`
  - [ ] `/apps/principal-architect-service/src/migrations/[timestamp]-create-business-rules-table.ts`
  - [ ] `/apps/principal-architect-service/src/migrations/migrations.spec.ts`

### Task 2: Product Requirements Module Enhancement

- Status: [ ] Not Started
- Estimated Time: 4 hours
- Dependencies: Task 1
- Acceptance Criteria:
  - [ ] Tests written and failing (Red)
    - Entity tests for ProductRequirement
    - Service unit tests for hybrid storage (file + database)
    - Service tests for initiative validation
    - Controller unit tests for new endpoint
    - DTO tests for initiativeId field
  - [ ] Implementation passes tests (Green)
    - ProductRequirement entity with TypeORM decorators (foreign key to InitiativeResource)
    - MODIFY ProductRequirementsService to:
      - Add Repository<ProductRequirement> dependency
      - Add InitiativeResourcesService dependency
      - On create(): validate initiative exists, save file, then create DB entity with file UUID
      - On delete(): remove DB entity AND file
    - MODIFY CreateProductRequirementsDto to add initiativeId field
    - ADD new endpoint to ProductRequirementsController: GET /product-requirements/initiative/:initiativeId
  - [ ] Code refactored (Refactor)
    - Service methods follow single responsibility principle
    - Proper error handling with domain-specific exceptions
  - [ ] Hybrid storage works correctly (file storage + database entity created atomically)
  - [ ] Initiative validation prevents orphaned resources
- Files to Create:
  - [ ] `/apps/principal-architect-service/src/product-requirements/entities/product-requirement.entity.ts`
  - [ ] `/apps/principal-architect-service/src/product-requirements/entities/product-requirement.entity.spec.ts`
- Files to Modify:
  - [ ] `/apps/principal-architect-service/src/product-requirements/product-requirements.service.ts`
  - [ ] `/apps/principal-architect-service/src/product-requirements/product-requirements.service.spec.ts` (if exists, or create)
  - [ ] `/apps/principal-architect-service/src/product-requirements/product-requirements.controller.ts`
  - [ ] `/apps/principal-architect-service/src/product-requirements/product-requirements.controller.spec.ts` (if exists, or create)
  - [ ] `/apps/principal-architect-service/src/product-requirements/dto/create-product-requirements.dto.ts`
  - [ ] `/apps/principal-architect-service/src/product-requirements/product-requirements.module.ts`

### Task 3: Technical Requirements Module Enhancement

- Status: [ ] Not Started
- Estimated Time: 4 hours
- Dependencies: Task 1
- Acceptance Criteria:
  - [ ] Tests written and failing (Red)
    - Entity tests for TechnicalRequirement
    - Service unit tests for hybrid storage (file + database)
    - Service tests for initiative validation
    - Controller unit tests for new endpoint
    - DTO tests for initiativeId field
  - [ ] Implementation passes tests (Green)
    - TechnicalRequirement entity with TypeORM decorators (foreign key to InitiativeResource)
    - MODIFY TechnicalRequirementsService to:
      - Add Repository<TechnicalRequirement> dependency
      - Add InitiativeResourcesService dependency
      - On create(): validate initiative exists, save file, then create DB entity with file UUID
      - On delete(): remove DB entity AND file
    - MODIFY CreateTechnicalRequirementDto to add initiativeId field
    - ADD new endpoint to TechnicalRequirementsController: GET /technical-requirements/initiative/:initiativeId
  - [ ] Code refactored (Refactor)
    - Service methods follow single responsibility principle
    - Proper error handling with domain-specific exceptions
  - [ ] Hybrid storage works correctly (file storage + database entity created atomically)
  - [ ] Initiative validation prevents orphaned resources
- Files to Create:
  - [ ] `/apps/principal-architect-service/src/technical-requirements/entities/technical-requirement.entity.ts`
  - [ ] `/apps/principal-architect-service/src/technical-requirements/entities/technical-requirement.entity.spec.ts`
- Files to Modify:
  - [ ] `/apps/principal-architect-service/src/technical-requirements/services/technical-requirements.service.ts`
  - [ ] `/apps/principal-architect-service/src/technical-requirements/services/technical-requirements.service.spec.ts` (if exists, or create)
  - [ ] `/apps/principal-architect-service/src/technical-requirements/controllers/technical-requirements.controller.ts`
  - [ ] `/apps/principal-architect-service/src/technical-requirements/controllers/technical-requirements.controller.spec.ts` (if exists, or create)
  - [ ] `/apps/principal-architect-service/src/technical-requirements/dto/create-technical-requirement.dto.ts`
  - [ ] `/apps/principal-architect-service/src/technical-requirements/technical-requirements.module.ts`

### Task 4: Business Rule Documents Module Enhancement

- Status: [ ] Not Started
- Estimated Time: 4 hours
- Dependencies: Task 1
- Acceptance Criteria:
  - [ ] Tests written and failing (Red)
    - Entity tests for BusinessRuleDocument
    - Service unit tests for hybrid storage (file + database)
    - Service tests for initiative validation
    - Controller unit tests for new endpoint
    - DTO tests for initiativeId field
  - [ ] Implementation passes tests (Green)
    - BusinessRuleDocument entity with TypeORM decorators (foreign key to InitiativeResource)
    - MODIFY BusinessRuleDocumentsService to:
      - Add Repository<BusinessRuleDocument> dependency
      - Add InitiativeResourcesService dependency
      - On create(): validate initiative exists, save file, then create DB entity with file UUID
      - On delete(): remove DB entity AND file
    - MODIFY CreateBusinessRuleDocumentDto to add initiativeId field
    - ADD new endpoint to BusinessRuleDocumentsController: GET /business-rule-documents/initiative/:initiativeId
  - [ ] Code refactored (Refactor)
    - Service methods follow single responsibility principle
    - Proper error handling with domain-specific exceptions
  - [ ] Hybrid storage works correctly (file storage + database entity created atomically)
  - [ ] Initiative validation prevents orphaned resources
- Files to Create:
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/entities/business-rule-document.entity.ts`
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/entities/business-rule-document.entity.spec.ts`
- Files to Modify:
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/services/business-rule-documents.service.ts`
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/services/business-rule-documents.service.spec.ts` (if exists, or create)
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/controllers/business-rule-documents.controller.ts`
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/controllers/business-rule-documents.controller.spec.ts` (if exists, or create)
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/dto/create-business-rule-document.dto.ts`
  - [ ] `/apps/principal-architect-service/src/business-rule-documents/business-rule-documents.module.ts`

### Task 5: Initiative Resources Integration Endpoint

- Status: [ ] Not Started
- Estimated Time: 3 hours
- Dependencies: Task 2, Task 3, Task 4
- Acceptance Criteria:
  - [ ] Tests written and failing (Red)
    - Service tests for getAllResourcesForInitiative
    - Controller tests for GET /initiative-resources/:id/all-resources
    - Tests verify all resource types are returned
    - Tests verify empty arrays for initiatives with no resources
  - [ ] Implementation passes tests (Green)
    - InitiativeResourcesService.getAllResourcesForInitiative() method
    - Returns all associated product requirements
    - Returns all associated technical requirements
    - Returns all associated business rules
    - Controller endpoint GET /initiative-resources/:id/all-resources
  - [ ] Code refactored (Refactor)
    - Efficient database queries (use joins where appropriate)
    - Proper error handling for non-existent initiatives
  - [ ] Response includes all resource types with proper typing
  - [ ] Query performance < 200ms for initiative with 50 resources
- Files to Modify:
  - [ ] `/apps/principal-architect-service/src/initiative-resources/services/initiative-resources.service.ts`
  - [ ] `/apps/principal-architect-service/src/initiative-resources/services/initiative-resources.service.spec.ts`
  - [ ] `/apps/principal-architect-service/src/initiative-resources/controllers/initiative-resources.controller.ts`
  - [ ] `/apps/principal-architect-service/src/initiative-resources/controllers/initiative-resources.controller.spec.ts`
- Files to Create:
  - [ ] `/apps/principal-architect-service/src/initiative-resources/dto/all-resources-response.dto.ts`

### Task 6: E2E Tests with Real Services

- Status: [ ] Not Started
- Estimated Time: 5 hours
- Dependencies: Task 5
- Acceptance Criteria:
  - [ ] Tests written (BDD scenarios in Gherkin format)
    - Feature: Associate product requirements with initiative
    - Feature: Associate technical requirements with initiative
    - Feature: Associate business rules with initiative
    - Feature: View all resources for initiative
    - Feature: Constraint validation (non-existent initiative, non-existent file)
    - Feature: Cascade delete behavior
  - [ ] Implementation passes tests (Green)
    - All Cucumber scenarios pass
    - Step definitions implemented with Playwright
    - Page Objects created for API interactions
    - Docker Compose test environment configured
    - Test uses real SQLite database (no mocking)
    - Test uses real file system (no mocking)
  - [ ] Code refactored (Refactor)
    - Step definitions are reusable across scenarios
    - Proper test data cleanup between scenarios
  - [ ] All constraint validation scenarios pass (404 for invalid initiative, 400 for invalid file path)
  - [ ] Cascade delete test verifies no orphaned resources remain
  - [ ] Resource retrieval test confirms all 6 resource types returned
- Files to Create:
  - [ ] `/e2e/features/initiative-association/associate-product-requirements.feature`
  - [ ] `/e2e/features/initiative-association/associate-technical-requirements.feature`
  - [ ] `/e2e/features/initiative-association/associate-business-rules.feature`
  - [ ] `/e2e/features/initiative-association/view-all-resources.feature`
  - [ ] `/e2e/features/initiative-association/constraint-validation.feature`
  - [ ] `/e2e/step-definitions/initiative-association/product-requirements.steps.ts`
  - [ ] `/e2e/step-definitions/initiative-association/technical-requirements.steps.ts`
  - [ ] `/e2e/step-definitions/initiative-association/business-rules.steps.ts`
  - [ ] `/e2e/step-definitions/initiative-association/all-resources.steps.ts`
  - [ ] `/e2e/page-objects/product-requirements.page.ts`
  - [ ] `/e2e/page-objects/technical-requirements.page.ts`
  - [ ] `/e2e/page-objects/business-rules.page.ts`
  - [ ] `/e2e/fixtures/initiatives.json`
  - [ ] `/e2e/fixtures/sample-product-requirements.md`
  - [ ] `/e2e/fixtures/sample-technical-requirements.md`
  - [ ] `/e2e/fixtures/sample-business-rules.md`
  - [ ] `/docker-compose.e2e.yml`

## Implementation Notes

### TDD Workflow

All tasks follow strict Red-Green-Refactor cycle:

1. Write failing tests first
2. Implement minimal code to pass tests
3. Refactor for quality while keeping tests green

### Module Registration

After each module task (2-4), register in AppModule:

```typescript
// apps/principal-architect-service/src/app.module.ts
imports: [
  // ... existing modules
  ProductRequirementsModule,
  TechnicalRequirementsModule,
  BusinessRulesModule,
];
```

### Database Configuration

Update database config after Task 1:

```typescript
// apps/principal-architect-service/src/config/database.config.ts
entities: [
  InitiativeResource,
  ProductRequirement,
  TechnicalRequirement,
  BusinessRule,
];
```

### Testing Standards

- Unit tests: Jest with at least 90% coverage
- E2E tests: Cucumber + Playwright with real services
- No mocking of database or file system in E2E tests
- All tests must be in TypeScript

### Future Extensions

The following resource type is designed but deferred to future phases:

- Epic Vertical Slices (does not currently exist in codebase)

Technical Estimates already exists and will be enhanced in a future phase following the same pattern as Tasks 2-4.

### Key Implementation Note

All tasks enhance EXISTING modules by adding database entities alongside the current file-based storage. This creates a hybrid storage approach where:

- File storage continues to hold complete resource documents
- Database entities track metadata and initiative associations
- Both are created/deleted together atomically

## Definition of Done

Each task is complete when:

1. All tests are written and passing
2. Code follows TDD Red-Green-Refactor cycle
3. All acceptance criteria are met
4. Code is committed to feature branch
5. No linting or type errors
6. All existing tests still pass

## Total Estimated Time

**21 hours** (approximately 3.5 days at 6 hours/day)
