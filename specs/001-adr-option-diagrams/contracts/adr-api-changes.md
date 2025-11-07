# ADR API Changes for Diagram Support

**Feature**: 001-adr-option-diagrams
**Date**: 2025-11-06
**Purpose**: Document API contract changes for diagram support in ADR options

## Overview

This feature extends the existing ADR REST API to support diagrams within options. No new endpoints are required; existing CRUD operations now accept and return diagram data.

## Affected Endpoints

### POST /api/architecture-decision-records

**Purpose**: Create new ADR with optional diagrams in options

**Request Changes**:

```typescript
// Before: options without diagrams
{
  "title": "Choose Authentication Method",
  "options": [
    {
      "optionIndex": 1,
      "name": "OAuth2",
      "overview": "Use OAuth2...",
      "keyBenefits": ["Standard", "Secure"],
      "keyRisks": ["Complex"]
    }
  ]
}

// After: options with optional diagrams
{
  "title": "Choose Authentication Method",
  "options": [
    {
      "optionIndex": 1,
      "name": "OAuth2",
      "overview": "Use OAuth2...",
      "diagrams": [
        {
          "title": "System Context",
          "description": "High-level auth flow",
          "diagramType": "system_c4",
          "mermaidSyntax": "graph TD\n  A-->B",
          "miroLink": "https://miro.com/app/board/123"
        }
      ],
      "keyBenefits": ["Standard", "Secure"],
      "keyRisks": ["Complex"]
    }
  ]
}
```

**Response Changes**:

- 201 Created: Returns full ADR including diagrams array in options
- 400 Bad Request: New validation errors for diagram fields

**Backward Compatibility**: ✅ Fully compatible. diagrams field is optional.

---

### GET /api/architecture-decision-records/:id

**Purpose**: Retrieve ADR with all diagram data

**Response Changes**:

```typescript
// Response now includes diagrams in options
{
  "id": "uuid",
  "title": "Choose Authentication Method",
  "options": [
    {
      "optionIndex": 1,
      "name": "OAuth2",
      "overview": "Use OAuth2...",
      "diagrams": [
        {
          "title": "System Context",
          "description": "High-level auth flow",
          "diagramType": "system_c4",
          "mermaidSyntax": "graph TD\n  A-->B",
          "miroLink": "https://miro.com/app/board/123"
        }
      ],
      "keyBenefits": ["Standard", "Secure"],
      "keyRisks": ["Complex"]
    }
  ],
  "createdAt": "2025-11-06T...",
  "updatedAt": "2025-11-06T..."
}
```

**Backward Compatibility**: ✅ Fully compatible. Existing ADRs return options without diagrams field.

---

### PATCH /api/architecture-decision-records/:id

**Purpose**: Update ADR, including adding/updating/removing diagrams

**Request Examples**:

**Add diagrams to existing option**:

```json
{
  "options": [
    {
      "optionIndex": 1,
      "diagrams": [
        {
          "title": "New Diagram",
          "description": "Visualization of approach",
          "diagramType": "sequence",
          "mermaidSyntax": "sequenceDiagram\n  A->>B: Request"
        }
      ]
    }
  ]
}
```

**Update diagram in option**:

```json
{
  "options": [
    {
      "optionIndex": 1,
      "diagrams": [
        {
          "title": "Updated Title",
          "description": "Updated description",
          "diagramType": "system_c4",
          "mermaidSyntax": "graph TD\n  A-->C"
        }
      ]
    }
  ]
}
```

**Remove diagrams from option**:

```json
{
  "options": [
    {
      "optionIndex": 1,
      "diagrams": []
    }
  ]
}
```

**Response Changes**:

- 200 OK: Returns updated ADR with modified diagrams
- 400 Bad Request: New validation errors for diagram updates

**Backward Compatibility**: ✅ Fully compatible. Partial updates work as expected.

---

### GET /api/architecture-decision-records

**Purpose**: List all ADRs

**Response Changes**:

- Returns ADRs with diagrams in options
- No pagination changes
- No filtering changes (diagrams not filterable in v1)

**Backward Compatibility**: ✅ Fully compatible.

---

### DELETE /api/architecture-decision-records/:id

**Purpose**: Delete ADR

**No Changes**: Diagrams are deleted with parent ADR (cascade)

**Backward Compatibility**: ✅ Fully compatible.

---

## Validation Error Responses

### New Validation Errors

```json
// Diagram title too short
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "options[0].diagrams[0].title",
      "message": "Diagram title must be at least 3 characters"
    }
  ]
}

// Invalid diagram type
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "options[0].diagrams[0].diagramType",
      "message": "Diagram type must be one of: system_c4, container_c4, component_c4, sequence, workflow"
    }
  ]
}

// Too many diagrams
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "options[0].diagrams",
      "message": "Cannot add more than 4 diagrams per option"
    }
  ]
}

// Empty Mermaid syntax
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "options[0].diagrams[0].mermaidSyntax",
      "message": "Mermaid syntax cannot be empty"
    }
  ]
}

// Invalid Miro link
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "options[0].diagrams[0].miroLink",
      "message": "Miro link must be a valid URL"
    }
  ]
}
```

## MCP Tool Changes

### architecture_decision_records_create Tool

**Schema Update**: Input schema now includes diagrams array in options

**Example MCP Request**:

```json
{
  "name": "architecture_decision_records_create",
  "arguments": {
    "title": "Choose Authentication Method",
    "options": [
      {
        "optionIndex": 1,
        "name": "OAuth2",
        "overview": "Use OAuth2...",
        "diagrams": [
          {
            "title": "System Context",
            "description": "High-level auth flow",
            "diagramType": "system_c4",
            "mermaidSyntax": "graph TD\n  A[User]-->B[Auth]"
          }
        ],
        "keyBenefits": ["Standard"],
        "keyRisks": ["Complex"]
      }
    ]
  }
}
```

**Backward Compatibility**: ✅ diagrams field is optional

---

### architecture_decision_records_update Tool

**Schema Update**: Input schema allows partial updates to diagrams

**Example MCP Request**:

```json
{
  "name": "architecture_decision_records_update",
  "arguments": {
    "id": "uuid",
    "updates": {
      "options": [
        {
          "optionIndex": 1,
          "diagrams": [
            {
              "title": "Updated Diagram",
              "description": "New visualization",
              "diagramType": "sequence",
              "mermaidSyntax": "sequenceDiagram\n  A->>B: Call"
            }
          ]
        }
      ]
    }
  }
}
```

**Backward Compatibility**: ✅ Partial updates work as expected

---

### architecture_decision_records_get Tool

**No Schema Changes**: Returns full ADR including diagrams

**Example MCP Response**:

```json
{
  "id": "uuid",
  "title": "Choose Authentication Method",
  "options": [
    {
      "optionIndex": 1,
      "name": "OAuth2",
      "diagrams": [
        {
          "title": "System Context",
          "description": "High-level auth flow",
          "diagramType": "system_c4",
          "mermaidSyntax": "graph TD\n  A-->B"
        }
      ],
      "keyBenefits": ["Standard"],
      "keyRisks": ["Complex"]
    }
  ]
}
```

---

### architecture_decision_records_list Tool

**No Schema Changes**: Returns all ADRs with diagrams included

---

## Confluence Publishing Changes

### POST /api/architecture-decision-records/:id/publish

**Purpose**: Publish ADR to Confluence with diagram rendering

**Behavior Changes**:

- Diagrams rendered using ADF code blocks with language="mermaid"
- 2-column layouts for diagram pairs (diagrams 1-2, 3-4)
- Full-width rendering for odd-numbered diagrams
- Miro links rendered as clickable "View in Miro →" links

**Request**: No changes
**Response**: No changes (still returns Confluence page URL)

**Example Confluence Rendering**:

```
Option 1: OAuth2
────────────────

[Two-column layout section]
┌────────────────────────────┬────────────────────────────┐
│ #### System Context        │ #### Container Diagram     │
│ High-level auth flow       │ Internal auth components   │
│ [Mermaid diagram renders]  │ [Mermaid diagram renders]  │
│ View in Miro →             │ View in Miro →             │
└────────────────────────────┴────────────────────────────┘

[Full-width third diagram]
#### Sequence Diagram
Detailed interaction flow
[Mermaid diagram renders]
View in Miro →
```

## Non-Breaking Changes Summary

✅ **All changes are backward compatible**:

- diagrams field is optional in all requests
- Existing ADRs without diagrams remain valid
- API responses include diagrams only when present
- No version increment required for API

## Migration Guide

### For API Consumers

**No migration required**. Existing code continues to work without changes.

**To use diagrams** (optional):

1. Add diagrams array to options when creating/updating ADRs
2. Each diagram requires: title, description, diagramType, mermaidSyntax
3. Optionally add miroLink for additional context

### For MCP Tool Users

**No migration required**. Existing tool calls work unchanged.

**To use diagrams** (optional):

1. Include diagrams array in options when calling architecture_decision_records_create
2. Use architecture_decision_records_update to add/modify diagrams

## Testing Checklist

- [ ] Create ADR with 0 diagrams (backward compatibility)
- [ ] Create ADR with 1 diagram (full width rendering)
- [ ] Create ADR with 2 diagrams (2-column layout)
- [ ] Create ADR with 3 diagrams (2-column + full width)
- [ ] Create ADR with 4 diagrams (2 sections of 2-column)
- [ ] Attempt to create ADR with 5 diagrams (should fail)
- [ ] Update diagram title/description/type
- [ ] Add Miro link to existing diagram
- [ ] Remove Miro link from diagram
- [ ] Delete all diagrams from option
- [ ] Publish ADR with diagrams to Confluence
- [ ] Verify Mermaid rendering in Confluence
- [ ] Verify 2-column layouts in Confluence
- [ ] Verify Miro links are clickable in Confluence
