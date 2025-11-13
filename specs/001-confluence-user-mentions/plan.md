# Implementation Plan: Confluence User Mention Linking

**Branch**: `001-confluence-user-mentions` | **Date**: 2025-11-13 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-confluence-user-mentions/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Enable clickable user mentions in Confluence when publishing ADRs by resolving @-mentions (e.g., "@john.doe") to Confluence account IDs and generating ADF mention nodes. Uses existing ConfluenceService and ADFBuilder infrastructure with fuzzy matching via Levenshtein distance for accurate user resolution. Falls back to plain text for unresolvable mentions.

## Technical Context

**Language/Version**: TypeScript 5.9+ with strict mode enabled
**Primary Dependencies**:

- NestJS 11+ (existing)
- @product-initiatives-api/confluence-client (existing - extends with user search)
- @product-initiatives-api/architecture-decision-records-models (existing)
- fastest-levenshtein (new - for fuzzy string matching)

**Storage**: In-memory cache for user account ID resolution (Map<string, string>)
**Testing**: Vitest for unit/integration tests, co-located with implementation
**Target Platform**: Node.js 18+ server, Confluence Cloud REST API v2
**Project Type**: NX monorepo library extension + ADR service enhancement
**Performance Goals**:

- < 3 seconds for ADR publishing with 10 mentions
- < 500ms per user resolution (with caching)
- 80%+ cache hit rate after initial resolutions

**Constraints**:

- Confluence API rate limits (must implement request throttling)
- Fuzzy matching threshold: Levenshtein distance ≤ 2 for usernames
- No @ symbol in final rendered text for failed mentions
- Must not break existing ADR publishing workflow

**Scale/Scope**:

- Handle 1-20 mentions per ADR document
- Support 100+ unique users in system
- Cache lifetime: per-service-instance (no persistence)

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Verify compliance with `.specify/memory/constitution.md`:

- [x] **Code Quality & Type Safety**: TypeScript strict mode enabled, explicit return types planned for all new methods
- [x] **Testing Standards**: TDD approach confirmed, 80%+ coverage target set, tests co-located in same directory
- [x] **MCP Experience** (if applicable): N/A - no new MCP tools, existing ADR MCP tools continue to work
- [x] **Resource Management** (if applicable): N/A - extends existing ADR resource, no new resources
- [x] **NX Best Practices**: Library boundaries respected (extends confluence-client), affected commands will be used
- [x] **Schema Architecture** (if applicable): N/A - no schema changes, extends existing ADR publishing
- [x] **Confluence Publishing** (if applicable): ADF format only, extends ADFBuilder with mention detection, enhances ADRToADFMapper, follows publisher service pattern

**Constitution Compliance**: ✅ PASS - All applicable requirements met

## Project Structure

### Documentation (this feature)

```text
specs/001-confluence-user-mentions/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── contracts/           # Phase 1 output (API contracts for user search)
```

### Source Code (repository root)

```text
libs/confluence-client/src/lib/
├── services/
│   └── user-resolution.service.ts         # NEW: User search and resolution
│   └── user-resolution.service.spec.ts    # NEW: Unit tests
├── mappers/
│   └── adr-to-adf.mapper.ts               # MODIFIED: Add mention detection
│   └── adr-to-adf.mapper.spec.ts          # MODIFIED: Add mention tests
│   └── text-with-mentions.parser.ts       # NEW: Parse @-mentions from text
│   └── text-with-mentions.parser.spec.ts  # NEW: Parser tests
├── adf/
│   └── adf.builder.ts                     # EXISTS: Already has mention() method
│   └── types.ts                           # EXISTS: Already has ADFMention type
└── confluence-client.ts                   # MODIFIED: Add searchUsers method
    └── confluence-client.spec.ts          # NEW: Integration tests for user search

apps/product-initiatives-api/src/architecture-decision-records/
├── services/
│   └── adr-confluence-publisher.service.ts     # MODIFIED: Inject user resolution
│   └── adr-confluence-publisher.service.spec.ts # MODIFIED: Test mention linking
└── integration/
    └── adr-mention-publishing.integration.spec.ts # NEW: E2E mention tests
```

**Structure Decision**: Extends existing confluence-client library with user resolution service following the established pattern of co-located services. ADR publisher service modified to use new resolution capability. All new code follows TDD with co-located test files.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

_No violations - all constitution requirements satisfied._

---

## Phase 0: Research & Design Decisions

### Research Tasks

1. **Confluence User Search API**

   - **Question**: What API endpoint supports user search by username/email?
   - **Research needed**: Confluence Cloud REST API v2 documentation for user search
   - **Output**: API contract specification for user search

2. **Levenshtein Distance Library**

   - **Question**: Which NPM package provides fastest, most accurate Levenshtein distance?
   - **Research needed**: Compare `fastest-levenshtein`, `js-levenshtein`, `leven`
   - **Output**: Library selection with benchmark justification

3. **Mention Detection Patterns**

   - **Question**: What regex pattern reliably detects @-mentions in ADR text?
   - **Research needed**: Test patterns against edge cases (emails, special chars, URLs)
   - **Output**: Regex pattern with test cases

4. **Cache Strategy**
   - **Question**: Should cache be per-request, per-service-instance, or persistent?
   - **Research needed**: Evaluate memory footprint, invalidation needs, hit rate
   - **Output**: Cache strategy decision with justification

### Unknowns to Resolve

- Confluence API endpoint for user search (v2 API: `/wiki/api/v2/users` or v1: `/rest/api/user/search`)
- User response format (accountId, displayName, email fields)
- Rate limiting thresholds (requests per minute/hour)
- Optimal Levenshtein threshold (test with values 1, 2, 3)
- Mention regex edge cases (@user@domain.com, @user's, @user.name-123)

---

## Phase 1: Design Artifacts

### Data Model (data-model.md)

**User Mention Entity** (conceptual, not persisted):

```typescript
interface UserMention {
  originalText: string; // "@john.doe"
  normalizedText: string; // "john.doe"
  resolvedAccountId: string | null; // "557058:abc..." or null
  displayName?: string; // "John Doe"
  matchConfidence: number; // 0-100, based on Levenshtein distance
}
```

**User Search Result** (from Confluence API):

```typescript
interface ConfluenceUser {
  accountId: string; // "557058:..."
  displayName: string; // "John Doe"
  email?: string; // "john@company.com"
  publicName?: string; // Alternative display name
}
```

**Resolution Cache** (in-memory):

```typescript
type UserResolutionCache = Map<string, CachedUser>;

interface CachedUser {
  accountId: string;
  displayName: string;
  cachedAt: number; // timestamp
}
```

### API Contracts (contracts/)

**Confluence User Search API** (contracts/confluence-user-search.yaml):

```yaml
openapi: 3.0.0
info:
  title: Confluence User Search API
  version: 1.0.0
paths:
  /wiki/api/v2/users:
    get:
      summary: Search for Confluence users
      parameters:
        - name: query
          in: query
          schema:
            type: string
          description: Username, email, or display name to search
        - name: limit
          in: query
          schema:
            type: integer
            default: 10
      responses:
        '200':
          description: User search results
          content:
            application/json:
              schema:
                type: object
                properties:
                  results:
                    type: array
                    items:
                      $ref: '#/components/schemas/ConfluenceUser'
components:
  schemas:
    ConfluenceUser:
      type: object
      properties:
        accountId:
          type: string
        displayName:
          type: string
        email:
          type: string
```

### Service Interfaces

**UserResolutionService** (libs/confluence-client/src/lib/services/user-resolution.service.ts):

```typescript
interface IUserResolutionService {
  /**
   * Resolve username to Confluence account ID
   * @param username - Username with or without @ prefix
   * @returns Account ID or null if not found
   */
  resolveUser(username: string): Promise<string | null>;

  /**
   * Resolve multiple usernames in batch
   * @param usernames - Array of usernames
   * @returns Map of username to account ID (null for unresolved)
   */
  resolveUsers(usernames: string[]): Promise<Map<string, string | null>>;

  /**
   * Clear resolution cache
   */
  clearCache(): void;

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; hitRate: number };
}
```

**TextWithMentionsParser** (libs/confluence-client/src/lib/mappers/text-with-mentions.parser.ts):

```typescript
interface ITextWithMentionsParser {
  /**
   * Extract all @-mentions from text
   * @param text - Text containing potential mentions
   * @returns Array of mention strings (without @ prefix)
   */
  extractMentions(text: string): string[];

  /**
   * Parse text and replace mentions with ADF mention nodes
   * @param text - Original text
   * @param accountIdMap - Map of username to account ID
   * @returns Array of InlineNode (text and mention nodes)
   */
  parseToInlineNodes(
    text: string,
    accountIdMap: Map<string, string | null>
  ): InlineNode[];
}
```

### Quickstart (quickstart.md)

**Developer Guide** - How to test user mention resolution:

1. **Set up Confluence credentials** in environment:

   ```bash
   export CONFLUENCE_BASE_URL="https://your-domain.atlassian.net"
   export CONFLUENCE_EMAIL="your-email@company.com"
   export CONFLUENCE_API_TOKEN="your-api-token"
   ```

2. **Create test ADR with mentions**:

   ```typescript
   const adr = {
     title: 'Test ADR with Mentions',
     owner: '@john.doe',
     overview: {
       description: 'This ADR mentions @jane.smith',
       // ... other fields
     },
   };
   ```

3. **Publish and verify**:

   ```bash
   npx nx test confluence-client --testNamePattern="user mention"
   npx nx serve product-initiatives-api
   # Use MCP tool to create and publish ADR
   ```

4. **Check Confluence page** - Owner and mentions should be clickable user links

---

## Phase 2: Task Generation (tasks.md)

_Tasks will be generated by `/speckit.tasks` command after Phase 1 completion._

**Expected Task Categories**:

1. Add Confluence user search to client (TDD)
2. Implement user resolution service with caching (TDD)
3. Create mention parser with Levenshtein matching (TDD)
4. Extend ADRToADFMapper with mention detection (TDD)
5. Update ADR publisher service (TDD)
6. Integration tests for end-to-end mention publishing
7. E2E tests in Confluence Cloud environment

---

## Agent Context Update

After Phase 1 design completion, run:

```bash
.specify/scripts/bash/update-agent-context.sh claude
```

This will add the following to CLAUDE.md:

- fastest-levenshtein for fuzzy string matching
- Confluence User Search API integration pattern
- User resolution service with caching
- Mention detection and ADF node generation

---

## Next Steps

1. ✅ Phase 0: Complete research.md with API investigation and library selection
2. ⏭️ Phase 1: Generate detailed data-model.md and contracts/
3. ⏭️ Phase 1: Update agent context with new technologies
4. ⏭️ Run `/speckit.tasks` to generate implementation tasks
5. ⏭️ Implement following TDD workflow (Red-Green-Refactor)
