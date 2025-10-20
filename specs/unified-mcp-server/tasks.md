# Implementation Tasks: Unified MCP Server

## Task 1: Generate NX Application and Create Shared Utilities

**Effort**: 1 hour
**Dependencies**: None
**Test Strategy**: Manual verification of file structure

### Acceptance Criteria

- [ ] NX application `principal-architect-mcp` created
- [ ] Shared utilities created (logger, api-client, error-handler)
- [ ] All utilities follow existing patterns
- [ ] TypeScript compiles without errors

### Steps

1. Generate NX application: `npx nx g @nx/node:application principal-architect-mcp`
2. Create `src/utils/` directory
3. Copy logger from `epic-vertical-slices-mcp/src/logger.ts`, update service name
4. Create api-client.ts with axios configuration
5. Create error-handler.ts with standardized error formatting
6. Verify TypeScript compilation

### Files to Create

- `apps/principal-architect-mcp/src/utils/logger.ts` (~22 lines)
- `apps/principal-architect-mcp/src/utils/api-client.ts` (~15 lines)
- `apps/principal-architect-mcp/src/utils/error-handler.ts` (~30 lines)

---

## Task 2: Create Epic Vertical Slices Tools Module

**Effort**: 45 minutes
**Dependencies**: Task 1
**Test Strategy**: Manual testing of tool registration

### Acceptance Criteria

- [ ] Epic vertical slices tools module created
- [ ] 3 tools defined (create, list, get)
- [ ] Schema loaded from `schemas/epic-vertical-slices.schema.json`
- [ ] Tools use shared utilities
- [ ] TypeScript compiles without errors

### Steps

1. Create `src/tools/` directory
2. Copy from `apps/epic-vertical-slices-mcp/src/tools.ts`
3. Refactor to use shared utilities (logger, api-client, error-handler)
4. Rename tools with domain prefix: `create_epic_vertical_slice`, etc.
5. Export tools array and handler function
6. Verify TypeScript compilation

### Files to Create

- `apps/principal-architect-mcp/src/tools/epic-vertical-slices.tools.ts` (~120 lines)

---

## Task 3: Create Technical Requirements Tools Module

**Effort**: 30 minutes
**Dependencies**: Task 2 (follow same pattern)
**Test Strategy**: Manual testing of tool registration

### Acceptance Criteria

- [ ] Technical requirements tools module created
- [ ] 3 tools defined (create, list, get)
- [ ] Schema loaded from `schemas/technical-requirements.schema.json`
- [ ] Tools use shared utilities
- [ ] TypeScript compiles without errors

### Steps

1. Copy from `apps/technical-requirements-mcp/src/tools.ts`
2. Refactor to use shared utilities
3. Rename tools with domain prefix: `create_technical_requirements`, etc.
4. Export tools array and handler function
5. Verify TypeScript compilation

### Files to Create

- `apps/principal-architect-mcp/src/tools/technical-requirements.tools.ts` (~120 lines)

---

## Task 4: Create Remaining Tool Modules (Product Requirements, Business Rules, Technical Estimates)

**Effort**: 1.5 hours (30 minutes each)
**Dependencies**: Task 3 (follow same pattern)
**Test Strategy**: Manual testing of tool registration

### Acceptance Criteria

- [ ] Product requirements tools module created with 3 tools
- [ ] Business rule documents tools module created with 3 tools
- [ ] Technical estimates tools module created with 3 tools
- [ ] All schemas loaded correctly
- [ ] All tools use shared utilities
- [ ] TypeScript compiles without errors

### Steps

For each domain (product-requirements, business-rule-documents, technical-estimates):

1. Copy from respective `apps/{domain}-mcp/src/tools.ts`
2. Refactor to use shared utilities
3. Rename tools with domain prefix
4. Export tools array and handler function
5. Verify TypeScript compilation

### Files to Create

- `apps/principal-architect-mcp/src/tools/product-requirements.tools.ts` (~120 lines)
- `apps/principal-architect-mcp/src/tools/business-rule-documents.tools.ts` (~120 lines)
- `apps/principal-architect-mcp/src/tools/technical-estimates.tools.ts` (~120 lines)

---

## Task 5: Create Tools Index and Main Server Entry Point

**Effort**: 1 hour
**Dependencies**: Task 4
**Test Strategy**: Build verification and manual testing

### Acceptance Criteria

- [ ] Tools index exports all 15 tools
- [ ] Main entry point creates MCP server
- [ ] All tools registered with server
- [ ] Request handlers configured
- [ ] Graceful shutdown handlers added
- [ ] Server builds successfully
- [ ] Server starts without errors

### Steps

1. Create `src/tools/index.ts` to export all tools
2. Aggregate all tools into single array (15 tools)
3. Create unified handler that routes to domain-specific handlers
4. Update `src/main.ts` with MCP server setup
5. Register all 15 tools with MCP server
6. Add ListToolsRequestSchema and CallToolRequestSchema handlers
7. Add SIGINT and SIGTERM handlers for graceful shutdown
8. Test build: `npx nx build principal-architect-mcp`
9. Test server starts: `npx nx serve principal-architect-mcp`

### Files to Create/Update

- `apps/principal-architect-mcp/src/tools/index.ts` (~50 lines)
- `apps/principal-architect-mcp/src/main.ts` (~60 lines)

---

## Task 6: Add Debug Configuration and Update Documentation

**Effort**: 30 minutes
**Dependencies**: Task 5
**Test Strategy**: Manual verification of debug configuration

### Acceptance Criteria

- [ ] VSCode debug configuration added
- [ ] Debug port doesn't conflict with existing servers
- [ ] README updated with unified server documentation
- [ ] Migration guide created
- [ ] Old servers marked as deprecated

### Steps

1. Add debug configuration to `.vscode/launch.json` (port 9239)
2. Update main README with unified server section
3. Create migration guide in `apps/principal-architect-mcp/README.md`
4. Add deprecation notice to old MCP server READMEs
5. Document tool naming conventions
6. Verify debug configuration works

### Files to Update/Create

- `.vscode/launch.json` (add new entry)
- `README.md` (add unified server section)
- `apps/principal-architect-mcp/README.md` (new documentation)
- `apps/epic-vertical-slices-mcp/README.md` (add deprecation notice)
- `apps/technical-requirements-mcp/README.md` (add deprecation notice)
- `apps/product-requirements-mcp/README.md` (add deprecation notice)
- `apps/business-rule-documents-mcp/README.md` (add deprecation notice)
- `apps/technical-estimates-mcp/README.md` (add deprecation notice)

---

## Task 7: End-to-End Testing and Validation

**Effort**: 1 hour
**Dependencies**: Task 6
**Test Strategy**: Manual E2E testing of all 15 tools

### Acceptance Criteria

- [ ] All 15 tools tested individually
- [ ] Create operations successfully save documents
- [ ] List operations return all documents
- [ ] Get operations retrieve correct documents
- [ ] Error handling works for invalid inputs
- [ ] Schema validation catches malformed data
- [ ] All builds pass
- [ ] No TypeScript errors

### Steps

1. Start API server: `npx nx serve principal-architect-service`
2. Start MCP server: `npx nx serve principal-architect-mcp`
3. Configure in Claude Desktop (or test via MCP inspector)
4. Test each create tool with valid data
5. Test each list tool
6. Test each get tool with valid IDs
7. Test error scenarios (invalid ID, malformed data, API down)
8. Verify schema validation works
9. Check logs for proper error reporting
10. Run final build: `npx nx build principal-architect-mcp`

### Validation Checklist

- [ ] Epic vertical slices tools work (3/3)
- [ ] Technical requirements tools work (3/3)
- [ ] Product requirements tools work (3/3)
- [ ] Business rule documents tools work (3/3)
- [ ] Technical estimates tools work (3/3)
- [ ] Error handling graceful
- [ ] Schema validation working
- [ ] Build successful
- [ ] No console errors

---

## Implementation Order

1. **Task 1** (1 hour) - Foundation: NX app + shared utilities
2. **Task 2** (45 min) - First domain: Epic vertical slices
3. **Task 3** (30 min) - Second domain: Technical requirements
4. **Task 4** (1.5 hours) - Remaining domains: Product requirements, Business rules, Technical estimates
5. **Task 5** (1 hour) - Integration: Tools index + main server
6. **Task 6** (30 min) - Documentation and debug configuration
7. **Task 7** (1 hour) - Validation: E2E testing

**Total Estimated Effort**: ~6.5 hours (fits within 1-day target)

## Risk Mitigation

### Risk: Tool name collisions

- **Mitigation**: Use clear domain prefixes, validate no duplicates in tools index
- **Fallback**: Adjust naming convention if collisions found

### Risk: Schema loading failures

- **Mitigation**: Test schema loading in Task 2, fix path resolution early
- **Fallback**: Hardcode schema paths if relative paths fail

### Risk: API compatibility issues

- **Mitigation**: Use exact same API calls as existing MCP servers
- **Fallback**: Review API endpoints and adjust if needed

### Risk: Memory usage with 15 tools

- **Mitigation**: Share axios instances, load schemas once at startup
- **Fallback**: Lazy-load schemas if memory becomes an issue

## Success Criteria

- [ ] All 7 tasks completed
- [ ] All 15 tools functional
- [ ] Single MCP server configuration
- [ ] No code duplication
- [ ] Clear documentation
- [ ] Smooth migration path
- [ ] Build time < 30 seconds
- [ ] No TypeScript errors
- [ ] All existing functionality preserved
