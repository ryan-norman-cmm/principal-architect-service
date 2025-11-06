# REST API Contract: Technical Estimates Summary

**Feature**: Confluence Technical Estimates Summary
**Date**: 2025-11-06
**Version**: 1.0

## Endpoint

### Publish Estimates Summary

Publishes technical estimates summary to Confluence with intelligent rounding rules.

```
POST /api/technical-requirements/:id/publish-estimates-summary
```

**Description**: Aggregates component estimates from a technical requirements document, applies rounding rules, generates ADF, and publishes to Confluence.

---

## Request

### Path Parameters

| Parameter | Type          | Required | Description                                                                |
| --------- | ------------- | -------- | -------------------------------------------------------------------------- |
| `id`      | string (UUID) | Yes      | UUID of the technical requirements document containing component estimates |

### Headers

```
Content-Type: application/json
```

### Request Body

None - the endpoint uses component estimates embedded in the technical requirements document.

---

## Response

### Success Response (200 OK)

```json
{
  "success": true,
  "pageUrl": "https://confluence.example.com/pages/789012",
  "summary": {
    "componentCount": 15,
    "categories": 3,
    "grandTotal": {
      "precise": "4.6 months",
      "rounded": "5 months"
    }
  }
}
```

**Fields**:

- `success` (boolean): Always `true` for 200 responses
- `pageUrl` (string): Confluence page URL where summary was published
- `summary` (object): Quick summary statistics
  - `componentCount` (number): Total components included
  - `categories` (number): Number of categories with estimates
  - `grandTotal.precise` (string): Human-readable precise total
  - `grandTotal.rounded` (string): Human-readable rounded total

---

### Error Responses

#### 404 Not Found

Technical requirements document does not exist.

```json
{
  "success": false,
  "error": "Technical requirements document with ID 550e8400-e29b-41d4-a716-446655440000 not found",
  "statusCode": 404
}
```

#### 400 Bad Request

Missing required configuration or invalid data.

```json
{
  "success": false,
  "error": "Confluence summary page URL is required. Please configure it first via update_technical_requirements.",
  "statusCode": 400
}
```

**Common 400 scenarios**:

- Missing `confluenceSummaryPageUrl` in technical requirements
- No component estimates in document
- Invalid component estimates (negative values, missing required fields)

#### 422 Unprocessable Entity

Data validation failed.

```json
{
  "success": false,
  "error": "Validation failed: Component 'Login API' has invalid category 'BackEnd' (must be one of: Frontend, Backend, Infrastructure, Data, Testing, Integration)",
  "statusCode": 422,
  "validationErrors": [
    {
      "component": "Login API",
      "field": "category",
      "error": "Invalid category value"
    }
  ]
}
```

#### 500 Internal Server Error

Unexpected server error.

```json
{
  "success": false,
  "error": "Failed to publish: Confluence API returned 503 Service Unavailable",
  "statusCode": 500
}
```

**Common 500 scenarios**:

- Confluence API unavailable
- Network timeout
- ADF validation failed (internal error)
- Page ID extraction failed

---

## Examples

### Example 1: Successful Publish

**Request**:

```bash
curl -X POST \
  http://localhost:3000/api/technical-requirements/550e8400-e29b-41d4-a716-446655440000/publish-estimates-summary \
  -H 'Content-Type: application/json'
```

**Response** (200 OK):

```json
{
  "success": true,
  "pageUrl": "https://confluence.example.com/pages/789012",
  "summary": {
    "componentCount": 15,
    "categories": 3,
    "grandTotal": {
      "precise": "4.6 months",
      "rounded": "5 months"
    }
  }
}
```

---

### Example 2: Document Not Found

**Request**:

```bash
curl -X POST \
  http://localhost:3000/api/technical-requirements/00000000-0000-0000-0000-000000000000/publish-estimates-summary \
  -H 'Content-Type: application/json'
```

**Response** (404 Not Found):

```json
{
  "success": false,
  "error": "Technical requirements document with ID 00000000-0000-0000-0000-000000000000 not found",
  "statusCode": 404
}
```

---

### Example 3: Missing Configuration

**Request**:

```bash
curl -X POST \
  http://localhost:3000/api/technical-requirements/550e8400-e29b-41d4-a716-446655440000/publish-estimates-summary \
  -H 'Content-Type: application/json'
```

**Response** (400 Bad Request):

```json
{
  "success": false,
  "error": "Confluence summary page URL is required. Please configure it first via update_technical_requirements.",
  "statusCode": 400
}
```

---

## MCP Tool Contract

### Tool Definition

```typescript
{
  name: 'technical_estimates_summary_publish',
  description: 'Publish technical estimates summary to Confluence with intelligent rounding. Aggregates component estimates by category and applies duration-based rounding rules.',
  inputSchema: {
    type: 'object',
    required: ['technical_requirements_id'],
    properties: {
      technical_requirements_id: {
        type: 'string',
        format: 'uuid',
        description: 'UUID of the technical requirements document containing component estimates',
      },
    },
  },
}
```

### MCP Tool Usage

**Input**:

```json
{
  "technical_requirements_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Output** (Success):

```json
{
  "success": true,
  "page_url": "https://confluence.example.com/pages/789012",
  "component_count": 15,
  "categories": 3,
  "grand_total_precise": "4.6 months",
  "grand_total_rounded": "5 months"
}
```

**Output** (Error):

```json
{
  "success": false,
  "error": "Technical requirements document with ID 550e8400-e29b-41d4-a716-446655440000 not found"
}
```

---

## Implementation Notes

### Controller Method Signature

```typescript
@Post(':id/publish-estimates-summary')
async publishEstimatesSummary(
  @Param('id') id: string
): Promise<PublishEstimatesSummaryResponse> {
  // 1. Load technical requirements document
  // 2. Validate component estimates exist
  // 3. Aggregate estimates by category
  // 4. Apply rounding rules
  // 5. Generate ADF document
  // 6. Publish to Confluence
  // 7. Return result
}
```

### Service Orchestration

```typescript
// In TechnicalRequirementsController
const document = await this.storageService.findById(id);
if (!document) {
  throw new NotFoundException(
    `Technical requirements document with ID ${id} not found`
  );
}

if (
  !document.componentEstimates ||
  document.componentEstimates.components.length === 0
) {
  throw new BadRequestException('No component estimates found in document');
}

if (!document.confluenceSummaryPageUrl) {
  throw new BadRequestException(
    'Confluence summary page URL is required. Please configure it first.'
  );
}

// Aggregate and round
const summary = await this.aggregationService.aggregate(
  document.componentEstimates
);

// Transform to ADF
const adfDoc = this.summaryMapper.mapToADF(summary);

// Publish to Confluence
const pageId = this.extractPageId(document.confluenceSummaryPageUrl);
await this.confluenceService.updatePage(
  pageId,
  JSON.stringify(adfDoc),
  undefined,
  'atlas_doc_format'
);

return {
  success: true,
  pageUrl: document.confluenceSummaryPageUrl,
  summary: {
    componentCount: summary.componentCount,
    categories: summary.categories.length,
    grandTotal: {
      precise: summary.grandTotal.preciseTotal.displayString,
      rounded: summary.grandTotal.roundedTotal.displayString,
    },
  },
};
```

---

## Testing

### Unit Test

```typescript
describe('TechnicalRequirementsController.publishEstimatesSummary', () => {
  it('should publish estimates summary successfully', async () => {
    const mockDocument = createMockTechnicalRequirements({
      componentEstimates: {
        components: [
          { name: 'Login API', category: 'Backend', estimateInDays: 5 },
          { name: 'Dashboard UI', category: 'Frontend', estimateInDays: 10 },
        ],
      },
      confluenceSummaryPageUrl: 'https://confluence.example.com/pages/789012',
    });

    storageService.findById.mockResolvedValue(mockDocument);
    confluenceService.updatePage.mockResolvedValue(undefined);

    const result = await controller.publishEstimatesSummary(
      '550e8400-e29b-41d4-a716-446655440000'
    );

    expect(result.success).toBe(true);
    expect(result.pageUrl).toBe('https://confluence.example.com/pages/789012');
    expect(result.summary.componentCount).toBe(2);
  });
});
```

### Integration Test

```typescript
describe('POST /api/technical-requirements/:id/publish-estimates-summary', () => {
  it('should publish estimates summary to Confluence', async () => {
    const response = await request(app.getHttpServer())
      .post(
        `/api/technical-requirements/${mockDocumentId}/publish-estimates-summary`
      )
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.pageUrl).toContain('confluence.example.com');
  });
});
```

---

## Rate Limiting & Performance

- **Rate Limit**: None (controlled by NestJS global rate limiter if configured)
- **Expected Response Time**: 3-10 seconds (depends on Confluence API latency)
- **Timeout**: 30 seconds
- **Max Components**: 1000 per document (soft limit)
- **Concurrency**: Safe for concurrent requests (no shared state)

---

## Security

- **Authentication**: Inherits from NestJS authentication middleware (if configured)
- **Authorization**: Requires permission to read technical requirements document
- **Input Validation**: UUID format validated, document existence checked
- **Output Sanitization**: ADF validated before sending to Confluence
- **Error Messages**: Do not expose internal implementation details

---

## Versioning

**Current Version**: 1.0
**API Version**: v1 (implied by `/api/` prefix)
**Breaking Changes**: Will increment major version
**Deprecation Policy**: 6 months notice before removal
