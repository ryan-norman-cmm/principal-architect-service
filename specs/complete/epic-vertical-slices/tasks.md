# Epic Vertical Slices - Implementation Tasks

## Task Breakdown

### Task 1: Create Model Library

**Estimated Time**: 2 hours

**Steps**:

1. Generate NX library: `npx nx g @nx/js:library epic-vertical-slices-models`
2. Create TypeScript interfaces in `libs/epic-vertical-slices-models/src/lib/epic-vertical-slices.interfaces.ts`
   - Map all schema structures to TypeScript interfaces
   - Export all interfaces from `index.ts`
3. Build library: `npx nx build epic-vertical-slices-models`

**Acceptance Criteria**:

- ✅ Library builds without errors
- ✅ All schema fields have corresponding TypeScript types
- ✅ Interfaces are exported and can be imported elsewhere

**Files Created**:

- `libs/epic-vertical-slices-models/src/lib/epic-vertical-slices.interfaces.ts`
- `libs/epic-vertical-slices-models/src/index.ts`

---

### Task 2: Create API Module Structure

**Estimated Time**: 1 hour

**Steps**:

1. Create directory structure:
   ```
   apps/principal-architect-service/src/epic-vertical-slices/
   ├── controllers/
   ├── services/
   ├── dto/
   └── epic-vertical-slices.module.ts
   ```
2. Create module file with basic NestJS module structure
3. Register module in main `app.module.ts`

**Acceptance Criteria**:

- ✅ Directory structure matches design
- ✅ Module is properly configured
- ✅ Module registers in app without errors

**Files Created**:

- `apps/principal-architect-service/src/epic-vertical-slices/epic-vertical-slices.module.ts`

---

### Task 3: Implement Storage Service

**Estimated Time**: 2 hours

**Steps**:

1. Create `epic-vertical-slices-storage.service.ts`
2. Implement MongoDB CRUD operations:
   - `create(doc)` - Insert document
   - `findAll()` - List all documents
   - `findOne(id)` - Get by ID
   - `update(id, doc)` - Update document
   - `remove(id)` - Delete document
3. Follow pattern from `technical-requirements-storage.service.ts`
4. Add error handling for MongoDB operations

**Acceptance Criteria**:

- ✅ All CRUD methods implemented
- ✅ Proper error handling for MongoDB operations
- ✅ Uses collection name "epicVerticalSlices"
- ✅ Follows existing storage service patterns

**Files Created**:

- `apps/principal-architect-service/src/epic-vertical-slices/services/epic-vertical-slices-storage.service.ts`

---

### Task 4: Implement Business Logic Service

**Estimated Time**: 2 hours

**Steps**:

1. Create `epic-vertical-slices.service.ts`
2. Implement schema validation using JSON schema at `schemas/epic-vertical-slices.schema.json`
3. Implement business methods wrapping storage operations:
   - `create(dto)` - Validate and create
   - `findAll()` - List all
   - `findOne(id)` - Get by ID
   - `update(id, dto)` - Validate and update
   - `remove(id)` - Delete
4. Add proper error handling and validation error formatting

**Acceptance Criteria**:

- ✅ Schema validation works correctly
- ✅ All CRUD operations delegate to storage service
- ✅ Validation errors return helpful messages
- ✅ Follows pattern from `technical-requirements.service.ts`

**Files Created**:

- `apps/principal-architect-service/src/epic-vertical-slices/services/epic-vertical-slices.service.ts`

---

### Task 5: Implement DTO and Controller

**Estimated Time**: 1.5 hours

**Steps**:

1. Create `create-epic-vertical-slices.dto.ts` with basic DTO structure
2. Create `epic-vertical-slices.controller.ts`
3. Implement REST endpoints:
   - `POST /epic-vertical-slices` → `create()`
   - `GET /epic-vertical-slices` → `findAll()`
   - `GET /epic-vertical-slices/:id` → `findOne()`
   - `PATCH /epic-vertical-slices/:id` → `update()`
   - `DELETE /epic-vertical-slices/:id` → `remove()`
4. Add proper HTTP status codes and decorators
5. Follow pattern from `technical-requirements.controller.ts`

**Acceptance Criteria**:

- ✅ All 5 endpoints implemented
- ✅ Proper HTTP status codes (201 for POST, 204 for DELETE, etc.)
- ✅ Controller uses service for all operations
- ✅ Follows established controller patterns

**Files Created**:

- `apps/principal-architect-service/src/epic-vertical-slices/dto/create-epic-vertical-slices.dto.ts`
- `apps/principal-architect-service/src/epic-vertical-slices/controllers/epic-vertical-slices.controller.ts`

---

### Task 6: Create MCP Server Application

**Estimated Time**: 2 hours

**Steps**:

1. Generate NX app: `npx nx g @nx/node:application epic-vertical-slices-mcp`
2. Install MCP SDK dependencies in app
3. Create `src/tools.ts` with MCP tool definitions:
   - `create_epic_breakdown` - Create new breakdown
   - `list_epic_breakdowns` - List all breakdowns
   - `get_epic_breakdown` - Get breakdown by ID
4. Create `src/main.ts` following `technical-requirements-mcp/src/main.ts` pattern
5. Create `src/logger.ts` for logging
6. Update package.json with proper MCP server configuration

**Acceptance Criteria**:

- ✅ MCP server starts without errors
- ✅ All 3 tools registered and callable
- ✅ Tools validate inputs against schema
- ✅ Tools make correct API calls to backend
- ✅ Follows MCP server patterns from technical-requirements-mcp

**Files Created**:

- `apps/epic-vertical-slices-mcp/src/main.ts`
- `apps/epic-vertical-slices-mcp/src/tools.ts`
- `apps/epic-vertical-slices-mcp/src/logger.ts`
- `apps/epic-vertical-slices-mcp/package.json`

---

### Task 7: Write E2E Tests

**Estimated Time**: 2 hours

**Steps**:

1. Create test file: `apps/principal-architect-service-e2e/src/epic-vertical-slices.e2e.test.ts`
2. Follow pattern from `mcp-complex-schema.e2e.test.ts`
3. Write tests for:
   - API endpoint CRUD operations
   - MCP tool functionality
   - Schema validation (valid and invalid inputs)
   - Error handling
4. Run tests and fix any issues: `npx nx test principal-architect-service-e2e`

**Acceptance Criteria**:

- ✅ All E2E tests pass
- ✅ Tests cover happy paths and error cases
- ✅ Tests validate schema compliance
- ✅ Test coverage matches existing patterns

**Files Created**:

- `apps/principal-architect-service-e2e/src/epic-vertical-slices.e2e.test.ts`

---

## Task Dependencies

```
Task 1 (Models)
  ↓
Task 2 (Module Structure)
  ↓
Task 3 (Storage Service)
  ↓
Task 4 (Business Service)
  ↓
Task 5 (Controller & DTO)
  ↓
Task 6 (MCP Server)
  ↓
Task 7 (E2E Tests)
```

## Total Estimated Time

- **Tasks 1-7**: 12.5 hours
- **Buffer for integration issues**: 3.5 hours
- **Total**: 16 hours (~2 working days)

## Success Metrics

### Definition of Done

- ✅ All 7 tasks completed
- ✅ All E2E tests passing
- ✅ API endpoints respond correctly
- ✅ MCP tools callable from Claude AI
- ✅ Schema validation working
- ✅ Code follows established patterns
- ✅ No TypeScript errors
- ✅ Build succeeds: `npx nx run-many -t build`
- ✅ Linting passes: `npx nx run-many -t lint`

### Validation Checklist

- [ ] Can create epic breakdown via API
- [ ] Can create epic breakdown via MCP tool
- [ ] Can retrieve epic breakdown via API
- [ ] Can retrieve epic breakdown via MCP tool
- [ ] Can list all breakdowns via API
- [ ] Can list all breakdowns via MCP tool
- [ ] Can update epic breakdown via API
- [ ] Can delete epic breakdown via API
- [ ] Schema validation rejects invalid input
- [ ] All tests pass
