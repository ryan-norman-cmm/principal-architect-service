# UI Initiative Resource

A modern React application for managing and viewing initiative resources. Built with React 19, Vite, TypeScript, Tailwind CSS, and shadcn/ui components.

## Features

- **Dashboard**: View all initiative resources in a responsive card grid
- **Search**: Real-time client-side search across initiative names and descriptions
- **External Links**: Direct links to Confluence and Jira resources
- **Accessibility**: WCAG 2.1 AA compliant with full keyboard navigation
- **Performance**: < 2s load time with optimized caching (5-minute stale time)
- **Responsive Design**: Mobile-first layout (1 col → 2 cols → 3 cols)

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Query** - Data fetching and caching
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **Axios** - HTTP client
- **Playwright** - E2E testing
- **Vitest** - Unit testing

## Prerequisites

- Node.js >= 18.x
- npm >= 9.x

## Installation

```bash
# Install dependencies (from workspace root)
npm install
```

## Environment Setup

Create a `.env` file in the project root:

```bash
# Copy from example
cp .env.example .env
```

Configure the following environment variables:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000

# Environment
VITE_ENV=development
```

## Development

### Start Development Server

```bash
# From workspace root
npx nx serve ui-initiative-resource

# Or using npm script
npm run serve
```

The application will be available at `http://localhost:4200`

### Run Unit Tests

```bash
# Run all tests
npx nx test ui-initiative-resource

# Run tests in watch mode
npx nx test ui-initiative-resource --watch

# Run tests with coverage
npx nx test ui-initiative-resource --coverage
```

### Run E2E Tests

```bash
# Run all E2E tests
npx nx e2e ui-initiative-resource-e2e

# Run specific test file
npx playwright test e2e/src/dashboard.spec.ts

# Run in UI mode
npx playwright test --ui

# Run with specific browser
npx playwright test --project=chromium
```

### Code Quality

```bash
# Lint
npx nx lint ui-initiative-resource

# Type check
npx nx run ui-initiative-resource:typecheck

# Format code
npm run format
```

## Project Structure

```
ui-initiative-resource/
├── e2e/                          # E2E tests
│   └── src/
│       ├── dashboard.spec.ts     # Dashboard tests
│       ├── search.spec.ts        # Search functionality tests
│       ├── external-links.spec.ts # External link tests
│       └── accessibility.spec.ts # WCAG compliance tests
├── src/
│   ├── app/                      # App root
│   │   └── app.tsx               # Main app with QueryClient
│   ├── components/
│   │   ├── feedback/             # Loading, error, empty states
│   │   ├── initiative/           # Initiative card components
│   │   ├── layouts/              # Layout components
│   │   ├── search/               # Search components
│   │   └── ui/                   # shadcn/ui components
│   ├── hooks/                    # Custom React hooks
│   │   ├── useInitiatives.ts    # React Query hook
│   │   └── useSearch.ts          # Search/filter hook
│   ├── lib/                      # Utilities
│   │   └── apiClient.ts          # Axios instance
│   ├── pages/                    # Page components
│   │   └── DashboardPage.tsx     # Main dashboard
│   ├── types/                    # TypeScript types
│   │   └── initiative.ts         # Initiative types
│   ├── main.tsx                  # Entry point
│   └── styles.css                # Global styles
├── .env                          # Environment variables
├── .env.example                  # Environment template
├── playwright.config.ts          # Playwright config
├── tailwind.config.js            # Tailwind config
├── tsconfig.json                 # TypeScript config
└── vite.config.ts                # Vite config
```

## Key Components

### DashboardPage

Main orchestrator component that combines:

- Search functionality
- Data fetching with React Query
- Loading/error/empty states
- Initiative cards grid

### useInitiatives Hook

React Query hook for fetching initiatives:

- 5-minute stale time
- Automatic retries (3x)
- Error handling

### useSearch Hook

Client-side search/filter:

- Searches name and description
- Case-insensitive
- Real-time results count

### InitiativeCard

Displays single initiative with:

- Name and description (truncated to 150 chars)
- Update timestamp
- External links (Confluence, Jira)
- Hover effects

## API Integration

The app expects the backend API to be available at `VITE_API_BASE_URL`.

### Endpoints Used

- `GET /initiative-resources` - Fetch all initiatives

### Response Format

```typescript
{
  data: InitiativeResource[]
}

interface InitiativeResource {
  id: string;
  name: string;
  description?: string;
  confluenceUrl?: string;
  jiraUrl?: string;
  createdAt: string;
  updatedAt: string;
}
```

## Accessibility

The application is WCAG 2.1 AA compliant:

- ✅ Semantic HTML with proper landmarks
- ✅ ARIA labels and live regions
- ✅ Keyboard navigation support
- ✅ Screen reader compatible
- ✅ Color contrast compliance
- ✅ Focus indicators
- ✅ Responsive and mobile-friendly

Run accessibility tests:

```bash
npx playwright test e2e/src/accessibility.spec.ts
```

## Performance

Target: < 2 seconds initial load time

Optimizations:

- React Query caching (5 min stale, 10 min GC)
- Code splitting with Vite
- Lazy loading
- Optimized bundle size

Monitor performance:

```bash
npx nx build ui-initiative-resource --configuration=production
npx vite-bundle-visualizer
```

## Troubleshooting

### API Connection Issues

1. Verify backend is running on `http://localhost:3000`
2. Check `.env` file has correct `VITE_API_BASE_URL`
3. Check browser console for CORS errors

### Tests Failing

1. Ensure dev server is running for E2E tests
2. Clear test cache: `npx nx reset`
3. Update dependencies: `npm install`

### Build Issues

1. Clear node_modules: `rm -rf node_modules && npm install`
2. Clear NX cache: `npx nx reset`
3. Check TypeScript errors: `npx nx run ui-initiative-resource:typecheck`

## Contributing

1. Create feature branch
2. Write tests first (TDD)
3. Implement feature
4. Run all tests: `npm run test && npm run test:e2e`
5. Check code quality: `npm run quality`
6. Submit PR

## License

MIT
