# Requirements Specification

## Feature Overview

**Feature Name:** Initiative Resources API
**Description:** REST API resource and MCP tools for managing initiative resources with basic CRUD operations (Create, Read, Update, Delete, List)
**Priority:** High

## User Stories

### Story 1: Create Initiative Resource

**As a** system user
**I want** to create a new initiative resource with name, description, and documentation links
**So that** I can track and manage initiative resources with links to Confluence and Jira

#### Acceptance Criteria (EARS Format)

- **Given** I have a valid name and optional description, Confluence URL, and Jira URL for an initiative resource
- **When** I submit a POST request to `/initiative-resources` with the payload
- **Then** the system creates a new initiative resource with a unique ID
- **And** returns HTTP 201 status with the created resource including id, name, description, confluenceUrl, jiraUrl, createdAt, and updatedAt
- **And** validates that name is required and not empty
- **And** validates that confluenceUrl and jiraUrl are valid URIs if provided (max 500 characters each)
- **And** validates the payload against the JSON schema using JsonSchemaValidationPipe

### Story 2: List and Retrieve Initiative Resources

**As a** system user
**I want** to list all initiative resources and retrieve individual resources by ID
**So that** I can view existing initiative resources in the system

#### Acceptance Criteria (EARS Format)

- **Given** initiative resources exist in the database
- **When** I send a GET request to `/initiative-resources`
- **Then** the system returns HTTP 200 with an array of all initiative resources sorted by most recently updated first
- **And** each resource includes id, name, description, confluenceUrl, jiraUrl, createdAt, and updatedAt fields

- **Given** a valid initiative resource ID
- **When** I send a GET request to `/initiative-resources/:id`
- **Then** the system returns HTTP 200 with the complete resource details including all fields
- **And** returns HTTP 404 if the resource does not exist

### Story 3: Update Initiative Resource

**As a** system user
**I want** to update an existing initiative resource
**So that** I can modify resource details as requirements change

#### Acceptance Criteria (EARS Format)

- **Given** a valid initiative resource ID and partial update payload
- **When** I send a PATCH request to `/initiative-resources/:id`
- **Then** the system updates only the provided fields (name, description, confluenceUrl, jiraUrl)
- **And** returns HTTP 200 with the updated resource
- **And** updates the updatedAt timestamp
- **And** validates the payload against the JSON schema using JsonSchemaValidationPipe
- **And** validates that confluenceUrl and jiraUrl are valid URIs if provided (max 500 characters each)
- **And** returns HTTP 404 if the resource does not exist

### Story 4: Delete Initiative Resource

**As a** system user
**I want** to delete an initiative resource
**So that** I can remove resources that are no longer needed

#### Acceptance Criteria (EARS Format)

- **Given** a valid initiative resource ID
- **When** I send a DELETE request to `/initiative-resources/:id`
- **Then** the system removes the resource from the database
- **And** returns HTTP 204 No Content on success
- **And** returns HTTP 404 if the resource does not exist

### Story 5: MCP Tool Integration

**As an** MCP client user (e.g., Claude Desktop)
**I want** to manage initiative resources through MCP tools
**So that** I can interact with initiative resources through conversational interfaces

#### Acceptance Criteria (EARS Format)

- **Given** the MCP server is running and connected
- **When** I invoke `create_initiative_resource` with name and optional description, confluenceUrl, and jiraUrl
- **Then** the tool creates the resource via the REST API and returns the created resource as JSON

- **Given** initiative resources exist
- **When** I invoke `list_initiative_resources` with no parameters
- **Then** the tool returns all resources sorted by most recently updated first

- **Given** a valid initiative resource ID
- **When** I invoke `get_initiative_resource` with the ID
- **Then** the tool returns the complete resource details

- **Given** a valid initiative resource ID and update payload
- **When** I invoke `update_initiative_resource` with ID and updates
- **Then** the tool updates the resource via REST API and returns the updated resource

- **And** all MCP tools handle Claude Desktop's stringified "data" field wrapper
- **And** all MCP tools provide clear error messages for validation failures

## Business Rules

- **Name uniqueness:** Initiative resource names do not need to be unique (multiple resources can have the same name)
- **Required fields:** Name is required; description, confluenceUrl, and jiraUrl are optional
- **Field validation:**
  - Name must be a non-empty string when provided
  - confluenceUrl and jiraUrl must be valid URIs if provided (max 500 characters each)
  - All URL fields are nullable (can be set to null or omitted)
- **Soft deletes:** Resources are permanently deleted (no soft delete/archive mechanism in MVP)
- **Audit trail:** System automatically tracks createdAt and updatedAt timestamps
- **ID format:** System generates UUID v4 for all resource IDs
- **Update semantics:** PATCH operations are partial updates (only modify provided fields)

## Non-Functional Requirements

- **Performance:**
  - API response time < 200ms for read operations (GET, List)
  - API response time < 500ms for write operations (POST, PATCH, DELETE)
  - List operations should handle up to 1000 resources without pagination in MVP
- **Security:**
  - Input validation using JSON schema validation on all create/update operations
  - SQL injection prevention through TypeORM parameterized queries
  - No authentication/authorization in MVP (to be added in future phase)
- **Accessibility:**
  - RESTful API follows standard HTTP conventions
  - Clear, descriptive error messages in JSON format
- **Compatibility:**
  - REST API compatible with MCP tool integration patterns
  - Follows NestJS controller/service/repository pattern
  - SQLite database storage (file-based for dev, in-memory for tests)

## Testing Requirements

- **E2E Tests:**
  - Full CRUD workflow: create resource, list resources, get by ID, update resource, delete resource
  - MCP tool integration: create via MCP, list via MCP, get via MCP, update via MCP
  - Validation scenarios: missing required fields, invalid data types, non-existent resource IDs
  - Error handling: 404 for non-existent resources, 400 for validation failures
- **Test Environment:**
  - SQLite in-memory database for tests
  - NestJS application running in test mode
  - MCP server for tool integration tests
- **Test Data:**
  - Valid initiative resources with various name/description combinations
  - Edge cases: empty description, very long names/descriptions
  - Invalid payloads for validation testing

## Dependencies

- **Database:** SQLite database with initiative_resources table (id, name, description, confluenceUrl, jiraUrl, createdAt, updatedAt)
- **Framework:** NestJS framework with TypeORM for database operations
- **Validation:** JsonSchemaValidationPipe for request validation
- **MCP Infrastructure:** Existing MCP server and tool registration patterns
- **JSON Schema:** Initiative resources JSON schema file at `schemas/initiative-resources.schema.json`
- **API Client:** MCP tool API client for HTTP requests to REST endpoints
- **NPM Packages:** typeorm, @nestjs/typeorm, sqlite3

## Out of Scope

- **Authentication/Authorization:** No user authentication or role-based access control in MVP
- **Pagination:** List all resources without pagination (add in future if needed)
- **Filtering/Search:** No query parameters for filtering resources by name or description
- **Relationships:** No relationships to other entities (initiatives, releases, etc.) in MVP
- **Additional custom fields:** Beyond name, description, confluenceUrl, and jiraUrl, no additional custom fields, tags, or metadata in MVP
- **Soft deletes:** No archive/restore functionality; deletes are permanent
- **Versioning:** No resource versioning or change history tracking
- **Bulk operations:** No batch create/update/delete operations
- **File attachments:** No file upload or attachment capabilities
- **Duplicate detection:** No automatic duplicate name detection or warnings
- **Import/Export:** No CSV or JSON import/export functionality

## Success Metrics

- **API Availability:** 99%+ uptime for initiative-resources endpoints
- **Response Time:** 95th percentile response time meets performance NFRs (<200ms reads, <500ms writes)
- **Error Rate:** <1% 5xx errors on valid requests
- **MCP Tool Success:** 100% of MCP tool calls successfully proxy to REST API
- **Test Coverage:** 80%+ unit test coverage for service and controller logic
- **E2E Coverage:** All user stories have corresponding Cucumber/Playwright test scenarios
