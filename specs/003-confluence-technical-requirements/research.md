# Research: ADF Table Patterns for Technical Requirements Publishing

## Research Questions

1. **Large Table Handling** - How to structure tables with 100+ rows efficiently
2. **Multi-Column Tables** - Optimal patterns for 6-7 column tables (RBAC, workflows)
3. **Dynamic Column Tables** - Decision tables where columns are determined by data
4. **Code Formatting** - When to use inline code vs code blocks for technical content
5. **Table Performance** - Any considerations for rendering large tables

---

## Findings

### 1. Large Table Handling

**Decision**: Chunk large tables into subsections using heading-based organization with conditional rendering

**Rationale**: Based on `product-requirements-to-adf.mapper.ts`, the codebase does not attempt to render single tables with 100+ rows. Instead, it uses:

- H2/H3 headings to organize tables semantically
- Separate tables for different conceptual groups
- Conditional rendering (length checks) to show/hide tables
- Summary tables at the top with overview data, detailed tables below

**Evidence from codebase**:

```typescript
// InitiativeReleasesToADFMapper uses tiered structure
private buildReleaseOverview(builder, resource) {
  builder.heading(1, 'Release Overview');
  this.buildSummaryTable(builder, resource.release_overview.summary_table);
  builder.heading(2, 'Key Insights');
  this.buildKeyInsights(builder, resource); // Further broken down with sub-tables
}

// ProductRequirementsToADFMapper explicitly separates concerns
if (businessRisks.length === 0) {
  builder.paragraph('None identified');
} else {
  builder.table(t => { /* Business Risks table */ });
}
```

**Key Pattern**: No single monolithic table. Instead:

- Separate tables by domain/concept
- Use headings (H2, H3, H4) to organize
- Always check array length before rendering table
- Show placeholder text ("None identified") when empty

**Recommendation for Technical Requirements**: Break 100+ row tables into logical groups:

- OAuth2 scopes: Group by provider/resource type
- RBAC tables: Separate by role or permission domain
- Workflows: One table per workflow or milestone
- Decision tables: Group by business domain or decision category

---

### 2. Multi-Column Tables

**Decision**: 5-7 column tables are safe and commonly used; use consistent header styling with optional background colors

**Rationale**: Analysis shows:

- Most frequently used: 3-5 column tables
- Maximum observed: 7-column table (Release Overview in initiative-releases-to-adf.mapper.ts)
- All multi-column tables use `TableRowBuilder.header()` and `TableRowBuilder.cell()` methods
- Styling applied via `CellOptions` interface: background colors and colwidth arrays

**Evidence from codebase**:

```typescript
// 7-column summary table (highest column count observed)
private buildSummaryTable(builder, summaryTable) {
  builder.table(tableBuilder => {
    tableBuilder.row(row => {
      row.header('Release ID');
      row.header('Name');
      row.header('Seq');
      row.header('Priority');
      row.header('User Capability');
      row.header('Category');
      row.header('Dependencies');
    });
    for (const release of summaryTable) {
      tableBuilder.row(row => {
        row.cell(release.release_id);
        row.cell(release.name);
        row.cell(String(release.sequence_number));
        row.cell(release.priority_score.toFixed(1));
        row.cell(release.user_capability);
        row.cell(p => {
          const emojiMap = { MVP: '🟢', CONDITIONAL: '🟡', DEFER: '⚪' };
          p.text(`${emojiMap[release.category]} `).bold(release.category);
        });
        row.cell(release.dependencies || 'None');
      });
    }
  });
}

// Multi-column table with background styling
builder.table(t => {
  t.row(r => {
    r.header('Criteria', { background: '#deebff' });
    r.header('Weight', { background: '#deebff' });
    optionNames.forEach(name => r.header(name, { background: '#deebff' }));
  });
  // ... rows with data
});
```

**Cell Styling Patterns**:

```typescript
// Interface shows available options
interface CellOptions {
  background?: string; // Color codes: #deebff, #e3fcef, #ffebe6, #fffae6
  colwidth?: number[]; // Column width in pixels
}

// Common color patterns observed:
#deebff; // Light blue (for headers in decision tables)
#e3fcef; // Light green (for approval/status rows)
#ffebe6; // Light red (for risk/warning content)
#fffae6; // Light yellow (for caution/alternative content)
```

**Recommendation for Technical Requirements RBAC Table**:

```typescript
// Example: 6-column RBAC table structure
private buildRBACTable(builder, roles) {
  builder.table(t => {
    t.row(r => {
      r.header('Role', { background: '#deebff' });
      r.header('Read', { background: '#deebff' });
      r.header('Create', { background: '#deebff' });
      r.header('Update', { background: '#deebff' });
      r.header('Delete', { background: '#deebff' });
      r.header('Restrictions', { background: '#deebff' });
    });
    roles.forEach(role => {
      t.row(r => {
        r.cell(role.name);
        r.cell(role.canRead ? '✓' : '');
        r.cell(role.canCreate ? '✓' : '');
        r.cell(role.canUpdate ? '✓' : '');
        r.cell(role.canDelete ? '✓' : '');
        r.cell(role.restrictions.join(', '));
      });
    });
  });
}
```

---

### 3. Dynamic Column Tables

**Decision**: Use evaluation criteria pattern with option names determined at runtime; build headers dynamically from first data row

**Rationale**: The ADR mapper demonstrates this exact pattern. In `adr-to-adf.mapper.ts`, the evaluation criteria table has:

- Fixed first 2 columns (Criteria, Weight)
- Dynamic columns based on available options
- Row-based iteration with dynamic cell generation

**Evidence from codebase**:

```typescript
// From adr-to-adf.mapper.ts - Dynamic column pattern
private buildEvaluationCriteriaSection(adr, builder) {
  builder.heading(2, 'Evaluation Criteria');

  const criteria = adr.evaluationCriteria;
  const criteriaNames = Object.keys(criteria);

  // Extract option names from first criteria
  const firstCriteria = criteria[criteriaNames[0]];
  if (typeof firstCriteria === 'string') {
    return; // Skip legacy format
  }

  const optionNames = Object.keys(firstCriteria.options);

  builder.table(t => {
    // Header row - DYNAMIC: Criteria | Weight | Option1 | Option2 | ...
    t.row(r => {
      r.header('Criteria', { background: '#deebff' });
      r.header('Weight', { background: '#deebff' });
      optionNames.forEach(name => r.header(name, { background: '#deebff' }));
    });

    // Data rows - DYNAMIC: iterate and build per-option cells
    criteriaNames.forEach(criteriaName => {
      const criteriaData = criteria[criteriaName];
      const ec = criteriaData;
      t.row(r => {
        r.header(criteriaName, { background: '#deebff' });
        r.cell(ec.weight);
        optionNames.forEach(optionName => {
          const assessment = ec.options[optionName];
          r.cell(
            `${this.getRatingIndicator(assessment.rating)} ${assessment.assessment}`
          );
        });
      });
    });
  });
}
```

**Key Pattern Elements**:

1. Extract column names once from first data item
2. Use `.forEach()` inside header row builder to generate dynamic headers
3. Use `.forEach()` inside data row builder to generate corresponding cells
4. Always validate data shape before processing (type checking)

**Recommendation for Technical Requirements Decision Tables**:

```typescript
// Example: Dynamic decision table where conditions/outcomes vary per scenario
private buildDecisionTable(builder, scenarios) {
  // Determine which conditions are actually used
  const allConditionKeys = new Set();
  scenarios.forEach(s => Object.keys(s.conditions).forEach(k => allConditionKeys.add(k)));
  const conditionKeys = Array.from(allConditionKeys);

  builder.table(t => {
    // Dynamic headers: Scenario | [all condition columns] | Outcome
    t.row(r => {
      r.header('Scenario', { background: '#deebff' });
      conditionKeys.forEach(key => r.header(key, { background: '#deebff' }));
      r.header('Outcome', { background: '#deebff' });
    });

    // Data rows with dynamic condition columns
    scenarios.forEach(scenario => {
      t.row(r => {
        r.cell(scenario.name);
        conditionKeys.forEach(key => {
          r.cell(scenario.conditions[key] || 'N/A');
        });
        r.cell(scenario.outcome);
      });
    });
  });
}
```

---

### 4. Code Formatting

**Decision**: Use inline code for technical identifiers/keywords; use code blocks for multi-line content or examples

**Rationale**: ADF supports both inline code marks and code blocks. The codebase shows:

- Inline code used for field names, values, single tokens
- Code blocks for config, examples, multi-line content
- String concatenation for combining text and code

**Evidence from codebase**:

```typescript
// InlineBuilder supports inline code via marks
code(content: string): this {
  return this.text(content, [{ type: 'code' }]);
}

// Example usage in table cells
r.cell(role.permissions
  .map(p => `${p.resource}: ${p.actions.join(', ')}`)
  .join('; ')  // Multiple inline items joined with semicolon
);

// Code block pattern
codeBlock(languageOrCode: CodeBlockLanguage | string, code?: string): this {
  const language = code !== undefined ? languageOrCode : undefined;
  const codeContent = code !== undefined ? code : languageOrCode;

  const codeBlock: ADFCodeBlock = {
    type: 'codeBlock',
    attrs: language ? { language } : {},
    content: [{ type: 'text', text: codeContent }],
  };
  this.content.push(codeBlock);
  return this;
}
```

**Inline Code Pattern** (from ParagraphBuilder):

```typescript
p.code('resourceId'); // Single identifier
p.code('action:read'); // Colon-separated values
p.code('field_name'); // Field names
```

**Code Block Pattern** (from ADFBuilder):

```typescript
builder.codeBlock('json', '{ "role": "admin", "perms": ["read", "write"] }');
builder.codeBlock('yaml', 'scopes:\n  - read\n  - write');
builder.codeBlock('plaintext', 'Multi-line raw text...');
```

**Recommendation for Technical Requirements**:

```typescript
// OAuth2 scopes: Use inline code for scope names
p.text('Scope: ').code('user:profile').text(' - Read user profile');

// Complex examples: Use code blocks
builder.codeBlock(
  'json',
  JSON.stringify(
    {
      scope: 'user:profile user:email',
      grantType: 'authorization_code',
    },
    null,
    2
  )
);

// Table cells with mixed content
r.cell(p => {
  p.text('Grant Type: ')
    .code('authorization_code')
    .hardBreak()
    .text('Scope: ')
    .code('user:profile');
});
```

---

### 5. Table Performance

**Decision**: No special rendering optimizations needed; Confluence ADF handles standard table sizes; focus on content organization instead

**Rationale**: Analysis shows:

- Mapper documentation explicitly states: "Efficiently handles large documents with 50+ releases, completing transformation in under 1 second"
- No pagination or lazy-loading used
- No virtual scrolling patterns
- All tables built in single pass
- ADFBuilder uses streaming approach via callback pattern

**Evidence from codebase**:

```typescript
/**
 * Performance: Efficiently handles large documents with 50+ releases,
 * completing transformation in under 1 second. The mapper uses a
 * streaming approach via ADFBuilder to avoid memory bloat.
 */
export class InitiativeReleasesToADFMapper {
  mapToADF(resource: StoredInitiativeRelease): ADFDoc {
    const builder = new ADFBuilder();

    // Build document in sections - streaming pattern
    this.buildInitiativeOverview(builder, resource);
    this.buildReleaseOverview(builder, resource);
    this.buildDetailedReleases(builder, resource);

    const doc = builder.build();

    // Validate before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(`Invalid ADF: ${...}`);
    }

    return doc;
  }
}

// ADFBuilder pattern: Callback-based streaming
builder.table(tableBuilder => {
  tableBuilder.row(row => { /* header */ });
  for (const item of items) {
    tableBuilder.row(row => { /* data */ });
  }
});
```

**Performance Considerations**:

1. **Memory efficiency**: Stream table rows via callbacks, not pre-built arrays
2. **Validation**: Single validation pass after document assembly
3. **Table Size Limit**: Confluence client may have limits (typically 1000 cells per table is safe)
4. **Content Length**: String concatenation in cells is fine; no length restrictions observed

**Optimization Pattern Observed**:

```typescript
// Instead of building all rows first:
const rows = items.map(item => buildRow(item)); // Bad: High memory

// Do this - stream rows as built:
builder.table(t => {
  for (const item of items) {
    t.row(r => {
      r.cell(item.field1);
      r.cell(item.field2);
    });
  }
}); // Good: Streaming
```

**Recommendation for Technical Requirements**: With 100+ rows:

- Chunk tables logically (max 50 rows per table recommended)
- Use conditional rendering for empty tables
- Validate final ADF document before publishing
- Consider subsections with H3 headings for readability

---

## Extracted Patterns

### Pattern 1: Conditional Section Rendering

**Description**: Only render tables and sections if data exists; show placeholder messages otherwise

**Implementation**:

```typescript
const items = resource.items || [];
if (items.length === 0) {
  builder.paragraph('No items defined.');
  builder.rule();
  return;
}

builder.table(t => {
  t.row(r => {
    r.header('Column 1');
    r.header('Column 2');
  });
  items.forEach(item => {
    t.row(r => {
      r.cell(item.field1);
      r.cell(item.field2);
    });
  });
});
builder.rule();
```

**When to use**: Every section with variable data

**Benefits**:

- Cleaner documents (no empty tables)
- Better user experience (explicit "None" message)
- Easy to skim content

**Example from codebase**:

```typescript
// From product-requirements-to-adf.mapper.ts
const openItems = req.requirement_open_items || [];
if (openItems.length === 0) {
  builder.paragraph('No missing requirements identified.');
} else {
  builder.table(t => {
    /* ... */
  });
}
```

---

### Pattern 2: Multi-Column Table with Styling

**Description**: Build tables with consistent header colors and optional cell styling

**Implementation**:

```typescript
builder.table(t => {
  t.row(r => {
    r.header('Column A', { background: '#deebff' });
    r.header('Column B', { background: '#deebff' });
    r.header('Column C', { background: '#deebff' });
  });

  data.forEach(item => {
    t.row(r => {
      r.cell(item.fieldA);
      r.cell(item.fieldB);
      r.cell(item.fieldC, { background: '#fffae6' }); // Optional: style specific cells
    });
  });
});
```

**Color reference** (from codebase):

```
#deebff  - Light blue (headers, info sections)
#e3fcef  - Light green (success, approved states)
#ffebe6  - Light red/pink (errors, risks, problems)
#fffae6  - Light yellow (warnings, alternative options)
```

**When to use**: Tables requiring visual hierarchy or emphasis

**Example from codebase**:

```typescript
// From adr-to-adf.mapper.ts
t.row(r => {
  r.header('Selected Option', { background: '#e3fcef', colwidth: [50] });
  r.cell(outcome?.selectedOption || '', { colwidth: [0] });
});
```

---

### Pattern 3: Inline Formatting in Table Cells

**Description**: Use callback pattern to add formatted content in cells

**Implementation**:

```typescript
builder.table(t => {
  t.row(r => {
    r.header('Item');
    r.header('Details');
    r.header('Status');
  });

  items.forEach(item => {
    t.row(r => {
      r.cell(item.name);

      // Rich inline formatting in cell
      r.cell(p => {
        p.text('Type: ')
          .bold(item.type)
          .hardBreak()
          .text('Value: ')
          .code(item.value);
      });

      // Status with badge
      r.cell(p => {
        const statusColor = item.status === 'active' ? 'green' : 'yellow';
        p.status(item.status, statusColor);
      });
    });
  });
});
```

**When to use**: When cells need more than simple text

**Key methods**:

- `.bold()` - Bold text
- `.code()` - Inline code
- `.hardBreak()` - Line break within cell
- `.status()` - Status badge
- `.link()` - Hyperlink
- `.color()` - Custom text color

**Example from codebase**:

```typescript
// From initiative-releases-to-adf.mapper.ts
row.cell(p => {
  const emojiMap = { MVP: '🟢', CONDITIONAL: '🟡', DEFER: '⚪' };
  p.text(`${emojiMap[release.category]} `).bold(release.category);
});
```

---

### Pattern 4: Dynamic Table Columns from Data

**Description**: Extract unique column names from data objects, build headers dynamically

**Implementation**:

```typescript
// Step 1: Extract unique column keys
const columnKeys = new Set();
data.forEach(item => {
  Object.keys(item.attributes).forEach(key => columnKeys.add(key));
});
const sortedKeys = Array.from(columnKeys).sort();

// Step 2: Build table with dynamic headers
builder.table(t => {
  t.row(r => {
    r.header('Name'); // First static column
    sortedKeys.forEach(key => r.header(key)); // Dynamic headers
    r.header('Notes'); // Last static column
  });

  // Step 3: Build rows with dynamic cells
  data.forEach(item => {
    t.row(r => {
      r.cell(item.name);
      sortedKeys.forEach(key => {
        r.cell(item.attributes[key] || 'N/A');
      });
      r.cell(item.notes);
    });
  });
});
```

**When to use**: When table structure depends on data shape

**Example from codebase**:

```typescript
// From adr-to-adf.mapper.ts
const optionNames = Object.keys(firstCriteria.options);

builder.table(t => {
  t.row(r => {
    r.header('Criteria', { background: '#deebff' });
    r.header('Weight', { background: '#deebff' });
    optionNames.forEach(name => r.header(name, { background: '#deebff' }));
  });

  criteriaNames.forEach(criteriaName => {
    const ec = criteria[criteriaName];
    t.row(r => {
      r.header(criteriaName, { background: '#deebff' });
      r.cell(ec.weight);
      optionNames.forEach(optionName => {
        const assessment = ec.options[optionName];
        r.cell(
          `${this.getRatingIndicator(assessment.rating)} ${
            assessment.assessment
          }`
        );
      });
    });
  });
});
```

---

### Pattern 5: Nested Structures with Sub-Tables

**Description**: Use H2/H3 headings to organize related tables into logical sections

**Implementation**:

```typescript
// Main section
builder.heading(2, 'Access Permissions');

// Subsection 1 with table
builder.heading(3, 'User Roles');
const roles = resource.roles || [];
if (roles.length === 0) {
  builder.paragraph('No roles defined.');
} else {
  builder.table(t => {
    /* role table */
  });
}

// Subsection 2 with table
builder.heading(3, 'Permissions Matrix');
builder.table(t => {
  /* permissions table */
});

builder.rule(); // Separator
```

**When to use**: Organizing large amounts of tabular data

**Benefits**:

- Improved readability
- Better TOC (table of contents) generation
- Easier scanning
- Logical content grouping

**Example from codebase**:

```typescript
// From product-requirements-to-adf.mapper.ts
builder.heading(2, 'Workflows & Processes');
builder.heading(3, 'Workflow Definitions');
builder.table(t => {
  /* workflow summary */
});

builder.heading(3, 'Workflow Steps Detail');
workflows.forEach((wf, index) => {
  builder.heading(4, `Workflow #${index + 1}: ${wf.name}`);
  builder.table(t => {
    /* steps table */
  });
});

builder.heading(3, 'Decision Points');
builder.table(t => {
  /* decision points table */
});

builder.rule();
```

---

### Pattern 6: Multiple Content Types in Single Document

**Description**: Combine tables, panels, lists, and paragraphs using heading-based organization

**Implementation**:

```typescript
builder.heading(2, 'Security Requirements');

// Paragraph explanation
builder.paragraph('All roles must follow principle of least privilege.');

// Table 1
builder.heading(3, 'Access Control List');
builder.table(t => {
  /* ACL table */
});

// Panel with important info
builder.panel('warning', p => {
  p.paragraph(para =>
    para.bold('Critical:').text(' Ensure audit logging is enabled.')
  );
});

// List
builder.heading(3, 'Best Practices');
builder.bulletList(list => {
  list.item('Implement role-based access control');
  list.item('Use multi-factor authentication');
  list.item('Maintain audit logs');
});

// Another table
builder.heading(3, 'OAuth2 Scopes');
builder.table(t => {
  /* scopes table */
});

builder.rule();
```

**When to use**: Complex technical requirements with multiple content types

**Benefits**:

- Comprehensive documentation
- Visual variety aids comprehension
- Multiple entry points for readers

---

## Recommendations for Technical Requirements Mapper

### 1. **Adopt Chunked Table Strategy**

For OAuth2 scopes, RBAC, workflows, and decision tables exceeding 30 rows:

- Split into 3-4 logical groups using H3 headings
- Use consistent table structure across chunks
- Include summary counts at the top level

**Example structure**:

```
## OAuth2 & API Security
### Overview
- Summary table: 5 columns, 1 row with counts
### Scope Groups
- Provider 1 Scopes (table: 3 columns, N rows)
- Provider 2 Scopes (table: 3 columns, N rows)
- Provider 3 Scopes (table: 3 columns, N rows)
```

---

### 2. **Use Dynamic Column Pattern for Scope Matrices**

If scopes need to be shown as a matrix (scope × requirement):

```typescript
// Scopes as columns, requirements as rows
const scopes = extractUniqueScopes(data);
builder.table(t => {
  t.row(r => {
    r.header('Requirement', { background: '#deebff' });
    scopes.forEach(scope => r.header(scope, { background: '#deebff' }));
  });
  requirements.forEach(req => {
    t.row(r => {
      r.cell(req.name);
      scopes.forEach(scope => {
        const supported = req.supportedScopes.includes(scope) ? '✓' : '';
        r.cell(supported);
      });
    });
  });
});
```

---

### 3. **Apply Semantic Header Hierarchy**

```
H1: Feature name (e.g., "Confluence Publisher")
H2: Major sections (Users, Access, Workflows, etc.)
H3: Table topics (Scopes, RBAC, Decisions)
H4: Item details (specific workflow steps, role details)
```

This automatically generates Confluence TOC and improves navigation.

---

### 4. **Leverage Inline Code for Technical Terms**

When building table cells with code identifiers:

```typescript
r.cell(p => {
  p.code('user:profile')
    .text(' - User profile data')
    .hardBreak()
    .code('user:email')
    .text(' - Email address');
});
```

---

### 5. **Use Color Coding Strategically**

- **#deebff** (blue): Headers, neutral information
- **#e3fcef** (green): Approved, enabled, required
- **#ffebe6** (red): Risks, forbidden, deprecated
- **#fffae6** (yellow): Optional, caution, pending

Apply to entire row or specific cells based on emphasis needs.

---

### 6. **Validate and Document**

Always validate generated ADF before publishing:

```typescript
const result = this.validator.validate(doc);
if (!result.valid) {
  throw new Error(
    `Generated ADF is invalid: ${result.errors.map(e => e.message).join(', ')}`
  );
}
```

---

### 7. **Structure Recommendation for Technical Requirements Document**

```markdown
# Technical Requirements: Confluence Publisher

## 1. Document Metadata

- Initiative ID, Status, Owner, Created, Priority

## 2. Summary

- Quick statistics: Roles, Scopes, Workflows count

## 3. Problem & Solution

- Problem statement, proposed solution, benefits

## 4. Users & Access Control

### User Roles

- Table: 5 columns (Role, Responsibilities, Permissions, Restrictions, Notes)

### RBAC Matrix

- Dynamic table with roles × resources

## 5. OAuth2 & API Security

### Scope Overview

- Summary table: Provider, Scope Count, Primary Use

### Scopes by Provider

- Separate table per provider (Scope, Description, Required, Restrictions)

### Scope Matrix

- Dynamic table: Requirement × Scope

## 6. Workflows & Processes

### Workflow Inventory

- Table: Name, Frequency, Volume, Starting Point, Success Endpoint

### Detailed Workflows

- For each workflow: Steps table (Step #, Action, Actor)

### Decision Points

- Dynamic table: Workflow, Decision, Conditions, Outcomes

## 7. UI & Data Requirements

- Screens table, Data elements table, User actions table

## 8. Service Dependencies

- Internal services table, External integrations table

## 9. Risks & Mitigation

- Table: Risk, Probability, Impact, Mitigation, Owner

## 10. Success Metrics

- Table: Metric, Target, Frequency, Owner
```

---

## Key Takeaways

1. **Don't fight the format**: Confluence ADF tables are designed for readable documents, not spreadsheets
2. **Break it up**: Use headings and conditional rendering to organize large datasets
3. **Be consistent**: Use same column count and header styling across similar tables
4. **Think progressive disclosure**: Summary table → Detailed tables → More detail on demand
5. **Validate early**: Always validate ADF against schema before publishing
6. **Test readability**: How will readers find what they need? Optimize for scanning
7. **Use ADF features**: Status badges, color coding, inline formatting enhance comprehension
