# Technical Requirements MCP Server

A Model Context Protocol (MCP) server that provides tools for creating, managing, and analyzing comprehensive technical requirements for software projects. This MCP integrates with the Principal Architect Service API to help teams build better technical specifications.

## Features

### 🛠️ Tools

- **create_feature_requirements**: Create comprehensive technical requirements with structured data models
- **search_requirements**: Search and filter existing technical requirements
- **analyze_requirements**: Analyze requirements for completeness and best practices

### 📋 Prompts

- **feature_requirements_template**: Generate structured technical requirements from feature descriptions
- **architecture_analysis**: Analyze architectural implications of requirements
- **security_review**: Review security aspects of technical requirements

## Installation for Claude Desktop

### Prerequisites

1. **Node.js 20+** - Required to run the MCP server
2. **Principal Architect Service** - The backend API must be running
3. **Claude Desktop** - Latest version with MCP support

### Step 1: Build the MCP Server

```bash
# Clone or navigate to the project
cd /path/to/principal-architect-service

# Install dependencies
npm install

# Build the MCP server
npx nx build technical-requirements-mcp

# Verify the build
ls apps/technical-requirements-mcp/dist/
```

### Step 2: Start the Backend API

The MCP server requires the Principal Architect Service API to be running:

```bash
# Start MongoDB (if not already running)
docker compose up mongodb -d

# Start the API service
npx nx serve principal-architect-service
```

The API will be available at `http://localhost:3000`

### Step 3: Configure Claude Desktop

1. **Locate Claude Desktop config file:**

   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
   - **Linux**: `~/.config/Claude/claude_desktop_config.json`

2. **Add the MCP server configuration:**

```json
{
  "mcpServers": {
    "technical-requirements": {
      "command": "node",
      "args": [
        "/absolute/path/to/principal-architect-service/apps/technical-requirements-mcp/dist/main.js"
      ],
      "env": {
        "API_URL": "http://localhost:3000"
      }
    }
  }
}
```

⚠️ **Important**: Replace `/absolute/path/to/principal-architect-service` with the actual absolute path to your project directory.

### Step 4: Restart Claude Desktop

Close and restart Claude Desktop completely for the MCP server to be loaded.

### Step 5: Verify Installation

In Claude Desktop, you should now see:

- 🔧 **3 tools** available (create_feature_requirements, search_requirements, analyze_requirements)
- 📋 **3 prompts** available (feature_requirements_template, architecture_analysis, security_review)

## Usage Examples

### Creating Technical Requirements

```
Use the feature_requirements_template prompt to help me create technical requirements for a user authentication system with OAuth2 integration.
```

### Searching Requirements

```
Search for all technical requirements related to "authentication" with high priority.
```

### Analyzing Architecture

```
Analyze the architectural implications of implementing real-time notifications in our system.
```

## Configuration

### Environment Variables

- `API_URL`: URL of the Principal Architect Service API (default: `http://localhost:3000`)
- `NODE_ENV`: Environment mode (development, production, test)

### API Endpoints Used

The MCP server communicates with these API endpoints:

- `POST /technical-requirements` - Create new requirements
- `GET /technical-requirements` - List and search requirements
- `GET /technical-requirements/:id` - Get specific requirement
- `PUT /technical-requirements/:id` - Update requirements

## Troubleshooting

### MCP Server Not Showing in Claude Desktop

1. **Check the path**: Ensure the absolute path in the config is correct
2. **Verify build**: Make sure `dist/main.js` exists and is executable
3. **Check logs**: Look at Claude Desktop's developer console for error messages
4. **Restart**: Completely quit and restart Claude Desktop

### API Connection Issues

1. **Verify API is running**: Check `http://localhost:3000/health`
2. **Check API_URL**: Ensure the environment variable matches your API endpoint
3. **Database connection**: Ensure MongoDB is running and connected

### Permission Issues

```bash
# Make the main.js file executable
chmod +x apps/technical-requirements-mcp/dist/main.js
```

## Development

### Building and Testing

```bash
# Build the MCP server
npx nx build technical-requirements-mcp

# Test the MCP server directly
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node apps/technical-requirements-mcp/dist/main.js

# Run with debug logging
NODE_ENV=development node apps/technical-requirements-mcp/dist/main.js
```

### Adding New Tools

1. Add tool definitions to `src/tools.ts`
2. Implement tool handlers
3. Update the README with new tool documentation
4. Rebuild: `npx nx build technical-requirements-mcp`

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Claude        │    │   MCP Server    │    │   NestJS API    │
│   Desktop       │◄──►│ (stdio/JSON-RPC)│◄──►│   (HTTP/REST)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
                                               ┌─────────────────┐
                                               │    MongoDB      │
                                               │   Database      │
                                               └─────────────────┘
```

## Support

For issues and questions:

1. Check the troubleshooting section above
2. Verify API health at `/health` endpoint
3. Review Claude Desktop's developer console for detailed error messages
