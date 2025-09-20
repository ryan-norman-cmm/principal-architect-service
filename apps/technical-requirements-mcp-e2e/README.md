# Technical Requirements MCP E2E Tests

End-to-end tests for the Technical Requirements MCP (Model Context Protocol) server with Claude API integration.

## Overview

This e2e test suite validates the complete workflow from MCP client through MCP server to Claude API integration, including:

- **MCP Client-Server Communication**: Tests the full request/response cycle
- **Claude API Integration**: Validates AI-powered requirement generation and analysis
- **Healthcare Domain Logic**: Tests FHIR compliance and HIPAA-aware features
- **Database Operations**: Verifies data persistence and retrieval
- **Error Handling**: Tests graceful failure scenarios

## Test Categories

### 1. MCP Server Basic Functionality

- Connection establishment and lifecycle management
- CRUD operations for technical requirements
- Document search and retrieval
- Error handling for invalid inputs

### 2. Claude API Integration Tests

- AI-powered requirement generation
- MCP prompt processing with Claude
- Requirements gap analysis
- Multi-document comparison
- API error handling

### 3. Healthcare Domain Integration Tests

- FHIR-focused requirement generation
- HIPAA compliance requirements
- Clinical workflow modeling
- EHR integration specifications

### 4. Error Handling and Edge Cases

- Server disconnection scenarios
- Invalid data handling
- API timeout management
- Resource cleanup

## Prerequisites

### Required Services

1. **MongoDB**: Local instance running on port 27017
2. **MCP Server**: Built technical-requirements-mcp application
3. **Claude API Key**: For AI integration tests (optional but recommended)

### Environment Setup

```bash
# Required: MongoDB connection
MONGODB_URI=mongodb://localhost:27017/principal-architect-service-e2e-test

# Optional: Claude API integration
ANTHROPIC_API_KEY=your-claude-api-key-here
```

### Dependencies

- Technical Requirements MCP Server (built)
- Technical Requirements Client Library (built)
- Node.js process management for server lifecycle

## Running Tests

### Full E2E Test Suite

```bash
# Run all e2e tests
npx nx e2e technical-requirements-mcp-e2e

# Run with coverage
npx nx e2e technical-requirements-mcp-e2e --configuration=coverage

# Run in watch mode
npx nx e2e technical-requirements-mcp-e2e --configuration=watch
```

### Test Categories

```bash
# Run only basic MCP functionality tests
npx nx e2e technical-requirements-mcp-e2e --grep "MCP Server Basic Functionality"

# Run only Claude integration tests
npx nx e2e technical-requirements-mcp-e2e --grep "Claude API Integration"

# Run only healthcare domain tests
npx nx e2e technical-requirements-mcp-e2e --grep "Healthcare Domain"
```

### Prerequisites Check

```bash
# Ensure required services are running
npm run prereq-check

# Build dependencies before testing
npx nx build technical-requirements-mcp
npx nx build technical-requirements-client
```

## Test Configuration

### MCP Server Configuration

- **Server Path**: `../../dist/apps/technical-requirements-mcp/main.js`
- **Startup Timeout**: 10 seconds
- **Shutdown Timeout**: 5 seconds
- **Test Database**: Isolated test database per test run

### Claude API Configuration

- **Timeout**: 30 seconds (AI calls can be slow)
- **Fallback**: Tests skip gracefully if no API key provided
- **Model**: Claude 3.5 Sonnet (configured in client)

### Healthcare Test Data

The test suite includes comprehensive healthcare scenarios:

- **Patient Management Systems**: FHIR R4 compliance
- **Telehealth Platforms**: Video consultation workflows
- **Clinical Decision Support**: Drug interaction and allergy checking
- **EHR Integration**: Epic, Cerner, and other major platforms

## Test Structure

### Main Test File

- `src/mcp-claude-integration.e2e.test.ts`: Primary e2e test suite

### Helper Utilities

- `src/test-helpers.ts`: Common test utilities and healthcare test data
- Healthcare feature factories
- FHIR validation utilities
- HIPAA compliance validators

### Test Lifecycle

1. **beforeAll**: Initialize client with Claude configuration
2. **beforeEach**: Start fresh MCP server instance
3. **test execution**: Run isolated test scenarios
4. **afterAll**: Clean up server processes

## Healthcare Domain Testing

### FHIR Resource Testing

Tests validate generation of requirements for:

- Patient resource management
- Appointment scheduling systems
- DiagnosticReport handling
- Medication management
- Allergy and condition tracking

### HIPAA Compliance Testing

Validates AI-generated requirements include:

- PHI access controls
- Audit logging requirements
- Data encryption specifications
- Minimum necessary principles

### Clinical Workflow Testing

Tests complex healthcare scenarios:

- EHR integration workflows
- Clinical decision support systems
- Patient portal features
- Healthcare analytics platforms

## Troubleshooting

### Common Issues

**MCP Server Startup Failures**

```bash
# Check if port is already in use
lsof -i :3000

# Verify MongoDB is running
brew services list | grep mongodb

# Check server build
npx nx build technical-requirements-mcp
```

**Claude API Integration Issues**

```bash
# Verify API key is set
echo $ANTHROPIC_API_KEY

# Check network connectivity
curl -s https://api.anthropic.com/v1/messages

# Test with reduced timeout for debugging
CLAUDE_TIMEOUT=60000 npx nx e2e technical-requirements-mcp-e2e
```

**Test Database Issues**

```bash
# Clean test databases
mongo --eval "db.adminCommand('listDatabases').databases.forEach(function(d){if(d.name.match(/.*e2e.*/)){db.getSiblingDB(d.name).dropDatabase()}})"

# Verify MongoDB connection
mongo mongodb://localhost:27017/test --eval "db.runCommand({ping:1})"
```

### Performance Considerations

- **Parallel Testing**: Tests run sequentially due to server lifecycle management
- **Cleanup**: Each test uses fresh server instance for isolation
- **Timeouts**: Generous timeouts for AI operations and server startup
- **Resource Management**: Automatic cleanup of server processes

## Contributing

### Adding New Tests

1. Use healthcare-focused test scenarios
2. Include both positive and negative test cases
3. Test Claude integration when available
4. Validate domain-specific content (FHIR, HIPAA)

### Test Data Guidelines

- Use realistic healthcare scenarios
- Include appropriate compliance requirements
- Test various integration patterns
- Validate AI-generated content quality

### Error Handling

- Test graceful degradation without Claude API
- Validate error messages are helpful
- Ensure proper resource cleanup
- Test timeout scenarios
