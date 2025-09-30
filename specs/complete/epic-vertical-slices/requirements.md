# Epic Vertical Slices - Requirements Specification

## EARS Format Requirements

### Functional Requirements

**REQ-EVS-001**: Initiative Breakdown Storage

- **Given** a user has defined an initiative in their planning process
- **When** the system processes the initiative breakdown request
- **Then** the system shall store epic vertical slices with metadata, sequencing, dependencies, and success metrics
- **And** the system shall validate the breakdown against the epic-vertical-slices JSON schema

**REQ-EVS-002**: Epic CRUD Operations

- **Given** an epic vertical slice breakdown exists in the system
- **When** a user requests CRUD operations via REST API
- **Then** the system shall provide endpoints to create, read, update, and delete epic vertical slices
- **And** the system shall return appropriate HTTP status codes for each operation

**REQ-EVS-003**: MCP Tool Integration

- **Given** the MCP server is configured and running
- **When** Claude AI requests epic management tools
- **Then** the system shall expose MCP tools for creating, listing, and retrieving epic breakdowns
- **And** the system shall validate all inputs against the JSON schema

**REQ-EVS-004**: Schema Validation

- **Given** any create or update request for epic vertical slices
- **When** the request payload is received
- **Then** the system shall validate against epic-vertical-slices.schema.json
- **And** the system shall return detailed validation errors for invalid requests

### Non-Functional Requirements

**REQ-EVS-NFR-001**: Pattern Consistency

- **Given** existing patterns for technical-requirements and product-requirements modules
- **When** implementing epic-vertical-slices module
- **Then** the system shall follow identical patterns for models, controllers, services, and MCP integration
- **And** the implementation shall be consistent with NestJS conventions used elsewhere

**REQ-EVS-NFR-002**: MVP Scope

- **Given** the MVP-first constraint
- **When** designing the epic-vertical-slices feature
- **Then** the system shall implement only core CRUD and MCP functionality
- **And** the system shall avoid versioning, audit trails, soft deletes, and complex workflows in v1

**REQ-EVS-NFR-003**: MongoDB Storage

- **Given** the existing MongoDB infrastructure
- **When** storing epic vertical slices
- **Then** the system shall use a single MongoDB collection named "epicVerticalSlices"
- **And** the system shall leverage existing MongoDB connection patterns

## Acceptance Criteria

### AC-001: Model Library Created

- ✅ New NX library `epic-vertical-slices-models` exists
- ✅ Library exports TypeScript interfaces matching schema structure
- ✅ Library follows same pattern as `technical-requirements-models`

### AC-002: API Controller Implemented

- ✅ Controller at `apps/principal-architect-service/src/epic-vertical-slices/controllers/epic-vertical-slices.controller.ts`
- ✅ Endpoints: POST /, GET /, GET /:id, PATCH /:id, DELETE /:id
- ✅ Controller follows same pattern as `technical-requirements.controller.ts`

### AC-003: Service Layer Implemented

- ✅ Service at `apps/principal-architect-service/src/epic-vertical-slices/services/epic-vertical-slices.service.ts`
- ✅ Service handles validation using JSON schema
- ✅ Service follows same pattern as `technical-requirements.service.ts`

### AC-004: MCP Tools Created

- ✅ MCP app at `apps/epic-vertical-slices-mcp/`
- ✅ Tools: `create_epic_breakdown`, `list_epic_breakdowns`, `get_epic_breakdown`
- ✅ MCP integration follows same pattern as `technical-requirements-mcp`

### AC-005: E2E Tests Pass

- ✅ E2E tests for API endpoints
- ✅ E2E tests for MCP tools
- ✅ All tests validate schema compliance

## Out of Scope for MVP

- ❌ Version history for epic breakdowns
- ❌ Soft deletes
- ❌ Audit trails
- ❌ Advanced querying (search, filtering beyond basic CRUD)
- ❌ Publishing to external systems (Jira, Confluence)
- ❌ Real-time collaboration features
- ❌ Epic progress tracking/metrics dashboards
