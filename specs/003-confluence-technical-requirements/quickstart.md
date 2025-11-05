# Quickstart: Technical Requirements Confluence Publishing

## Overview

This feature enables publishing technical requirements documents to Confluence through the MCP server. Technical leads can transform detailed technical specifications (stored as JSON) into beautifully formatted Confluence pages with ADF (Atlassian Document Format), making complex technical specifications accessible to engineering teams and stakeholders.

The publish workflow handles complex table structures (RBAC rules, workflow definitions, decision tables), code blocks, and hierarchical content organization automatically.

## Prerequisites

- Technical requirements document created via MCP or API (contains complete technical specification data)
- Confluence page created manually in your workspace
- Confluence page URL obtained and set on the document via the update tool

## Usage

### Step 1: Create a Technical Requirements Document

Using the MCP tool in Claude Desktop or via direct API call:

**Via MCP Tool**:

```
Use create_technical_requirements tool with complete document data
```

**Example payload** (minimal required fields):

```json
{
  "id": "doc-123e4567-e89b-12d3-a456-426614174000",
  "metadata": {
    "feature": "User Authentication System",
    "purpose": "Implement OAuth2-based authentication with FHIR compliance",
    "status": "In Progress",
    "targetRelease": "Q4 2025",
    "technicalLead": "jane.smith@example.com"
  },
  "problemSolutionContext": {
    "problemStatement": "Current basic auth does not meet HIPAA compliance requirements",
    "proposedSolution": "Implement OAuth2 with PKCE flow and federated identity"
  },
  "securityAuthentication": {
    "authenticationMethods": ["OAuth2 with PKCE"],
    "oauth2Config": {
      "scopes": [
        {
          "scope": "user:read",
          "purpose": "Read user profile",
          "userRoles": ["Patient", "Provider"]
        }
      ]
    }
  }
}
```

### Step 2: Set Confluence Page URL

Before publishing, the document must have a valid Confluence page URL set.

Using the update tool:

```
Use update_technical_requirements tool to set confluencePageUrl field
```

**Example request**:

```json
{
  "id": "doc-123e4567-e89b-12d3-a456-426614174000",
  "updates": {
    "confluencePageUrl": "https://confluence.example.com/pages/123456"
  }
}
```

**Confluence URL Format**: The URL must follow this pattern:

- `https://your-workspace.atlassian.net/wiki/spaces/SPACE/pages/PAGE_ID`
- Or the short form: `https://your-workspace.atlassian.net/pages/PAGE_ID`

The page ID is extracted from the URL (the numeric ID at the end).

### Step 3: Publish to Confluence

Once the document is created and the Confluence page URL is set, publish the document.

Using the publish tool:

```
Use technical_requirements_publish tool with the document ID
```

**Example request**:

```json
{
  "id": "doc-123e4567-e89b-12d3-a456-426614174000"
}
```

**Expected success response**:

```json
{
  "success": true,
  "pageUrl": "https://confluence.example.com/pages/123456",
  "message": "Technical requirements published successfully"
}
```

**Expected error response**:

```json
{
  "success": false,
  "error": "Confluence page URL is required"
}
```

## Common Workflows

### Complete Workflow: Create → Set URL → Publish

```
1. Create technical requirements document with full specification
2. Copy Confluence page URL from your Confluence workspace
3. Update document with confluencePageUrl field
4. Publish to Confluence
5. View published document in Confluence with formatted tables, sections, and proper hierarchy
```

### Update Existing Document

```
1. Update the technical requirements document via update tool
   - Modify specifications, add new sections, update tables
2. Republish using the same ID and Confluence page URL
   - The Confluence page content is updated while maintaining the page URL
```

## What Gets Published

The Confluence page will include these sections (populated based on document content):

### Core Structure

- **Metadata**: Feature name, purpose, status, target release, team assignments
- **Assumptions**: Key assumptions underlying the technical design
- **Problem & Solution**: Problem statement and proposed solution approach
- **Security & Authentication**: Auth methods, OAuth2 config, RBAC rules, scopes
- **Service Dependencies**: Internal services, external integrations
- **Healthcare Standards**: FHIR compliance, healthcare-specific requirements
- **Workflow Orchestration**: Workflow definitions with steps and decision tables
- **Events & Notifications**: Event specifications and notification flows
- **UI Technical Requirements**: UI-specific technical constraints
- **Performance & Scale**: Performance targets, load projections
- **Testing & Quality**: Test scenarios, quality requirements
- **Risks & Mitigations**: Technical risks and mitigation strategies
- **Open Questions**: Unresolved technical questions

### Complex Data Rendering

The mapper automatically formats complex structures:

- **RBAC Tables**: Role, control name, resource, access level, context restrictions, required scope
- **OAuth2 Scopes Table**: Scope, purpose, user roles
- **Workflow Steps**: Action, actor, input/output, error handling
- **Decision Tables**: Inputs, outputs, and decision rules
- **Service Dependencies**: Service name, type, dependency type, communication protocol
- **Performance Tables**: Target metric, target value, load projection

## Development Guide

### Understanding the Architecture

The publish workflow consists of three main components:

1. **TechnicalRequirementsToADFMapper**

   - Location: `libs/confluence-client/src/lib/mappers/`
   - Responsibility: Transform technical requirements JSON into Atlassian Document Format
   - Pattern: Uses ADFBuilder for fluent document construction

2. **TechnicalRequirementsConfluencePublisherService**

   - Location: `apps/product-initiatives-api/src/technical-requirements/services/`
   - Responsibility: Orchestrate the publish workflow
   - Pattern: Service layer that combines mapper, storage, and Confluence API client

3. **MCP Tool**
   - Location: `product-initiatives-mcp/src/tools/technical-requirements.tools.ts`
   - Responsibility: Expose publish functionality to Claude Desktop
   - Pattern: Follows existing CRUD tool generation pattern

### Data Flow

```
MCP Tool Request (id)
  ↓
Load Document from Storage
  ↓
Validate Confluence URL
  ↓
Map to ADF Format
  ↓
Call Confluence API
  ↓
Return Success/Error Result
```

### Running Tests

**Unit tests for mapper** (tests each section mapping):

```bash
npx nx test product-initiatives-api --testFile=technical-requirements-to-adf.mapper.spec.ts
```

**Unit tests for publisher service** (tests validation and orchestration):

```bash
npx nx test product-initiatives-api --testFile=technical-requirements-confluence-publisher.service.spec.ts
```

**Integration tests** (tests end-to-end publish workflow):

```bash
npx nx test product-initiatives-api --testFile=technical-requirements-confluence-publisher.integration.spec.ts
```

**All affected tests**:

```bash
npx nx affected:test
```

### TDD Development Workflow

When implementing or extending the feature, follow this pattern:

1. **Write mapper tests** for each section builder method
   - Test metadata section mapping
   - Test security & authentication section mapping
   - Test service dependencies section mapping
   - Test complex table section mapping (RBAC, workflows, decisions)
2. **Implement mapper methods** one section at a time
   - Use ADFBuilder API for consistent ADF construction
   - Handle empty/optional sections by omitting them
   - Ensure proper heading hierarchy
3. **Write publisher service tests** for validation and orchestration
   - Test URL validation
   - Test error handling (missing URL, invalid format)
   - Test service integration with mapper and storage
4. **Write integration tests** for complete workflow
   - Create test document, set URL, publish, verify result
   - Test update and republish scenario
   - Test error scenarios

### Debugging Tips

**View generated ADF output**:

```typescript
const mapper = new TechnicalRequirementsToADFMapper();
const adf = mapper.mapToADF(document);
console.log(JSON.stringify(adf, null, 2));
```

**Validate ADF structure** (before sending to Confluence):

```typescript
const validator = new ADFValidator();
const result = validator.validate(adf);
if (!result.valid) {
  console.error('ADF validation errors:', result.errors);
}
```

**Test URL extraction**:

```typescript
const service = new TechnicalRequirementsConfluencePublisherService(
  confluenceService
);
const pageId = service.extractPageIdFromUrl(
  'https://example.atlassian.net/pages/123456'
);
console.log('Extracted page ID:', pageId);
```

**Check mapper output for specific sections**:

```typescript
const mapper = new TechnicalRequirementsToADFMapper();
const adf = mapper.mapToADF(document);

// Find specific section in ADF
const securitySection = adf.content.find(
  node =>
    node.type === 'heading' &&
    node.attrs?.level === 2 &&
    node.content?.[0]?.text?.includes('Security')
);
console.log('Security section:', securitySection);
```

## Common Issues & Solutions

### Issue: "Confluence page URL is required"

**Cause**: The `confluencePageUrl` field is not set on the document.

**Solution**:

1. Get the Confluence page URL from your Confluence workspace
2. Use the `update_technical_requirements` tool to set the field:

```json
{
  "id": "your-doc-id",
  "updates": {
    "confluencePageUrl": "https://your-workspace.atlassian.net/pages/123456"
  }
}
```

### Issue: "Invalid Confluence page URL format"

**Cause**: The URL doesn't contain a valid page ID.

**Solution**:

- Ensure the URL contains `/pages/{pageId}` pattern
- Example valid URLs:
  - `https://workspace.atlassian.net/wiki/spaces/SPACE/pages/123456`
  - `https://workspace.atlassian.net/pages/123456`
- If copying from browser, use the address bar URL (not the "Share" link)

### Issue: "Confluence API authentication failed"

**Cause**: Missing or invalid Confluence API credentials.

**Solution**:

1. Verify Confluence API token is set in environment variables
2. Check token has permissions to update pages
3. Verify page ID is correct and accessible by your account

### Issue: "ADF validation error" during development

**Cause**: Generated ADF has structural issues.

**Solution**:

1. Check mapper logic for malformed nodes
2. Run ADF validator during development to catch issues early
3. Ensure all required node properties are set
4. Check table structure (tables must have rows, rows must have cells)

### Issue: Tables render with horizontal scroll

**Cause**: Too many columns or very wide column content.

**Solution**:

- Review column widths in table generation
- Consider splitting large tables (e.g., separate RBAC table into role-focused and permission-focused)
- Limit column width in ADF builder
- Use inline code formatting for long technical terms

### Issue: Document has empty sections after publishing

**Cause**: Optional sections with no data are still being rendered.

**Solution**:

- The mapper should skip optional sections with no data
- Check mapper logic to ensure conditional rendering:

```typescript
// Only render if data exists
if (document.securityAuthentication?.oauth2Config?.scopes?.length > 0) {
  // Build OAuth2 scopes section
}
```

## Examples

### Minimal Document Example

Create a document with only required fields:

```json
{
  "id": "doc-minimal",
  "metadata": {
    "feature": "Payment Processing",
    "purpose": "Handle payment transactions securely"
  },
  "problemSolutionContext": {
    "problemStatement": "Need to process payments securely",
    "proposedSolution": "Integrate with Stripe API"
  }
}
```

After publishing, the Confluence page will have only these sections:

- Metadata (feature, purpose)
- Problem & Solution (problem and solution text)

### Complex Document Example

A complete document with all optional sections populated:

```json
{
  "id": "doc-complex",
  "metadata": {
    "feature": "User Authentication System",
    "purpose": "HIPAA-compliant authentication",
    "status": "In Progress",
    "targetRelease": "Q4 2025",
    "technicalLead": "jane.smith@example.com",
    "productManager": "john.doe@example.com"
  },
  "assumptions": [
    "FHIR R4 compatibility is required",
    "PostgreSQL 14+ will be used for persistence",
    "OAuth2 provider will be available 99.9% uptime"
  ],
  "problemSolutionContext": {
    "problemStatement": "Current basic auth doesn't meet HIPAA requirements",
    "proposedSolution": "OAuth2 with PKCE flow"
  },
  "securityAuthentication": {
    "authenticationMethods": ["OAuth2 PKCE", "JWT Bearer tokens"],
    "oauth2Config": {
      "scopes": [
        {
          "scope": "patient:read",
          "purpose": "Read patient records",
          "userRoles": ["Provider"]
        },
        {
          "scope": "patient:write",
          "purpose": "Write patient records",
          "userRoles": ["Provider"]
        }
      ]
    },
    "rbacRules": [
      {
        "role": "Provider",
        "controlName": "patient.read",
        "resource": "Patient",
        "accessLevel": "READ",
        "contextRestrictions": "own-organization",
        "requiredScope": "patient:read"
      }
    ]
  },
  "serviceDependencies": {
    "internalServices": [
      {
        "serviceName": "user-service",
        "dependencyType": "required",
        "communicationProtocol": "HTTPS REST"
      }
    ],
    "externalIntegrations": [
      {
        "serviceName": "Stripe",
        "dependencyType": "required",
        "purpose": "Payment processing"
      }
    ]
  },
  "workflowOrchestration": {
    "workflowDefinitions": [
      {
        "name": "User Registration",
        "workflowType": "BPMN",
        "steps": [
          {
            "stepName": "Verify Email",
            "actor": "System",
            "inputData": "email",
            "outputData": "verification-token"
          }
        ]
      }
    ]
  },
  "testingQuality": {
    "testScenarios": [
      {
        "scenarioName": "Valid Login",
        "givenCondition": "User has valid credentials",
        "whenAction": "User submits login form",
        "thenResult": "User receives JWT token"
      }
    ]
  }
}
```

After publishing, the Confluence page will include:

- All sections with comprehensive tables and formatted content
- RBAC table with role, control, resource, access level, context, and scope columns
- Workflow steps with clear sequence and actor identification
- Test scenarios with given/when/then structure
- Multiple complex data structures all properly formatted

### Update and Republish Example

Update the document with new information:

```json
{
  "id": "doc-123e4567-e89b-12d3-a456-426614174000",
  "updates": {
    "testingQuality": {
      "testScenarios": [
        {
          "scenarioName": "Valid Login",
          "givenCondition": "User has valid credentials",
          "whenAction": "User submits login form",
          "thenResult": "User receives JWT token with 1 hour expiry"
        },
        {
          "scenarioName": "Invalid Password",
          "givenCondition": "User enters wrong password",
          "whenAction": "User submits login form",
          "thenResult": "User sees error message and can retry"
        }
      ]
    }
  }
}
```

Then republish with the same document ID and Confluence page URL. The page will be updated with the new test scenarios while maintaining all other content and the page URL.

## Architecture Overview

### Component Responsibilities

**TechnicalRequirementsToADFMapper**

- Takes a technical requirements document (JSON) as input
- Builds sections using ADFBuilder API (heading, paragraph, table, etc.)
- Returns a complete ADF document
- Handles optional sections (only includes sections with data)
- Formats complex structures (tables with multiple columns, nested panels)

**TechnicalRequirementsConfluencePublisherService**

- Validates document and Confluence URL
- Loads document from storage
- Calls mapper to generate ADF
- Calls Confluence API to update page
- Handles errors and returns result to caller

**MCP Tool Interface**

- Receives publish request with document ID
- Calls publisher service
- Returns success/error result to Claude Desktop

### Design Patterns Used

- **Mapper Pattern**: Transform one data model to another (Technical Requirements → ADF)
- **Service Layer**: Separate business logic from transport (NestJS service)
- **Builder Pattern**: Fluent API for constructing complex ADF documents
- **Composition**: Publisher composes mapper and storage services

## References

- [Feature Specification](./spec.md) - Complete requirements and acceptance criteria
- [Implementation Plan](./plan.md) - Technical design and phase breakdown
- [Research: ADF Patterns](./research.md) - Analysis of ADF patterns for complex structures
- [Constitution: Confluence Publishing](../../.specify/memory/constitution.md#vii-confluence-publishing-with-adf) - Publishing guidelines and patterns
- [Confluence ADF Documentation](https://developer.atlassian.com/cloud/jira/platform/apis/document/adf/) - Official Atlassian Document Format reference
- [ADFBuilder Source](../../libs/confluence-client/src/lib/adf/builder.ts) - Fluent API for building ADF documents
