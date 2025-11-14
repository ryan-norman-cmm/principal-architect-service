// ADR Status Enum
export enum ADRStatus {
  DRAFT = 'draft',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUPERSEDED = 'superseded',
}

/**
 * Dependency Status Enum
 *
 * Represents the lifecycle status of a dependency identified in an ADR.
 * Dependencies should only be captured when an ADR reaches a decision state
 * (approved, rejected, or superseded).
 */
export enum DependencyStatus {
  /**
   * PENDING - The dependency is identified but not yet addressed.
   *
   * Use when:
   * - A dependency has been identified during decision-making
   * - Work on the dependency has not started yet
   * - The dependency is waiting to be prioritized or scheduled
   */
  PENDING = 'pending',

  /**
   * IN_PROGRESS - The dependency is currently being worked on.
   *
   * Use when:
   * - Active development or implementation is underway
   * - The dependency is being addressed by a team or individual
   * - Work has started but is not yet complete
   */
  IN_PROGRESS = 'in_progress',

  /**
   * RESOLVED - The dependency has been successfully addressed.
   *
   * Use when:
   * - The dependency has been fully implemented or satisfied
   * - All requirements related to the dependency are met
   * - The dependency no longer blocks or affects the ADR
   */
  RESOLVED = 'resolved',

  /**
   * BLOCKED - The dependency cannot be addressed due to external factors.
   *
   * Use when:
   * - Work is stopped due to external blockers
   * - Another team or system must act first
   * - Technical or organizational constraints prevent progress
   */
  BLOCKED = 'blocked',

  /**
   * DEFERRED - The dependency has been intentionally postponed.
   *
   * Use when:
   * - The dependency is acknowledged but deprioritized
   * - The team has decided to address it at a later date
   * - The dependency is not critical for the current implementation
   */
  DEFERRED = 'deferred',
}

/**
 * ADR Dependency Interface
 *
 * Represents a dependency that has been identified as part of an architectural decision.
 * Dependencies should only be added to ADRs that have reached a decision state.
 */
export interface ADRDependency {
  /** The name or identifier of the dependency */
  dependency: string;
  /** Detailed description of the dependency and its relationship to the ADR */
  details: string;
  /** Current lifecycle status of the dependency */
  status: DependencyStatus;
}

// ADR Overview Interface
export interface ADROverview {
  businessDrivers: string[];
  strategicAlignment: string[];
  scope?: string;
  owner: string;
  contributors?: string[];
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  dueDate?: string;
  approvalDate?: string;
  description: string;
}

// ADR Problem Statement Interface
export interface ADRProblemStatement {
  need: string;
  challenge: string;
  decisionRequired: string;
  successCriteria: {
    userMetrics?: string[];
    technicalMetrics?: string[];
    businessMetrics?: string[];
  };
  constraints: {
    timeline?: string[];
    technical?: string[];
    policy?: string[];
  };
}

/**
 * ADR Option Diagram Interface
 *
 * Represents a single diagram that visualizes an architectural option.
 * Each option can have 0-4 diagrams to communicate architecture decisions effectively.
 *
 * @remarks
 * **Best Practices**:
 * - Use diagrams to show **high-value insights** that complement the text
 * - Avoid duplicating information already clearly stated in the overview
 * - Choose diagram types that match the level of detail needed
 * - Keep diagrams focused (max 10-15 nodes for readability)
 * - Use Miro links for collaborative editing and detailed exploration
 *
 * **When to Use Each Diagram Type**:
 * - `system_c4`: High-level system context, external actors, system boundaries
 * - `container_c4`: Services, databases, containers, deployment units
 * - `component_c4`: Internal component structure, modules, class organization
 * - `sequence`: Request/response flows, API interactions, process sequences
 * - `workflow`: Business process flows, decision trees, state machines
 *
 * **Rendering in Confluence**:
 * - Diagrams are rendered in pairs with 2-column layout (50% width each)
 * - Odd diagrams render at full width
 * - Each diagram shows: title (h4), description (paragraph), Mermaid code block, optional Miro link
 *
 * @example
 * ```typescript
 * const systemDiagram: ADROptionDiagram = {
 *   title: 'System Context',
 *   description: 'Shows how our system interacts with external services and users',
 *   diagramType: 'system_c4',
 *   mermaidSyntax: 'graph TD\n  User[Customer]-->System[Our API]\n  System-->DB[PostgreSQL]',
 *   miroLink: 'https://miro.com/app/board/o9J_system-context'
 * };
 * ```
 *
 * @see {@link https://mermaid.js.org/ Mermaid Documentation}
 * @see {@link https://c4model.com/ C4 Model Documentation}
 */
export interface ADROptionDiagram {
  /**
   * Title of the diagram (3-200 characters)
   *
   * Rendered as an h4 heading in Confluence above the diagram.
   * Should be concise and descriptive.
   *
   * @example "System Context Diagram"
   * @example "User Authentication Flow"
   * @example "Database Schema - Event Sourcing"
   */
  readonly title: string;

  /**
   * Description explaining the diagram's purpose and key insights (10-2000 characters)
   *
   * Rendered as a paragraph in Confluence below the title.
   * Use this to:
   * - Explain what the diagram shows
   * - Highlight key architectural decisions visible in the diagram
   * - Call out important relationships or patterns
   * - Provide context not obvious from the diagram alone
   *
   * @example "Shows how the authentication service integrates with the API gateway using OAuth 2.0.
   * Note the token validation happens at the gateway level to reduce latency."
   */
  readonly description: string;

  /**
   * Type of diagram for categorization and rendering guidance
   *
   * Helps readers understand the level of abstraction and guides diagram creation.
   *
   * - `system_c4`: Highest level - system boundaries, external actors, context
   * - `container_c4`: Containers/services level - deployment units, databases
   * - `component_c4`: Component level - internal structure, modules, classes
   * - `sequence`: Interaction flows - API calls, message sequences, protocols
   * - `workflow`: Process flows - business logic, decision trees, state machines
   *
   * @example "system_c4" for showing how the system fits in the broader landscape
   * @example "sequence" for showing API request/response flows
   */
  readonly diagramType:
    | 'system_c4'
    | 'container_c4'
    | 'component_c4'
    | 'sequence'
    | 'workflow';

  /**
   * Mermaid diagram syntax (1-50000 characters)
   *
   * Valid Mermaid code that will be rendered in a code block with syntax highlighting.
   * Confluence will attempt to render the Mermaid diagram if the plugin is available.
   *
   * **Guidelines**:
   * - Use valid Mermaid syntax (validated at Confluence rendering time, not at creation)
   * - Keep diagrams focused - aim for 10-15 nodes maximum for readability
   * - Use descriptive node labels
   * - Include arrows/relationships that show the key architectural decisions
   * - Test your Mermaid syntax in a Mermaid live editor before submitting
   *
   * @example "graph TD\n  A[User] -->|HTTPS| B[API Gateway]\n  B --> C[Auth Service]\n  B --> D[Data Service]"
   * @example "sequenceDiagram\n  Client->>API: POST /auth/login\n  API->>Database: Validate credentials\n  Database-->>API: User data\n  API-->>Client: JWT token"
   *
   * @see {@link https://mermaid.live/ Mermaid Live Editor} for testing syntax
   */
  readonly mermaidSyntax: string;

  /**
   * Optional Miro URL for inline diagram viewing and external linking (max 1000 characters)
   *
   * Serves two purposes:
   * 1. **Inline Embedding**: Rendered as an embedded Miro board within a Confluence expand component
   * 2. **External Link**: Also rendered as a clickable "View in Miro →" link below the diagram
   *
   * **Use Cases**:
   * - Embed interactive Miro boards directly in ADR documentation
   * - Allow stakeholders to view and interact with diagrams without navigating away
   * - Provide zoom/pan functionality for complex architectural diagrams
   * - Enable collaborative editing and brainstorming via external link
   *
   * **Supported URL Formats**:
   * - Regular board URL: `https://miro.com/app/board/uXjVJuI6VdI=/`
   * - Embed URL with token: `https://miro.com/app/live-embed/uXjVJuI6VdI=/?boardAccessToken=TOKEN`
   * - Any Miro board URL (Confluence will handle access based on viewer's permissions)
   *
   * **Access Control**:
   * - If no `boardAccessToken` is provided, Confluence uses the viewer's Miro permissions
   * - Public boards work without authentication
   * - Private boards require viewer to have Miro access to the board
   *
   * **Optional Query Parameters**:
   * - `boardAccessToken`: Explicit access token for the board (optional)
   * - `autoplay`: Controls auto-start behavior (optional)
   * - `embedMode`: Controls UI visibility (e.g., view_only_without_ui) (optional)
   * - `moveToWidget`: Focuses on specific widget (optional)
   *
   * @example "https://miro.com/app/board/uXjVJuI6VdI=/" // Regular board URL (uses viewer's permissions)
   * @example "https://miro.com/app/live-embed/uXjVJuI6VdI=/?boardAccessToken=TOKEN&autoplay=true"
   * @example "https://miro.com/app/live-embed/abc123/?moveToWidget=78910"
   *
   * @see {@link https://developers.miro.com/docs/embed-miro-boards Miro Embed Documentation}
   */
  readonly miroLink?: string;
}

/**
 * Plain text paragraph within code examples section
 *
 * Represents explanatory text that provides context for code blocks.
 * Text content is rendered as plain ADF paragraphs without inline formatting.
 *
 * @example
 * ```typescript
 * const textContent: TextContent = {
 *   type: 'text',
 *   content: 'This example demonstrates JWT authentication with refresh tokens:'
 * };
 * ```
 */
export interface TextContent {
  /**
   * Discriminator field - always 'text'
   */
  readonly type: 'text';

  /**
   * Plain text content (1-10000 characters)
   * Preserves whitespace and line breaks
   */
  readonly content: string;
}

/**
 * Code block with optional syntax highlighting
 *
 * Represents a code snippet that will be rendered as an ADF code block.
 * Supports 50+ programming languages for syntax highlighting in Confluence.
 *
 * @example
 * ```typescript
 * const codeBlock: CodeBlockContent = {
 *   type: 'code',
 *   language: 'typescript',
 *   code: 'interface User {\n  id: string;\n  name: string;\n}'
 * };
 * ```
 */
export interface CodeBlockContent {
  /**
   * Discriminator field - always 'code'
   */
  readonly type: 'code';

  /**
   * Optional programming language for syntax highlighting
   * Supports 50+ languages including: typescript, javascript, json, yaml, sql, python, java, etc.
   */
  readonly language?: string;

  /**
   * Code content (1-50000 characters)
   * Preserves all whitespace, indentation, and line breaks
   */
  readonly code: string;
}

/**
 * Grouped code example with title and content items
 *
 * Represents a titled group of related code examples and explanatory text.
 * Rendered as a single expand component in Confluence with the title as the expand header.
 *
 * @example
 * ```typescript
 * const groupedExample: CodeExampleGroup = {
 *   type: 'group',
 *   title: 'TypeScript SDK initialization and flag evaluation',
 *   items: [
 *     { type: 'text', content: 'Initialize the LaunchDarkly client:' },
 *     { type: 'code', language: 'typescript', code: 'const client = LaunchDarkly.init(sdkKey);' },
 *     { type: 'text', content: 'Evaluate a feature flag:' },
 *     { type: 'code', language: 'typescript', code: 'const result = await client.variation(flagKey, user, false);' }
 *   ]
 * };
 * ```
 */
export interface CodeExampleGroup {
  /**
   * Discriminator field - always 'group'
   */
  readonly type: 'group';

  /**
   * Title for the code example group (3-200 characters)
   * Rendered as the expand component title in Confluence
   */
  readonly title: string;

  /**
   * Array of text and code content items within this group
   * All items are rendered within a single expand component
   */
  readonly items: Array<TextContent | CodeBlockContent>;
}

/**
 * Discriminated union for code example content items
 *
 * Can be individual text/code items OR a grouped collection with a title.
 * Groups are rendered as expand components, individual items are rendered inline.
 *
 * @example
 * ```typescript
 * // Individual items (legacy format)
 * const codeExamples: CodeExampleContent[] = [
 *   { type: 'text', content: 'TypeScript example:' },
 *   { type: 'code', language: 'typescript', code: 'const x = 42;' }
 * ];
 *
 * // Grouped items (new format)
 * const codeExamples: CodeExampleContent[] = [
 *   {
 *     type: 'group',
 *     title: 'Basic TypeScript Examples',
 *     items: [
 *       { type: 'text', content: 'Variable declaration:' },
 *       { type: 'code', language: 'typescript', code: 'const x = 42;' },
 *       { type: 'text', content: 'Function definition:' },
 *       { type: 'code', language: 'typescript', code: 'function add(a: number, b: number) { return a + b; }' }
 *     ]
 *   }
 * ];
 * ```
 */
export type CodeExampleContent =
  | TextContent
  | CodeBlockContent
  | CodeExampleGroup;

// ADR Option Interface
export interface ADROption {
  optionIndex: number;
  name: string;
  overview: string;
  architectureDiagram?: string;

  /** Optional array of diagrams (0-4) to visualize this option */
  diagrams?: ADROptionDiagram[];

  /**
   * Optional array of code examples with explanatory text
   *
   * Each item is either a text paragraph or a code block.
   * Rendered in Confluence after the overview and before diagrams.
   *
   * @example
   * ```typescript
   * codeExamples: [
   *   { type: 'text', content: 'Basic Express server setup:' },
   *   { type: 'code', language: 'typescript', code: 'import express from "express";\nconst app = express();' }
   * ]
   * ```
   */
  codeExamples?: CodeExampleContent[];

  /** Pros of this option (minimum 1, maximum 3) */
  pros: string[];

  /** Cons of this option (minimum 1, maximum 3) */
  cons: string[];

  keyBenefits: string[];
  keyRisks: string[];
}

// Option Assessment Interface
export interface OptionAssessment {
  /** Numeric rating (1=lowest/unacceptable, 2=poor, 3=acceptable, 4=good, 5=excellent) */
  score: number;
  /** Explanation for the score assigned. Be specific with quantitative details (e.g., 'Sub-100ms latency' not just 'Fast'). 10-500 characters. */
  rationale: string;
}

// Evaluation Criteria Interface (new format)
export interface EvaluationCriteria {
  /** Weight as percentage (0-100). All criteria weights must sum to 100. */
  weight: number;
  description?: string;
  options: Record<number, OptionAssessment>;
}

// Evaluation Criteria Map Type (supports both new and legacy formats)
export type EvaluationCriteriaMap = Record<string, EvaluationCriteria | string>;

// ADR Decision Outcome Interface
export interface ADRDecisionOutcome {
  selectedOption: string;
  justification: string[];
  stakeholders: {
    decisionMakers?: string[];
    consulted?: string[];
    informed?: string[];
  };
}

// ADR ARB Review Interface
export interface ADRARBReview {
  receivedOn?: string;
  initialScreeningCompleted?: string;
  scheduledForReview?: string;
  additionalInfoRequested?: string;
  recommendations?: string;
  nextSteps?: string;
}

// ADR Implementation Plan Interface
export interface ADRImplementationPlan {
  keyMilestones?: Array<{
    milestone: string;
    description: string;
    targetDate: string;
    owner: string;
    status: string;
  }>;
  responsibilities?: Array<{
    team: string;
    responsibility: string;
    primaryOwner: string;
    startDate?: string;
    endDate?: string;
  }>;
}

// ADR Template Context for Confluence
export interface ADRTemplateContext {
  adrId: string;
  title: string;
  status: ADRStatus;
  overview: ADROverview;
  problemStatement: ADRProblemStatement;
  options: ADROption[];
  evaluationCriteria: EvaluationCriteriaMap | null;
  decisionOutcome: ADRDecisionOutcome | null;
  arbReview: ADRARBReview | null;
  implementationPlan: ADRImplementationPlan | null;
  relatedInformation: {
    dependencies?: ADRDependency[];
    references?: Array<{ reference: string; link: string; type: string }>;
  } | null;
  tags: string[];
  decisionDate: Date | null;
  supersededBy: string | null;
  updatedAt: Date;
}
