# Feature Specification: Confluence User Mention Linking

**Feature Branch**: `001-confluence-user-mentions`
**Created**: 2025-11-13
**Status**: Draft
**Input**: User description: "When publishing an ADR to confluence for a mentioned user, ensure we are linked to the actual user account in confluence"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Link Owner to Confluence Account (Priority: P1)

When a user creates or updates an ADR with an owner field (e.g., "@john.doe"), and publishes the ADR to Confluence, the owner should appear as a clickable user mention in Confluence that links to the actual Confluence user account, not just plain text.

**Why this priority**: This is the core functionality that enables proper attribution and notification in Confluence. Without this, users are just seeing text instead of interactive mentions that enable @-mentions and user profile access.

**Independent Test**: Can be fully tested by creating an ADR with an owner, publishing it to Confluence, and verifying the owner appears as a clickable mention in the Confluence page that links to the user's profile.

**Acceptance Scenarios**:

1. **Given** an ADR with owner "@john.doe" exists, **When** the ADR is published to Confluence, **Then** the owner field in the page properties shows "@john.doe" as a clickable mention linked to John Doe's Confluence account
2. **Given** an ADR with owner "@jane.smith" exists, **When** the ADR is published to Confluence, **Then** clicking the mention navigates to Jane Smith's Confluence user profile

---

### User Story 2 - Handle User Mentions in Text Fields (Priority: P2)

When users include @-mentions in ADR text fields (e.g., problem statement, options, decision outcomes, ARB attendees), those mentions should be converted to Confluence user links when published.

**Why this priority**: Extends mention functionality beyond the owner field to all text content, enabling better collaboration and notifications throughout the ADR document.

**Independent Test**: Can be tested by creating an ADR with @-mentions in various text fields, publishing to Confluence, and verifying all mentions are clickable user links.

**Acceptance Scenarios**:

1. **Given** an ADR with problem statement "This affects @mary.johnson's team", **When** published to Confluence, **Then** "@mary.johnson" appears as a clickable mention
2. **Given** an ADR with ARB attendees including "@robert.lee", **When** published to Confluence, **Then** the attendee appears as a clickable mention

---

### User Story 3 - Graceful Handling of Unknown Users (Priority: P2)

When an ADR contains mentions of users who don't exist in Confluence or can't be resolved, the system should handle these gracefully without breaking the publishing process.

**Why this priority**: Ensures robustness - the system shouldn't fail to publish an entire ADR just because one user mention can't be resolved. Fallback to plain text is acceptable.

**Independent Test**: Can be tested by creating an ADR with an invalid user mention (e.g., "@nonexistent.user"), publishing to Confluence, and verifying the publish succeeds with the mention displayed as plain text.

**Acceptance Scenarios**:

1. **Given** an ADR with owner "@unknown.user" who doesn't exist in Confluence, **When** published to Confluence, **Then** the publish succeeds and shows "@unknown.user" as plain text
2. **Given** an ADR with a mix of valid and invalid mentions, **When** published to Confluence, **Then** valid mentions are linked and invalid ones appear as plain text

---

### User Story 4 - User Account ID Resolution (Priority: P1)

The system needs to resolve Confluence usernames (e.g., "@john.doe") to Confluence account IDs (e.g., "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077") before creating mention nodes in ADF.

**Why this priority**: This is a technical prerequisite for P1 functionality - ADF mention nodes require account IDs, not usernames.

**Independent Test**: Can be tested by calling the user resolution service with a username and verifying it returns the correct Confluence account ID.

**Acceptance Scenarios**:

1. **Given** a username "@john.doe", **When** resolved via Confluence API, **Then** returns account ID "557058:abc123..."
2. **Given** a username without @ prefix "jane.smith", **When** normalized and resolved, **Then** returns the correct account ID
3. **Given** an email address "john@company.com", **When** resolved via Confluence API, **Then** returns the matching user's account ID

---

### Edge Cases

- What happens when a user's Confluence account is deactivated after being mentioned?
- How does the system handle mentions that look like emails (e.g., "@john@company.com")?
- What happens when multiple Confluence users share the same display name?
- How are usernames with special characters (e.g., "@mary.o'brien") handled?
- What happens when the Confluence API is unavailable during publishing?
- How are bulk user lookups optimized to avoid rate limiting?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST detect @-mentions in ADR text fields (owner, contributors, attendees, text content)
- **FR-002**: System MUST resolve Confluence usernames to account IDs using Confluence User Search API
- **FR-003**: System MUST support multiple username formats (with/without @ prefix, email addresses, display names)
- **FR-004**: System MUST generate ADF mention nodes with resolved account IDs when publishing to Confluence
- **FR-005**: System MUST fall back to plain text when user resolution fails or user doesn't exist
- **FR-006**: System MUST cache user account ID resolutions to minimize API calls
- **FR-007**: System MUST handle Confluence API rate limits gracefully without failing publishes
- **FR-008**: System MUST preserve original text format when mentions can't be resolved
- **FR-009**: System MUST normalize usernames before resolution (trim whitespace, handle @ prefix)
- **FR-010**: System MUST support batch user lookups for ADRs with multiple mentions

### Key Entities

- **User Mention**: A reference to a Confluence user found in ADR text, represented as "@username", "username", or "email@domain.com"
- **Confluence Account ID**: A unique identifier for a Confluence user account (format: "accountId:uuid")
- **User Resolution Cache**: A temporary storage mapping usernames to account IDs to reduce API calls
- **ADF Mention Node**: An ADF inline node that creates a clickable user mention in Confluence pages

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: 95% of valid user mentions in ADRs are successfully resolved to Confluence account IDs
- **SC-002**: Users can click on any resolved mention and navigate to the user's Confluence profile in under 2 seconds
- **SC-003**: ADR publishing completes within 3 seconds for ADRs containing up to 10 user mentions
- **SC-004**: Zero publishing failures occur due to user mention resolution issues
- **SC-005**: Cache hit rate for user resolution exceeds 80% after initial resolution
- **SC-006**: Invalid mentions degrade gracefully to plain text without breaking page layout

## Dependencies _(mandatory)_

- Confluence User Search API must be accessible and configured
- Existing ADFBuilder and ADFMapper infrastructure must support mention node generation
- Confluence API authentication and rate limiting mechanisms must be in place

## Assumptions _(mandatory)_

- Users mentioned in ADRs have active Confluence accounts in the same workspace
- Confluence usernames are stable and don't change frequently
- The Confluence User Search API supports search by username and email
- User resolution failures should not block ADR publishing
- Caching user resolutions for the duration of a session is acceptable
- The system has appropriate permissions to search for users in Confluence
