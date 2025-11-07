# Quickstart: Adding Diagrams to ADR Options

**Feature**: 001-adr-option-diagrams
**Date**: 2025-11-06
**Audience**: Architects using the ADR system

## Overview

This guide shows you how to add Mermaid diagrams to ADR options to visualize architectural decisions. Diagrams help stakeholders understand complex technical concepts quickly.

## When to Use Diagrams

✅ **Use diagrams when**:

- Showing system boundaries and external dependencies (system C4)
- Illustrating container/service relationships (container C4)
- Explaining component internal structure (component C4)
- Demonstrating interaction flows and sequences (sequence diagrams)
- Documenting process or workflow steps (workflow diagrams)

❌ **Don't use diagrams when**:

- The text description is sufficient
- The diagram would be trivial (< 3 nodes)
- The complexity overwhelms the insight (> 15 nodes)

## Basic Example

### Step 1: Write Your Mermaid Diagram

Create a simple Mermaid diagram showing your architecture:

```mermaid
graph TD
    A[User] -->|HTTP Request| B[API Gateway]
    B -->|Auth Check| C[Auth Service]
    B -->|Route| D[Business Logic]
    D -->|Query| E[Database]
```

### Step 2: Add Diagram to ADR Option

```typescript
{
  "optionIndex": 1,
  "name": "Microservices Architecture",
  "overview": "Decompose monolith into independent services",
  "diagrams": [
    {
      "title": "System Context - Microservices",
      "description": "High-level view of how users interact with microservices through the API gateway. Shows authentication flow and data persistence.",
      "diagramType": "system_c4",
      "mermaidSyntax": "graph TD\n    A[User] -->|HTTP Request| B[API Gateway]\n    B -->|Auth Check| C[Auth Service]\n    B -->|Route| D[Business Logic]\n    D -->|Query| E[Database]"
    }
  ],
  "keyBenefits": ["Scalability", "Independent deployment"],
  "keyRisks": ["Complexity", "Network overhead"]
}
```

### Step 3: Publish to Confluence

When you publish the ADR to Confluence, the diagram will render as:

**System Context - Microservices**

High-level view of how users interact with microservices through the API gateway. Shows authentication flow and data persistence.

[Mermaid diagram renders here]

## Diagram Types Guide

### System C4 (`system_c4`)

**Use for**: High-level architecture showing systems and external dependencies

**Example**:

```mermaid
graph TD
    User[End User] -->|HTTPS| WebApp[Web Application]
    WebApp -->|API Calls| Backend[Backend API]
    Backend -->|Query| DB[(Database)]
    Backend -->|Cache| Redis[(Redis Cache)]
    Backend -->|Authenticate| OAuth[OAuth Provider]
```

**When to use**: First diagram in an option to set context

---

### Container C4 (`container_c4`)

**Use for**: Showing containers (services, databases, apps) and their relationships

**Example**:

```mermaid
graph TD
    API[API Gateway] --> Auth[Auth Service]
    API --> Order[Order Service]
    API --> Payment[Payment Service]
    Order --> OrderDB[(Order DB)]
    Payment --> PaymentDB[(Payment DB)]
    Auth --> UserDB[(User DB)]
```

**When to use**: Explaining service decomposition and data ownership

---

### Component C4 (`component_c4`)

**Use for**: Internal structure of a service or component

**Example**:

```mermaid
graph TD
    Controller[Order Controller] --> Service[Order Service]
    Service --> Validator[Order Validator]
    Service --> Repo[Order Repository]
    Repo --> DB[(Database)]
    Service --> EventBus[Event Bus]
```

**When to use**: Diving into implementation details of a specific service

---

### Sequence (`sequence`)

**Use for**: Showing interactions over time

**Example**:

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Auth
    participant DB
    User->>API: POST /login
    API->>Auth: Validate Credentials
    Auth->>DB: Check User
    DB-->>Auth: User Found
    Auth-->>API: JWT Token
    API-->>User: 200 OK + Token
```

**When to use**: Explaining request/response flows, authentication, or complex interactions

---

### Workflow (`workflow`)

**Use for**: Business processes or operational workflows

**Example**:

```mermaid
graph TD
    Start[Order Received] --> Validate{Valid?}
    Validate -->|Yes| Process[Process Payment]
    Validate -->|No| Reject[Reject Order]
    Process --> Ship{Success?}
    Ship -->|Yes| Complete[Ship Order]
    Ship -->|No| Refund[Refund Customer]
```

**When to use**: Documenting business logic, decision trees, or state machines

## Multiple Diagrams Example

Show different perspectives on the same option:

```typescript
{
  "optionIndex": 2,
  "name": "Event-Driven Architecture",
  "overview": "Use message queues for async communication",
  "diagrams": [
    {
      "title": "System Context",
      "description": "Shows how services communicate via event bus",
      "diagramType": "system_c4",
      "mermaidSyntax": "graph TD\n    A[Service A] -->|Publish| B[Event Bus]\n    B -->|Subscribe| C[Service B]\n    B -->|Subscribe| D[Service C]"
    },
    {
      "title": "Order Processing Sequence",
      "description": "Detailed flow of order creation and fulfillment events",
      "diagramType": "sequence",
      "mermaidSyntax": "sequenceDiagram\n    participant Order\n    participant Bus\n    participant Inventory\n    Order->>Bus: OrderCreated\n    Bus->>Inventory: Process Event\n    Inventory->>Bus: InventoryReserved"
    }
  ],
  "keyBenefits": ["Decoupling", "Scalability"],
  "keyRisks": ["Complexity", "Eventual consistency"]
}
```

**Confluence Rendering**: These 2 diagrams will appear side-by-side in a 2-column layout.

## Adding Miro Links

Optionally link to Miro boards for editable/collaborative diagrams:

```typescript
{
  "title": "System Architecture",
  "description": "High-level system design with external dependencies",
  "diagramType": "system_c4",
  "mermaidSyntax": "graph TD\n    A-->B",
  "miroLink": "https://miro.com/app/board/abc123-def456"
}
```

**Confluence Rendering**:

```
#### System Architecture
High-level system design with external dependencies
[Mermaid diagram]
View in Miro →  [clickable link]
```

## Best Practices

### 1. Keep Diagrams Focused

- **Good**: 5-15 nodes showing key relationships
- **Bad**: 30+ nodes trying to show everything

### 2. Use Clear Labels

- **Good**: `[Payment Service]`, `[User Database]`
- **Bad**: `[PS]`, `[DB1]`

### 3. Match Diagram Type to Content

- **Good**: Use `sequence` for time-based interactions
- **Bad**: Use `system_c4` for time-based interactions

### 4. Write Descriptive Titles and Descriptions

- **Good Title**: "Container Diagram - Payment Processing Services"
- **Bad Title**: "Diagram 1"
- **Good Description**: "Shows how payment services interact with external payment gateways and internal fraud detection. Highlights data flow and security boundaries."
- **Bad Description**: "Services and databases"

### 5. Order Diagrams Logically

1. Start with system context (big picture)
2. Drill into containers/services
3. Show sequences or workflows
4. End with component details (if needed)

### 6. Limit to High-Value Diagrams

- Maximum 4 diagrams per option
- Only include diagrams that add insight beyond text
- Prefer fewer, clearer diagrams over many complex ones

## Common Mermaid Syntax

### Graph/Flowchart

```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
    C --> E[End]
    D --> E
```

### Sequence Diagram

```mermaid
sequenceDiagram
    participant A
    participant B
    A->>B: Request
    B-->>A: Response
    Note over A,B: Important note
```

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review
    Review --> Approved
    Review --> Rejected
    Approved --> [*]
```

## Validation Rules

Your diagrams must meet these requirements:

| Field          | Requirement                                                       | Error if violated                                    |
| -------------- | ----------------------------------------------------------------- | ---------------------------------------------------- |
| title          | 3-200 characters                                                  | "Diagram title must be at least 3 characters"        |
| description    | 10-2000 characters                                                | "Diagram description must be at least 10 characters" |
| diagramType    | One of: system_c4, container_c4, component_c4, sequence, workflow | "Invalid diagram type"                               |
| mermaidSyntax  | Non-empty, max 50,000 characters                                  | "Mermaid syntax cannot be empty"                     |
| miroLink       | Valid URL (if provided)                                           | "Miro link must be a valid URL"                      |
| diagrams array | Maximum 4 diagrams per option                                     | "Cannot add more than 4 diagrams per option"         |

## Troubleshooting

### Diagram doesn't render in Confluence

- **Check**: Is your Mermaid syntax valid? Test in [Mermaid Live Editor](https://mermaid.live/)
- **Check**: Did you specify the correct `diagramType`?
- **Check**: Is the diagram too large (> 50,000 characters)?

### Layout looks wrong in Confluence

- **Check**: Do you have an even number of diagrams? (pairs render in 2 columns)
- **Check**: Are your diagram titles and descriptions reasonable length?

### Validation error when saving

- **Check**: Are all required fields present (title, description, diagramType, mermaidSyntax)?
- **Check**: Is your Miro link a valid URL?
- **Check**: Do you have more than 4 diagrams?

## Complete Example

```typescript
{
  "title": "Choose API Architecture",
  "options": [
    {
      "optionIndex": 1,
      "name": "REST API with GraphQL Layer",
      "overview": "Implement REST APIs with GraphQL gateway for flexible queries",
      "diagrams": [
        {
          "title": "System Context - API Gateway",
          "description": "High-level view showing how clients interact with REST APIs through GraphQL gateway. Gateway handles query optimization and field selection.",
          "diagramType": "system_c4",
          "mermaidSyntax": "graph TD\n    Client[Mobile/Web Client] -->|GraphQL Query| Gateway[GraphQL Gateway]\n    Gateway -->|REST Calls| UserAPI[User Service API]\n    Gateway -->|REST Calls| OrderAPI[Order Service API]\n    UserAPI --> UserDB[(User DB)]\n    OrderAPI --> OrderDB[(Order DB)]",
          "miroLink": "https://miro.com/app/board/abc123"
        },
        {
          "title": "Query Resolution Sequence",
          "description": "Detailed sequence of how GraphQL resolves queries across multiple REST endpoints. Shows batching and caching behavior.",
          "diagramType": "sequence",
          "mermaidSyntax": "sequenceDiagram\n    participant Client\n    participant Gateway\n    participant UserAPI\n    participant OrderAPI\n    Client->>Gateway: GraphQL Query\n    Gateway->>UserAPI: GET /users/123\n    Gateway->>OrderAPI: GET /orders?userId=123\n    UserAPI-->>Gateway: User Data\n    OrderAPI-->>Gateway: Orders Data\n    Gateway-->>Client: Combined Response"
        },
        {
          "title": "GraphQL Gateway Components",
          "description": "Internal structure of GraphQL gateway showing resolver, schema, and caching layers.",
          "diagramType": "component_c4",
          "mermaidSyntax": "graph TD\n    Schema[GraphQL Schema] --> Resolver[Query Resolver]\n    Resolver --> Cache[Response Cache]\n    Resolver --> Batcher[Request Batcher]\n    Batcher --> REST[REST Client]\n    Cache --> REST"
        }
      ],
      "keyBenefits": [
        "Flexible queries reduce over-fetching",
        "Single endpoint for clients",
        "Strong typing with GraphQL schema"
      ],
      "keyRisks": [
        "Additional complexity in gateway",
        "Potential N+1 query issues",
        "Learning curve for team"
      ]
    }
  ]
}
```

**Confluence Result**:

- First 2 diagrams appear side-by-side (System Context + Sequence)
- Third diagram appears full-width below
- Each diagram has clickable Miro link
- Clear hierarchy with h4 titles

## Next Steps

1. **Review existing ADRs**: Identify options that would benefit from diagrams
2. **Start simple**: Add 1-2 diagrams to your most important options
3. **Test Mermaid syntax**: Use [Mermaid Live Editor](https://mermaid.live/) before adding
4. **Publish and verify**: Check Confluence rendering and layouts
5. **Iterate**: Gather feedback and refine diagrams based on stakeholder understanding

## Resources

- [Mermaid Documentation](https://mermaid.js.org/)
- [C4 Model](https://c4model.com/)
- [Mermaid Live Editor](https://mermaid.live/)
- [ADR JSON Schema](./contracts/adr-option-diagram.schema.json)
