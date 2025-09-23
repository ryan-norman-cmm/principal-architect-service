# Confluence Integration Library - NX Best Practices Plan

## Overview

Create a service in the existing NX monorepo that publishes technical requirements to Confluence using templates, following NX best practices for library structure and organization.

## Step 1: Generate NX Library

```bash
npx nx g @nx/js:library confluence-integration \
  --directory=libs \
  --bundler=tsc \
  --unitTestRunner=vitest \
  --linter=eslint \
  --importPath=@principal-architect-service/confluence-integration
```

## Step 2: Install Dependencies

- Add `confluence.js` package for TypeScript-first Confluence API
- Update package.json with required dependencies
- Handle any peer dependency conflicts with `--legacy-peer-deps` if needed

## Step 3: Library Structure

```
libs/confluence-integration/
├── src/
│   ├── index.ts                    # Public API exports
│   ├── lib/
│   │   ├── confluence-client.ts    # Confluence API client wrapper
│   │   ├── confluence.service.ts   # Main service for operations
│   │   ├── templates/
│   │   │   └── technical-requirements.template.ts
│   │   ├── mappers/
│   │   │   └── requirements-to-confluence.mapper.ts
│   │   └── types/
│   │       └── confluence.types.ts
│   └── config/
│       └── confluence.config.ts
├── project.json
└── tsconfig.lib.json
```

## Step 4: Core Components

### Confluence Client (confluence-client.ts)

- Wrapper around confluence.js library
- Handle authentication and connection
- Provide typed methods for page operations

### Confluence Service (confluence.service.ts)

- Main business logic for publishing requirements
- Transform technical requirements data
- Create and update Confluence pages
- Handle error scenarios and retries

### Templates (technical-requirements.template.ts)

- Define Confluence page templates
- Map technical requirements schema fields to Confluence content
- Support dynamic content generation

### Mappers (requirements-to-confluence.mapper.ts)

- Transform technical requirements JSON to Confluence format
- Handle field validation and transformation
- Support different template variations

### Types (confluence.types.ts)

- TypeScript interfaces for Confluence operations
- Request/response types
- Configuration interfaces

### Configuration (confluence.config.ts)

- Environment variable handling
- Default configuration values
- Validation of required settings

## Step 5: Integration with Technical Requirements Service

- Import confluence library in technical-requirements.module.ts
- Add new endpoint in controller: `POST /technical-requirements/:id/publish-to-confluence`
- Service method to transform and publish requirements
- Return Confluence page URL and metadata

## Step 6: Configuration

Add to `.env`:

```
CONFLUENCE_BASE_URL=https://your-domain.atlassian.net
CONFLUENCE_EMAIL=your-email@example.com
CONFLUENCE_API_TOKEN=your-api-token
CONFLUENCE_SPACE_KEY=YOUR_SPACE
CONFLUENCE_PARENT_PAGE_ID=optional-parent-page
```

## Step 7: Testing

- Unit tests for confluence service using vitest
- Mock Confluence API calls for isolated testing
- E2E test for publish endpoint
- Test error handling and edge cases

## Step 8: Quality Assurance

- Run lint and typecheck commands
- Ensure all tests pass
- Follow existing code patterns and conventions
- Update documentation

## Technical Implementation Details

### Authentication

- Use API token authentication (recommended by Atlassian)
- Store credentials in environment variables
- Implement connection validation

### Page Creation

- Create pages under specified parent page or space
- Use dynamic titles based on technical requirements metadata
- Support page updates for existing requirements

### Template System

- Flexible template engine for different requirement types
- Support for rich content including tables, lists, and formatting
- Maintain consistent styling across pages

### Error Handling

- Graceful handling of API failures
- Retry logic for transient errors
- Detailed error logging and reporting

## Benefits

- Follows NX monorepo patterns and best practices
- Maintains separation of concerns
- Reusable library that can be imported by other applications
- Uses existing testing infrastructure (vitest)
- TypeScript-first approach for better developer experience
- Integrates cleanly with current technical requirements module

## Future Enhancements

- Support for multiple template types
- Bulk publishing of multiple requirements
- Confluence page synchronization and updates
- Rich media support (images, diagrams)
- Integration with other Atlassian tools (Jira, etc.)
