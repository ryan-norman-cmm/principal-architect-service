# Implementation Plan: Technical Estimates Feature

**Date**: 2025-09-30
**Project**: Principal Architect Service
**Feature**: Technical Estimates CRUD and MCP Integration
**Lead**: Technical Implementation Team
**Timeline**: 1-2 days (MVP)

## Problem Statement & Context

### Current State Analysis

The principal-architect-service currently provides functionality for:

1. Epic Vertical Slices management
2. Technical Requirements management
3. Business Rule Documents management
4. Product Requirements management

However, there is no capability to manage **technical estimates** - a critical artifact for development planning that breaks down features into detailed technical components with time estimations across security, services, healthcare standards, workflows, UI, performance, testing, and platform capabilities.

### Key Problems Identified

- **Missing Estimation Artifact**: No way to store or manage technical estimation documents
- **Limited AI Integration**: Claude AI cannot help with technical estimation and breakdown
- **Manual Process**: Teams must manage estimates in spreadsheets or external tools
- **Lack of Structure**: No standardized format for technical estimation documentation
- **No Schema Validation**: Risk of inconsistent estimation artifacts

### Business Impact

- Feature estimation lacks structured tooling support
- Teams cannot leverage AI assistance for technical breakdown and estimation
- Risk of incomplete or inconsistent technical estimates
- Reduced planning efficiency and accuracy
- No centralized repository for estimation history

### Existing Schema Reference

A comprehensive JSON schema already exists at `/schemas/technical-estimates.schema.json` that defines:

- Estimation metadata with feature, purpose, status tracking
- Security & Authentication components (OAuth2, RBAC)
- Service Dependencies (FHIR/Non-FHIR, GraphQL)
- Healthcare Standards (FHIR profiles)
- Workflow Orchestration (BPM workflows)
- Events & Notifications
- UI Technical Requirements (screens, components, documents)
- Performance & Scale considerations
- Testing & Quality requirements
- Platform Capabilities setup
- Summary with category totals and grand total
- Assumptions, dependencies, and open questions
- Critical path analysis with priorities

## Requirements Analysis

### Functional Requirements

**FR-1: Technical Estimates CRUD Operations**

- System shall provide REST API endpoints for creating, reading, updating, and deleting technical estimates
- System shall store estimates in file-based storage at `/tmp/technical-estimates/`
- System shall validate all data against the technical-estimates JSON schema
- System shall return appropriate HTTP status codes for each operation

**FR-2: MCP Tool Integration**

- System shall expose MCP tools for Claude AI integration
- System shall provide `create_technical_estimate` tool for creating new estimates
- System shall provide `list_technical_estimates` tool for listing all estimates
- System shall provide `get_technical_estimate` tool for retrieving specific estimates
- All MCP tools shall validate inputs against the JSON schema

**FR-3: Schema Validation**

- System shall validate all create and update requests against technical-estimates.schema.json
- System shall return detailed validation errors for invalid requests
- System shall enforce required fields, data types, and constraints
- System shall validate nested structures (estimation items, workflows, UI components, etc.)

**FR-4: Data Integrity**

- System shall generate unique IDs for all technical estimate documents
- System shall track creation and update timestamps via metadata
- System shall handle concurrent access safely via file system
- System shall support partial updates via PATCH operations

### Non-Functional Requirements

**NFR-1: Pattern Consistency**

- Implementation shall follow established patterns from product-requirements module
- Models library shall match product-requirements-models pattern
- API controller shall match product-requirements.controller.ts pattern
- Service layer shall match product-requirements.service.ts pattern
- Storage layer shall match product-requirements-file.storage.ts pattern
- MCP server shall match product-requirements-mcp pattern

**NFR-2: MVP Scope Constraints**

- Implementation shall include ONLY core CRUD and MCP functionality (create, list, get)
- Implementation shall NOT include update/delete endpoints for MVP
- Implementation shall NOT include versioning, audit trails, or soft deletes
- Implementation shall NOT include publishing to external systems
- Implementation shall NOT include complex querying beyond basic CRUD
- Implementation shall NOT include real-time collaboration features
- Implementation shall use file-based storage (NOT MongoDB)

**NFR-3: Code Quality**

- All TypeScript code shall compile without errors
- All code shall pass ESLint validation
- All code shall follow established project patterns
- All code shall have proper type safety using strict TypeScript
- Code shall reuse existing patterns (no new abstractions)

**NFR-4: Testing**

- Unit tests for service layer CRUD operations
- Integration tests for API endpoints
- E2E tests for MCP server tools
- Tests shall validate schema compliance
- Tests shall cover error scenarios

## Solution Design

### Architecture Overview

Following the established 3-tier architecture pattern:

```
┌─────────────────────────────────────────────────────────────────┐
│                         MCP Layer                                │
│  apps/technical-estimates-mcp/                                   │
│  - src/main.ts (Server setup with stdio transport)              │
│  - src/tools.ts (3 MCP tools: create, list, get)                │
│  - src/logger.ts (Winston logger)                               │
│  - Loads schema from schemas/technical-estimates.schema.json    │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTP (axios)
┌─────────────────────────────────────────────────────────────────┐
│                         API Layer                                │
│  apps/principal-architect-service/src/technical-estimates/       │
│  - technical-estimates.controller.ts (REST endpoints)            │
│  - technical-estimates.service.ts (Business logic)               │
│  - technical-estimates.module.ts (NestJS module)                 │
│  - dto/create-technical-estimate.dto.ts (Validation)             │
│  - dto/update-technical-estimate.dto.ts (Partial updates)        │
│  - storage/technical-estimates-file.storage.ts (Persistence)     │
└─────────────────────────────────────────────────────────────────┘
                              ↓ Import
┌─────────────────────────────────────────────────────────────────┐
│                       Models Layer                               │
│  libs/technical-estimates-models/                                │
│  - src/lib/technical-estimates.interfaces.ts (TypeScript types)  │
│  - src/index.ts (Public API)                                     │
│  - Matches schemas/technical-estimates.schema.json exactly       │
└─────────────────────────────────────────────────────────────────┘
```

### Technical Approach

**1. Models Library (libs/technical-estimates-models)**

- Generate using NX: `npx nx g @nx/js:library technical-estimates-models`
- Create TypeScript interfaces matching JSON schema structure
- Export all interfaces from src/index.ts
- Add path mapping to tsconfig.base.json
- Configure vite.config.ts with passWithNoTests: true

Key interfaces to define:

- `TechnicalEstimatesDocument` (root interface)
- `Metadata` (feature, purpose, dates, stakeholders)
- `SecurityAuthentication` (OAuth2, RBAC)
- `ServiceDependencies` (FHIR/Non-FHIR services, GraphQL, integrations)
- `HealthcareStandards` (FHIR profiles)
- `WorkflowOrchestration` (BPM workflows)
- `EventsNotifications` (publishers, consumers, notifications)
- `UiTechnicalRequirements` (screens, components, documents)
- `PerformanceScale` (optimizations, migrations)
- `TestingQuality` (E2E tests, smoke tests, monitoring)
- `PlatformCapabilities` (platform services)
- `Summary` (totals by category, grand total)
- `Assumptions` (key assumptions, dependencies, open questions)
- `CriticalPathItem` (critical path with priorities)

**2. API Module (apps/principal-architect-service/src/technical-estimates)**

Following exact pattern from product-requirements:

- **DTO Layer**:

  - `CreateTechnicalEstimateDto` implements `TechnicalEstimatesDocument`
  - `UpdateTechnicalEstimateDto` with index signature for partial updates
  - Both use TypeScript types for compile-time validation

- **Storage Layer**:

  - `TechnicalEstimatesFileStorage` for file-based persistence
  - Storage location: `/tmp/technical-estimates/`
  - Methods: `save()`, `findById()`, `findAll()`, `update()`, `delete()`
  - JSON file per document: `${id}.json`

- **Service Layer**:

  - `TechnicalEstimatesService` for business logic
  - CRUD operations: `create()`, `findAll()`, `findOne()`, `update()`, `remove()`
  - UUID generation for document IDs
  - Automatic timestamp management

- **Controller Layer**:

  - `TechnicalEstimatesController` for REST endpoints
  - Routes: POST /, GET /, GET /:id, PATCH /:id, DELETE /:id
  - Proper HTTP status codes and error handling

- **Module**:
  - `TechnicalEstimatesModule` registers all components
  - Registered in `app.module.ts`

**3. MCP Server (apps/technical-estimates-mcp)**

- Generate using NX: `npx nx g @nx/node:application technical-estimates-mcp`
- stdio transport for Claude Desktop integration
- 3 tools for MVP:
  - `create_technical_estimate`: Full schema as inputSchema
  - `list_technical_estimates`: Empty object inputSchema
  - `get_technical_estimate`: ID parameter required
- Load schema from `schemas/technical-estimates.schema.json`
- Winston logger with stderr output
- Axios for HTTP calls to API

### Risk Mitigation

**Risk: Complex Schema Structure**

- Mitigation: Follow established pattern from product-requirements (similar complexity)
- Mitigation: TypeScript interfaces provide compile-time validation
- Mitigation: Incremental implementation with immediate testing

**Risk: File-Based Storage Limitations**

- Mitigation: Acceptable for MVP, future migration to MongoDB planned
- Mitigation: File-based pattern already proven in product-requirements
- Mitigation: Simple JSON serialization matches document structure

**Risk: Large DTO Classes**

- Mitigation: Follow product-requirements pattern (305 lines)
- Mitigation: Use nested type definitions for readability
- Mitigation: TypeScript inference reduces boilerplate

## Test-Driven Development Plan

### Phase 1: Models Library Tests

**Test File**: `libs/technical-estimates-models/src/lib/technical-estimates.interfaces.spec.ts`

Test cases:

- ✅ Interfaces should be importable
- ✅ TechnicalEstimatesDocument should have all required properties
- ✅ Nested interfaces should be properly typed
- ✅ Optional properties should be correctly marked

### Phase 2: Storage Layer Tests

**Test File**: `apps/principal-architect-service/src/technical-estimates/storage/technical-estimates-file.storage.spec.ts`

Test cases:

- ✅ Should create storage directory on initialization
- ✅ Should save document to file system
- ✅ Should retrieve document by ID
- ✅ Should return null for non-existent ID
- ✅ Should list all documents sorted by date
- ✅ Should update existing document
- ✅ Should delete document
- ✅ Should handle concurrent operations

### Phase 3: Service Layer Tests

**Test File**: `apps/principal-architect-service/src/technical-estimates/technical-estimates.service.spec.ts`

Test cases:

- ✅ create() should generate UUID and timestamps
- ✅ create() should delegate to storage
- ✅ findAll() should return all documents
- ✅ findOne() should return document by ID
- ✅ findOne() should throw NotFoundException for invalid ID
- ✅ update() should merge changes and update timestamp
- ✅ update() should throw NotFoundException for invalid ID
- ✅ remove() should delete document
- ✅ remove() should throw NotFoundException for invalid ID

### Phase 4: Controller Tests

**Test File**: `apps/principal-architect-service/src/technical-estimates/technical-estimates.controller.spec.ts`

Test cases:

- ✅ POST / should create new estimate
- ✅ POST / should return 201 with created document
- ✅ GET / should return all estimates
- ✅ GET /:id should return specific estimate
- ✅ GET /:id should return 404 for invalid ID
- ✅ PATCH /:id should update estimate
- ✅ PATCH /:id should return 404 for invalid ID
- ✅ DELETE /:id should remove estimate
- ✅ DELETE /:id should return 404 for invalid ID

### Phase 5: Integration Tests

**Test File**: `apps/principal-architect-service/src/technical-estimates/technical-estimates.integration.spec.ts`

Test cases:

- ✅ End-to-end CRUD workflow
- ✅ Schema validation enforcement
- ✅ Proper HTTP status codes
- ✅ Error response format

### Phase 6: MCP Server E2E Tests

**Test File**: `apps/technical-estimates-mcp-e2e/src/technical-estimates-mcp.spec.ts`

Test cases:

- ✅ MCP server should list 3 tools
- ✅ create_technical_estimate should accept valid document
- ✅ create_technical_estimate should validate against schema
- ✅ list_technical_estimates should return array
- ✅ get_technical_estimate should return document by ID
- ✅ get_technical_estimate should handle invalid ID

## Acceptance Criteria

### AC-1: Models Library

- [ ] NX library generated at `libs/technical-estimates-models`
- [ ] TypeScript interfaces match JSON schema exactly
- [ ] All interfaces exported from src/index.ts
- [ ] Path mapping added to tsconfig.base.json
- [ ] Library builds without errors

### AC-2: API Module

- [ ] Module structure created in `apps/principal-architect-service/src/technical-estimates/`
- [ ] DTOs implement model interfaces
- [ ] Storage layer uses file system at `/tmp/technical-estimates/`
- [ ] Service layer provides full CRUD
- [ ] Controller exposes REST endpoints
- [ ] Module registered in app.module.ts
- [ ] All tests pass

### AC-3: MCP Server

- [ ] NX application generated at `apps/technical-estimates-mcp`
- [ ] Server uses stdio transport
- [ ] 3 tools exposed: create, list, get
- [ ] Schema loaded from schemas/ directory
- [ ] Logger configured with Winston
- [ ] E2E tests pass

### AC-4: Quality Gates

- [ ] All TypeScript compiles without errors
- [ ] All ESLint checks pass
- [ ] All unit tests pass (>80% coverage)
- [ ] All integration tests pass
- [ ] All E2E tests pass
- [ ] Follows established patterns exactly

### AC-5: Documentation

- [ ] Implementation follows this plan
- [ ] Code comments explain complex logic
- [ ] README updated if needed

## Implementation Timeline

### Day 1: Foundation (4-6 hours)

**Phase 1: Models Library** (1 hour)

- Generate NX library
- Create TypeScript interfaces
- Add path mapping
- Verify build

**Phase 2: API Storage & Service** (2 hours)

- Create storage layer with tests
- Create service layer with tests
- Implement CRUD operations
- Verify all tests pass

**Phase 3: API Controller & Module** (1-2 hours)

- Create DTOs
- Create controller with tests
- Create module
- Register in app.module.ts
- Run integration tests

### Day 2: MCP Integration & Quality (3-4 hours)

**Phase 4: MCP Server** (2 hours)

- Generate NX application
- Implement server with tools
- Create logger
- Load schema

**Phase 5: E2E Testing** (1 hour)

- Create E2E test suite
- Test all MCP tools
- Verify schema validation

**Phase 6: Quality & Documentation** (1 hour)

- Run all quality gates
- Fix any issues
- Update documentation
- Final verification

### Go-Live Criteria

- ✅ All acceptance criteria met
- ✅ All tests passing (unit, integration, E2E)
- ✅ All quality gates passing (TypeScript, ESLint)
- ✅ MCP server tested with Claude Desktop
- ✅ API tested with Postman/curl
- ✅ Pattern consistency verified

## Success Metrics

### Business Metrics

- Technical estimates can be created via Claude AI
- Estimation documents stored in centralized location
- Estimation history preserved and retrievable
- AI-assisted estimation workflow enabled

### Technical Metrics

- 100% TypeScript type coverage
- > 80% test coverage across all layers
- Zero ESLint warnings/errors
- Zero TypeScript compilation errors
- All quality gates passing

### Pattern Compliance Metrics

- Models library matches product-requirements pattern
- API module matches product-requirements pattern
- MCP server matches product-requirements pattern
- Storage layer matches file-based pattern
- DTO pattern matches established approach

## Implementation Notes

### Critical Success Factors

1. **Follow Established Patterns**: Use product-requirements as primary reference
2. **Simplest Solution**: File-based storage, basic CRUD, no extra features
3. **Schema Alignment**: TypeScript interfaces must match JSON schema exactly
4. **Test Coverage**: Write tests first, implement to pass tests
5. **No Scope Creep**: MVP only - create, list, get (no update/delete for now)

### Pattern References

- **Models**: `libs/product-requirements-models/src/lib/product-requirements.interfaces.ts`
- **DTOs**: `apps/principal-architect-service/src/product-requirements/dto/`
- **Storage**: `apps/principal-architect-service/src/product-requirements/storage/product-requirements-file.storage.ts`
- **Service**: `apps/principal-architect-service/src/product-requirements/product-requirements.service.ts`
- **Controller**: `apps/principal-architect-service/src/product-requirements/product-requirements.controller.ts`
- **MCP Main**: `apps/product-requirements-mcp/src/main.ts`
- **MCP Tools**: `apps/product-requirements-mcp/src/tools.ts`

### Development Environment

- Node.js environment with NX CLI
- TypeScript strict mode enabled
- NestJS for API layer
- MCP SDK for Claude integration
- File system for storage (MVP)

## Appendix

### JSON Schema Summary

The technical-estimates.schema.json defines:

**Root Object** with required properties:

- metadata (feature, purpose, dates, stakeholders)
- securityAuthentication (OAuth2, RBAC)
- serviceDependencies (FHIR/Non-FHIR, GraphQL, integrations)
- healthcareStandards (FHIR profiles)
- workflowOrchestration (BPM workflows)
- eventsNotifications (publishers, consumers, notifications)
- uiTechnicalRequirements (screens, components, documents)
- performanceScale (optimizations, migrations)
- testingQuality (E2E, smoke tests, monitoring)
- platformCapabilities (platform services)
- summary (category totals, grand total)
- assumptions (key assumptions, dependencies, questions)
- criticalPath (critical path items with priorities)

**Definitions** for nested objects:

- estimationItem (base estimation with complexity multipliers)
- integrationItem (extends estimationItem with system details)
- graphqlItem (queries/mutations with data source)
- fhirProfileItem (FHIR resource profiles)
- workflowItem (BPM workflows with complexity factors)
- eventItem (event publishers/consumers)
- notificationItem (notification templates)
- uiScreenItem (UI screens)
- uiComponentItem (UI components)
- documentItem (document generation)
- performanceItem (performance optimizations)
- migrationItem (data migration)
- testItem (E2E and smoke tests)
- monitorItem (monitoring and alerting)
- platformServiceItem (platform setup)

### Complexity Factors

The schema includes sophisticated estimation patterns:

- **Complexity Levels**: Low, Medium, High, Critical
- **Work Types**: New, Enhancement, Existing
- **Time Components**: devWeeks, qaWeeks, deployWeeks
- **Multipliers**: Applied based on complexity
- **Batching**: Optional batching reduction
- **Subtotals**: Per category with grand total

This enables detailed, structured technical estimation for complex features.

---

**Plan Status**: Ready for Review and Approval
**Next Step**: Present to user for feedback and approval before implementation
