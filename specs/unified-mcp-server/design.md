# Technical Design: Unified MCP Server

## Architecture Overview

The unified MCP server consolidates 5 separate MCP servers into a single server with 15 clearly-named tools. It follows a modular architecture with shared utilities and domain-specific tool modules.

```
principal-architect-mcp
├── Shared Infrastructure
│   ├── Logger (Winston)
│   ├── API Client (Axios)
│   └── Error Handler
├── Tool Modules (by domain)
│   ├── Epic Vertical Slices
│   ├── Technical Requirements
│   ├── Product Requirements
│   ├── Business Rule Documents
│   └── Technical Estimates
└── MCP Server (stdio transport)
```

## Component Breakdown

### Component 1: MCP Server Entry Point

**File**: `src/main.ts`
**Purpose**: Initialize MCP server with stdio transport and register all 15 tools
**Dependencies**: @modelcontextprotocol/sdk, tool modules
**Pattern**: Following pattern from existing MCP servers

**Key Responsibilities**:

- Create MCP Server instance
- Register tools from all 5 domains
- Set up request handlers (ListTools, CallTool)
- Handle graceful shutdown
- Configure stdio transport for Claude Desktop

### Component 2: Shared Logger

**File**: `src/utils/logger.ts`
**Purpose**: Provide centralized logging for all tool operations
**Dependencies**: winston
**Pattern**: Copy from existing epic-vertical-slices-mcp/src/logger.ts

**Configuration**:

- Service name: `principal-architect-mcp`
- Output: stderr (MCP requirement)
- Levels: error, warn, info, debug
- Format: JSON with timestamps

### Component 3: Shared API Client

**File**: `src/utils/api-client.ts`
**Purpose**: Provide configured axios instance for API calls
**Dependencies**: axios
**Pattern**: Extract common configuration from existing tool files

**Configuration**:

- Base URL: `process.env.API_URL || 'http://localhost:3000/api'`
- Timeout: 30 seconds
- Headers: Content-Type application/json
- Error interceptor for common error handling

### Component 4: Shared Error Handler

**File**: `src/utils/error-handler.ts`
**Purpose**: Standardize error responses across all tools
**Dependencies**: axios
**Pattern**: Extract from existing tool error handling

**Error Response Format**:

```typescript
{
  error: true,
  message: string,
  statusCode?: number,
  details?: unknown
}
```

### Component 5: Epic Vertical Slices Tools

**File**: `src/tools/epic-vertical-slices.tools.ts`
**Purpose**: Provide 3 tools for epic vertical slices management
**Dependencies**: api-client, logger, error-handler
**Pattern**: Following pattern from apps/epic-vertical-slices-mcp/src/tools.ts

**Tools**:

1. `create_epic_vertical_slice`
2. `list_epic_vertical_slices`
3. `get_epic_vertical_slice`

**Schema**: Load from `schemas/epic-vertical-slices.schema.json`

### Component 6: Technical Requirements Tools

**File**: `src/tools/technical-requirements.tools.ts`
**Purpose**: Provide 3 tools for technical requirements management
**Dependencies**: api-client, logger, error-handler
**Pattern**: Following pattern from apps/technical-requirements-mcp/src/tools.ts

**Tools**:

1. `create_technical_requirements`
2. `list_technical_requirements`
3. `get_technical_requirements`

**Schema**: Load from `schemas/technical-requirements.schema.json`

### Component 7: Product Requirements Tools

**File**: `src/tools/product-requirements.tools.ts`
**Purpose**: Provide 3 tools for product requirements management
**Dependencies**: api-client, logger, error-handler
**Pattern**: Following pattern from apps/product-requirements-mcp/src/tools.ts

**Tools**:

1. `create_product_requirements`
2. `list_product_requirements`
3. `get_product_requirements`

**Schema**: Load from `schemas/product-requirements.schema.json`

### Component 8: Business Rule Documents Tools

**File**: `src/tools/business-rule-documents.tools.ts`
**Purpose**: Provide 3 tools for business rule documents management
**Dependencies**: api-client, logger, error-handler
**Pattern**: Following pattern from apps/business-rule-documents-mcp/src/tools.ts

**Tools**:

1. `create_business_rule_document`
2. `list_business_rule_documents`
3. `get_business_rule_document`

**Schema**: Load from `schemas/business-rules-document.schema.json`

### Component 9: Technical Estimates Tools

**File**: `src/tools/technical-estimates.tools.ts`
**Purpose**: Provide 3 tools for technical estimates management
**Dependencies**: api-client, logger, error-handler
**Pattern**: Following pattern from apps/technical-estimates-mcp/src/tools.ts

**Tools**:

1. `create_technical_estimate`
2. `list_technical_estimates`
3. `get_technical_estimate`

**Schema**: Load from `schemas/technical-estimates.schema.json`

### Component 10: Tools Index

**File**: `src/tools/index.ts`
**Purpose**: Export all tools from all domains
**Dependencies**: All tool modules
**Pattern**: Standard barrel export pattern

**Exports**:

- Array of all 15 tool definitions
- Tool handler function that routes to correct domain handler

## File Structure

```
apps/principal-architect-mcp/
├── project.json                         # NX project configuration
├── tsconfig.json                        # TypeScript configuration
├── tsconfig.app.json                    # App-specific TS config
└── src/
    ├── main.ts                          # MCP server entry point (60 lines)
    ├── utils/
    │   ├── logger.ts                    # Winston logger (22 lines)
    │   ├── api-client.ts                # Axios instance (15 lines)
    │   └── error-handler.ts             # Error formatting (30 lines)
    └── tools/
        ├── index.ts                     # Export all tools (50 lines)
        ├── epic-vertical-slices.tools.ts     # 3 tools (120 lines)
        ├── technical-requirements.tools.ts   # 3 tools (120 lines)
        ├── product-requirements.tools.ts     # 3 tools (120 lines)
        ├── business-rule-documents.tools.ts  # 3 tools (120 lines)
        └── technical-estimates.tools.ts      # 3 tools (120 lines)
```

**Total**: ~777 lines of code (vs. ~700 lines duplicated across 5 servers)

## Data Flow

### Create Tool Flow

```
Claude AI
  ↓ (MCP call with JSON)
MCP Server (main.ts)
  ↓ (route to domain handler)
Domain Tools Module (e.g., technical-estimates.tools.ts)
  ↓ (validate schema, prepare request)
API Client (utils/api-client.ts)
  ↓ (HTTP POST)
REST API (apps/principal-architect-service)
  ↓ (save to file storage)
Response
  ↓ (format, log)
Claude AI receives created document
```

### List Tool Flow

```
Claude AI
  ↓ (MCP call, no params)
MCP Server (main.ts)
  ↓ (route to domain handler)
Domain Tools Module
  ↓ (prepare request)
API Client (utils/api-client.ts)
  ↓ (HTTP GET)
REST API
  ↓ (read from file storage, sort)
Response (array of documents)
  ↓ (format, log)
Claude AI receives list of documents
```

### Get Tool Flow

```
Claude AI
  ↓ (MCP call with ID)
MCP Server (main.ts)
  ↓ (route to domain handler)
Domain Tools Module
  ↓ (validate ID, prepare request)
API Client (utils/api-client.ts)
  ↓ (HTTP GET /:id)
REST API
  ↓ (find by ID in file storage)
Response (single document or 404)
  ↓ (format, log, handle errors)
Claude AI receives document or error
```

## Technology Decisions

| Decision                   | Rationale                                       | Alternatives Considered                       |
| -------------------------- | ----------------------------------------------- | --------------------------------------------- |
| Single MCP Server          | Reduces user configuration overhead from 5 to 1 | Keep separate servers (rejected: too complex) |
| Domain-prefixed tool names | Eliminates name collisions, makes purpose clear | Generic names (rejected: ambiguous)           |
| Shared utilities           | Eliminates code duplication, easier maintenance | Duplicate utilities (rejected: DRY violation) |
| Tool modules by domain     | Clear organization, easy to find domain logic   | Flat structure (rejected: less organized)     |
| Keep existing APIs         | No breaking changes, faster implementation      | Refactor APIs (rejected: out of MVP scope)    |
| stdio transport            | Required for Claude Desktop integration         | HTTP transport (rejected: wrong use case)     |
| File-based schema loading  | Same pattern as existing servers                | Embed schemas (rejected: harder to update)    |
| Winston logger             | Same logger used in all existing servers        | Console.log (rejected: less structured)       |
| Axios API client           | Same HTTP client used in all existing servers   | Fetch (rejected: more complex error handling) |

## Integration Points

### Claude Desktop Integration

- **Protocol**: MCP (Model Context Protocol)
- **Transport**: stdio (stdin/stdout)
- **Configuration**: Single entry in Claude Desktop MCP settings

### REST API Integration

- **Base URL**: `http://localhost:3000/api`
- **Endpoints**:
  - POST `/epic-vertical-slices`
  - GET `/epic-vertical-slices`
  - GET `/epic-vertical-slices/:id`
  - POST `/technical-requirements`
  - GET `/technical-requirements`
  - GET `/technical-requirements/:id`
  - POST `/product-requirements`
  - GET `/product-requirements`
  - GET `/product-requirements/:id`
  - POST `/business-rule-documents`
  - GET `/business-rule-documents`
  - GET `/business-rule-documents/:id`
  - POST `/technical-estimates`
  - GET `/technical-estimates`
  - GET `/technical-estimates/:id`

### Schema Loading

- **Location**: `schemas/` directory in project root
- **Format**: JSON Schema (Draft 07)
- **Files**:
  - `epic-vertical-slices.schema.json`
  - `technical-requirements.schema.json`
  - `product-requirements.schema.json`
  - `business-rules-document.schema.json`
  - `technical-estimates.schema.json`

## Security Considerations

- **Input Validation**: All tool inputs validated against JSON schemas
- **Error Information**: Error messages don't leak sensitive system information
- **Environment Variables**: API URL configurable via environment (no hardcoded URLs)
- **Logging**: Sensitive data not logged (IDs only, not full documents)

## Performance Considerations

- **Schema Loading**: Schemas loaded once at startup, not per request
- **Connection Pooling**: Axios uses keep-alive by default
- **Error Caching**: Repeated errors don't cause repeated API calls
- **Logging**: Async logging doesn't block tool execution

## Deployment Considerations

- **NX Build**: Uses NX build system (webpack)
- **Debug Support**: VSCode launch configuration for debugging
- **Environment**: Requires Node.js runtime
- **Dependencies**: All listed in package.json, installed via npm

## Migration Path

### For Users

1. Add new `principal-architect-mcp` to Claude Desktop config
2. Test all tools work correctly
3. Remove old 5 MCP server configurations
4. Update any documentation/scripts referencing old servers

### For Developers

1. Keep old MCP servers in codebase (deprecated but functional)
2. Mark old servers as deprecated in documentation
3. Add migration guide to README
4. Eventually remove old servers after adoption period

## Success Metrics

- **Build Time**: < 30 seconds
- **Bundle Size**: < 200 KB
- **Startup Time**: < 2 seconds
- **Memory Usage**: < 100 MB
- **Tool Response Time**: < 3 seconds for all operations
