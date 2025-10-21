# Initiative Resources API Documentation

## Overview

The Initiative Resources API provides CRUD operations for managing initiative resources with basic metadata including name, description, Confluence URL, and Jira URL.

**Base URL:** `http://localhost:3001/api/initiative-resources`

**Database:** SQLite (file-based for development, in-memory for tests)

---

## Endpoints

### Create Initiative Resource

Creates a new initiative resource.

**Endpoint:** `POST /initiative-resources`

**Request Body:**

```json
{
  "name": "Q4 Customer Portal Initiative",
  "description": "Modernize customer portal with new features",
  "confluenceUrl": "https://confluence.company.com/display/ENG/Q4-Portal",
  "jiraUrl": "https://jira.company.com/browse/ENG-1234"
}
```

**Required Fields:**

- `name` (string, minLength: 1) - Name of the initiative resource

**Optional Fields:**

- `description` (string) - Description of the resource
- `confluenceUrl` (string, uri format, maxLength: 500) - Confluence documentation URL
- `jiraUrl` (string, uri format, maxLength: 500) - Jira project or epic URL

**Success Response:** `201 Created`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Q4 Customer Portal Initiative",
  "description": "Modernize customer portal with new features",
  "confluenceUrl": "https://confluence.company.com/display/ENG/Q4-Portal",
  "jiraUrl": "https://jira.company.com/browse/ENG-1234",
  "createdAt": "2025-01-20T10:30:00.000Z",
  "updatedAt": "2025-01-20T10:30:00.000Z"
}
```

**Error Responses:**

`400 Bad Request` - Missing or invalid name

```json
{
  "message": ["name: is required"],
  "error": "Validation failed",
  "statusCode": 400
}
```

`400 Bad Request` - Empty name

```json
{
  "message": ["name: must be at least 1 characters"],
  "error": "Validation failed",
  "statusCode": 400
}
```

---

### List Initiative Resources

Retrieves all initiative resources sorted by most recently updated first.

**Endpoint:** `GET /initiative-resources`

**Query Parameters:** None

**Success Response:** `200 OK`

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Q4 Customer Portal Initiative",
    "description": "Modernize customer portal with new features",
    "confluenceUrl": "https://confluence.company.com/display/ENG/Q4-Portal",
    "jiraUrl": "https://jira.company.com/browse/ENG-1234",
    "createdAt": "2025-01-20T10:30:00.000Z",
    "updatedAt": "2025-01-20T15:45:00.000Z"
  },
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "Mobile App Redesign",
    "description": "Redesign mobile app UI/UX",
    "confluenceUrl": null,
    "jiraUrl": "https://jira.company.com/browse/MOB-456",
    "createdAt": "2025-01-19T09:00:00.000Z",
    "updatedAt": "2025-01-19T14:30:00.000Z"
  }
]
```

**Notes:**

- Results are sorted by `updatedAt` in descending order (most recent first)
- Empty array returned if no resources exist

---

### Get Initiative Resource

Retrieves a single initiative resource by ID.

**Endpoint:** `GET /initiative-resources/:id`

**Path Parameters:**

- `id` (string, UUID) - The initiative resource ID

**Success Response:** `200 OK`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Q4 Customer Portal Initiative",
  "description": "Modernize customer portal with new features",
  "confluenceUrl": "https://confluence.company.com/display/ENG/Q4-Portal",
  "jiraUrl": "https://jira.company.com/browse/ENG-1234",
  "createdAt": "2025-01-20T10:30:00.000Z",
  "updatedAt": "2025-01-20T15:45:00.000Z"
}
```

**Error Response:** `404 Not Found`

```json
{
  "message": "Initiative resource with ID \"non-existent-id\" not found",
  "error": "Not Found",
  "statusCode": 404
}
```

---

### Update Initiative Resource

Updates an existing initiative resource with partial changes.

**Endpoint:** `PATCH /initiative-resources/:id`

**Path Parameters:**

- `id` (string, UUID) - The initiative resource ID to update

**Request Body (all fields optional):**

```json
{
  "name": "Updated Initiative Name",
  "description": "Updated description",
  "confluenceUrl": "https://confluence.company.com/display/NEW/Page",
  "jiraUrl": "https://jira.company.com/browse/NEW-123"
}
```

**Success Response:** `200 OK`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Updated Initiative Name",
  "description": "Updated description",
  "confluenceUrl": "https://confluence.company.com/display/NEW/Page",
  "jiraUrl": "https://jira.company.com/browse/NEW-123",
  "createdAt": "2025-01-20T10:30:00.000Z",
  "updatedAt": "2025-01-20T16:00:00.000Z"
}
```

**Error Responses:**

`404 Not Found` - Resource doesn't exist

```json
{
  "message": "Initiative resource with ID \"non-existent-id\" not found",
  "error": "Not Found",
  "statusCode": 404
}
```

`400 Bad Request` - Invalid data

```json
{
  "message": ["name: must be at least 1 characters"],
  "error": "Validation failed",
  "statusCode": 400
}
```

**Notes:**

- `updatedAt` timestamp is automatically updated
- Only provided fields are updated (partial update semantics)

---

### Delete Initiative Resource

Deletes an initiative resource by ID.

**Endpoint:** `DELETE /initiative-resources/:id`

**Path Parameters:**

- `id` (string, UUID) - The initiative resource ID to delete

**Success Response:** `204 No Content`

**Error Response:** `404 Not Found`

```json
{
  "message": "Initiative resource with ID \"non-existent-id\" not found",
  "error": "Not Found",
  "statusCode": 404
}
```

---

## MCP Tools

The Initiative Resources API is also available via MCP (Model Context Protocol) tools for use with Claude Desktop and other AI assistants.

### Available Tools

1. **create_initiative_resource** - Create a new initiative resource
2. **list_initiative_resources** - List all initiative resources
3. **get_initiative_resource** - Get a single resource by ID
4. **update_initiative_resource** - Update an existing resource

### Usage Example

```typescript
// Via MCP in Claude Desktop
"Create a new initiative resource called 'Q1 Platform Upgrade' with description 'Upgrade platform infrastructure' and Jira URL 'https://jira.company.com/browse/PLAT-100'"

// Claude will use create_initiative_resource tool:
{
  "name": "Q1 Platform Upgrade",
  "description": "Upgrade platform infrastructure",
  "jiraUrl": "https://jira.company.com/browse/PLAT-100"
}
```

**Note:** MCP tools handle Claude Desktop's stringified "data" field wrapper automatically.

---

## Data Model

### InitiativeResource Entity

| Field         | Type   | Constraints                                    | Description                   |
| ------------- | ------ | ---------------------------------------------- | ----------------------------- |
| id            | UUID   | Primary Key, Auto-generated                    | Unique identifier             |
| name          | string | Required, Min: 1 char                          | Name of the initiative        |
| description   | string | Optional, Nullable                             | Description of the initiative |
| confluenceUrl | string | Optional, Nullable, Max: 500 chars, URI format | Confluence documentation URL  |
| jiraUrl       | string | Optional, Nullable, Max: 500 chars, URI format | Jira project or epic URL      |
| createdAt     | Date   | Auto-generated                                 | Creation timestamp            |
| updatedAt     | Date   | Auto-updated, Indexed                          | Last update timestamp         |

**Database:** SQLite with TypeORM

**Indexes:**

- Primary key on `id`
- Index on `updatedAt` for list query optimization

---

## Error Handling

### Common HTTP Status Codes

- `200 OK` - Successful GET or PATCH request
- `201 Created` - Successful POST request
- `204 No Content` - Successful DELETE request
- `400 Bad Request` - Validation failure or malformed request
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error (rare, indicates bug)

### Error Response Format

All error responses follow this structure:

```json
{
  "message": "string or array of strings",
  "error": "Error type",
  "statusCode": 400
}
```

---

## Performance

**Target Metrics:**

- Read operations (GET): < 200ms
- Write operations (POST, PATCH, DELETE): < 500ms

**Database:**

- Development: File-based SQLite (`data/initiative_resources_dev.db`)
- Test: In-memory SQLite (`:memory:`) for fast test execution

---

## Testing

### cURL Examples

Create resource:

```bash
curl -X POST http://localhost:3001/api/initiative-resources \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Initiative",
    "description": "Test description",
    "confluenceUrl": "https://confluence.example.com/page",
    "jiraUrl": "https://jira.example.com/browse/TEST-123"
  }'
```

List resources:

```bash
curl http://localhost:3001/api/initiative-resources
```

Get resource:

```bash
curl http://localhost:3001/api/initiative-resources/{id}
```

Update resource:

```bash
curl -X PATCH http://localhost:3001/api/initiative-resources/{id} \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Name"}'
```

Delete resource:

```bash
curl -X DELETE http://localhost:3001/api/initiative-resources/{id}
```

---

## Migration Path

This API uses SQLite for simplicity and fast development. To migrate to PostgreSQL or MySQL for production:

1. Update `DATABASE_URL` environment variable
2. Install appropriate database driver (pg or mysql2)
3. Update `database.config.ts` to use new database type
4. TypeORM will handle schema creation automatically

See `docs/guides/sqlite-migration-guide.md` for detailed instructions.
