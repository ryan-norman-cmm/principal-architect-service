# Research: Publish Initiative Releases to Confluence

**Branch**: `002-confluence-releases` | **Date**: 2025-11-05

## Overview

This document captures research findings and technical decisions for implementing Confluence publishing of initiative releases using ADF (Atlassian Document Format).

## Key Research Areas

### 1. ADF Document Structure for Initiative Releases

**Decision**: Use a three-section document structure with emphasis on the summary table for scannability

**Structure**:

```
1. Initiative Overview (H1)
   - Metadata panel (info panel with key details)
   - Brief description paragraph

2. Release Overview (H1)
   - Summary Table (7-column table with all releases)
   - Key Insights (nested sections with panels)

3. Detailed Releases (H1)
   - One H2 section per release
   - Consistent field layout within each release
```

**Rationale**:

- The summary table at the top addresses the user input requirement to "make this easy to publish when used with an MCP client like Claude desktop"
- Stakeholders can scan the table and jump to detailed releases using Confluence's table of contents
- Matches the JSON schema structure (metadata → release_overview → releases array)
- Follows the product-requirements pattern of metadata first, then details

**Alternatives Considered**:

- Flat list of releases without summary table: Rejected because it doesn't support quick scanning (violates SC-002: "identify top 3 priorities in under 30 seconds")
- Summary table at the end: Rejected because users need overview before diving into details
- Multiple tables (one per category - MVP, CONDITIONAL, DEFER): Rejected because it fragments the view and makes sequencing harder to understand

### 2. Table Formatting Best Practices for Large Documents

**Decision**: Use sticky headers and column width optimization for tables with 50+ rows

**Implementation Details**:

- Summary table columns:

  - Release ID: 10% width (e.g., "REL-001")
  - Name: 20% width (max 100 chars, truncate if needed)
  - Sequence: 8% width (numeric)
  - Priority: 10% width (0.0-10.0)
  - User Capability: 25% width (one-sentence value)
  - Category: 12% width (MVP/CONDITIONAL/DEFER with color coding)
  - Dependencies: 15% width (brief summary)

- Table headers use `tableHeader: true` in ADF
- Rows alternate between default and subtle background (using ADF table row properties)
- For documents with 50+ releases, add a warning panel at the top suggesting users filter or break into separate pages

**Rationale**:

- Column widths optimized for readability based on data size
- Sticky headers (native Confluence behavior with `tableHeader: true`) enable scrolling through long tables
- Addresses edge case: "What happens when an initiative release has over 50 detailed releases?"

**Alternatives Considered**:

- Pagination in the ADF document: Rejected because Confluence doesn't support native pagination within a single page
- Collapse/expand sections: Rejected because ADF doesn't support interactive widgets
- Split into multiple Confluence pages: Rejected because it violates the single-page-per-release requirement (adds complexity)

### 3. Mapper Location Decision

**Decision**: Place mapper in `apps/product-initiatives-api/src/initiative-releases/mappers/` (co-located with feature)

**File**: `apps/product-initiatives-api/src/initiative-releases/mappers/initiative-releases-to-adf.mapper.ts`

**Rationale**:

- Matches the product-requirements-to-adf.mapper.ts pattern (established precedent)
- Initiative release structure is unique to this feature (not reused elsewhere)
- Allows feature-specific customization without affecting other mappers
- Keeps the `@product-initiatives-api/confluence-client` library focused on generic ADF utilities

**Alternatives Considered**:

- Place in `libs/confluence-client/src/lib/mappers/`: Rejected because it would couple the shared library to a specific resource type
- Create a separate `@product-initiatives-api/initiative-releases-mappers` library: Rejected as over-engineering for a single mapper class

### 4. Handling Optional Fields in ADF

**Decision**: Use conditional rendering - omit sections entirely when data is missing rather than showing "N/A" or empty placeholders

**Implementation Pattern**:

```typescript
// Good: Only render if data exists
if (release.scoring_breakdown) {
  builder.heading(3, 'Scoring Breakdown');
  // ... render table
}

// Bad: Always render with placeholder
builder.heading(3, 'Scoring Breakdown');
if (release.scoring_breakdown) {
  // ... render table
} else {
  builder.paragraph('Not specified');
}
```

**Rationale**:

- Keeps documents clean and focused on actual data
- Aligns with FR-013: "System MUST handle empty or minimal data gracefully by omitting optional sections"
- Reduces visual clutter in Confluence
- Users expect to see only populated information, not empty scaffolding

**Alternatives Considered**:

- Always show section headings with "Not applicable": Rejected because it adds noise
- Use collapsed panels for optional sections: Rejected because ADF doesn't support collapse/expand

### 5. Array Rendering Strategy

**Decision**: Use bullet lists for simple arrays, tables for complex objects

**Rendering Rules**:

- `user_capabilities` (array of strings) → Bullet list
- `excluded_capabilities` (array of objects with capability/reason/deferred_to) → Table with 3 columns
- `metrics` (array of objects) → Table with columns: Metric, Target, Frequency
- `prerequisite_releases` (array of strings) → Bullet list
- `blocking_items` (array of objects) → Table with columns: Item, Owner, Impact

**Rationale**:

- Simple data (strings, numbers) are more readable as lists
- Complex objects with multiple fields benefit from tabular structure
- Matches Confluence UI conventions for displaying structured data

**Alternatives Considered**:

- Always use tables: Rejected because it over-formats simple lists
- Always use bullet lists: Rejected because complex objects lose structure

### 6. Status and Category Color Coding

**Decision**: Use ADF status badges for Category field in summary table and detailed releases

**Color Mapping**:

- MVP → `status({ text: 'MVP', color: 'green' })`
- CONDITIONAL → `status({ text: 'CONDITIONAL', color: 'yellow' })`
- DEFER → `status({ text: 'DEFER', color: 'grey' })`

**Rationale**:

- Visual differentiation helps stakeholders quickly identify release priorities
- ADF status badges are semantic and render consistently across Confluence themes
- Color choices follow common conventions (green = go, yellow = conditional, grey = defer)

**Alternatives Considered**:

- Bold/italic text only: Rejected because it's less visually distinct
- Custom colored text: Rejected because ADF doesn't support arbitrary text colors
- Emojis (🟢🟡⚪): Rejected because they don't align with professional documentation style

### 7. Performance Optimization for Large Documents

**Decision**: Use streaming ADF generation and validate only once at the end

**Implementation**:

```typescript
const builder = new ADFBuilder();

// Build document section by section (streaming approach)
this.buildMetadataSection(builder, release);
this.buildReleaseOverview(builder, release);

// Stream through releases array without collecting in memory
for (const rel of release.releases) {
  this.buildDetailedRelease(builder, rel);
}

const doc = builder.build();

// Validate only once at the end
const result = this.validator.validate(doc);
```

**Rationale**:

- Avoids holding entire document in memory during construction
- Validation at the end ensures the complete document is valid before sending to Confluence
- Meets performance goal: <15 seconds for 50+ releases

**Alternatives Considered**:

- Validate each section individually: Rejected because it adds overhead and ADF validation is holistic
- Pre-calculate document size and reject if too large: Rejected because Confluence handles large pages well (up to 100MB content)

### 8. Error Handling Strategy

**Decision**: Use typed error results and fail fast on validation errors

**Error Types**:

1. **Validation Errors** (400): Missing `confluencePageUrl`, invalid page URL format
2. **Not Found Errors** (404): Initiative release ID not found, Confluence page deleted
3. **ADF Generation Errors** (500): Invalid ADF structure, validation failures
4. **Confluence API Errors** (502/503): Network failures, authentication issues

**Return Type**:

```typescript
interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}
```

**Rationale**:

- Matches the product-requirements publisher pattern (consistency)
- Provides clear error messages for debugging
- Distinguishes user errors (400) from system errors (500)

**Alternatives Considered**:

- Throw exceptions and let NestJS handle them: Rejected because we want more control over error messages
- Return HTTP response codes directly: Rejected because the service layer shouldn't know about HTTP

## Technology Stack Decisions

### Primary Libraries

- **ADF Generation**: `@product-initiatives-api/confluence-client` (ADFBuilder, ADFValidator)
- **HTTP Client**: Axios (via ConfluenceService)
- **Schema Validation**: JSON Schema (initiative-releases.schema.json)
- **Type Safety**: TypeScript interfaces from `@product-initiatives-api/initiative-releases-models`

### Testing Approach

- **Unit Tests**: Mock the file storage and Confluence service, test mapper in isolation
- **Integration Tests**: Test the full publisher service with real file storage, mocked Confluence API
- **E2E Tests**: Test the MCP tool → API → Confluence flow with real API server, mocked Confluence responses

## Open Questions Resolved

1. **Q**: Should we support publishing without a `confluencePageUrl`?
   **A**: No - following the established pattern. Users must set URL via `update_initiative_releases` first. This keeps publishing logic simple and gives users explicit control over page organization.

2. **Q**: Should we auto-generate the Confluence page title from initiative name?
   **A**: No - FR-011 explicitly states "System MUST NOT modify the Confluence page title during publishing". Users manage titles in Confluence directly.

3. **Q**: How do we handle releases with circular dependencies?
   **A**: Document as edge case, but don't validate in the mapper. The ADF document will reflect the data as-is, and stakeholders can identify circular dependencies visually in the table/detailed sections.

4. **Q**: Should we add a table of contents?
   **A**: No - Confluence automatically generates a table of contents from heading structure. We just need to use proper heading hierarchy (H1, H2, H3).

5. **Q**: What if Confluence page URL points to a page in a different space?
   **A**: Allow it - the page ID extraction works regardless of space. This gives users flexibility in organizing documentation.

## Implementation Checklist

- [ ] Create `InitiativeReleasesToADFMapper` with methods:
  - [ ] `buildMetadataSection()` - Initiative Overview with info panel
  - [ ] `buildReleaseOverviewSection()` - Summary table + key insights
  - [ ] `buildDetailedReleaseSection()` - Individual release details
  - [ ] `mapToADF()` - Main entry point with validation
- [ ] Create `InitiativeReleasesConfluencePublisherService` with methods:
  - [ ] `publish(id: string)` - Main publish method
  - [ ] `extractPageIdFromUrl(url: string)` - URL parsing helper
- [ ] Update `InitiativeReleasesController` - add POST `/:id/publish` endpoint
- [ ] Update `InitiativeReleasesModule` - register publisher service and mapper
- [ ] Update `product-initiatives-mcp/src/tools/initiative-releases.tools.ts`:
  - [ ] Add `publish_initiative_releases` tool definition
  - [ ] Add handler case in `handleInitiativeReleasesToolCall()`
- [ ] Write unit tests for mapper (test each build method)
- [ ] Write integration tests for publisher service
- [ ] Write E2E tests for MCP tool flow

## References

- Constitution Principle VII: Confluence Publishing with ADF
- Existing Pattern: `apps/product-initiatives-api/src/product-requirements/services/product-requirements-confluence-publisher.service.ts`
- Existing Mapper: `apps/product-initiatives-api/src/product-requirements/mappers/product-requirements-to-adf.mapper.ts`
- Schema: `libs/resource-schemas/src/lib/schemas/initiative-releases.schema.json`
- ADFBuilder API: `libs/confluence-client/src/lib/adf/builders.ts`
