# Research: ADR Option Updates

## Decision: RESTful Nested Resource Endpoint Pattern

**Selected Approach**: Use a new `PATCH /architecture-decision-records/:id/options/:optionIndex` endpoint

**Rationale**:

1. **RESTful Design**: Follows REST principles for nested resource updates - options are nested resources within an ADR
2. **URL Clarity**: The URL path clearly identifies both the parent resource (ADR) and the specific child resource (option at index)
3. **Backward Compatibility**: Does not interfere with the existing `PATCH /architecture-decision-records/:id` endpoint for top-level ADR updates
4. **Semantic Correctness**: PATCH verb semantics align with partial updates - client sends only the fields to modify
5. **Consistency**: Mirrors existing patterns in the codebase for PATCH operations with partial DTOs using `@IsOptional()`
6. **MCP Integration**: Can be easily exposed through the MCP server as a dedicated tool while maintaining the existing update tool for top-level attributes

## Alternatives Considered

### Alternative 1: Embed Option Index in Request Body

```typescript
PATCH /architecture-decision-records/:id
Body: {
  optionIndex: 2,
  optionUpdates: { title: "New Title" }
}
```

**Rejected Because**:

- Less RESTful - resource identifier should be in URL, not body
- Mixes top-level ADR updates with option-specific updates in same endpoint
- Harder to generate OpenAPI documentation with clear semantics
- Requires more complex controller logic to route between ADR updates and option updates

### Alternative 2: Full Array Replacement with Single Modified Item

```typescript
PATCH /architecture-decision-records/:id
Body: {
  options: [
    { optionIndex: 0, /* all fields required */ },
    { optionIndex: 1, /* all fields required */ },
    { optionIndex: 2, name: "Updated Option", /* all fields required */ }
  ]
}
```

**Rejected Because**:

- Inefficient - requires sending all option data even when updating one field
- Error-prone - risk of accidentally omitting required fields for unchanged options
- Poor developer experience - verbose API calls for simple updates
- Defeats the purpose of partial updates

### Alternative 3: Use Query Parameters for Option Index

```typescript
PATCH /architecture-decision-records/:id?optionIndex=2
Body: { title: "New Title" }
```

**Rejected Because**:

- Query parameters typically used for filtering/sorting, not resource identification
- Less discoverable in API documentation
- Harder to enforce required optionIndex parameter (query params are typically optional)
- Conflicts with REST best practices

## Implementation Notes

### Option Indexing Strategy

- Options array is **0-based indexed** (matching JavaScript/TypeScript array conventions)
- Option index is validated to be within bounds (0 to length-1)
- Index validation occurs before any update operations
- If an option's `optionIndex` property exists, we'll validate that URL param matches it (defensive check)

### Validation Strategy

- Create `UpdateADROptionDto` following same pattern as `UpdateADRDto`
- All fields are `@IsOptional()` to support partial updates
- Each provided field is validated according to existing rules from `CreateADRDto`/option validation
- Validation happens at DTO level (class-validator) AND service level (template compliance)

### Service Layer Approach

```typescript
async updateOption(
  adrId: string,
  optionIndex: number,
  dto: UpdateADROptionDto
): Promise<ArchitectureDecisionRecord> {
  const adr = await this.findOne(adrId);

  // Validate option index
  if (optionIndex < 0 || optionIndex >= adr.options.length) {
    throw new NotFoundException(`Option at index ${optionIndex} not found`);
  }

  // Apply partial update
  const updatedOption = { ...adr.options[optionIndex], ...dto };

  // Validate updated option meets template requirements
  this.validateOption(updatedOption, optionIndex);

  // Update the option in the array
  adr.options[optionIndex] = updatedOption;

  // Save and return
  return this.repository.save(adr);
}
```

### MCP Server Integration

Add new tool to `/product-initiatives-mcp/src/tools/adrs.tools.ts`:

```typescript
{
  name: 'update_architecture_decision_record_option',
  description: 'Update a single option within an ADR. Supports partial updates - provide only the fields you want to change.',
  inputSchema: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'The UUID of the ADR containing the option'
      },
      optionIndex: {
        type: 'number',
        description: 'The 0-based index of the option to update'
      },
      updates: {
        type: 'object',
        description: 'Partial option data - include only fields to update',
        properties: {
          name: { type: 'string' },
          overview: { type: 'string' },
          pros: { type: 'array', items: { type: 'string' } },
          cons: { type: 'array', items: { type: 'string' } },
          // ... other option fields
        }
      }
    },
    required: ['id', 'optionIndex', 'updates']
  }
}
```

## Testing Strategy

### Unit Tests

- Validate DTOs accept optional fields
- Validate service throws error for invalid option index
- Validate service preserves non-updated fields
- Validate service preserves other options

### Integration Tests

- Test updating single field (title only)
- Test updating multiple fields (title + overview + pros)
- Test updating rating scores only
- Test error cases (404 for invalid index, 400 for validation errors)
- Test that updatedAt timestamp changes on ADR

### Contract Tests

- Verify OpenAPI contract matches implementation
- Verify error response formats
- Verify successful response includes full ADR with updated option

## Migration Considerations

**No Breaking Changes**:

- This is a new endpoint, existing endpoints unchanged
- Existing MCP tools remain functional
- No database schema changes required (options array already exists)
- No data migration needed

**Deployment**:

- Can be deployed independently
- Feature flag not required (additive API change)
- Backward compatible with existing clients
