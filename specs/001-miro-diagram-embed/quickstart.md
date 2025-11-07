# Quickstart: Miro Diagram Embedding in ADR Confluence Pages

**Feature**: 001-miro-diagram-embed
**Date**: 2025-11-07
**Target Audience**: Developers implementing this feature

## Prerequisites

- NX monorepo set up (`nx` command available)
- Node.js 18+ installed
- Familiarity with TypeScript and NestJS
- Understanding of ADF (Atlassian Document Format)
- Access to Confluence Cloud instance for testing

## Development Setup

### 1. Verify Current State

Check that existing ADR mapper works:

```bash
# Run existing mapper tests
npx nx test confluence-client

# Check current ADR models
ls libs/architecture-decision-records-models/src/lib/
```

### 2. Install Dependencies (if needed)

No new dependencies required - feature uses existing infrastructure.

### 3. Understand Existing Code

**Key Files**:

- `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts` - Main mapper
- `libs/confluence-client/src/lib/adf/adf.builder.ts` - Fluent ADF builder
- `libs/architecture-decision-records-models/src/lib/adr-option-diagram.interface.ts` - Diagram model

**Review**:

```bash
# Read the existing diagram rendering logic
cat libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts | grep -A 20 "renderDiagrams"

# Check ADF builder methods
cat libs/confluence-client/src/lib/adf/adf.builder.ts | grep "^  [a-z].*(" | head -20
```

## Implementation Flow (TDD)

### Step 1: Extend ADROptionDiagram Interface

**File**: `libs/architecture-decision-records-models/src/lib/adr-option-diagram.interface.ts`

Add the optional miroLink field:

```typescript
export interface ADROptionDiagram {
  title: string;
  description: string;
  mermaidSyntax: string;
  miroLink?: string;
  miroLink?: string; // NEW: Miro embed URL
}
```

**Verify**:

```bash
npx nx build architecture-decision-records-models
```

### Step 2: Add ADF Type Definitions (if missing)

**File**: `libs/confluence-client/src/lib/adf/types.ts`

Check if expand and extension types exist:

```bash
grep -n "type.*expand" libs/confluence-client/src/lib/adf/types.ts
grep -n "type.*extension" libs/confluence-client/src/lib/adf/types.ts
```

If missing, add:

```typescript
export interface ADFExpand extends ADFNode {
  type: 'expand';
  attrs: {
    title: string;
  };
  content?: ADFNode[];
}

export interface ADFExtension extends ADFNode {
  type: 'extension';
  attrs: {
    extensionKey: string;
    extensionType: string;
    parameters: {
      macroParams: Record<string, { value: string }>;
      macroMetadata: {
        schemaVersion: { value: string };
        placeholder?: Array<{ type: string; data: { url: string } }>;
        title: string;
        macroId: { value: string };
      };
    };
    layout: 'default' | 'wide' | 'full-width';
    localId: string;
  };
}
```

### Step 3: Write Failing Test (RED)

**File**: `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.spec.ts`

Add test case:

```typescript
describe('Miro Diagram Embedding', () => {
  it('should render Miro diagram in expand component', () => {
    const adr: ADRTemplateContext = {
      // ... minimal ADR structure
      options: [
        {
          name: 'Option 1',
          overview: 'Test option',
          diagrams: [
            {
              title: 'Architecture Diagram',
              description: 'Shows system components',
              mermaidSyntax: 'graph TD;',
              miroLink:
                'https://miro.com/app/live-embed/test123/?boardAccessToken=token123',
            },
          ],
        },
      ],
    };

    const mapper = new ADRToADFMapper();
    const result = mapper.mapToADF(adr);

    // Find the expand node in result
    const expandNode = findNodeByType(result, 'expand');
    expect(expandNode).toBeDefined();
    expect(expandNode.attrs.title).toBe('Architecture Diagram');

    // Find the extension node within expand
    const extensionNode = findNodeByType(expandNode.content, 'extension');
    expect(extensionNode).toBeDefined();
    expect(extensionNode.attrs.extensionKey).toBe('miro-macro-resizing');
    expect(extensionNode.attrs.parameters.macroParams.accessLink.value).toBe(
      'https://miro.com/app/live-embed/test123/?boardAccessToken=token123'
    );

    // Verify styled description paragraph
    const paragraphNode = findNodeByType(expandNode.content, 'paragraph');
    expect(paragraphNode).toBeDefined();
    const textNode = paragraphNode.content[0];
    expect(textNode.text).toBe('Shows system components');
    expect(textNode.marks).toContainEqual({ type: 'em' });
    expect(textNode.marks).toContainEqual({
      type: 'textColor',
      attrs: { color: '#97a0af' },
    });
  });
});
```

**Run Test (should fail)**:

```bash
npx nx test confluence-client --testFile=adr-to-adf.mapper.spec.ts
```

### Step 4: Implement ADFBuilder Methods (if missing)

**File**: `libs/confluence-client/src/lib/adf/adf.builder.ts`

Add expand method:

```typescript
expand(title: string, builder: (b: ADFBuilder) => void): this {
  const expandBuilder = new ADFBuilder();
  builder(expandBuilder);

  this.nodes.push({
    type: 'expand',
    attrs: { title },
    content: expandBuilder.getNodes()
  });

  return this;
}

extension(config: {
  extensionKey: string;
  extensionType: string;
  parameters: any;
  layout?: 'default' | 'wide' | 'full-width';
  localId?: string;
}): this {
  this.nodes.push({
    type: 'extension',
    attrs: {
      extensionKey: config.extensionKey,
      extensionType: config.extensionType,
      parameters: config.parameters,
      layout: config.layout || 'default',
      localId: config.localId || crypto.randomUUID()
    }
  });

  return this;
}
```

### Step 5: Implement Mapper Method (GREEN)

**File**: `libs/confluence-client/src/lib/mappers/adr-to-adf.mapper.ts`

Add private method:

```typescript
private renderDiagramWithMiroEmbed(
  diagram: ADROptionDiagram,
  builder: ADFBuilder
): void {
  // Fallback if no Miro URL
  if (!diagram.miroLink) {
    this.renderSingleDiagram(diagram, builder);
    return;
  }

  const title = diagram.title || 'Diagram';

  builder.expand(title, expandBuilder => {
    // CRITICAL: Miro embed via Confluence native macro (extension node)
    // These exact values are required for Confluence to render the Miro board
    expandBuilder.extension({
      extensionKey: 'miro-macro-resizing',  // MUST BE EXACT - activates Miro macro
      extensionType: 'com.atlassian.confluence.macro.core',  // MUST BE EXACT - core macro type
      parameters: {
        macroParams: {
          accessLink: { value: diagram.miroLink }  // Full Miro embed URL with token
        },
        macroMetadata: {
          schemaVersion: { value: '1' },
          placeholder: [{  // Icon shown before macro loads
            type: 'icon',
            data: { url: 'https://miro.com/embed/confluence-cloud-app/img/miro.png' }
          }],
          title: 'Miro',  // Display name of macro
          macroId: { value: crypto.randomUUID() }  // Unique ID per macro instance
        }
      },
      layout: 'default',  // Can be 'default', 'wide', or 'full-width'
      localId: crypto.randomUUID()  // Unique ID per ADF node
    });

    // Styled description (if present)
    if (diagram.description) {
      expandBuilder.paragraph(p => {
        p.text(diagram.description, [
          { type: 'em' },
          { type: 'textColor', attrs: { color: '#97a0af' } }
        ]);
      });
    }
  });
}
```

Modify `renderDiagrams()` method:

```typescript
private renderDiagrams(option: ADROption, builder: ADFBuilder): void {
  if (!option.diagrams || option.diagrams.length === 0) {
    return;
  }

  option.diagrams.forEach(diagram => {
    // Use new rendering method that handles Miro embeds
    this.renderDiagramWithMiroEmbed(diagram, builder);
  });
}
```

**Run Test (should pass)**:

```bash
npx nx test confluence-client --testFile=adr-to-adf.mapper.spec.ts
```

### Step 6: Add Edge Case Tests

Add tests for:

- Missing miroLink (fallback to Mermaid)
- Missing title (default to "Diagram")
- Missing description (no paragraph)
- Multiple diagrams (UUID uniqueness)

### Step 7: Validate with ADF Validator

Add validator test:

```typescript
it('should generate valid ADF with Miro embed', () => {
  const adr = createADRWithMiroDiagram();
  const mapper = new ADRToADFMapper();
  const result = mapper.mapToADF(adr);

  const validator = new ADFValidator();
  const validation = validator.validate(result);

  expect(validation.valid).toBe(true);
  expect(validation.errors).toHaveLength(0);
});
```

## Testing Your Changes

### Unit Tests

```bash
# Run all mapper tests
npx nx test confluence-client

# Run with coverage
npx nx test confluence-client --coverage

# Target should be 80%+ coverage for new code
```

### Integration Testing

1. Create test ADR JSON with miroLink:

```json
{
  "title": "Test ADR with Miro",
  "options": [
    {
      "name": "Option 1",
      "diagrams": [
        {
          "title": "Test Diagram",
          "description": "Test description",
          "mermaidSyntax": "graph TD;",
          "miroLink": "https://miro.com/app/live-embed/YOUR_BOARD_ID/?boardAccessToken=YOUR_TOKEN"
        }
      ]
    }
  ]
}
```

2. Publish to Confluence test page:

```bash
# Use existing ADR publisher service
npx nx serve product-initiatives-api

# Test publish endpoint with ADR containing Miro URL
curl -X POST http://localhost:3000/api/adrs/publish \
  -H "Content-Type: application/json" \
  -d @test-adr.json
```

3. Verify in Confluence:
   - Expand component renders with correct title
   - Miro board embeds correctly
   - Description appears below with gray italic styling
   - Expand is collapsed by default

## Quality Checks

Before committing:

```bash
# Type check
npx nx typecheck confluence-client

# Lint
npx nx lint confluence-client

# Format
npx prettier --write "libs/confluence-client/src/**/*.ts"

# Run all affected tests
npx nx affected:test

# Build
npx nx build confluence-client
```

## Troubleshooting

### Miro Board Not Embedding

**Symptom**: Extension node renders but no diagram appears

**Root Causes**:

1. **Wrong extensionKey**: Must be exactly `'miro-macro-resizing'` (not `'miro-embed'`, `'miro'`, or other variants)
2. **Wrong extensionType**: Must be exactly `'com.atlassian.confluence.macro.core'`
3. **Invalid Miro URL**: Must include `boardAccessToken` query parameter
4. **Board not shareable**: Miro board sharing settings must allow embedding

**Solutions**:

- Double-check extensionKey spelling: `'miro-macro-resizing'` (exact match required)
- Verify extensionType: `'com.atlassian.confluence.macro.core'` (exact match required)
- Confirm Miro URL format: `https://miro.com/app/live-embed/{boardId}/?boardAccessToken={token}`
- Check Miro board sharing settings (must allow embedding)
- Inspect Confluence page HTML for Miro macro error messages
- Compare generated ADF against user-provided working example

**Note**: This uses Confluence's native Miro integration via extension node, NOT a generic embedCard node type.

### ADF Validation Errors

**Symptom**: ADFValidator fails with "invalid node" errors

**Solutions**:

- Check that extension node matches exact structure from user example
- Verify UUID generation (must be valid UUIDv4)
- Ensure all required fields present in parameters

### Tests Fail with "findNodeByType not defined"

**Solution**: Add helper function to test file:

```typescript
function findNodeByType(nodes: any, type: string): any {
  if (!nodes) return undefined;
  if (Array.isArray(nodes)) {
    for (const node of nodes) {
      if (node.type === type) return node;
      const found = findNodeByType(node.content, type);
      if (found) return found;
    }
  }
  return undefined;
}
```

## Next Steps

After completing implementation:

1. Create Pull Request with:

   - Feature implementation
   - Unit tests (80%+ coverage)
   - Integration test evidence (Confluence screenshot)

2. Request code review focusing on:

   - Type safety (no `any` types)
   - Error handling (graceful fallbacks)
   - ADF structure correctness
   - Test coverage

3. Merge and deploy:
   - Wait for CI checks to pass
   - Merge to main
   - Deploy to staging
   - Verify with real ADR publishing

## Resources

- [Atlassian Document Format Spec](https://developer.atlassian.com/cloud/confluence/adf/)
- [Miro Embed Documentation](https://developers.miro.com/docs/embed-miro-boards)
- [NX Monorepo Best Practices](https://nx.dev/concepts/decisions)
- Project Constitution: `.specify/memory/constitution.md`

## Getting Help

- Check existing ADF mapper tests for patterns
- Review user-provided ADF example in `/speckit.plan` arguments
- Consult constitution for type safety and testing requirements
- Ask team for Confluence test page access
