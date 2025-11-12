# Feature Specification: ADR Rating Scale Evaluation

**Feature Branch**: `001-adr-rating-scale`
**Created**: 2025-11-11
**Status**: Draft
**Input**: User description: "ADR criteria section should use a rating scale of 1-5 with each criteria row having two rows for each option to have the score in the top row and a brief reason why it has that score. We no longer want the red, yellow, green circles. The buttom of the evaluation table should have a sum of the scores for each option"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - View Numeric Scores for Options (Priority: P1)

An architect is comparing multiple options in an ADR evaluation table. Instead of seeing red, yellow, or green circles that require interpretation, they see a clear numeric score from 1-5 for each option against each evaluation criterion, making it immediately obvious which option scores highest.

**Why this priority**: This is the core value of the feature - replacing ambiguous visual indicators with objective numeric scores that remove interpretation variability and enable quantitative comparison.

**Independent Test**: Can be fully tested by viewing any ADR with multiple options and verifying that each criterion row shows numeric scores (1-5) instead of colored circles. Delivers immediate value by providing quantifiable scoring.

**Acceptance Scenarios**:

1. **Given** an ADR with multiple options and evaluation criteria, **When** a user views the evaluation table, **Then** each option shows a numeric score (1-5) for each criterion instead of colored circles
2. **Given** an evaluation table with scored criteria, **When** a user compares scores across options, **Then** the numeric values make it clear which option performs better for each criterion

---

### User Story 2 - Understand Score Rationale (Priority: P2)

An architect needs to understand why an option received a specific score. Below each numeric score, they see a brief explanation that justifies the rating, helping them understand the evaluation reasoning without needing to reference external documentation.

**Why this priority**: While numeric scores provide objectivity, understanding the rationale behind each score is essential for stakeholders to trust the evaluation and make informed decisions.

**Independent Test**: Can be fully tested by viewing the evaluation table and verifying that each score has a corresponding reason displayed below it. Delivers value by providing context for each rating.

**Acceptance Scenarios**:

1. **Given** an evaluation table with numeric scores, **When** a user views a criterion row for an option, **Then** they see the score in the first row and a brief rationale in the second row
2. **Given** multiple options being evaluated, **When** a user reads the rationale for different scores on the same criterion, **Then** the explanations clearly differentiate why options received different ratings

---

### User Story 3 - Compare Total Scores Across Options (Priority: P3)

An architect wants to quickly identify which option has the highest overall score. At the bottom of the evaluation table, they see a sum of all criteria scores for each option, making it easy to see which option performed best overall.

**Why this priority**: The total score provides a quick summary metric for decision-making, though it should be used alongside understanding individual criteria scores and rationales.

**Independent Test**: Can be fully tested by viewing the evaluation table and verifying that a total row appears at the bottom showing the sum of all criteria scores for each option. Delivers value by providing an at-a-glance comparison metric.

**Acceptance Scenarios**:

1. **Given** an evaluation table with multiple scored criteria, **When** a user scrolls to the bottom of the table, **Then** they see a summary row displaying the total score for each option
2. **Given** options with different total scores, **When** a user views the summary row, **Then** it is immediately clear which option has the highest cumulative score

---

### Edge Cases

- What happens when a criterion has not yet been scored for an option (score is missing)?
- How does the system handle criteria that may have different weight/importance but use the same 1-5 scale?
- What happens if the rationale text is extremely long?
- How are ties in total scores presented?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST display evaluation criteria using a numeric rating scale from 1 to 5 for each option
- **FR-002**: System MUST remove all red, yellow, and green circle indicators from the evaluation table
- **FR-003**: System MUST structure each criterion row with two sub-rows per option: the first sub-row displays the numeric score, the second sub-row displays the rationale
- **FR-004**: System MUST display a brief textual explanation (rationale) below each numeric score explaining why that score was assigned
- **FR-005**: System MUST include a summary row at the bottom of the evaluation table showing the sum of all criteria scores for each option
- **FR-006**: System MUST maintain the existing table structure for criteria and options while adapting it to accommodate the two-row format per criterion
- **FR-007**: System MUST ensure that the score and rationale are visually grouped together for each option-criterion pair
- **FR-008**: System MUST calculate the total score by summing all individual criterion scores for each option

### Key Entities

- **Evaluation Criterion**: A dimension or factor used to assess options (e.g., cost, performance, maintainability), now associated with numeric scores instead of color indicators
- **Option Score**: A numeric value from 1-5 assigned to an option for a specific criterion, paired with a rationale explaining the score
- **Score Rationale**: A brief text explanation justifying why a particular score was assigned to an option for a criterion
- **Total Score**: The sum of all criterion scores for a specific option, displayed in a summary row

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Users can view and compare option scores numerically within 5 seconds of opening an ADR evaluation table
- **SC-002**: Each criterion-option pair displays both a score and rationale, with 100% consistency across all evaluation tables
- **SC-003**: The total score row is visible at the bottom of every evaluation table, accurately summing all criterion scores for each option
- **SC-004**: Users report improved clarity and reduced interpretation time when comparing options, measured by user feedback indicating preference for numeric scores over colored circles
- **SC-005**: No colored circle indicators (red, yellow, green) remain in any evaluation table after feature implementation
