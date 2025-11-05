# REST API Contract: Technical Requirements Confluence Publisher

## Overview

Internal REST API endpoint for publishing technical requirements documents to Confluence. This endpoint is called by the MCP tool and can also be used directly by other internal services.

## Endpoint

```
POST /api/technical-requirements/:id/publish-to-confluence
```

### Path Parameters

| Parameter | Type          | Required | Description                                            |
| --------- | ------------- | -------- | ------------------------------------------------------ |
| `id`      | string (UUID) | Yes      | UUID of the technical requirements document to publish |

### Request Headers

| Header          | Required | Value                          |
| --------------- | -------- | ------------------------------ |
| `Content-Type`  | Yes      | `application/json`             |
| `Authorization` | Optional | Bearer token (if auth enabled) |

### Request Body

None - all information passed via path parameter.

## Response Formats

### Success Response (200 OK)

```json
{
  "success": true,
  "pageUrl": "https://confluence.example.com/pages/123456"
}
```

**Schema**:

```typescript
interface PublishSuccessResponse {
  success: true;
  pageUrl: string; // Full URL to the updated Confluence page
}
```

### Error Responses

#### Missing Confluence URL (400 Bad Request)

```json
{
  "success": false,
  "error": "Confluence page URL is required. Please set it via update_technical_requirements first."
}
```

**When**: Document exists but `confluencePageUrl` field is null or empty.

#### Invalid URL Format (400 Bad Request)

```json
{
  "success": false,
  "error": "Invalid Confluence page URL format. Expected format: https://confluence.example.com/pages/{pageId}"
}
```

**When**: `confluencePageUrl` is set but doesn't match expected pattern `/pages/(\d+)/`.

#### Document Not Found (404 Not Found)

```json
{
  "success": false,
  "error": "Technical requirements document with ID 550e8400-e29b-41d4-a716-446655440000 not found"
}
```

**When**: No document exists in storage with the provided ID.

#### ADF Validation Error (500 Internal Server Error)

```json
{
  "success": false,
  "error": "Failed to publish: Invalid ADF structure - Heading node missing required content property"
}
```

**When**: Mapper generates invalid ADF that fails validation.

#### Confluence API Error (502 Bad Gateway)

```json
{
  "success": false,
  "error": "Failed to publish: Confluence API error - Authentication failed"
}
```

**When**: Confluence service returns error (auth failure, network issue, rate limit, etc.).

## Response Schema (TypeScript)

```typescript
export interface PublishResult {
  success: boolean;
  pageUrl?: string; // Present when success=true
  error?: string; // Present when success=false
}
```

## Implementation Details

### Controller Method

**Location**: `apps/product-initiatives-api/src/technical-requirements/technical-requirements.controller.ts`

```typescript
@Post(':id/publish-to-confluence')
async publishToConfluence(
  @Param('id') id: string
): Promise<PublishResult> {
  return this.publisherService.publish(id);
}
```

### Service Method

**Location**: `apps/product-initiatives-api/src/technical-requirements/services/technical-requirements-confluence-publisher.service.ts`

```typescript
@Injectable()
export class TechnicalRequirementsConfluencePublisherService {
  async publish(id: string): Promise<PublishResult> {
    try {
      // 1. Load document from storage
      const document = await this.storage.findById(id);
      if (!document) {
        throw new NotFoundException(`Document with ID ${id} not found`);
      }

      // 2. Validate confluencePageUrl
      if (!document.confluencePageUrl?.trim()) {
        throw new BadRequestException(
          'Confluence page URL is required. Please set it via update_technical_requirements first.'
        );
      }

      // 3. Extract page ID
      const pageId = this.extractPageIdFromUrl(document.confluencePageUrl);
      if (!pageId) {
        throw new BadRequestException('Invalid Confluence page URL format');
      }

      // 4. Transform to ADF
      const adfDoc = this.mapper.mapToADF(document);
      const content = JSON.stringify(adfDoc);

      // 5. Update Confluence page
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined,
        'atlas_doc_format'
      );

      return {
        success: true,
        pageUrl: document.confluencePageUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to publish: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      };
    }
  }
}
```

## Error Handling Strategy

### Exception Mapping

| Exception Type          | HTTP Status | Response Structure                                     |
| ----------------------- | ----------- | ------------------------------------------------------ |
| `NotFoundException`     | 404         | `{ success: false, error: "..." }`                     |
| `BadRequestException`   | 400         | `{ success: false, error: "..." }`                     |
| Mapper validation error | 500         | `{ success: false, error: "Invalid ADF..." }`          |
| Confluence API error    | 502         | `{ success: false, error: "Confluence API error..." }` |
| Unknown error           | 500         | `{ success: false, error: "Unknown error" }`           |

### Error Recovery

- **No automatic retries** at controller level
- Confluence service may retry network failures internally (up to 3 attempts)
- Client should implement retry logic for transient failures (5xx errors)

## Performance Characteristics

### Expected Response Times

| Scenario                                       | Target | Typical |
| ---------------------------------------------- | ------ | ------- |
| Small document (<20 sections)                  | < 5s   | 2-3s    |
| Medium document (20-50 sections)               | < 10s  | 5-7s    |
| Large document (50+ sections, 100+ RBAC rules) | < 15s  | 10-12s  |

### Bottlenecks

1. **ADF Transformation**: O(n) complexity for table generation - scales linearly with data size
2. **Confluence API**: Network latency + Confluence processing time (5-10s for large documents)
3. **JSON Serialization**: Minimal overhead (<100ms for largest documents)

## Security Considerations

### Authentication

- Endpoint follows existing API authentication patterns
- Confluence credentials managed by `ConfluenceService` (environment variables)
- No user credentials exposed in responses

### Authorization

- User must have permission to read technical requirements (enforced by storage service)
- Confluence page must exist and be writable by configured Confluence user
- No page creation - prevents unauthorized page proliferation

### Data Validation

- UUID format validated by NestJS param decorator
- Confluence URL format validated by regex
- ADF structure validated by `ADFValidator` before API call

## Testing

### Unit Tests

```typescript
describe('TechnicalRequirementsController', () => {
  it('should return success when publish succeeds', async () => {
    // Mock publisher service
    const result = await controller.publishToConfluence('valid-uuid');
    expect(result.success).toBe(true);
    expect(result.pageUrl).toBeDefined();
  });

  it('should return error when document not found', async () => {
    // Mock storage to return null
    const result = await controller.publishToConfluence('invalid-uuid');
    expect(result.success).toBe(false);
    expect(result.error).toContain('not found');
  });
});
```

### Integration Tests

```typescript
describe('Technical Requirements Publishing (Integration)', () => {
  it('should publish document to Confluence end-to-end', async () => {
    // 1. Create test document with valid confluencePageUrl
    // 2. Call POST /api/technical-requirements/:id/publish-to-confluence
    // 3. Verify 200 response with success=true
    // 4. Verify Confluence API was called with correct ADF payload
  });
});
```

### E2E Tests (Playwright)

```typescript
test('publish technical requirements via API', async ({ request }) => {
  // Setup: Create document, set Confluence URL
  const response = await request.post(
    `/api/technical-requirements/${docId}/publish-to-confluence`
  );
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.success).toBe(true);
  expect(body.pageUrl).toMatch(/\/pages\/\d+/);
});
```

## Dependencies

### Internal Dependencies

- `TechnicalRequirementsStorageService` - Document retrieval
- `TechnicalRequirementsToADFMapper` - ADF transformation
- `ConfluenceService` from `@product-initiatives-api/confluence-client` - API client

### External Dependencies

- **Confluence Cloud API** - Page update endpoint
  - Endpoint: `PUT /rest/api/content/{id}`
  - Representation: `atlas_doc_format`
  - Authentication: Basic auth or API token (configured via env vars)

## Example Usage

### cURL

```bash
# Successful publish
curl -X POST http://localhost:3000/api/technical-requirements/550e8400-e29b-41d4-a716-446655440000/publish-to-confluence

# Response
{
  "success": true,
  "pageUrl": "https://confluence.example.com/pages/123456"
}
```

### TypeScript Client

```typescript
async function publishTechnicalRequirements(
  id: string
): Promise<PublishResult> {
  const response = await fetch(
    `http://localhost:3000/api/technical-requirements/${id}/publish-to-confluence`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
  return response.json();
}

// Usage
const result = await publishTechnicalRequirements(
  '550e8400-e29b-41d4-a716-446655440000'
);
if (result.success) {
  console.log(`Published to: ${result.pageUrl}`);
} else {
  console.error(`Publish failed: ${result.error}`);
}
```

## Migration Path

### Existing Resources

This endpoint follows the same pattern as:

- `POST /api/initiative-releases/:id/publish-to-confluence`
- `POST /api/product-requirements/:id/publish-to-confluence`

### Consistency

- Response format identical across all publish endpoints
- Error handling patterns consistent
- Service architecture mirrors existing publishers

## Monitoring

### Recommended Metrics

- **Publish success rate**: Track `success=true` vs `success=false` responses
- **Response time distribution**: P50, P95, P99 for publish operations
- **Confluence API errors**: Count 502 responses by error type
- **ADF validation failures**: Track invalid document structures

### Logging

```typescript
// Success log
logger.log(`Successfully published technical requirements ${id} to ${pageUrl}`);

// Error log
logger.error(
  `Failed to publish technical requirements ${id}: ${error.message}`
);
```

## Future Enhancements

1. **Batch Publishing**: Support publishing multiple documents in one request
2. **Async Publishing**: Return immediately and provide status endpoint for long-running publishes
3. **Preview Mode**: Generate ADF without publishing (validation only)
4. **Diff Detection**: Only publish if document changed since last publish
5. **Webhook Notifications**: Trigger events when publish completes
