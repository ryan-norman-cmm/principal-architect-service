# Technical Requirements MCP Client

A TypeScript client library for interacting with the Technical Requirements MCP (Model Context Protocol) server. This library provides a simple, type-safe interface for creating, reading, updating, and searching technical requirements documents.

## Features

- **Type-safe API**: Full TypeScript support with comprehensive type definitions
- **Automatic connection management**: Built-in connection lifecycle handling
- **Error handling**: Robust error handling with detailed error messages
- **Response parsing**: Automatic parsing of MCP server responses
- **Comprehensive testing**: Full test coverage with vitest

## Installation

This library is part of the principal-architect-service monorepo and is not published separately. Import it directly from the libs directory:

```typescript
import { TechnicalRequirementsClient } from '@principal-architect-service/technical-requirements-client';
```

## Quick Start

```typescript
import { createTechnicalRequirementsClient } from '@principal-architect-service/technical-requirements-client';

// Create a client instance
const client = createTechnicalRequirementsClient();

// Connect to the MCP server
await client.connect();

// Create a new technical requirement
const result = await client.createFeatureRequirements({
  title: 'User Authentication System',
  description: 'Implement OAuth 2.0 authentication for user login',
  status: 'Draft',
});

if (result.success) {
  console.log('Created requirement:', result.data);
} else {
  console.error('Error:', result.error);
}

// Disconnect when done
await client.disconnect();
```

## API Reference

### TechnicalRequirementsClient

The main client class for interacting with the MCP server.

#### Constructor

```typescript
new TechnicalRequirementsClient(config?: ConnectionConfig)
```

- `config` (optional): Configuration for the MCP connection

#### Methods

##### `connect(): Promise<void>`

Establishes a connection to the MCP server.

##### `disconnect(): Promise<void>`

Closes the connection to the MCP server.

##### `isConnected: boolean`

Returns the current connection status.

##### `createFeatureRequirements(input: CreateFeatureRequirementsInput): Promise<ClientResponse<TechnicalRequirement>>`

Creates a new technical requirement document.

**Parameters:**

- `input`: The requirement data
  - `title`: Feature title
  - `description`: Feature description
  - `status`: Status (Draft, Review, Approved, Final)

**Returns:** A promise that resolves to a `ClientResponse<TechnicalRequirement>`

##### `getFeatureRequirements(id: string): Promise<ClientResponse<TechnicalRequirement>>`

Retrieves a technical requirement by ID.

**Parameters:**

- `id`: The requirement ID

**Returns:** A promise that resolves to a `ClientResponse<TechnicalRequirement>`

##### `updateFeatureRequirements(id: string, updates: UpdateFeatureRequirementsInput): Promise<ClientResponse<TechnicalRequirement>>`

Updates an existing technical requirement.

**Parameters:**

- `id`: The requirement ID
- `updates`: The fields to update

**Returns:** A promise that resolves to a `ClientResponse<TechnicalRequirement>`

##### `findRequirementsByFeature(feature: string): Promise<ClientResponse<TechnicalRequirement[]>>`

Finds technical requirements by feature name.

**Parameters:**

- `feature`: The feature name to search for

**Returns:** A promise that resolves to a `ClientResponse<TechnicalRequirement[]>`

##### `withClient<T>(operation: (client: TechnicalRequirementsClient) => Promise<T>): Promise<T>`

Executes an operation with automatic connection management.

**Parameters:**

- `operation`: A function that receives the client instance

**Returns:** The result of the operation

## Usage Examples

### Basic Usage with Connection Management

```typescript
import { createTechnicalRequirementsClient } from '@principal-architect-service/technical-requirements-client';

const client = createTechnicalRequirementsClient();

// Manually manage connection
await client.connect();

try {
  const result = await client.createFeatureRequirements({
    title: 'Payment Processing',
    description: 'Integrate Stripe payment gateway',
    status: 'Draft',
  });

  if (result.success) {
    console.log('Requirement created:', result.data);
  }
} finally {
  await client.disconnect();
}
```

### Automatic Connection Management

```typescript
import { createTechnicalRequirementsClient } from '@principal-architect-service/technical-requirements-client';

const client = createTechnicalRequirementsClient();

// Automatic connection management
const result = await client.withClient(async client => {
  const createResult = await client.createFeatureRequirements({
    title: 'Email Notifications',
    description: 'Send email notifications for important events',
    status: 'Draft',
  });

  if (createResult.success) {
    // Get the created requirement
    return await client.getFeatureRequirements(createResult.data._id!);
  }

  throw new Error(createResult.error);
});

console.log('Final result:', result);
```

### Error Handling

```typescript
const result = await client.createFeatureRequirements({
  title: 'API Gateway',
  description: 'Implement API gateway for microservices',
  status: 'Draft',
});

if (result.success) {
  console.log('Success:', result.data);
} else {
  console.error('Failed to create requirement:', result.error);
  // Handle the error appropriately
}
```

### Searching and Updating

```typescript
// Search for requirements
const searchResult = await client.findRequirementsByFeature('Authentication');

if (searchResult.success && searchResult.data.length > 0) {
  const requirement = searchResult.data[0];

  // Update the requirement
  const updateResult = await client.updateFeatureRequirements(
    requirement._id!,
    { 'metadata.status': 'Review' }
  );

  if (updateResult.success) {
    console.log('Requirement updated to Review status');
  }
}
```

## Configuration

### ConnectionConfig

```typescript
interface ConnectionConfig {
  command?: string; // Default: 'npx'
  args?: string[]; // Default: ['nx', 'serve', 'technical-requirements-mcp']
  timeout?: number; // Default: 30000 (30 seconds)
}
```

### Custom Configuration

```typescript
const client = createTechnicalRequirementsClient({
  command: 'node',
  args: ['path/to/mcp-server.js'],
  timeout: 60000, // 60 seconds
});
```

## Type Definitions

### TechnicalRequirement

The main data structure representing a technical requirement document with comprehensive metadata, problem context, security requirements, dependencies, and more.

### ClientResponse

All client methods return a `ClientResponse<T>`:

```typescript
interface ClientResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

## Error Handling

The client provides comprehensive error handling:

1. **Connection Errors**: Failures to connect to the MCP server
2. **MCP Errors**: Errors returned by the MCP server (validation, etc.)
3. **Parse Errors**: Issues parsing server responses
4. **Network Errors**: Transport-level failures

All errors are wrapped in the `ClientResponse` format with `success: false` and an `error` message.

## Building

Run `nx build technical-requirements-client` to build the library.

## Running unit tests

Run `nx test technical-requirements-client` to execute the unit tests via [Vitest](https://vitest.dev/).

## Architecture

The client library consists of:

- **TechnicalRequirementsClient**: Main API client class
- **MCPConnection**: Connection management and transport handling
- **Types**: TypeScript type definitions for all data structures
- **Tests**: Comprehensive test suite with mocking

## Dependencies

- `@modelcontextprotocol/sdk`: MCP SDK for client/server communication
- `tslib`: TypeScript runtime library

## Contributing

This library follows the monorepo patterns and conventions. When making changes:

1. Update types in `src/lib/types.ts` if needed
2. Add tests for new functionality
3. Update documentation
4. Run the full test suite

This library was generated with [Nx](https://nx.dev).
