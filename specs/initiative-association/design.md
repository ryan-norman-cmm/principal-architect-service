# Initiative Association Technical Design

## Overview

This design enables hierarchical association between initiatives and their related resources (product requirements, technical requirements, business rules, and estimates) through database foreign key relationships while maintaining the existing file-based storage system for detailed content.

**Key Architectural Decision**: The system uses a **hybrid storage approach**:

- **Existing file-based storage** continues to store the full resource documents (JSON files via FileStorage services)
- **New database entities** store metadata and initiative associations (lightweight records with file path references)

## Architecture Approach

We'll **extend existing resource modules** (product-requirements, technical-requirements, business-rule-documents, technical-estimates) by adding TypeORM entities that create database records alongside the existing file storage. Each entity will have a foreign key to the `InitiativeResource` entity.

**Existing Modules to Enhance**:

- `product-requirements` - Currently uses `ProductRequirementsFileStorage`
- `technical-requirements` - Currently uses `TechnicalRequirementsStorageService`
- `business-rule-documents` - Currently uses `BusinessRuleDocumentsStorageService`
- `technical-estimates` - Currently uses `TechnicalEstimatesFileStorage`

**New Component**: Epic Vertical Slices module (does not currently exist)

## Architecture Diagram

```mermaid
graph TB
    subgraph "API Layer"
        PRC[ProductRequirementsController]
        TRC[TechnicalRequirementsController]
        BRC[BusinessRulesController]
        ESC[EpicSlicesController]
        TEC[TechnicalEstimatesController]
    end

    subgraph "Service Layer"
        PRS[ProductRequirementsService]
        TRS[TechnicalRequirementsService]
        BRS[BusinessRulesService]
        ESS[EpicSlicesService]
        TES[TechnicalEstimatesService]
    end

    subgraph "Data Layer"
        PRE[ProductRequirement Entity]
        TRE[TechnicalRequirement Entity]
        BRE[BusinessRule Entity]
        ESE[EpicSlice Entity]
        TEE[TechnicalEstimate Entity]
        IRE[InitiativeResource Entity]
    end

    subgraph "Storage Layer"
        DB[(SQLite Database)]
        FS[File System]
    end

    PRC --> PRS
    TRC --> TRS
    BRC --> BRS
    ESC --> ESS
    TEC --> TES

    PRS --> PRE
    TRS --> TRE
    BRS --> BRE
    ESS --> ESE
    TES --> TEE

    PRE --> IRE
    TRE --> IRE
    BRE --> IRE
    ESE --> IRE
    TEE --> IRE

    PRE --> DB
    TRE --> DB
    BRE --> DB
    ESE --> DB
    TEE --> DB
    IRE --> DB

    PRS --> FS
    TRS --> FS
    BRS --> FS
    ESS --> FS
    TES --> FS
```

## Component Design

### 1. Product Requirements Module (EXISTING - TO BE ENHANCED)

#### NEW Entity: `ProductRequirement`

- **Location**: `/apps/principal-architect-service/src/product-requirements/entities/product-requirement.entity.ts` (NEW FILE)
- **Purpose**: Store product requirement metadata and association to initiative
- **Responsibilities**:
  - Map product requirements to parent initiatives via foreign key
  - Store file ID reference (UUID) from existing file storage
  - Track creation and update timestamps
  - Enforce uniqueness on file IDs

#### MODIFIED Service: `ProductRequirementsService`

- **Location**: `/apps/principal-architect-service/src/product-requirements/product-requirements.service.ts` (EXISTING FILE)
- **Current Dependencies**: `ProductRequirementsFileStorage`
- **New Dependencies**: Add `Repository<ProductRequirement>`, `InitiativeResourcesService`
- **New Responsibilities**:
  - On create(): Save to file storage THEN create database entity with initiative association
  - Validate parent initiative exists before creation
  - Store file UUID in database entity after file storage completes
  - On delete(): Remove database entity AND file

#### EXISTING Controller: `ProductRequirementsController`

- **Location**: `/apps/principal-architect-service/src/product-requirements/product-requirements.controller.ts` (EXISTING FILE)
- **Existing Endpoints**: Keep all current endpoints
- **NEW Endpoint to Add**:
  - GET `/product-requirements/initiative/:initiativeId` - Get requirements by initiative

### 2. Technical Requirements Module

#### Entity: `TechnicalRequirement`

- **Location**: `/apps/principal-architect-service/src/technical-requirements/entities/technical-requirement.entity.ts`
- **Purpose**: Store technical requirement metadata and association to initiative
- **Responsibilities**:
  - Map technical requirements to parent initiatives via foreign key
  - Store file path reference to technical specifications
  - Track creation and update timestamps
  - Enforce uniqueness on file paths

#### Service: `TechnicalRequirementsService`

- **Location**: `/apps/principal-architect-service/src/technical-requirements/services/technical-requirements.service.ts`
- **Purpose**: Business logic for technical requirements
- **Dependencies**: `Repository<TechnicalRequirement>`, `InitiativeResourcesService`
- **Responsibilities**:
  - Validate parent initiative exists before creation
  - CRUD operations for technical requirements
  - Retrieve all requirements for an initiative
  - Validate file path exists in storage

### 3. Business Rules Module

#### Entity: `BusinessRule`

- **Location**: `/apps/principal-architect-service/src/business-rules/entities/business-rule.entity.ts`
- **Purpose**: Store business rule metadata and association to initiative
- **Responsibilities**:
  - Map business rules to parent initiatives via foreign key
  - Store file path reference to business rule documents
  - Track creation and update timestamps
  - Enforce uniqueness on file paths

#### Service: `BusinessRulesService`

- **Location**: `/apps/principal-architect-service/src/business-rules/services/business-rules.service.ts`
- **Purpose**: Business logic for business rules
- **Dependencies**: `Repository<BusinessRule>`, `InitiativeResourcesService`
- **Responsibilities**:
  - Validate parent initiative exists before creation
  - CRUD operations for business rules
  - Retrieve all rules for an initiative
  - Validate file path exists in storage

### 4. Shared Components

#### Validation Pipe: Extended `JsonSchemaValidationPipe`

- **Location**: Reuse `/apps/principal-architect-service/src/common/pipes/json-schema-validation.pipe.ts`
- **Purpose**: Validate DTOs with file path validation
- **Responsibilities**:
  - Validate required fields
  - Check file path format
  - Ensure initiative ID is valid UUID

## Data Models

### ProductRequirement Entity

```typescript
@Entity('product_requirements')
export class ProductRequirement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 500, unique: true })
  filePath!: string;

  @Column({ type: 'uuid' })
  initiativeId!: string;

  @ManyToOne(() => InitiativeResource, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'initiativeId' })
  initiative!: InitiativeResource;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

### TechnicalRequirement Entity

```typescript
@Entity('technical_requirements')
export class TechnicalRequirement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 500, unique: true })
  filePath!: string;

  @Column({ type: 'uuid' })
  initiativeId!: string;

  @ManyToOne(() => InitiativeResource, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'initiativeId' })
  initiative!: InitiativeResource;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

### BusinessRule Entity

```typescript
@Entity('business_rules')
export class BusinessRule {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 500, unique: true })
  filePath!: string;

  @Column({ type: 'uuid' })
  initiativeId!: string;

  @ManyToOne(() => InitiativeResource, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'initiativeId' })
  initiative!: InitiativeResource;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

## API Design

### Product Requirements Endpoints

#### POST /product-requirements

**Request:** (MODIFIED - Add initiativeId to existing DTO)

```typescript
// Extend existing CreateProductRequirementsDto
interface CreateProductRequirementsDto {
  initiativeId: string; // NEW REQUIRED FIELD
  // ... all existing fields from ProductRequirementsDocument interface
  project_metadata: { ... };
  feature_summary: { ... };
  // etc.
}
```

**Response (201):**

```typescript
{
  id: string;
  name: string;
  description: string | null;
  filePath: string;
  initiativeId: string;
  createdAt: string;
  updatedAt: string;
}
```

**Error Responses:**

- 400: Invalid request body or file path
- 404: Initiative not found

#### GET /product-requirements/initiative/:initiativeId

**Response (200):**

```typescript
[
  {
    id: string;
    name: string;
    description: string | null;
    filePath: string;
    initiativeId: string;
    createdAt: string;
    updatedAt: string;
  }
]
```

### Initiative Resources Extension

#### GET /initiative-resources/:id/all-resources

**Response (200):**

```typescript
{
  initiative: InitiativeResource;
  productRequirements: ProductRequirement[];
  technicalRequirements: TechnicalRequirement[];
  businessRules: BusinessRule[];
  epicSlices: EpicSlice[];
  technicalEstimates: TechnicalEstimate[];
}
```

## Sequence Diagram - Associate Product Requirements with Initiative

```mermaid
sequenceDiagram
    participant PM as Product Manager
    participant API as API Controller
    participant Svc as ProductRequirementsService
    participant IRSvc as InitiativeResourcesService
    participant DB as SQLite Database
    participant FS as File System

    PM->>API: POST /product-requirements
    Note right of PM: {name, description,<br/>filePath, initiativeId}

    API->>Svc: create(dto)

    Svc->>IRSvc: findOne(initiativeId)
    IRSvc->>DB: SELECT * FROM initiative_resources
    DB-->>IRSvc: Initiative data

    alt Initiative not found
        IRSvc-->>Svc: NotFoundException
        Svc-->>API: 404 Error
        API-->>PM: Initiative not found
    end

    IRSvc-->>Svc: Initiative exists

    Svc->>FS: Validate file exists(filePath)

    alt File not found
        FS-->>Svc: File not found
        Svc-->>API: 400 Error
        API-->>PM: Invalid file path
    end

    FS-->>Svc: File exists

    Svc->>DB: INSERT INTO product_requirements
    DB-->>Svc: Created record

    Svc-->>API: ProductRequirement entity
    API-->>PM: 201 Created with resource data
```

## Technology Decisions

### 1. Database Schema Strategy

**Decision**: Separate tables for each resource type with foreign keys to InitiativeResource
**Rationale**: Following the existing pattern from `initiative-resources`, this provides clear separation of concerns and allows independent evolution of each resource type while maintaining referential integrity.

### 2. File Path Storage

**Decision**: Store relative file paths in database, validate existence on creation
**Rationale**: Keeps database portable across environments while ensuring file references are valid. Follows existing pattern where file content is managed separately from metadata.

### 3. Cascade Delete Behavior

**Decision**: Use CASCADE delete on foreign key constraints
**Rationale**: Ensures no orphaned resources when an initiative is deleted, maintaining data integrity as specified in business rules.

### 4. Validation Strategy

**Decision**: Reuse existing JsonSchemaValidationPipe with custom validators for file paths
**Rationale**: Maintains consistency with existing validation approach while adding resource-specific validation rules.

### 5. Module Structure

**Decision**: Create separate NestJS modules for each resource type
**Rationale**: Follows NestJS best practices and existing modular structure in the codebase, enabling independent testing and deployment.

## Test Strategy

### E2E Testing Environment

Following the established E2E testing standards, we'll use:

- **Cucumber**: BDD test scenarios in Gherkin format
- **Playwright**: API testing capabilities (not browser in this case)
- **Docker Compose**: Spin up real SQLite database and API service
- **Real Services**: No mocking of database or file system

### Test Environment Setup

```yaml
# docker-compose.test.yml
services:
  api:
    build: .
    environment:
      DATABASE_URL: sqlite:/data/test.db
      NODE_ENV: test
    volumes:
      - ./test-files:/app/test-files
      - test-db:/data

volumes:
  test-db:
```

### Test Data Management

- **Database Reset**: Clean database before each scenario
- **Fixtures Location**: `/e2e/fixtures/` containing:
  - `initiatives.json` - 3 test initiatives
  - `sample-product-requirements.md`
  - `sample-technical-requirements.md`
  - `sample-business-rules.md`
- **Cleanup**: Truncate all tables after each test run

### Key Test Scenarios (Cucumber Features)

#### Feature: Initiative Association

```gherkin
Feature: Associate resources with initiatives

  Background:
    Given the API is running
    And the database is clean
    And test initiative "INIT-001" exists

  Scenario: Associate product requirements with initiative
    Given a product requirements file exists at "files/product-req-001.md"
    When I create a product requirement:
      | name         | Product Requirements v1 |
      | filePath     | files/product-req-001.md |
      | initiativeId | INIT-001 |
    Then the response status should be 201
    And the product requirement should be linked to "INIT-001"

  Scenario: Retrieve all resources for an initiative
    Given initiative "INIT-001" has associated resources:
      | type                  | count |
      | productRequirements   | 2     |
      | technicalRequirements | 1     |
      | businessRules         | 3     |
    When I get all resources for initiative "INIT-001"
    Then the response should contain 6 total resources

  Scenario: Enforce foreign key constraint
    When I create a product requirement with non-existent initiative "FAKE-001"
    Then the response status should be 404
    And the error message should contain "Initiative not found"
```

### Performance Testing

- Use Artillery or k6 to verify < 100ms response times
- Test with 50 resources per initiative
- Measure database query performance with TypeORM logging

## Migration Plan

### Phase 1: Database Schema Creation

```sql
-- Create product_requirements table
CREATE TABLE product_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  file_path VARCHAR(500) UNIQUE NOT NULL,
  initiative_id UUID NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (initiative_id) REFERENCES initiative_resources(id) ON DELETE CASCADE
);

-- Similar for other resource types
```

### Phase 2: Entity Registration

Update `/apps/principal-architect-service/src/config/database.config.ts`:

```typescript
entities: [
  InitiativeResource,
  ProductRequirement,
  TechnicalRequirement,
  BusinessRule,
  // ... other entities
];
```

### Phase 3: Module Integration

Add modules to AppModule imports in order:

1. Product Requirements Module
2. Technical Requirements Module
3. Business Rules Module
4. Epic Slices Module
5. Technical Estimates Module

## Success Metrics Validation

1. **Data Integrity**: Foreign key constraints enforced at database level
2. **Query Performance**: TypeORM query logging to verify < 100ms
3. **API Reliability**: Health check endpoints for monitoring
4. **Migration Success**: Rollback capability with TypeORM migrations
5. **Test Coverage**: Jest coverage reports targeting 90%

## MVP Scope Justification

The initiative-association feature focuses on **3 resource types** (Product Requirements, Technical Requirements, Business Rules) rather than extending to all existing resource types. This scope is justified because:

### Why 3 Tables is Essential (Not Over-Engineered)

1. **Core Initiative Context**: These three resource types are the primary drivers of initiative planning and definition

   - Product Requirements define WHAT needs to be built
   - Technical Requirements define HOW it will be built
   - Business Rules define the CONSTRAINTS on building it

2. **High Frequency Queries**: Initiative-based retrieval is most frequently needed for these three types during planning and review phases

3. **Validation Dependencies**: These resources require strict initiative validation to prevent orphaned specifications

4. **MVP Completeness**: The three entities together enable a complete initiative overview for stakeholders

### Intentional Deferral

The following existing resource types are **NOT included in this MVP**:

- **Technical Estimates**: Will be enhanced in Phase 2 to track initiative-specific estimates using the same pattern
- **Epic Vertical Slices**: Deferred to Phase 2 (does not currently exist in codebase; new module will be created)
- **Initiative Releases**: Deferred to future phase (different lifecycle than resource association)

This focused approach ensures:

- ✅ Delivers core value without over-building
- ✅ Follows YAGNI principle (You Aren't Gonna Need It)
- ✅ Reduces testing complexity while maintaining quality
- ✅ Provides clear extension pattern for Phase 2 enhancements

## Summary

This design provides a minimal, MVP-focused solution for associating resources with initiatives through:

- Standard NestJS/TypeORM patterns matching existing codebase
- Simple foreign key relationships without complex hierarchies
- File path references maintaining separation between metadata and content
- Comprehensive E2E testing with real services
- Clear API contracts for frontend integration

The architecture reuses established patterns from the `initiative-resources` module, ensuring consistency and maintainability while meeting all specified requirements.
