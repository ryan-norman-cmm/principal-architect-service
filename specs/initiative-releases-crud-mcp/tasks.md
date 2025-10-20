# Implementation Tasks: Initiative Releases CRUD MCP

## Overview

Implementation of MCP tools for complete CRUD operations on initiative releases, following the unified MCP server architecture pattern established in principal-architect-service.

**Total Estimated Time**: 24-30 hours (4-5 days at 6h/day)

---

## Task 1: Schema Conversion and Backend API Endpoints

**Status**: [ ] Not Started
**Estimated Time**: 4-5 hours
**Dependencies**: None

### Description

Convert the initiative-releases YAML schema to JSON format and implement the complete REST API endpoints in principal-architect-service with full CRUD operations.

### Acceptance Criteria

**Given** the initiative-releases.schema.yml exists
**When** implementing the backend API
**Then** the following must be complete:

- [ ] **Test-First (Red)**: Write failing integration tests for all 5 CRUD operations

  - Test POST /initiative-releases (create)
  - Test GET /initiative-releases (list all)
  - Test GET /initiative-releases/:id (get by id)
  - Test PATCH /initiative-releases/:id (update)
  - Test DELETE /initiative-releases/:id (delete)
  - Test validation errors (missing required fields, invalid data types)
  - Test error cases (404 for non-existent IDs, 400 for validation failures)

- [ ] **Implementation (Green)**: Create backend components

  - Convert YAML schema to JSON at `/schemas/initiative-releases.schema.json`
  - Maintain all validation rules (release_id pattern, priority scores 0-10, category enum)
  - Create entity: `initiative-releases.entity.ts`
  - Create DTO: `initiative-releases.dto.ts` (create, update response types)
  - Create controller: `initiative-releases.controller.ts` with all 5 endpoints
  - Create service: `initiative-releases.service.ts` with business logic
  - Implement schema validation using class-validator

- [ ] **Refactor**: Clean up and optimize
  - Extract common validation logic
  - Ensure consistent error response format
  - Add proper logging for all operations
  - Update NX project.json with test configuration

### Files to Create/Modify

- [ ] `/schemas/initiative-releases.schema.json` (new - converted from YAML)
- [ ] `/apps/principal-architect-service/src/initiative-releases/initiative-releases.entity.ts` (new)
- [ ] `/apps/principal-architect-service/src/initiative-releases/initiative-releases.dto.ts` (new)
- [ ] `/apps/principal-architect-service/src/initiative-releases/initiative-releases.controller.ts` (new)
- [ ] `/apps/principal-architect-service/src/initiative-releases/initiative-releases.controller.spec.ts` (new - integration tests)
- [ ] `/apps/principal-architect-service/src/initiative-releases/initiative-releases.service.ts` (new)
- [ ] `/apps/principal-architect-service/src/initiative-releases/initiative-releases.service.spec.ts` (new - unit tests)
- [ ] `/apps/principal-architect-service/src/initiative-releases/initiative-releases.module.ts` (new)
- [ ] `/apps/principal-architect-service/src/app.module.ts` (modify - add InitiativeReleasesModule)

### Validation Rules to Implement

- Metadata section required (initiative_name, initiative_id, total_releases, target_release)
- Release ID pattern: `^REL-\d{3}$` (e.g., REL-001)
- Priority scores: 0-10 range
- Category enum: 'MVP' | 'CONDITIONAL' | 'DEFER'
- Release overview required with summary_table and key_insights
- Releases array required with at least one release

### Test Data

```json
{
  "metadata": {
    "initiative_name": "Test Initiative",
    "initiative_id": "INIT-001",
    "total_releases": 3,
    "target_release": "REL-003"
  },
  "release_overview": {
    "summary_table": [
      {
        "release_id": "REL-001",
        "name": "MVP Release",
        "sequence_number": 1,
        "priority_score": 10,
        "user_capability": "Basic functionality",
        "category": "MVP"
      }
    ],
    "key_insights": {
      "fastest_path": "Focus on REL-001 for immediate value"
    }
  },
  "releases": [
    {
      "release_id": "REL-001",
      "name": "MVP Release",
      "category": "MVP",
      "priority_score": 10,
      "value_summary": "Delivers core user value",
      "scope": {
        "user_capabilities": ["Basic CRUD operations"]
      },
      "validation": {
        "hypothesis": "Users need basic functionality",
        "metrics": [
          {
            "metric": "User adoption rate",
            "target": ">50%",
            "frequency": "weekly"
          }
        ]
      }
    }
  ]
}
```

---

## Task 2: MCP Tools Module Implementation

**Status**: [ ] Not Started
**Estimated Time**: 4-5 hours
**Dependencies**: Task 1 (backend API must be functional)

### Description

Create the initiative-releases.tools.ts module following the established pattern with all 5 CRUD tool definitions and handler implementation.

### Acceptance Criteria

**Given** the backend API endpoints are functional
**When** implementing the MCP tools module
**Then** the following must be complete:

- [ ] **Test-First (Red)**: Write failing unit tests for tool handlers

  - Test create_initiative_release handler
  - Test list_initiative_releases handler
  - Test get_initiative_release handler
  - Test update_initiative_release handler
  - Test delete_initiative_release handler
  - Test error handling (network errors, validation errors, 404s)
  - Test response formatting

- [ ] **Implementation (Green)**: Create MCP tools module

  - Load JSON schema from `/schemas/initiative-releases.schema.json`
  - Define 5 tool schemas (create, list, get, update, delete)
  - Implement `handleInitiativeReleasesToolCall` function
  - Use apiClient for all HTTP requests
  - Use logger for operation logging
  - Use handleToolError for consistent error responses

- [ ] **Refactor**: Optimize and clean up
  - Ensure consistent pattern with other tools modules
  - Extract common response formatting logic
  - Add JSDoc comments for all functions
  - Verify schema loading happens at module initialization (not per request)

### Files to Create/Modify

- [ ] `/apps/principal-architect-mcp/src/tools/initiative-releases.tools.ts` (new)
- [ ] `/apps/principal-architect-mcp/src/tools/initiative-releases.tools.spec.ts` (new - unit tests)

### Tool Definitions Required

#### 1. create_initiative_release

```typescript
{
  name: 'create_initiative_release',
  description: 'Create a comprehensive initiative release document with value-delivery focused breakdown. Supports full schema with metadata, release overview, and detailed releases.',
  inputSchema: initiativeReleasesSchema // Full JSON schema
}
```

#### 2. list_initiative_releases

```typescript
{
  name: 'list_initiative_releases',
  description: 'List all initiative release documents with key metadata',
  inputSchema: {
    type: 'object',
    properties: {}
  }
}
```

#### 3. get_initiative_release

```typescript
{
  name: 'get_initiative_release',
  description: 'Get complete initiative release document by ID',
  inputSchema: {
    type: 'object',
    properties: {
      id: { type: 'string', description: 'Initiative release ID' }
    },
    required: ['id']
  }
}
```

#### 4. update_initiative_release

```typescript
{
  name: 'update_initiative_release',
  description: 'Update an existing initiative release document (partial update supported)',
  inputSchema: {
    type: 'object',
    properties: {
      id: { type: 'string', description: 'Initiative release ID' },
      data: {
        type: 'object',
        description: 'Partial or complete initiative release data to update'
      }
    },
    required: ['id', 'data']
  }
}
```

#### 5. delete_initiative_release

```typescript
{
  name: 'delete_initiative_release',
  description: 'Delete an initiative release document by ID',
  inputSchema: {
    type: 'object',
    properties: {
      id: { type: 'string', description: 'Initiative release ID' }
    },
    required: ['id']
  }
}
```

### Handler Pattern

```typescript
export async function handleInitiativeReleasesToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_initiative_release':
      // POST /initiative-releases
      case 'list_initiative_releases':
      // GET /initiative-releases
      case 'get_initiative_release':
      // GET /initiative-releases/:id
      case 'update_initiative_release':
      // PATCH /initiative-releases/:id
      case 'delete_initiative_release':
      // DELETE /initiative-releases/:id
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
```

---

## Task 3: MCP Index Integration

**Status**: [ ] Not Started
**Estimated Time**: 2 hours
**Dependencies**: Task 2 (tools module must exist)

### Description

Integrate the initiative-releases tools into the unified MCP server's main index and tool routing logic.

### Acceptance Criteria

**Given** the initiative-releases.tools.ts module is complete
**When** integrating into the MCP index
**Then** the following must be complete:

- [ ] **Test-First (Red)**: Write failing integration tests

  - Test that all 5 tools are registered in the tools array
  - Test routing logic correctly identifies initiative_release tools
  - Test that handler is called with correct arguments

- [ ] **Implementation (Green)**: Update index.ts

  - Import initiative releases tools and handler
  - Add to aggregated tools array (maintain alphabetical order)
  - Add routing logic for initiative_release tool prefix
  - Update tool count comment (15 → 20 tools)

- [ ] **Refactor**: Clean up
  - Ensure consistent ordering with other imports
  - Verify routing logic follows established pattern
  - Update comments to reflect new tool count

### Files to Modify

- [ ] `/apps/principal-architect-mcp/src/tools/index.ts` (modify)
- [ ] `/apps/principal-architect-mcp/src/tools/index.spec.ts` (modify - add integration tests)

### Integration Pattern

```typescript
import {
  initiativeReleasesTools,
  handleInitiativeReleasesToolCall,
} from './initiative-releases.tools.js';

// Aggregate all tools (20 total)
export const tools = [
  ...businessRuleDocumentsTools,
  ...epicVerticalSlicesTools,
  ...initiativeReleasesTools, // Add here (alphabetical)
  ...productRequirementsTools,
  ...technicalEstimatesTools,
  ...technicalRequirementsTools,
];

// Unified handler that routes to the appropriate domain handler
export async function handleToolCall(name: string, args: ToolCallArgs) {
  // ... existing routing logic ...

  // Initiative Releases tools
  if (
    name === 'create_initiative_release' ||
    name === 'list_initiative_releases' ||
    name === 'get_initiative_release' ||
    name === 'update_initiative_release' ||
    name === 'delete_initiative_release'
  ) {
    return handleInitiativeReleasesToolCall(name, args);
  }

  // ... rest of routing logic ...
}
```

---

## Task 4: E2E Test Implementation

**Status**: [ ] Not Started
**Estimated Time**: 6-8 hours
**Dependencies**: Task 3 (MCP integration complete)

### Description

Implement comprehensive E2E tests using the established test infrastructure with real service integration. Tests will use the technical-requirements-mcp-e2e test suite pattern.

### Acceptance Criteria

**Given** the MCP server is fully integrated
**When** running E2E tests
**Then** the following must pass:

- [ ] **Test-First (Red)**: Write failing E2E test scenarios

  - **Happy Path CRUD Cycle**:

    - Create initiative release with valid data
    - Verify it appears in list results
    - Retrieve by ID and verify complete document
    - Update specific fields (e.g., status, releases)
    - Verify updates are persisted
    - Delete document
    - Verify deletion (404 on subsequent get)

  - **Validation Testing**:

    - Create with missing required fields → expect 400 error
    - Create with invalid release_id pattern → expect 400 error
    - Create with priority score outside 0-10 → expect 400 error
    - Create with invalid category value → expect 400 error
    - Update with invalid data → expect 400 error

  - **Error Handling**:
    - Get with non-existent ID → expect 404 error
    - Update with non-existent ID → expect 404 error
    - Delete with non-existent ID → expect 404 error
    - Malformed request data → expect 400 error

- [ ] **Implementation (Green)**: Add E2E tests to existing test suite

  - Add test cases to `/apps/technical-requirements-mcp-e2e/src/mcp-claude-integration.e2e.test.ts`
  - Create test helper functions in test-helpers.ts
  - Use createTechnicalRequirementsClient (reuse existing client infrastructure)
  - Add cleanup logic for test data

- [ ] **Refactor**: Optimize tests
  - Extract common test setup/teardown logic
  - Create reusable test data fixtures
  - Ensure tests are isolated and can run in parallel
  - Add descriptive test names and comments

### Files to Modify

- [ ] `/apps/technical-requirements-mcp-e2e/src/mcp-claude-integration.e2e.test.ts` (modify - add new describe block)
- [ ] `/apps/technical-requirements-mcp-e2e/src/test-helpers.ts` (modify - add helper functions)

### Test Structure

```typescript
describe('Initiative Releases MCP Tools', () => {
  describe('CRUD Operations', () => {
    test('should create initiative release document', async () => {
      // Test create operation
    });

    test('should list all initiative releases', async () => {
      // Test list operation
    });

    test('should retrieve initiative release by ID', async () => {
      // Test get operation
    });

    test('should update initiative release document', async () => {
      // Test update operation with partial data
    });

    test('should delete initiative release document', async () => {
      // Test delete operation
    });

    test('should complete full CRUD cycle', async () => {
      // Create → List → Get → Update → Get → Delete → Verify
    });
  });

  describe('Validation and Error Handling', () => {
    test('should reject invalid release ID patterns', async () => {
      // Test validation
    });

    test('should reject invalid priority scores', async () => {
      // Test boundary validation
    });

    test('should handle non-existent document gracefully', async () => {
      // Test 404 error handling
    });

    test('should reject missing required fields', async () => {
      // Test required field validation
    });
  });
});
```

### Test Data Fixtures

Create helper functions:

- `createValidInitiativeRelease()` - Returns valid test data
- `createInvalidInitiativeRelease(field)` - Returns data with specific invalid field
- `createMinimalInitiativeRelease()` - Returns minimal valid data

---

## Task 5: Client Library Integration (Optional Enhancement)

**Status**: [ ] Not Started
**Estimated Time**: 4-5 hours
**Dependencies**: Task 4 (E2E tests passing)

### Description

Add type-safe client methods to the technical-requirements-client library for initiative releases operations, following the pattern established for business rule documents.

### Acceptance Criteria

**Given** E2E tests are passing
**When** implementing client library methods
**Then** the following must be complete:

- [ ] **Test-First (Red)**: Write failing unit tests for client methods

  - Test createInitiativeRelease method
  - Test listInitiativeReleases method
  - Test getInitiativeRelease method
  - Test updateInitiativeRelease method
  - Test deleteInitiativeRelease method
  - Test error handling and response parsing

- [ ] **Implementation (Green)**: Add client methods

  - Add method signatures to client interface
  - Implement methods using MCP tool calls
  - Add TypeScript types for request/response
  - Handle success and error responses

- [ ] **Refactor**: Optimize
  - Extract common patterns
  - Ensure consistent error handling
  - Add JSDoc comments
  - Update client library exports

### Files to Modify

- [ ] `/libs/technical-requirements-client/src/lib/technical-requirements-client.ts` (modify)
- [ ] `/libs/technical-requirements-client/src/lib/technical-requirements-client.spec.ts` (modify)
- [ ] `/libs/technical-requirements-client/src/lib/types.ts` (modify - add types)

### Client Method Pattern

```typescript
async createInitiativeRelease(data: InitiativeReleaseCreateDto): Promise<ClientResult<InitiativeRelease>> {
  return this.withClient(async (client) => {
    try {
      const result = await client.callTool('create_initiative_release', data);
      return {
        success: true,
        data: JSON.parse(result.content[0].text)
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error)
      };
    }
  });
}

async updateInitiativeRelease(
  id: string,
  updates: Partial<InitiativeReleaseCreateDto>
): Promise<ClientResult<InitiativeRelease>> {
  return this.withClient(async (client) => {
    try {
      const result = await client.callTool('update_initiative_release', {
        id,
        data: updates
      });
      return {
        success: true,
        data: JSON.parse(result.content[0].text)
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error)
      };
    }
  });
}

async deleteInitiativeRelease(id: string): Promise<ClientResult<{ message: string }>> {
  return this.withClient(async (client) => {
    try {
      const result = await client.callTool('delete_initiative_release', { id });
      return {
        success: true,
        data: JSON.parse(result.content[0].text)
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error)
      };
    }
  });
}
```

---

## Task 6: Documentation and Examples

**Status**: [ ] Not Started
**Estimated Time**: 2-3 hours
**Dependencies**: Task 5 (all functionality complete)

### Description

Create comprehensive documentation including tool usage examples, API documentation, and integration guides.

### Acceptance Criteria

**Given** all functionality is implemented and tested
**When** creating documentation
**Then** the following must be complete:

- [ ] **Documentation Files**:

  - Update MCP server README with initiative releases tools
  - Add usage examples for each CRUD operation
  - Document schema structure and validation rules
  - Add troubleshooting section
  - Update API endpoint documentation

- [ ] **Code Documentation**:

  - Ensure all public functions have JSDoc comments
  - Add inline comments for complex logic
  - Document error codes and responses
  - Add schema field descriptions

- [ ] **Examples**:
  - Create example initiative release documents
  - Add code snippets for common operations
  - Include error handling examples
  - Document integration patterns

### Files to Create/Modify

- [ ] `/apps/principal-architect-mcp/README.md` (modify - add initiative releases section)
- [ ] `/docs/api/initiative-releases.md` (new - API documentation)
- [ ] `/docs/examples/initiative-releases-examples.md` (new - usage examples)
- [ ] Update tool descriptions in code with comprehensive details

### Documentation Structure

#### README Updates

````markdown
## Available Tools

### Initiative Releases Management (5 tools)

Manage initiative release breakdowns with comprehensive CRUD operations.

- **create_initiative_release**: Create new initiative release documents
- **list_initiative_releases**: List all initiative releases
- **get_initiative_release**: Retrieve initiative release by ID
- **update_initiative_release**: Update existing initiative release (partial updates supported)
- **delete_initiative_release**: Delete initiative release by ID

#### Example Usage

**Create an initiative release:**

```json
{
  "metadata": {
    "initiative_name": "Patient Portal Enhancement",
    "initiative_id": "INIT-001",
    "total_releases": 3,
    "target_release": "REL-003"
  },
  "release_overview": { ... },
  "releases": [ ... ]
}
```
````

**Update specific fields:**

```json
{
  "id": "67890",
  "data": {
    "metadata": {
      "target_release": "REL-004"
    }
  }
}
```

```

---

## Task 7: Final Validation and Cleanup

**Status**: [ ] Not Started
**Estimated Time**: 2-3 hours
**Dependencies**: Task 6 (documentation complete)

### Description
Perform final validation, code review, and cleanup to ensure production readiness.

### Acceptance Criteria
**Given** all tasks are complete
**When** performing final validation
**Then** the following must pass:

- [ ] **Testing**:
  - All unit tests pass
  - All integration tests pass
  - All E2E tests pass
  - Test coverage meets minimum threshold (>80%)
  - No flaky tests

- [ ] **Code Quality**:
  - Run linter with 0 errors (`nx lint principal-architect-mcp`)
  - Run linter on backend (`nx lint principal-architect-service`)
  - Run type check (`nx type-check`)
  - No console.log statements (use logger)
  - No commented-out code

- [ ] **Manual Testing**:
  - Test all CRUD operations via MCP client
  - Verify error messages are clear and actionable
  - Test with invalid data to verify validation
  - Verify logging works correctly
  - Test update with partial data
  - Test delete operation

- [ ] **Production Readiness**:
  - All environment variables documented
  - Error handling covers all edge cases
  - Performance is acceptable (<200ms for single operations)
  - No security vulnerabilities
  - All TODOs resolved or documented

- [ ] **Cleanup**:
  - Remove test data from database
  - Remove debug logging
  - Update CHANGELOG.md
  - Create pull request with comprehensive description

### Files to Modify
- [ ] `/CHANGELOG.md` (modify - add entry for new feature)
- [ ] All source files (cleanup and final polish)

### Final Checklist
- [ ] All 5 CRUD operations working end-to-end
- [ ] Schema validation working correctly
- [ ] Error handling comprehensive and user-friendly
- [ ] Tests passing with good coverage
- [ ] Documentation complete and accurate
- [ ] Code follows established patterns
- [ ] No breaking changes to existing functionality
- [ ] Performance requirements met
- [ ] Ready for code review
- [ ] Ready for production deployment

---

## Success Metrics

### Functional Coverage
- [x] All 5 CRUD operations implemented
- [x] Schema validation working
- [x] Error handling comprehensive
- [x] Tests covering all scenarios

### Code Quality
- [x] 0 linting errors
- [x] Test coverage >80%
- [x] Follows established patterns
- [x] Documentation complete

### Performance
- [x] Single document operations <200ms
- [x] List operations handle 1000+ documents
- [x] No memory leaks
- [x] Efficient database queries

### Integration
- [x] Seamlessly integrated with unified MCP server
- [x] Consistent with other MCP tools
- [x] Backend API follows REST best practices
- [x] Client library provides type safety

---

## Notes

### Pattern Consistency
All implementation must follow the exact pattern established by existing MCP tools:
- Schema loading at module initialization
- Consistent error handling with handleToolError
- Structured logging with logger utility
- API calls through apiClient utility
- Tool definitions matching established format
- Handler function following switch/case pattern

### Testing Philosophy
- Test-first development (Red-Green-Refactor)
- Tests reside in same folder as implementation
- Use real services in E2E tests (minimal mocking)
- Comprehensive error case coverage
- Isolated, independently runnable tests

### Common Pitfalls to Avoid
- Don't load schema on every request (load once at startup)
- Don't forget to handle partial updates (PATCH not PUT)
- Don't expose sensitive data in error messages
- Don't skip validation on updates
- Don't forget to clean up test data in E2E tests
- Don't hardcode IDs (use generated IDs)
- Don't forget to update tool count comments

### Dependencies
- Backend API must be fully functional before MCP tools work
- MCP tools must be registered in index before E2E tests work
- Client library is optional but recommended for type safety
```
