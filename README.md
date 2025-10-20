# Principal Architect Service

A comprehensive technical requirements management system with Model Context Protocol (MCP) integration for Claude Desktop.

## Overview

This NX monorepo contains:

- **Principal Architect Service**: NestJS API for managing technical requirements
- **Technical Requirements MCP**: Model Context Protocol server for Claude Desktop integration
- **MongoDB**: Document storage for technical requirements

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Claude Desktop (for MCP integration)

### 1. Installation

```bash
# Clone and install dependencies
git clone <repository-url>
cd principal-architect-service
npm install
```

### 2. Start MongoDB

```bash
# Start MongoDB without authentication (for development)
docker run -d -p 27017:27017 --name mongodb-dev mongo:7.0
```

### 3. Start the API Server

```bash
# Build and start the API server
npx nx serve principal-architect-service
```

The API will be available at `http://localhost:3000`

### 4. Start the MCP Server

```bash
# Set the API URL environment variable (REQUIRED)
export API_URL="http://localhost:3000/api"

# Start the MCP server
npx nx serve technical-requirements-mcp
```

## API Endpoints

### Health Check

- `GET /api/health` - Service health status
- `GET /api/health/database` - Database connectivity

### Technical Requirements

- `POST /api/technical-requirements` - Create new requirement
- `GET /api/technical-requirements` - List all requirements
- `GET /api/technical-requirements/:id` - Get specific requirement
- `PATCH /api/technical-requirements/:id` - Update requirement
- `DELETE /api/technical-requirements/:id` - Delete requirement

### Search & Filter

- `GET /api/technical-requirements/by-feature/:feature` - Find by feature name
- `GET /api/technical-requirements/by-status/:status` - Filter by status
- `GET /api/technical-requirements/by-priority/:priority` - Filter by priority
- `GET /api/technical-requirements/with-risks` - Requirements with risks
- `GET /api/technical-requirements/with-open-questions` - Requirements with open questions

## MCP Servers

This monorepo includes multiple MCP (Model Context Protocol) servers for Claude Desktop integration:

### Unified MCP Server (RECOMMENDED)

The **Principal Architect Unified MCP Server** consolidates all 5 domain-specific MCP servers into a single server with 15 tools across 5 domains:

- Epic Vertical Slices (3 tools)
- Technical Requirements (3 tools)
- Product Requirements (3 tools)
- Business Rule Documents (3 tools)
- Technical Estimates (3 tools)

**Benefits**: Single configuration, no tool name collisions, shared infrastructure, easier maintenance.

See [apps/principal-architect-mcp/README.md](apps/principal-architect-mcp/README.md) for complete documentation.

### Legacy Individual MCP Servers (DEPRECATED)

The following individual MCP servers are deprecated in favor of the unified server:

- `epic-vertical-slices-mcp` - Epic vertical slices management
- `technical-requirements-mcp` - Technical requirements management
- `product-requirements-mcp` - Product requirements management
- `business-rule-documents-mcp` - Business rule documents management
- `technical-estimates-mcp` - Technical estimates management

These servers will remain functional but are no longer actively maintained. Migrate to the unified server for better experience.

## Claude Desktop Integration

### 1. Configure Claude Desktop MCP (Unified Server)

Add to your Claude Desktop configuration (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "principal-architect": {
      "command": "npx",
      "args": ["nx", "serve", "principal-architect-mcp"],
      "cwd": "/path/to/principal-architect-service",
      "env": {
        "API_URL": "http://localhost:3000/api"
      }
    }
  }
}
```

### 2. Available MCP Tools

Once configured, Claude Desktop will have access to 15 tools:

**Epic Vertical Slices**

- `create_epic_vertical_slice` - Create epic vertical slices breakdown
- `list_epic_vertical_slices` - List all epic breakdowns
- `get_epic_vertical_slice` - Get epic breakdown by ID

**Technical Requirements**

- `create_technical_requirements` - Create technical requirements
- `list_technical_requirements` - List all technical requirements
- `get_technical_requirements` - Get technical requirements by ID

**Product Requirements**

- `create_product_requirements` - Create product requirements
- `list_product_requirements` - List all product requirements
- `get_product_requirements` - Get product requirements by ID

**Business Rule Documents**

- `create_business_rule_document` - Create business rule document
- `list_business_rule_documents` - List all business rule documents
- `get_business_rule_document` - Get business rule document by ID

**Technical Estimates**

- `create_technical_estimate` - Create technical estimation document
- `list_technical_estimates` - List all technical estimates
- `get_technical_estimate` - Get technical estimate by ID

### 3. Example Usage in Claude

```
Create technical requirements for a user authentication system with OAuth2 integration
```

Claude will use the MCP tools to create structured technical requirements including security considerations, architecture details, and implementation notes.

## Development

### Building

```bash
# Build all projects
npx nx run-many -t build

# Build specific project
npx nx build principal-architect-service
npx nx build technical-requirements-mcp
```

### Testing

```bash
# Run tests
npx nx test principal-architect-service

# Run linting
npx nx lint principal-architect-service
```

### Database Management

```bash
# View MongoDB logs
docker logs mongodb-dev

# Connect to MongoDB shell
docker exec -it mongodb-dev mongosh

# Stop MongoDB
docker stop mongodb-dev
docker rm mongodb-dev
```

### Schema Management

```bash
# Generate DTOs from JSON schema
npm run migrate:generate-dtos

# Preview DTO generation (dry run)
npx tsx libs/schema-migrations/src/bin/migrate-schema.ts --generate-dtos --dry-run --verbose

# Generate DTOs to custom directory
npx tsx libs/schema-migrations/src/bin/migrate-schema.ts --generate-dtos --output-dir ./custom-output
```

## Environment Variables

### API Server

- `MONGODB_URI` - MongoDB connection string (default: `mongodb://localhost:27017?directConnection=true`)
- `PORT` - Server port (default: `3000`)

### MCP Server

- `API_URL` - **Required** - API server URL with `/api` prefix (e.g., `http://localhost:3000/api`)

## Data Model

### Technical Requirement Schema

```typescript
{
  title: string;                    // Requirement title (1-200 chars)
  description: string;              // Detailed description (1-1000 chars)
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'draft' | 'review' | 'approved' | 'rejected' | 'archive';
  projectId?: string;               // Optional project identifier

  metadata: {
    feature?: string;               // Feature name
    purpose?: string;               // Business purpose
    targetRelease?: string;         // Target release version
    requirementStatus?: 'pending' | 'approved' | 'rejected' | 'revisionRequired';
    technicalLead?: string;         // Technical lead name
    productManager?: string;        // Product manager name
  };

  problemContext?: {
    businessProblem?: string;       // Business problem description
    technicalApproach?: string;     // Technical solution approach
    keyChallenges?: string;         // Key implementation challenges
    solutionArchitecture?: string;  // High-level architecture
  };

  security?: {
    oauth2Scopes?: Array<{
      scope: string;
      purpose: string;
      userRoles: string[];
    }>;
    roleBasedAccess?: Array<{
      userRole: string;
      controlName: string;
      dataResource: string;
      accessLevel: 'read' | 'write' | 'delete' | 'admin';
      contextRestrictions?: string;
      requiredScope?: string;
    }>;
  };
}
```

## Troubleshooting

### Common Issues

**MCP Server 404 Errors**

```bash
# Ensure API_URL environment variable is set correctly
export API_URL="http://localhost:3000/api"

# Restart MCP server
npx nx serve technical-requirements-mcp
```

**MongoDB Connection Issues**

```bash
# Check if MongoDB is running
docker ps | grep mongo

# Check MongoDB logs
docker logs mongodb-dev

# Restart MongoDB
docker restart mongodb-dev
```

**Port Already in Use**

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Health Check

```bash
# Verify API server
curl http://localhost:3000/api/health

# Expected response:
{
  "status": "ok",
  "info": {
    "database": {
      "status": "up",
      "state": "connected",
      "database": "principal-architect-service"
    }
  }
}
```

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Claude        │    │  MCP Server      │    │  API Server     │
│   Desktop       │◄──►│  (Port 9229)     │◄──►│  (Port 3000)    │
│                 │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
                                               ┌─────────────────┐
                                               │   MongoDB       │
                                               │   (Port 27017)  │
                                               └─────────────────┘
```

## NX Workspace Information

This workspace was generated using [Nx](https://nx.dev). For additional Nx commands and features:

### Run tasks

```sh
# Run the dev server
npx nx serve principal-architect-service

# Create a production bundle
npx nx build principal-architect-service

# See all available targets
npx nx show project principal-architect-service
```

### Generate new projects

```sh
# Generate a new application
npx nx g @nx/express:app demo

# Generate a new library
npx nx g @nx/node:lib mylib
```

### Useful Nx links

- [Learn more about this workspace setup](https://nx.dev/nx-api/express)
- [Learn about Nx on CI](https://nx.dev/ci/intro/ci-with-nx)
- [Install Nx Console](https://nx.dev/getting-started/editor-setup) for enhanced IDE experience

## Contributing

1. Follow existing code patterns and conventions
2. Run tests before committing: `npx nx affected:test`
3. Run linting: `npx nx affected:lint`
4. Use conventional commit messages

## License

MIT License
