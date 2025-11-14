# Quickstart Guide: ADR Option Updates

This guide shows how to update individual ADR options using the REST API and MCP server.

## Prerequisites

- ADR must exist with at least one option
- Know the ADR's UUID
- Know the option's index (0-based: first option = 0, second = 1, etc.)

## Quick Examples

### 1. Update Only the Option Title

**REST API (curl)**:

```bash
curl -X PATCH \
  http://localhost:3000/architecture-decision-records/550e8400-e29b-41d4-a716-446655440000/options/1 \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Cloud-Native Microservices"
  }'
```

**MCP Tool**:

```typescript
await mcp.callTool('update_architecture_decision_record_option', {
  id: '550e8400-e29b-41d4-a716-446655440000',
  optionIndex: 1,
  updates: {
    name: 'Cloud-Native Microservices',
  },
});
```

**Result**: Only the title of option 1 changes. All other attributes (overview, pros, cons, diagrams, etc.) remain unchanged.

---

### 2. Update Multiple Attributes at Once

**REST API (curl)**:

```bash
curl -X PATCH \
  http://localhost:3000/architecture-decision-records/550e8400-e29b-41d4-a716-446655440000/options/2 \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Event-Driven Architecture",
    "overview": "Adopt an event-driven architecture where services communicate asynchronously through message queues and event streams. This enables loose coupling and better fault tolerance.",
    "pros": [
      "Decoupled service communication",
      "Better fault tolerance",
      "Supports complex event processing"
    ],
    "cons": [
      "Increased operational complexity",
      "Distributed tracing challenges"
    ]
  }'
```

**MCP Tool**:

```typescript
await mcp.callTool('update_architecture_decision_record_option', {
  id: '550e8400-e29b-41d4-a716-446655440000',
  optionIndex: 2,
  updates: {
    name: 'Event-Driven Architecture',
    overview:
      'Adopt an event-driven architecture where services communicate asynchronously through message queues and event streams. This enables loose coupling and better fault tolerance.',
    pros: [
      'Decoupled service communication',
      'Better fault tolerance',
      'Supports complex event processing',
    ],
    cons: [
      'Increased operational complexity',
      'Distributed tracing challenges',
    ],
  },
});
```

**Result**: Title, overview, pros, and cons are updated for option 2. Other attributes (keyBenefits, keyRisks, diagrams, codeExamples) remain unchanged.

---

### 3. Update Rating Scores Only

When an ADR has evaluation criteria and options have been scored, you can update just the scores:

**Note**: Rating scores are stored in the ADR's `evaluationCriteria` object, NOT in the option itself. To update rating scores, use the main ADR update endpoint:

```bash
# First, get the current ADR to see the evaluation criteria structure
curl http://localhost:3000/architecture-decision-records/550e8400-e29b-41d4-a716-446655440000

# Update the evaluation criteria with new scores for option 1
curl -X PATCH \
  http://localhost:3000/architecture-decision-records/550e8400-e29b-41d4-a716-446655440000 \
  -H 'Content-Type: application/json' \
  -d '{
    "evaluationCriteria": {
      "Performance": {
        "weight": 30,
        "description": "System performance and latency",
        "options": {
          "1": {
            "score": 5,
            "rationale": "Sub-50ms p95 latency with horizontal scaling"
          }
        }
      },
      "Cost": {
        "weight": 25,
        "description": "Total cost of ownership",
        "options": {
          "1": {
            "score": 3,
            "rationale": "Higher infrastructure costs but better ROI long-term"
          }
        }
      }
    }
  }'
```

---

### 4. Update Diagrams

**REST API (curl)**:

```bash
curl -X PATCH \
  http://localhost:3000/architecture-decision-records/550e8400-e29b-41d4-a716-446655440000/options/0 \
  -H 'Content-Type: application/json' \
  -d '{
    "diagrams": [
      {
        "title": "System Context Diagram",
        "description": "Shows how the microservices architecture interacts with external systems through an API gateway",
        "diagramType": "system_c4",
        "mermaidSyntax": "graph TD\n  User[User]-->Gateway[API Gateway]\n  Gateway-->Auth[Auth Service]\n  Gateway-->Data[Data Service]\n  Gateway-->Notification[Notification Service]",
        "miroLink": "https://miro.com/app/board/abc123"
      },
      {
        "title": "Service Communication Flow",
        "description": "Sequence diagram showing how services communicate during a user authentication flow",
        "diagramType": "sequence",
        "mermaidSyntax": "sequenceDiagram\n  User->>Gateway: POST /auth/login\n  Gateway->>Auth: Validate credentials\n  Auth->>Database: Query user\n  Database-->>Auth: User data\n  Auth-->>Gateway: JWT token\n  Gateway-->>User: 200 OK with token"
      }
    ]
  }'
```

**MCP Tool**:

```typescript
await mcp.callTool('update_architecture_decision_record_option', {
  id: '550e8400-e29b-41d4-a716-446655440000',
  optionIndex: 0,
  updates: {
    diagrams: [
      {
        title: 'System Context Diagram',
        description:
          'Shows how the microservices architecture interacts with external systems through an API gateway',
        diagramType: 'system_c4',
        mermaidSyntax:
          'graph TD\n  User[User]-->Gateway[API Gateway]\n  Gateway-->Auth[Auth Service]\n  Gateway-->Data[Data Service]\n  Gateway-->Notification[Notification Service]',
        miroLink: 'https://miro.com/app/board/abc123',
      },
    ],
  },
});
```

---

### 5. Update Code Examples

**REST API (curl)**:

```bash
curl -X PATCH \
  http://localhost:3000/architecture-decision-records/550e8400-e29b-41d4-a716-446655440000/options/1 \
  -H 'Content-Type: application/json' \
  -d '{
    "codeExamples": [
      {
        "type": "group",
        "title": "Express.js Microservice Setup",
        "items": [
          {
            "type": "text",
            "content": "Basic Express server with health check endpoint:"
          },
          {
            "type": "code",
            "language": "typescript",
            "code": "import express from \"express\";\n\nconst app = express();\n\napp.get(\"/health\", (req, res) => {\n  res.json({ status: \"healthy\" });\n});\n\napp.listen(3000);"
          }
        ]
      }
    ]
  }'
```

---

## Code Examples from Implementation

### Controller (adrs.controller.ts)

```typescript
@Patch(':id/options/:optionIndex')
@UsePipes(new JsonSchemaValidationPipe())
async updateOption(
  @Param('id') id: string,
  @Param('optionIndex') optionIndex: string,
  @Body() dto: UpdateADROptionDto
): Promise<ArchitectureDecisionRecord> {
  const index = parseInt(optionIndex, 10);
  if (isNaN(index) || index < 0) {
    throw new BadRequestException('optionIndex must be a non-negative integer');
  }
  return this.service.updateOption(id, index, dto);
}
```

### Service (adrs.service.ts)

```typescript
async updateOption(
  adrId: string,
  optionIndex: number,
  dto: UpdateADROptionDto
): Promise<ArchitectureDecisionRecord> {
  const adr = await this.findOne(adrId);

  // Validate option index exists
  if (optionIndex < 0 || optionIndex >= adr.options.length) {
    throw new NotFoundException(
      `Option at index ${optionIndex} not found in ADR ${adr.adrId} (only ${adr.options.length} options exist)`
    );
  }

  // Apply partial update
  const currentOption = adr.options[optionIndex];
  const updatedOption = { ...currentOption, ...dto };

  // Validate updated option
  this.validateOption(updatedOption, optionIndex);

  // Update the option in array
  adr.options[optionIndex] = updatedOption;

  // Save and return
  return this.repository.save(adr);
}
```

### DTO (update-adr-option.dto.ts)

```typescript
export class UpdateADROptionDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(2000)
  overview?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  pros?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  cons?: string[];

  // ... other fields
}
```

### MCP Tool Handler (adrs.tools.ts)

```typescript
case 'update_architecture_decision_record_option': {
  const { id, optionIndex, updates } = args;

  if (typeof id !== 'string') {
    throw new Error('id must be a string');
  }
  if (typeof optionIndex !== 'number') {
    throw new Error('optionIndex must be a number');
  }
  if (!updates) {
    throw new Error('updates parameter is required');
  }

  const updateResponse = await apiClient.patch(
    `/architecture-decision-records/${id}/options/${optionIndex}`,
    updates
  );

  logger.info(`Updated option ${optionIndex} in ADR: ${id}`);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(updateResponse.data, null, 2),
      },
    ],
  };
}
```

### Unit Test (adrs.service.spec.ts)

```typescript
describe('updateOption', () => {
  it('should update only the specified fields of an option', async () => {
    const adr = createMockADR({
      options: [
        {
          optionIndex: 0,
          name: 'Original Name',
          overview: 'Original overview',
          pros: ['Pro 1'],
          cons: ['Con 1'],
          keyBenefits: ['Benefit 1'],
          keyRisks: ['Risk 1'],
        },
      ],
    });

    repository.findOne.mockResolvedValue(adr);
    repository.save.mockResolvedValue(adr);

    const updateDto: UpdateADROptionDto = {
      name: 'Updated Name',
      pros: ['New pro 1', 'New pro 2'],
    };

    const result = await service.updateOption(adr.id, 0, updateDto);

    expect(result.options[0].name).toBe('Updated Name');
    expect(result.options[0].pros).toEqual(['New pro 1', 'New pro 2']);
    // Verify unchanged fields
    expect(result.options[0].overview).toBe('Original overview');
    expect(result.options[0].cons).toEqual(['Con 1']);
    expect(result.options[0].keyBenefits).toEqual(['Benefit 1']);
  });

  it('should throw NotFoundException for invalid option index', async () => {
    const adr = createMockADR({ options: [{ optionIndex: 0 }] });
    repository.findOne.mockResolvedValue(adr);

    await expect(
      service.updateOption(adr.id, 5, { name: 'Test' })
    ).rejects.toThrow(NotFoundException);
  });

  it('should validate updated option meets template requirements', async () => {
    const adr = createMockADR({
      options: [{ optionIndex: 0, pros: ['Pro 1'], cons: ['Con 1'] }],
    });
    repository.findOne.mockResolvedValue(adr);

    const updateDto: UpdateADROptionDto = {
      name: 'AB', // Too short (min 3 characters)
    };

    await expect(service.updateOption(adr.id, 0, updateDto)).rejects.toThrow(
      BadRequestException
    );
  });
});
```

### Integration Test (adrs.integration.spec.ts)

```typescript
describe('PATCH /architecture-decision-records/:id/options/:optionIndex', () => {
  it('should update a single option field', async () => {
    const adr = await createTestADR({
      options: [
        { optionIndex: 0, name: 'Option A' },
        { optionIndex: 1, name: 'Option B' },
      ],
    });

    const response = await request(app.getHttpServer())
      .patch(`/architecture-decision-records/${adr.id}/options/1`)
      .send({ name: 'Updated Option B' })
      .expect(200);

    expect(response.body.options[1].name).toBe('Updated Option B');
    expect(response.body.options[0].name).toBe('Option A'); // Unchanged
  });

  it('should return 404 for invalid option index', async () => {
    const adr = await createTestADR({ options: [{ optionIndex: 0 }] });

    await request(app.getHttpServer())
      .patch(`/architecture-decision-records/${adr.id}/options/5`)
      .send({ name: 'Test' })
      .expect(404);
  });

  it('should return 400 for validation errors', async () => {
    const adr = await createTestADR({ options: [{ optionIndex: 0 }] });

    const response = await request(app.getHttpServer())
      .patch(`/architecture-decision-records/${adr.id}/options/0`)
      .send({ name: 'AB' }) // Too short
      .expect(400);

    expect(response.body.message).toContain('at least 3 characters');
  });
});
```

## Common Errors

### Option Not Found

```json
{
  "statusCode": 404,
  "message": "Option at index 3 not found in ADR ADR-2025-001 (only 2 options exist)",
  "error": "Not Found"
}
```

**Solution**: Check the option count. Remember: 0-based indexing (first option = 0).

### Validation Error

```json
{
  "statusCode": 400,
  "message": ["Option name must be at least 3 characters"],
  "error": "Bad Request"
}
```

**Solution**: Ensure all provided fields meet validation requirements.

### Template Compliance Error

```json
{
  "statusCode": 400,
  "message": "Option 0: at least one key benefit is required",
  "error": "Bad Request"
}
```

**Solution**: When updating array fields like keyBenefits, ensure you provide at least the minimum required items.

## Tips

1. **Option Indexing**: Always use 0-based indexing (first option = 0, second = 1, etc.)
2. **Partial Updates**: You only need to send the fields you want to change
3. **Array Fields**: When updating array fields (pros, cons, diagrams), you must provide the complete new array, not individual items
4. **Validation**: All fields are validated against the same rules as creation
5. **Timestamp**: The ADR's `updatedAt` field is automatically updated
6. **Response**: The full ADR is returned, so you can verify the update worked correctly

## Next Steps

- See `contracts/adr-option-update.yaml` for complete OpenAPI specification
- See `data-model.md` for detailed field validation rules
- See `research.md` for architectural decisions and alternatives considered
