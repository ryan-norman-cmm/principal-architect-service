# Feature Specification: ADR Option Diagrams with Miro Integration

**Feature Branch**: `001-adr-option-diagrams`
**Created**: 2025-11-06
**Status**: Draft
**Input**: User description: "Include 0 to 4 diagrams for each option with a miro link to the diagram. Each diagram should have a title and description that can be rendered on the confluence page with the miro diagram"

**Updated Requirements**: Ensure our JSON schema give clear direction on only showing high value and relevant diagrams. Require mermaid syntax, title, and description always. Optionally, a miro link can be provided. Also include the type of diagram only allowing system c4, container c4, component c4, sequence, and workflow. The miro diagrams should just be links on the confluence page when published with the title and description rendered. Use a 2 column section layout for each 2 diagrams with a new section if there are more than 2. If there are odd number of diagrams, don't use a section and just let take up the entire confluence width

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Add Visual Architecture Diagrams to ADR Options (Priority: P1)

When documenting architectural decision options in ADRs, architects need to include visual diagrams using Mermaid syntax to help stakeholders better understand each option. Each option can have zero to four diagrams, and each diagram must have Mermaid syntax, a title, description, and diagram type (system c4, container c4, component c4, sequence, or workflow). Optionally, architects can also provide a Miro link for additional visual resources.

**Why this priority**: Visual communication is critical for architectural decisions. Diagrams help stakeholders quickly grasp complex architectural concepts and make informed decisions. This is the core value of the feature.

**Independent Test**: Can be fully tested by creating an ADR with multiple options, adding 0-4 diagrams to different options with Miro links, and verifying they display correctly in Confluence with titles and descriptions.

**Acceptance Scenarios**:

1. **Given** an architect is creating a new ADR option, **When** they add a diagram with Mermaid syntax, title, description, and diagram type, **Then** the diagram renders in Confluence with the Mermaid visualization, title as a heading, and description as explanatory text
2. **Given** an ADR option has 2 diagrams, **When** the option is published to Confluence, **Then** the diagrams are rendered side-by-side in a 2-column layout section
3. **Given** an ADR option has 3 diagrams, **When** the option is published to Confluence, **Then** the first 2 diagrams appear in a 2-column layout and the third diagram takes the full width below
4. **Given** an ADR option has 1 diagram, **When** the option is published to Confluence, **Then** the diagram takes the full width without using a column layout
5. **Given** an architect adds a Miro link to a diagram, **When** the option is published to Confluence, **Then** the Miro link appears as a clickable link with the title and description rendered
6. **Given** an architect is creating an ADR option, **When** they choose not to add any diagrams, **Then** the option is created successfully without diagram sections in Confluence
7. **Given** an ADR option has 4 diagrams, **When** an architect tries to add a fifth diagram, **Then** the system prevents adding more than 4 diagrams per option

---

### User Story 2 - Edit and Remove Diagrams from Options (Priority: P2)

Architects need to update diagram information (title, description, Miro link) or remove diagrams as the ADR evolves during review cycles.

**Why this priority**: Diagrams often need refinement based on feedback. This supports the iterative nature of architectural decision-making but is less critical than the initial creation capability.

**Independent Test**: Can be tested by creating an option with diagrams, then updating titles/descriptions/links or removing diagrams, and verifying changes reflect in Confluence.

**Acceptance Scenarios**:

1. **Given** an option has existing diagrams, **When** an architect updates a diagram's Mermaid syntax, title, description, or type, **Then** the changes appear in the next Confluence publication
2. **Given** an option has 3 diagrams, **When** an architect removes the second diagram, **Then** the remaining 2 diagrams are displayed in a 2-column layout in Confluence
3. **Given** an option has diagrams, **When** an architect adds or removes a Miro link, **Then** the Miro link appears or disappears correctly in Confluence

---

### User Story 3 - Reorder Diagrams within an Option (Priority: P3)

Architects want to control the sequence in which diagrams appear to tell a visual story (e.g., showing high-level architecture before detailed component diagrams).

**Why this priority**: Diagram order can enhance comprehension, but the core functionality works without explicit reordering. Users can work around this by deleting and re-adding diagrams in the desired order.

**Independent Test**: Can be tested by creating an option with multiple diagrams, reordering them, and verifying the new sequence in Confluence.

**Acceptance Scenarios**:

1. **Given** an option has 3 diagrams, **When** an architect moves the third diagram to first position, **Then** the diagrams render in the new order in Confluence
2. **Given** an option has diagrams, **When** an architect specifies diagram display order, **Then** titles and descriptions remain associated with their correct diagrams

---

### Edge Cases

- What happens when Mermaid syntax is invalid or malformed?
- What happens when a Miro link is invalid or the board is not publicly accessible?
- How does the system handle extremely long diagram titles (over 200 characters)?
- What happens if a diagram description contains special characters or markdown that could break Confluence rendering?
- How does the system handle concurrent edits to diagrams by multiple users?
- What happens when attempting to add a diagram to an option that already has exactly 4 diagrams?
- How does the system handle diagram type values that are not in the allowed enum?
- What happens when rendering 4 diagrams - should they be in 2 sections of 2 columns each?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST allow architects to add 0 to 4 diagrams to each ADR option
- **FR-002**: Each diagram MUST have required Mermaid syntax, required title, required description, and required diagram type
- **FR-003**: System MUST validate that diagram types are one of: system_c4, container_c4, component_c4, sequence, or workflow
- **FR-004**: System MUST validate that diagram titles are between 3 and 200 characters
- **FR-005**: System MUST validate that diagram descriptions are between 10 and 2000 characters
- **FR-006**: System MUST validate that Mermaid syntax is valid and non-empty
- **FR-007**: Each diagram MAY optionally include a Miro link (URL)
- **FR-008**: System MUST validate that Miro links (when provided) are valid URLs
- **FR-009**: System MUST render Mermaid diagrams in Confluence using ADF with proper visualization
- **FR-010**: System MUST render diagram title as a heading and description as explanatory text in Confluence
- **FR-011**: When a diagram has a Miro link, system MUST render it as a clickable hyperlink in Confluence
- **FR-012**: System MUST use 2-column layout sections for pairs of diagrams (diagrams 1-2, 3-4)
- **FR-013**: When there is an odd number of diagrams, the last diagram MUST take full width without column layout
- **FR-014**: System MUST maintain the order of diagrams as specified by the architect
- **FR-015**: System MUST allow architects to update diagram Mermaid syntax, title, description, type, or Miro link
- **FR-016**: System MUST allow architects to remove diagrams from an option
- **FR-017**: System MUST prevent adding more than 4 diagrams per option
- **FR-018**: System MUST persist diagram data with the ADR option data
- **FR-019**: When an option has no diagrams, system MUST NOT render empty diagram sections in Confluence
- **FR-020**: JSON schema MUST provide clear guidance on showing only high-value and relevant diagrams

### Key Entities _(include if feature involves data)_

- **Option Diagram**: Represents a visual diagram associated with an ADR option
  - Attributes: Mermaid syntax (string, required), title (string, required), description (string, required), diagram type (enum: system_c4, container_c4, component_c4, sequence, workflow), Miro link (URL, optional), display order (integer)
  - Relationships: Each diagram belongs to exactly one ADR option; each option can have 0-4 diagrams
  - Lifecycle: Created with option or added later, can be updated or removed independently

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Architects can add diagrams to ADR options in under 1 minute per diagram
- **SC-002**: 95% of ADRs published to Confluence display all diagrams correctly without rendering errors
- **SC-003**: Diagram updates made in the system appear in Confluence within 5 seconds of publishing
- **SC-004**: Zero instances of broken Miro embeds due to invalid link formats after validation is implemented
- **SC-005**: 90% of architects report that diagrams significantly improve ADR comprehension (measured through feedback surveys)

## Assumptions _(include if making significant assumptions)_

- Architects are familiar with Mermaid diagram syntax for creating diagrams
- Miro boards referenced in diagrams (when provided) are accessible to stakeholders viewing the Confluence pages
- Confluence supports rendering Mermaid diagrams in ADF format
- The existing ADR system uses file-based JSON storage (TechnicalRequirementsStorageService pattern)
- The existing Confluence publishing system uses ADF (Atlassian Document Format) for rendering content
- Architects understand which diagram types (system c4, container c4, component c4, sequence, workflow) are appropriate for their needs

## Out of Scope

- Creating or editing Mermaid diagrams within the ADR system (users write Mermaid syntax separately)
- Real-time preview of Mermaid diagrams before publishing to Confluence
- Automated validation of Mermaid syntax correctness (basic validation only)
- Automatic synchronization of Miro diagram changes to Confluence (manual republish required)
- Diagram version history or rollback capabilities
- Diagram commenting or annotation features
- Support for diagram types beyond the 5 specified types
- Support for embedded diagram sources other than Mermaid (e.g., PlantUML, Graphviz)
- Automated validation of Miro board accessibility or permissions
