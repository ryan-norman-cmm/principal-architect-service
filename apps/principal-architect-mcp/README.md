# Principal Architect Unified MCP Server

A unified Model Context Protocol (MCP) server that consolidates all 5 domain-specific MCP servers into a single server for simplified configuration and management.

## Overview

This unified MCP server provides **24 tools across 6 domains**:

1. **Initiative Resources** (4 tools: create, list, get, update)
2. **Initiative Releases** (4 tools: create, list, get, update)
3. **Technical Requirements** (4 tools: create, list, get, update)
4. **Product Requirements** (4 tools: create, list, get, update)
5. **Business Rule Documents** (4 tools: create, list, get, update)
6. **Technical Estimates** (4 tools: create, list, get, update)

### Benefits

- **Single Configuration**: Only one MCP server to configure in Claude Desktop
- **No Name Collisions**: Clear domain-prefixed tool names
- **Shared Infrastructure**: Centralized logging, API client, and error handling
- **Easy Maintenance**: Changes made in one place
- **Better Organization**: Tools grouped by domain in separate modules

## Available Tools

### Initiative Resources Tools

- `create_initiative_resources` - Create initiative resource
- `list_initiative_resources` - List all initiative resources
- `get_initiative_resources` - Get initiative resource by ID
- `update_initiative_resources` - Update initiative resource

### Initiative Releases Tools

- `create_initiative_releases` - Create initiative release
- `list_initiative_releases` - List all initiative releases
- `get_initiative_releases` - Get initiative release by ID
- `update_initiative_releases` - Update initiative release

### Technical Requirements Tools

- `create_feature_requirements` - Create technical requirements document
- `list_feature_requirements` - List all technical requirements
- `get_feature_requirements` - Get technical requirements by ID
- `update_feature_requirements` - Update technical requirements

### Product Requirements Tools

- `create_product_requirements` - Create product requirements document
- `list_product_requirements` - List all product requirements
- `get_product_requirements` - Get product requirements by ID
- `update_product_requirements` - Update product requirements

### Business Rule Documents Tools

- `create_business_rule_document` - Create business rule document
- `list_business_rule_documents` - List all business rule documents
- `get_business_rule_document` - Get business rule document by ID
- `update_business_rule_document` - Update business rule document

### Technical Estimates Tools

- `create_technical_estimates` - Create technical estimation document
- `list_technical_estimates` - List all technical estimates
- `get_technical_estimates` - Get technical estimate by ID
- `update_technical_estimates` - Update technical estimates

## Quick Start

### Prerequisites

- Node.js 18+
- Principal Architect Service API running at `http://localhost:3000/api`
- Claude Desktop (for MCP integration)

### 1. Build the Server

```bash
npx nx build principal-architect-mcp
```

### 2. Run the Server (Standalone)

```bash
# Set the API URL (optional, defaults to http://localhost:3000/api)
export API_URL="http://localhost:3000/api"

# Start the MCP server
npx nx serve principal-architect-mcp
```

### 3. Configure in Claude Desktop

Add to your Claude Desktop configuration (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "principal-architect": {
      "command": "npx",
      "args": ["nx", "serve", "principal-architect-mcp"],
      "cwd": "/path/to/product-initiatives-api",
      "env": {
        "API_URL": "http://localhost:3000/api"
      }
    }
  }
}
```

### 4. Restart Claude Desktop

After updating the configuration, restart Claude Desktop to load the new MCP server.

## Architecture

```
principal-architect-mcp/
├── src/
│   ├── main.ts                          # MCP server entry point
│   ├── utils/                           # Shared utilities
│   │   ├── logger.ts                    # Winston logger
│   │   ├── api-client.ts                # Axios API client
│   │   └── error-handler.ts             # Error formatting
│   └── tools/                           # Tool modules by domain
│       ├── index.ts                     # Tool aggregation & routing
│       ├── epic-vertical-slices.tools.ts
│       ├── technical-requirements.tools.ts
│       ├── product-requirements.tools.ts
│       ├── business-rule-documents.tools.ts
│       └── technical-estimates.tools.ts
```

### Design Principles

1. **Shared Utilities**: Logger, API client, and error handler are shared across all tools
2. **Domain Separation**: Each domain has its own tool module
3. **Clear Naming**: Tool names use domain prefixes to avoid collisions
4. **Unified Routing**: Single handler function routes tool calls to appropriate domain handlers
5. **Consistent Patterns**: All domains follow the same structure (create, list, get)

## Development

### Debug in VSCode

A debug configuration has been added to `.vscode/launch.json`:

```json
{
  "name": "Debug principal-architect-mcp with Nx",
  "type": "node",
  "request": "launch",
  "runtimeExecutable": "npx",
  "runtimeArgs": ["nx", "serve", "principal-architect-mcp"],
  "env": {
    "NODE_OPTIONS": "--inspect=9239"
  }
}
```

### Environment Variables

- `API_URL` - Base URL for the Principal Architect Service API (default: `http://localhost:3000/api`)
- `LOG_LEVEL` - Logging level: error, warn, info, debug (default: `info`)

### Logging

All operations are logged to stderr (MCP requirement) using Winston:

```typescript
logger.info('Starting Principal Architect Unified MCP Server...');
logger.info(`Registered ${tools.length} tools across 5 domains`);
logger.error('Error in create_epic_vertical_slice:', error);
```

## Troubleshooting

### Server Won't Start

1. Check that the API server is running: `curl http://localhost:3000/api/health`
2. Verify NODE_OPTIONS is not conflicting with other debug ports
3. Check logs in Claude Desktop's Developer Tools

### Tool Call Errors

1. Verify API_URL is set correctly
2. Check API server logs for errors
3. Verify request payload matches the JSON schema

### Schema Loading Errors

1. Ensure schemas exist in `schemas/` directory at project root
2. Check file paths are correct relative to compiled output
3. Verify JSON schema files are valid

## Related Documentation

- [Principal Architect Service API](../../README.md)

## Support

For issues or questions:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review logs in Claude Desktop Developer Tools
3. Verify API server is running and accessible
4. Check that all schemas are present in the schemas directory
