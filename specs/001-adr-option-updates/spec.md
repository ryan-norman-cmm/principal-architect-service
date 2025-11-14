# Feature Specification: ADR Option Updates

**Feature Branch**: `001-adr-option-updates`
**Created**: 2025-11-13
**Status**: Draft
**Input**: User description: "Allow updating a single adr option and individual top level attributes for each option"

## User Scenarios & Testing

### User Story 1 - Update Single Option Title (Priority: P1)

A Principal Architect needs to update just the title of one ADR option without affecting the other options or attributes. They want to make quick corrections or improvements to option names without having to provide all option data.

**Why this priority**: This is the most common update scenario - fixing typos or improving clarity of option names. Delivers immediate value by simplifying the most frequent editing task.

**Independent Test**: Can be fully tested by sending a PATCH request with only the title field for a specific option and verifying only that field changes while all other option data remains unchanged.

**Acceptance Scenarios**:

1. **Given** an ADR with 3 options, **When** user updates only the title of option 2, **Then** option 2's title is updated and all other attributes and options remain unchanged
2. **Given** an ADR option with existing title "API Gateway", **When** user updates title to "Cloud API Gateway", **Then** title changes to "Cloud API Gateway" and all other option attributes remain the same

---

### User Story 2 - Update Multiple Attributes of Single Option (Priority: P2)

A Principal Architect needs to update several attributes of one ADR option (like description, pros, and cons) while leaving other attributes and options untouched. They want to refine one option based on new information without reconstructing the entire option.

**Why this priority**: Supports iterative refinement of options as more information becomes available, which is a common workflow during ADR development.

**Independent Test**: Can be tested by sending a PATCH request with multiple fields (description, pros, cons) for one option and verifying only those fields change for that option.

**Acceptance Scenarios**:

1. **Given** an ADR option with description, pros, cons, and rating score, **When** user updates only description and pros, **Then** those two fields are updated while cons and rating score remain unchanged
2. **Given** an ADR with 4 options, **When** user updates pros and cons for option 3, **Then** option 3's pros and cons are updated and all other options and their attributes remain unchanged

---

### User Story 3 - Update Option Rating Scores (Priority: P3)

A Principal Architect needs to update just the rating scores for one option after re-evaluating it against criteria. They want to adjust scores without touching descriptive text or other options.

**Why this priority**: Enables independent score adjustments during evaluation refinement, which typically happens after initial option documentation is complete.

**Independent Test**: Can be tested by sending a PATCH request with only rating score data for one option and verifying scores update while all text content remains unchanged.

**Acceptance Scenarios**:

1. **Given** an ADR option with existing rating scores for 5 criteria, **When** user updates scores for 2 criteria, **Then** those 2 scores are updated while the other 3 scores remain unchanged
2. **Given** an ADR option with rating scores, **When** user updates all rating scores, **Then** all scores are updated while description, pros, cons, and other attributes remain unchanged

---

### Edge Cases

- What happens when user tries to update an option that doesn't exist (invalid option index)?
- How does system handle updating an option with invalid data (e.g., empty title, negative rating scores)?
- What happens when user tries to update option attributes that don't exist for that option?
- How does system handle concurrent updates to the same option from different users?
- What happens when user provides partial rating scores (updating only some criteria scores)?

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow updating individual attributes of a single ADR option without affecting other options
- **FR-002**: System MUST support partial updates - users can provide only the attributes they want to change
- **FR-003**: System MUST preserve all non-updated attributes of the option being modified
- **FR-004**: System MUST preserve all attributes of all other options not being updated
- **FR-005**: System MUST validate that the option being updated exists within the ADR
- **FR-006**: System MUST validate updated attribute values meet the same validation rules as creation (e.g., non-empty title, valid rating scores)
- **FR-007**: System MUST support updating option title independently
- **FR-008**: System MUST support updating option description independently
- **FR-009**: System MUST support updating option pros list independently
- **FR-010**: System MUST support updating option cons list independently
- **FR-011**: System MUST support updating option rating scores independently
- **FR-012**: System MUST support updating option code examples independently
- **FR-013**: System MUST support updating option diagrams independently
- **FR-014**: System MUST support updating multiple attributes in a single request
- **FR-015**: System MUST return error if user attempts to update non-existent option
- **FR-016**: System MUST return validation errors for invalid attribute values
- **FR-017**: System MUST update the ADR's updatedAt timestamp when any option is modified
- **FR-018**: System MUST identify which option to update by its position/index in the options array

### Key Entities

- **ADR Option**: Represents a single decision option within an ADR, containing title, description, pros, cons, rating scores, code examples, and diagrams
- **Option Identifier**: The index or position of the option within the ADR's options array, used to target which option to update

## Success Criteria

### Measurable Outcomes

- **SC-001**: Users can update a single option attribute in under 10 seconds without needing to provide other option data
- **SC-002**: 95% of option updates modify only the intended attributes, with no unintended changes to other attributes or options
- **SC-003**: Validation errors clearly identify which attribute failed validation and why
- **SC-004**: Option update operations complete in under 500ms for ADRs with up to 10 options

## Assumptions

- ADR options are stored as an array with stable positions/indices
- Updates will use HTTP PATCH semantics for partial updates
- Option identification will be by array index (0-based or 1-based numbering to be determined during implementation)
- Concurrent update conflicts will be handled by last-write-wins strategy unless optimistic locking is already implemented
- All existing ADR update validation rules (e.g., required evaluation criteria count) continue to apply

## Out of Scope

- Reordering options within the ADR
- Adding or removing options (only updating existing options)
- Batch updating multiple options in a single request
- Updating ADR-level attributes (this feature focuses only on option updates)
- Version history or audit trail of option changes
