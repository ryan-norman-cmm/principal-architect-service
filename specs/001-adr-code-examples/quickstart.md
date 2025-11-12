# Quickstart: ADR Code Examples

**Date**: 2025-11-12
**Purpose**: Quick reference guide for adding code examples to ADR options

## Overview

Add code examples to ADR options to illustrate implementation approaches with syntax-highlighted code blocks and explanatory text. Code examples help stakeholders understand technical differences between architectural options.

---

## Basic Usage

### Adding Code Examples to an ADR Option

```typescript
import type {
  ADROption,
  CodeExampleContent,
  TextContent,
  CodeBlockContent,
} from '@product-initiatives-api/architecture-decision-records-models';

const option: ADROption = {
  optionIndex: 1,
  name: 'REST API with Express',
  overview: 'Build API using Express framework with TypeScript',

  // NEW: Code examples field
  codeExamples: [
    {
      type: 'text',
      content: 'Basic Express server setup with TypeScript:',
    },
    {
      type: 'code',
      language: 'typescript',
      code: `import express from 'express';

const app = express();
app.use(express.json());

app.get('/api/users', (req, res) => {
  res.json({ users: [] });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});`,
    },
    {
      type: 'text',
      content: 'Configuration file for environment variables:',
    },
    {
      type: 'code',
      language: 'json',
      code: `{
  "port": 3000,
  "database": {
    "host": "localhost",
    "name": "mydb"
  }
}`,
    },
  ],

  pros: ['Simple to set up', 'Widely used', 'Large ecosystem'],
  cons: ['Less type safety', 'Runtime errors possible'],
  keyBenefits: ['Fast development', 'Flexible routing'],
  keyRisks: ['Type errors at runtime', 'Dependency management'],
};
```

---

## Common Patterns

### Pattern 1: Single Code Block

**Use Case**: Show a single example without explanation

```typescript
codeExamples: [
  {
    type: 'code',
    language: 'typescript',
    code: 'const result = await fetchData();',
  },
];
```

**Renders as**:

```
Code Examples
┌─────────────────────────────┐
│ const result = await        │
│   fetchData();              │
│ (TypeScript syntax          │
│  highlighting applied)      │
└─────────────────────────────┘
```

---

### Pattern 2: Explained Code Block

**Use Case**: Provide context before showing code

```typescript
codeExamples: [
  {
    type: 'text',
    content: 'JWT authentication with access and refresh tokens:',
  },
  {
    type: 'code',
    language: 'typescript',
    code: `interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

function generateTokens(userId: string): TokenPair {
  const accessToken = jwt.sign({ sub: userId }, SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: userId }, REFRESH_SECRET, { expiresIn: '7d' });

  return {
    accessToken,
    refreshToken,
    expiresIn: 900
  };
}`,
  },
];
```

**Renders as**:

```
Code Examples

JWT authentication with access and refresh tokens:

┌─────────────────────────────┐
│ interface TokenPair {       │
│   accessToken: string;      │
│   ...                       │
│ }                           │
└─────────────────────────────┘
```

---

### Pattern 3: Multiple Languages

**Use Case**: Show equivalent code in different languages or related code in different files

```typescript
codeExamples: [
  {
    type: 'text',
    content: 'TypeScript interface for User entity:',
  },
  {
    type: 'code',
    language: 'typescript',
    code: `interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}`,
  },
  {
    type: 'text',
    content: 'Corresponding SQL schema:',
  },
  {
    type: 'code',
    language: 'sql',
    code: `CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);`,
  },
];
```

---

### Pattern 4: Configuration Examples

**Use Case**: Show configuration files alongside code

```typescript
codeExamples: [
  {
    type: 'text',
    content: 'Application configuration using environment variables:',
  },
  {
    type: 'code',
    language: 'yaml',
    code: `# docker-compose.yml
version: '3.8'
services:
  api:
    image: myapp:latest
    environment:
      - DATABASE_URL=postgresql://db:5432/mydb
      - REDIS_URL=redis://cache:6379
      - JWT_SECRET=\${JWT_SECRET}
    ports:
      - "3000:3000"`,
  },
  {
    type: 'text',
    content: 'TypeScript configuration loader:',
  },
  {
    type: 'code',
    language: 'typescript',
    code: `export const config = {
  database: {
    url: process.env.DATABASE_URL || 'postgresql://localhost:5432/dev'
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },
  jwt: {
    secret: process.env.JWT_SECRET
  }
};`,
  },
];
```

---

### Pattern 5: Before/After Comparison

**Use Case**: Show problem and solution side by side

```typescript
codeExamples: [
  {
    type: 'text',
    content: '❌ Anti-pattern: Callback hell',
  },
  {
    type: 'code',
    language: 'javascript',
    code: `getData(function(a) {
  getMoreData(a, function(b) {
    getEvenMoreData(b, function(c) {
      console.log(c);
    });
  });
});`,
  },
  {
    type: 'text',
    content: '✅ Recommended: Async/await pattern',
  },
  {
    type: 'code',
    language: 'typescript',
    code: `async function fetchAllData() {
  const a = await getData();
  const b = await getMoreData(a);
  const c = await getEvenMoreData(b);
  console.log(c);
}`,
  },
];
```

---

## Code Without Language (Plain Text)

**Use Case**: Show console output, logs, or unformatted text

```typescript
codeExamples: [
  {
    type: 'text',
    content: 'Expected console output:',
  },
  {
    type: 'code',
    code: `Server starting...
Connected to database: postgresql://localhost:5432/mydb
Listening on http://localhost:3000
Ready to accept connections

[2025-11-12 10:30:45] INFO: Application started successfully`,
  },
];
```

**Note**: Omit the `language` field for plain text - no syntax highlighting will be applied.

---

## Rendering in Confluence

### Automatic Rendering

The `ADRToADFMapper` automatically renders code examples when publishing ADRs to Confluence:

```typescript
// In ADRToADFMapper.buildOptionsSection()
if (option.codeExamples && option.codeExamples.length > 0) {
  builder.heading(4, 'Code Examples');

  option.codeExamples.forEach(item => {
    if (item.type === 'text') {
      builder.paragraph(item.content);
    } else {
      // item.type === 'code'
      if (item.language) {
        builder.codeBlock(item.language, item.code);
      } else {
        builder.codeBlock(item.code);
      }
    }
  });
}
```

### Confluence Output Structure

```
Option Name (h3)
├── Overview (paragraph)
├── Code Examples (h4) ← Code examples section
│   ├── Text (paragraph) ← Explanatory text
│   ├── Code Block ← Syntax highlighted code
│   ├── Text (paragraph) ← More explanation
│   └── Code Block ← More code
├── Diagrams (expand)
└── Pros/Cons (panels)
```

---

## Testing

### Unit Test: Rendering Code Examples

```typescript
import { ADRToADFMapper } from '@product-initiatives-api/confluence-client';
import type { ADRTemplateContext } from '@product-initiatives-api/architecture-decision-records-models';

describe('ADRToADFMapper - Code Examples', () => {
  let mapper: ADRToADFMapper;

  beforeEach(() => {
    mapper = new ADRToADFMapper();
  });

  it('should render code examples with correct ADF structure', () => {
    const adr: ADRTemplateContext = {
      adrId: 'test-001',
      title: 'Test ADR',
      status: 'draft',
      overview: {
        description: 'Test',
        businessDrivers: [],
        strategicAlignment: [],
        owner: 'Test',
        priority: 'MEDIUM',
      },
      problemStatement: {
        need: 'Test',
        challenge: 'Test',
        decisionRequired: 'Test',
        successCriteria: {},
        constraints: {},
      },
      options: [
        {
          optionIndex: 1,
          name: 'Option 1',
          overview: 'Overview text',
          codeExamples: [
            {
              type: 'text',
              content: 'This is explanatory text',
            },
            {
              type: 'code',
              language: 'typescript',
              code: 'const x: number = 42;',
            },
          ],
          pros: ['Pro 1'],
          cons: ['Con 1'],
          keyBenefits: ['Benefit 1'],
          keyRisks: ['Risk 1'],
        },
      ],
      evaluationCriteria: null,
      decisionOutcome: null,
      arbReview: null,
      implementationPlan: null,
      relatedInformation: null,
      tags: [],
      decisionDate: null,
      supersededBy: null,
      updatedAt: new Date(),
    };

    const adf = mapper.mapToADF(adr);

    // Find the code examples section
    const optionContent = adf.content.find(
      node => node.type === 'heading' && node.content?.[0]?.text === 'Option 1'
    );

    expect(optionContent).toBeDefined();

    // Verify h4 "Code Examples" heading exists
    const codeExamplesHeading = adf.content.find(
      node =>
        node.type === 'heading' &&
        node.attrs?.level === 4 &&
        node.content?.[0]?.text === 'Code Examples'
    );

    expect(codeExamplesHeading).toBeDefined();

    // Find nodes after heading
    const headingIndex = adf.content.indexOf(codeExamplesHeading);
    const paragraphNode = adf.content[headingIndex + 1];
    const codeBlockNode = adf.content[headingIndex + 2];

    // Verify paragraph (text content)
    expect(paragraphNode.type).toBe('paragraph');
    expect(paragraphNode.content[0].text).toBe('This is explanatory text');

    // Verify code block with language
    expect(codeBlockNode.type).toBe('codeBlock');
    expect(codeBlockNode.attrs.language).toBe('typescript');
    expect(codeBlockNode.content[0].text).toBe('const x: number = 42;');
  });

  it('should handle code examples without language', () => {
    const adr: ADRTemplateContext = {
      // ... minimal ADR setup ...
      options: [
        {
          optionIndex: 1,
          name: 'Option 1',
          overview: 'Overview',
          codeExamples: [
            {
              type: 'code',
              code: 'Plain text output',
            },
          ],
          pros: [],
          cons: [],
          keyBenefits: [],
          keyRisks: [],
        },
      ],
    };

    const adf = mapper.mapToADF(adr);

    const codeBlock = adf.content.find(node => node.type === 'codeBlock');
    expect(codeBlock.attrs.language).toBeUndefined();
    expect(codeBlock.content[0].text).toBe('Plain text output');
  });

  it('should not render code examples section if field is missing', () => {
    const adr: ADRTemplateContext = {
      // ... minimal ADR setup ...
      options: [
        {
          optionIndex: 1,
          name: 'Option 1',
          overview: 'Overview',
          // codeExamples field omitted
          pros: [],
          cons: [],
          keyBenefits: [],
          keyRisks: [],
        },
      ],
    };

    const adf = mapper.mapToADF(adr);

    const codeExamplesHeading = adf.content.find(
      node =>
        node.type === 'heading' && node.content?.[0]?.text === 'Code Examples'
    );

    expect(codeExamplesHeading).toBeUndefined();
  });
});
```

---

## Best Practices

### 1. Use Descriptive Text

✅ **Good**: Provide context before code blocks

```typescript
{
  type: 'text',
  content: 'Authentication middleware using JWT tokens with role-based access control:'
}
```

❌ **Bad**: Code without explanation

```typescript
// Just a code block with no context
{ type: 'code', language: 'typescript', code: '...' }
```

### 2. Keep Code Focused

✅ **Good**: Show relevant snippets (10-50 lines)

```typescript
{
  type: 'code',
  language: 'typescript',
  code: `interface User {
  id: string;
  email: string;
}`
}
```

❌ **Bad**: Include entire file (100+ lines)

```typescript
{
  type: 'code',
  code: '... 200 lines of code including imports, comments, etc ...'
}
```

### 3. Always Specify Language

✅ **Good**: Include language for syntax highlighting

```typescript
{
  type: 'code',
  language: 'python',  // Enables Python syntax highlighting
  code: 'def hello():\n    print("Hello")'
}
```

❌ **Bad**: Omit language for code (unless truly plain text)

```typescript
{
  type: 'code',
  // Missing language - no syntax highlighting
  code: 'function hello() { console.log("Hello"); }'
}
```

### 4. Order Matters

✅ **Good**: Logical sequence (setup → usage → configuration)

```typescript
codeExamples: [
  { type: 'text', content: '1. Define the interface:' },
  { type: 'code', language: 'typescript', code: 'interface User { ... }' },
  { type: 'text', content: '2. Implement the service:' },
  { type: 'code', language: 'typescript', code: 'class UserService { ... }' },
  { type: 'text', content: '3. Configure dependency injection:' },
  { type: 'code', language: 'typescript', code: 'providers: [UserService]' },
];
```

❌ **Bad**: Random order

```typescript
codeExamples: [
  { type: 'code', language: 'typescript', code: 'providers: [UserService]' },
  { type: 'code', language: 'typescript', code: 'interface User { ... }' },
  { type: 'code', language: 'typescript', code: 'class UserService { ... }' },
];
```

### 5. Limit Examples

✅ **Good**: 2-5 code blocks per option

```typescript
codeExamples: [
  // 1. Interface definition
  // 2. Implementation
  // 3. Configuration
]; // 3 code blocks - easy to digest
```

❌ **Bad**: Too many examples (10+)

```typescript
codeExamples: [
  // 15 different code blocks
]; // Overwhelming for readers
```

---

## Common Languages

### Backend Languages

- **typescript** - TypeScript code
- **javascript** - JavaScript code
- **python** - Python code
- **java** - Java code
- **csharp** - C# code
- **go** - Go code
- **rust** - Rust code
- **ruby** - Ruby code
- **php** - PHP code

### Frontend Languages

- **typescript** - TypeScript/TSX
- **javascript** - JavaScript/JSX
- **html** - HTML markup
- **css** - CSS stylesheets
- **scss** - SCSS/Sass

### Data & Config

- **json** - JSON data
- **yaml** - YAML configuration
- **xml** - XML documents
- **sql** - SQL queries

### Shell & Scripts

- **bash** - Bash shell scripts
- **shell** - Generic shell
- **powershell** - PowerShell scripts

### Complete List

See `CodeBlockLanguage` type in `libs/confluence-client/src/lib/adf/types.ts` for the complete list of 50+ supported languages.

---

## Troubleshooting

### Code Examples Not Rendering

**Problem**: Code examples don't appear in Confluence

**Solutions**:

1. Check that `codeExamples` field is present in ADROption
2. Verify array is not empty
3. Confirm mapper is calling `renderCodeExamples()`
4. Check ADFValidator for errors

### Syntax Highlighting Not Working

**Problem**: Code renders as plain text without colors

**Solutions**:

1. Verify `language` field is specified
2. Check language value is valid `CodeBlockLanguage`
3. Confirm Confluence supports the language
4. Test with common language (e.g., 'typescript')

### Special Characters Broken

**Problem**: Code with special characters renders incorrectly

**Solutions**:

1. Ensure code is stored as-is (no escaping needed)
2. Verify JSON file has correct UTF-8 encoding
3. Check ADF validator passes
4. Test with simple ASCII code first

---

## Quick Reference

### Minimal Example

```typescript
codeExamples: [{ type: 'code', language: 'typescript', code: 'const x = 42;' }];
```

### Complete Example

```typescript
codeExamples: [
  { type: 'text', content: 'Explanation text' },
  { type: 'code', language: 'typescript', code: 'const x: number = 42;' },
  { type: 'text', content: 'More explanation' },
  { type: 'code', language: 'json', code: '{ "key": "value" }' },
];
```

### Type Definitions

```typescript
type CodeExampleContent = TextContent | CodeBlockContent;

interface TextContent {
  type: 'text';
  content: string; // 1-10000 chars
}

interface CodeBlockContent {
  type: 'code';
  language?: CodeBlockLanguage;
  code: string; // 1-50000 chars
}
```

---

## Next Steps

1. **Add code examples to your ADR options** using the patterns above
2. **Test in Confluence** by publishing an ADR
3. **Verify syntax highlighting** for multiple languages
4. **Get feedback** from stakeholders on clarity

For implementation details, see `data-model.md`.
For research decisions, see `research.md`.
