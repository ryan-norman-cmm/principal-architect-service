# Technical Design

## Architecture Overview

The confluence-wiki-markup feature replaces the existing HTML-based ADR publishing system with a comprehensive wiki markup builder that generates native Confluence wiki syntax. This design follows the established patterns in the confluence-client library, particularly the builder and mapper patterns used for composable content generation.

```mermaid
graph TB
    subgraph "API Layer"
        ADRService[ADR Service]
        ADRPublisher[ADRConfluencePublisherService]
    end

    subgraph "Confluence Client Library"
        WikiBuilder[WikiMarkupBuilder]
        ADRWikiMapper[ADRToWikiMarkupMapper]
        WikiElements[Wiki Markup Elements]
        WikiValidators[Wiki Markup Validators]
        ConfluenceService[ConfluenceService]
    end

    subgraph "External"
        ConfluenceAPI[Confluence REST API]
    end

    ADRService --> ADRPublisher
    ADRPublisher --> ADRWikiMapper
    ADRWikiMapper --> WikiBuilder
    WikiBuilder --> WikiElements
    WikiBuilder --> WikiValidators
    ADRPublisher --> ConfluenceService
    ConfluenceService --> ConfluenceAPI

    style WikiBuilder fill:#f9f,stroke:#333,stroke-width:4px
    style ADRWikiMapper fill:#f9f,stroke:#333,stroke-width:4px
```

## Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant ADRService
    participant ADRPublisher as ADRConfluencePublisherService
    participant Mapper as ADRToWikiMarkupMapper
    participant Builder as WikiMarkupBuilder
    participant Service as ConfluenceService
    participant API as Confluence API

    User->>ADRService: Publish ADR
    ADRService->>ADRPublisher: publishToConfluence(adr)
    ADRPublisher->>ADRPublisher: extractPageIdFromUrl()
    ADRPublisher->>Mapper: mapToWikiMarkup(adr)
    Mapper->>Mapper: validateADR(adr)
    Mapper->>Builder: build()

    loop For each section
        Builder->>Builder: addSection(content)
        Builder->>Builder: validateMarkup()
    end

    Builder->>Mapper: return wikiMarkup
    Mapper->>ADRPublisher: return content
    ADRPublisher->>Service: updatePage(pageId, content, title)
    Service->>API: PUT /content/{pageId}
    API-->>Service: 200 OK
    Service-->>ADRPublisher: PublishResult
    ADRPublisher-->>User: Success
```

## Component Design

### 1. WikiMarkupBuilder (Core Component)

**Location:** `/libs/confluence-client/src/lib/wiki-markup/wiki-markup.builder.ts`

**Purpose:** Provides a fluent builder API for composing Confluence wiki markup with proper formatting and validation

**Interface:**

```typescript
export class WikiMarkupBuilder {
  private content: string[] = [];
  private validators: WikiMarkupValidator[] = [];

  // Section Management
  heading(level: 1 | 2 | 3 | 4 | 5 | 6, text: string): WikiMarkupBuilder;
  paragraph(text: string): WikiMarkupBuilder;
  lineBreak(): WikiMarkupBuilder;
  horizontalRule(): WikiMarkupBuilder;

  // Tables
  table(): TableBuilder;
  tableRow(cells: string[]): WikiMarkupBuilder;

  // Formatting
  bold(text: string): string;
  italic(text: string): string;
  underline(text: string): string;
  strikethrough(text: string): string;
  monospace(text: string): string;

  // Lists
  bulletList(items: string[]): WikiMarkupBuilder;
  numberedList(items: string[]): WikiMarkupBuilder;

  // Panels & Sections
  panel(type: PanelType, content: string): WikiMarkupBuilder;
  expand(title: string, content: string): WikiMarkupBuilder;

  // Special Elements
  status(label: string, color: StatusColor): WikiMarkupBuilder;
  codeBlock(language: string, code: string): WikiMarkupBuilder;
  quote(text: string): WikiMarkupBuilder;

  // Links & Media
  link(url: string, text?: string): string;
  image(url: string, alt?: string): string;

  // Macros
  tableOfContents(): WikiMarkupBuilder;
  info(content: string): WikiMarkupBuilder;
  warning(content: string): WikiMarkupBuilder;
  note(content: string): WikiMarkupBuilder;
  tip(content: string): WikiMarkupBuilder;

  // Builder Methods
  addRaw(markup: string): WikiMarkupBuilder;
  validate(): ValidationResult;
  build(): string;
}
```

**Responsibilities:**

- Compose wiki markup using method chaining
- Ensure proper escaping of special characters
- Validate markup syntax before building
- Provide helper methods for common formatting patterns
- Support all Confluence wiki markup features

### 2. ADRToWikiMarkupMapper

**Location:** `/libs/confluence-client/src/lib/mappers/adr-to-wiki-markup.mapper.ts`

**Purpose:** Maps ADR entities to wiki markup format using WikiMarkupBuilder

**Interface:**

```typescript
export class ADRToWikiMarkupMapper {
  static mapToWikiMarkup(adr: ArchitectureDecisionRecord): string;
  static generateTitle(adr: ArchitectureDecisionRecord): string;
  static validateADR(adr: ArchitectureDecisionRecord): string[];

  private static buildOverviewSection(
    builder: WikiMarkupBuilder,
    overview: ADROverview
  ): void;
  private static buildProblemStatement(
    builder: WikiMarkupBuilder,
    statement: ADRProblemStatement
  ): void;
  private static buildOptions(
    builder: WikiMarkupBuilder,
    options: ADROption[]
  ): void;
  private static buildEvaluationCriteria(
    builder: WikiMarkupBuilder,
    criteria: EvaluationCriteriaMap | null
  ): void;
  private static buildDecisionOutcome(
    builder: WikiMarkupBuilder,
    outcome: ADRDecisionOutcome | null
  ): void;
  private static buildImplementationPlan(
    builder: WikiMarkupBuilder,
    plan: ADRImplementationPlan | null
  ): void;
  private static buildARBReview(
    builder: WikiMarkupBuilder,
    review: ADRARBReview | null
  ): void;
  private static buildRelatedInformation(
    builder: WikiMarkupBuilder,
    info: RelatedInformation | null
  ): void;
}
```

**Responsibilities:**

- Transform ADR data structure to wiki markup
- Handle null/optional fields gracefully
- Apply consistent formatting across ADR sections
- Validate ADR completeness before mapping
- Generate appropriate section headings and structure

### 3. Wiki Markup Elements

**Location:** `/libs/confluence-client/src/lib/wiki-markup/elements/`

**Purpose:** Individual element builders for complex wiki markup structures

**Components:**

```typescript
// Table Builder
export class TableBuilder {
  withHeaders(headers: string[]): TableBuilder;
  withRow(cells: string[]): TableBuilder;
  withColumnWidths(widths: string[]): TableBuilder;
  withHeaderColor(color: string): TableBuilder;
  build(): string;
}

// Panel Builder
export class PanelBuilder {
  withType(type: 'info' | 'warning' | 'note' | 'tip'): PanelBuilder;
  withTitle(title: string): PanelBuilder;
  withContent(content: string): PanelBuilder;
  withBorderColor(color: string): PanelBuilder;
  build(): string;
}

// Status Builder
export class StatusBuilder {
  withLabel(label: string): StatusBuilder;
  withColor(color: 'green' | 'yellow' | 'red' | 'grey' | 'blue'): StatusBuilder;
  withSubtle(subtle: boolean): StatusBuilder;
  build(): string;
}
```

**Responsibilities:**

- Encapsulate complex markup patterns
- Provide type-safe builders for structured elements
- Handle element-specific validation
- Generate properly formatted wiki syntax

### 4. Wiki Markup Validators

**Location:** `/libs/confluence-client/src/lib/wiki-markup/validators/`

**Purpose:** Validate wiki markup syntax and content

**Interface:**

```typescript
export interface WikiMarkupValidator {
  validate(markup: string): ValidationResult
}

export class HeadingValidator implements WikiMarkupValidator
export class TableValidator implements WikiMarkupValidator
export class LinkValidator implements WikiMarkupValidator
export class MacroValidator implements WikiMarkupValidator

export class ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}
```

**Responsibilities:**

- Validate wiki markup syntax
- Check for unescaped special characters
- Ensure proper nesting of elements
- Verify macro syntax correctness

### 5. ConfluenceService Updates

**Location:** `/libs/confluence-client/src/lib/confluence.service.ts`

**Modifications:**

```typescript
export class ConfluenceService {
  // Existing methods remain unchanged

  // Updated to use wiki markup internally
  async publishADR(adr: ArchitectureDecisionRecord): Promise<PublishResult> {
    const title = ADRToWikiMarkupMapper.generateTitle(adr);
    const wikiMarkup = ADRToWikiMarkupMapper.mapToWikiMarkup(adr);

    // Convert wiki markup to storage format for API
    const storageFormat = this.convertWikiToStorage(wikiMarkup);

    // Rest of implementation remains the same
    return await this.updatePage(pageId, storageFormat, title);
  }

  private convertWikiToStorage(wikiMarkup: string): string {
    // Confluence API handles wiki-to-storage conversion
    // when representation is set to 'wiki'
    return wikiMarkup;
  }
}
```

## Data Models

### Wiki Markup Types

```typescript
// Enums for type safety
export enum PanelType {
  INFO = 'info',
  WARNING = 'warning',
  NOTE = 'note',
  TIP = 'tip',
  SUCCESS = 'success',
  ERROR = 'error',
}

export enum StatusColor {
  GREEN = 'Green',
  YELLOW = 'Yellow',
  RED = 'Red',
  GREY = 'Grey',
  BLUE = 'Blue',
}

export enum HeadingLevel {
  H1 = 1,
  H2 = 2,
  H3 = 3,
  H4 = 4,
  H5 = 5,
  H6 = 6,
}

// Configuration types
export interface WikiMarkupConfig {
  escapeSpecialChars: boolean;
  validateOnBuild: boolean;
  formatOutput: boolean;
}

export interface TableConfig {
  headers?: string[];
  columnWidths?: string[];
  headerColor?: string;
  sortable?: boolean;
}
```

## API Design

### Public API

```typescript
// Main mapper API (replaces existing ADRToConfluenceMapper)
export class ADRToWikiMarkupMapper {
  static mapToWikiMarkup(adr: ArchitectureDecisionRecord): string;
  static generateTitle(adr: ArchitectureDecisionRecord): string;
  static validateADR(adr: ArchitectureDecisionRecord): string[];
}

// Builder API for extensibility
export class WikiMarkupBuilder {
  static create(config?: WikiMarkupConfig): WikiMarkupBuilder;
  // ... builder methods
  build(): string;
}
```

### Internal API Updates

The ADRConfluencePublisherService requires minimal changes:

```typescript
// Before (using HTML templates)
const context = ADRToConfluenceMapper.mapToTemplateContext(adr);
const content = ADRTemplate.generate(context);

// After (using wiki markup)
const content = ADRToWikiMarkupMapper.mapToWikiMarkup(adr);
const title = ADRToWikiMarkupMapper.generateTitle(adr);
```

## Technology Decisions

### 1. Wiki Markup Over Storage Format

**Decision:** Generate wiki markup instead of storage format (HTML/XML)
**Rationale:**

- Wiki markup is more maintainable and readable
- Confluence API can convert wiki to storage automatically
- Aligns with requirement for comprehensive wiki markup support
- Easier to test and debug

### 2. Builder Pattern Implementation

**Decision:** Use fluent builder pattern for wiki markup composition
**Rationale:**

- Follows existing patterns in codebase (similar to template builders)
- Provides composable and reusable markup generation
- Enables method chaining for cleaner code
- Type-safe API with compile-time checks

### 3. Co-located Tests

**Decision:** Place test files alongside implementation files
**Rationale:**

- Follows existing pattern in confluence-client library
- Easier to maintain tests with related code
- Supports TDD approach as specified in requirements
- NX monorepo convention

### 4. Separate Element Builders

**Decision:** Create dedicated builders for complex elements (tables, panels)
**Rationale:**

- Single Responsibility Principle
- Reusable across different document types
- Easier to test complex markup generation
- Future extensibility for non-ADR documents

### 5. Validation Layer

**Decision:** Implement separate validation layer for wiki markup
**Rationale:**

- Catch markup errors before sending to Confluence
- Better error messages for developers
- Prevent invalid markup from reaching API
- Support for custom validation rules

## Testing Strategy

### Unit Tests

**WikiMarkupBuilder Tests** (`wiki-markup.builder.spec.ts`):

- Test each markup method generates correct syntax
- Verify method chaining works correctly
- Test special character escaping
- Validate error handling for invalid inputs
- Test build output formatting

**ADRToWikiMarkupMapper Tests** (`adr-to-wiki-markup.mapper.spec.ts`):

- Test complete ADR mapping with all fields
- Test with minimal required fields only
- Test null/undefined field handling
- Test special characters in content
- Verify section ordering and structure

**Element Builder Tests** (per element):

- Test valid configurations
- Test edge cases (empty values, special chars)
- Verify generated markup syntax
- Test builder method chaining

### Integration Tests

**ConfluenceService Integration**:

- Test wiki markup to storage conversion
- Verify API accepts generated markup
- Test page creation with wiki markup
- Test page updates with wiki markup

### E2E Tests

**Test Environment:**

- Use Docker Compose for test services
- Mock Confluence API responses for cost efficiency
- Use real database for ADR entities
- Reset test data between test runs

**Test Scenarios:**

1. **Complete ADR Publishing Flow**:

   - Create ADR entity with all fields
   - Publish to Confluence using wiki markup
   - Verify generated markup structure
   - Confirm successful API response

2. **Markup Feature Coverage**:

   - Test all wiki markup features are generated
   - Verify tables, panels, status labels render correctly
   - Test code blocks with syntax highlighting
   - Verify expandable sections work

3. **Edge Cases**:
   - ADR with minimal fields
   - ADR with special characters
   - Very long content sections
   - Different ADR statuses

**Test Data Location:** `/libs/confluence-client/src/lib/wiki-markup/__fixtures__/`

- `complete-adr.json` - ADR with all fields populated
- `minimal-adr.json` - ADR with only required fields
- `special-chars-adr.json` - ADR with special characters
- `expected-wiki-markup.txt` - Expected wiki markup output samples

## Migration Plan

### Phase 1: Implement New Components

1. Create WikiMarkupBuilder and element builders
2. Implement ADRToWikiMarkupMapper
3. Add comprehensive unit tests
4. Validate against wiki markup specification

### Phase 2: Integration

1. Update ConfluenceService to support wiki markup
2. Modify ADRConfluencePublisherService to use new mapper
3. Run parallel testing (old vs new implementation)
4. Verify no regression in functionality

### Phase 3: Cleanup

1. Remove `adr-to-confluence.mapper.ts` and tests
2. Remove `adr.template.ts` and tests
3. Update library exports in `index.ts`
4. Update documentation

## Success Criteria

- ✅ All ADR fields represented in wiki markup output
- ✅ Support for all Confluence wiki markup features
- ✅ Backward compatible API (ConfluenceService.updatePage unchanged)
- ✅ 90%+ test coverage for wiki markup components
- ✅ E2E tests pass for all ADR scenarios
- ✅ Clean removal of legacy implementation
- ✅ Performance: < 100ms generation time for typical ADRs

## Out of Scope

- Publishing non-ADR document types (future phase)
- Direct storage format (XML) generation
- Confluence API authentication changes
- Modification of ADR entity structure
- Support for Confluence macros beyond basic ones
- Real-time preview of wiki markup
