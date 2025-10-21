# Design: UI Initiative Resource Dashboard

## Overview

Design for a React-based admin dashboard to display and search initiative resources from the principal-architect-service backend API. This is the first React application in the NX monorepo, establishing patterns for future frontend applications.

## Architecture Approach

### Pattern Selection

**Chosen Pattern**: NX React App with Vite + shadcn/ui + React Query

**Rationale**:

- **NX Integration**: Use `@nx/react` plugin with Vite for optimal dev experience
- **Component Library**: shadcn/ui provides accessible, customizable components that align with modern React patterns
- **State Management**: React Query handles API data fetching, caching, and synchronization
- **Styling**: Tailwind CSS with shadcn/ui for consistent, maintainable styling
- **Build Tool**: Vite for fast HMR and optimized production builds (already used in monorepo libs)
- **Testing**: Vitest for unit tests, Playwright for E2E (consistent with backend testing approach)

### Architecture Diagram

```mermaid
graph TB
    subgraph "Browser"
        USER[Admin User]
    end

    subgraph "React Application (apps/ui-initiative-resource)"
        subgraph "Pages"
            DASHBOARD[DashboardPage]
        end

        subgraph "Layouts"
            ADMIN_LAYOUT[AdminLayout<br/>Header + Navigation]
        end

        subgraph "Components"
            SEARCH[SearchBar]
            CARDS_GRID[InitiativeCardsGrid]
            CARD[InitiativeCard<br/>shadcn/ui Card]
            LOADING[LoadingState<br/>shadcn/ui Skeleton]
            ERROR[ErrorDisplay]
        end

        subgraph "Hooks"
            USE_INITIATIVES[useInitiatives<br/>React Query]
            USE_SEARCH[useSearch]
        end

        subgraph "API Client"
            API_CLIENT[apiClient.ts<br/>Axios Instance]
            AUTH[authInterceptor]
        end
    end

    subgraph "Backend Service"
        API[principal-architect-service<br/>GET /initiative-resources]
        DB[(SQLite Database)]
    end

    USER --> DASHBOARD
    DASHBOARD --> ADMIN_LAYOUT
    ADMIN_LAYOUT --> SEARCH
    ADMIN_LAYOUT --> CARDS_GRID
    CARDS_GRID --> CARD
    CARDS_GRID --> LOADING
    CARDS_GRID --> ERROR

    SEARCH --> USE_SEARCH
    CARDS_GRID --> USE_INITIATIVES
    USE_INITIATIVES --> API_CLIENT
    API_CLIENT --> AUTH
    API_CLIENT --> API
    API --> DB

    style DASHBOARD fill:#e1f5ff
    style ADMIN_LAYOUT fill:#fff4e1
    style CARD fill:#e8f5e9
    style USE_INITIATIVES fill:#f3e5f5
    style API_CLIENT fill:#fce4ec
```

## Component Design

### 1. Application Structure

#### 1.1 NX React Application

**Location**: `/apps/ui-initiative-resource/`

**NX Generator Command**:
```bash
nx g @nx/react:app ui-initiative-resource --bundler=vite --routing=true --style=css --unitTestRunner=vitest --e2eTestRunner=playwright
```

**Project Configuration** (`project.json`):
```json
{
  "name": "ui-initiative-resource",
  "sourceRoot": "apps/ui-initiative-resource/src",
  "projectType": "application",
  "targets": {
    "build": {
      "executor": "@nx/vite:build",
      "options": {
        "outputPath": "dist/apps/ui-initiative-resource"
      }
    },
    "serve": {
      "executor": "@nx/vite:dev-server",
      "options": {
        "port": 4200,
        "buildTarget": "ui-initiative-resource:build"
      }
    },
    "test": {
      "executor": "@nx/vite:test"
    },
    "lint": {
      "executor": "@nx/eslint:lint"
    }
  }
}
```

**Dependencies**:
- `react` and `react-dom` (^18.2.0)
- `react-router-dom` (^6.20.0)
- `@tanstack/react-query` (^5.0.0)
- `axios` (^1.12.2 - already in monorepo)
- `tailwindcss` (^3.4.0)
- `class-variance-authority` (for shadcn/ui)
- `clsx` and `tailwind-merge` (utility libraries)

### 2. Page Components

#### 2.1 Dashboard Page

**Location**: `/apps/ui-initiative-resource/src/pages/DashboardPage.tsx`

**Responsibilities**:
- Orchestrate dashboard layout with AdminLayout
- Render SearchBar and InitiativeCardsGrid
- Handle page-level state coordination
- Provide context for search and filtering

**Dependencies**:
- `AdminLayout` for page structure
- `SearchBar` for filtering
- `InitiativeCardsGrid` for data display
- `useSearch` hook for search state

**Interface**:
```typescript
export const DashboardPage: React.FC = () => {
  const { searchTerm, setSearchTerm, filteredData } = useSearch();

  return (
    <AdminLayout>
      <SearchBar value={searchTerm} onChange={setSearchTerm} />
      <InitiativeCardsGrid initiatives={filteredData} />
    </AdminLayout>
  );
};
```

### 3. Layout Components

#### 3.1 Admin Layout

**Location**: `/apps/ui-initiative-resource/src/components/layouts/AdminLayout.tsx`

**Responsibilities**:
- Provide consistent header and navigation structure
- Responsive container with proper spacing
- Semantic HTML structure for accessibility
- Breadcrumb navigation support

**Dependencies**:
- shadcn/ui components (if header includes Button/DropdownMenu)
- React Router for navigation links

**Interface**:
```typescript
interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  title = 'Initiative Resources'
}) => {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">{title}</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};
```

### 4. Feature Components

#### 4.1 Initiative Cards Grid

**Location**: `/apps/ui-initiative-resource/src/components/initiative/InitiativeCardsGrid.tsx`

**Responsibilities**:
- Display initiative cards in responsive grid
- Handle loading and error states
- Implement pagination (12 cards per page per business rules)
- Support virtualization for 50+ items (via `@tanstack/react-virtual`)

**Dependencies**:
- `useInitiatives` hook from React Query
- `InitiativeCard` component
- `LoadingState` and `ErrorDisplay` components
- shadcn/ui Skeleton for loading

**Interface**:
```typescript
interface InitiativeCardsGridProps {
  initiatives: InitiativeResource[];
}

export const InitiativeCardsGrid: React.FC<InitiativeCardsGridProps> = ({
  initiatives
}) => {
  const { data, isLoading, error, refetch } = useInitiatives();

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorDisplay error={error} onRetry={refetch} />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {initiatives.map(initiative => (
        <InitiativeCard key={initiative.id} initiative={initiative} />
      ))}
    </div>
  );
};
```

#### 4.2 Initiative Card

**Location**: `/apps/ui-initiative-resource/src/components/initiative/InitiativeCard.tsx`

**Responsibilities**:
- Display single initiative with name, description, and Confluence link
- Truncate description to 150 characters per business rules
- Style using shadcn/ui Card component
- Provide accessible external link with security attributes

**Dependencies**:
- shadcn/ui Card, CardHeader, CardTitle, CardDescription, CardContent
- React Router Link (if needed for internal navigation)

**Interface**:
```typescript
interface InitiativeCardProps {
  initiative: InitiativeResource;
}

export const InitiativeCard: React.FC<InitiativeCardProps> = ({
  initiative
}) => {
  const truncatedDescription = initiative.description?.length > 150
    ? initiative.description.substring(0, 147) + '...'
    : initiative.description;

  return (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle>{initiative.name}</CardTitle>
        <CardDescription>{truncatedDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        {initiative.confluenceUrl && (
          <a
            href={initiative.confluenceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline flex items-center gap-1"
            aria-label={`View ${initiative.name} in Confluence`}
          >
            View in Confluence
            <ExternalLinkIcon className="h-4 w-4" />
          </a>
        )}
      </CardContent>
    </Card>
  );
};
```

#### 4.3 Search Bar

**Location**: `/apps/ui-initiative-resource/src/components/search/SearchBar.tsx`

**Responsibilities**:
- Provide text input for filtering
- Real-time search with debouncing (100ms per NFRs)
- Clear button when search has value
- Accessible with proper ARIA labels

**Dependencies**:
- shadcn/ui Input component
- React hooks for controlled input

**Interface**:
```typescript
interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search initiatives...'
}) => {
  return (
    <div className="relative mb-6">
      <Input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="max-w-md"
        aria-label="Search initiatives"
      />
      {value && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2"
        >
          Clear
        </Button>
      )}
    </div>
  );
};
```

#### 4.4 Loading State

**Location**: `/apps/ui-initiative-resource/src/components/feedback/LoadingState.tsx`

**Responsibilities**:
- Display skeleton cards during data loading
- Match grid layout of actual cards
- Use shadcn/ui Skeleton component

**Interface**:
```typescript
export const LoadingState: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="h-full">
          <CardHeader>
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full mt-2" />
            <Skeleton className="h-4 w-full mt-1" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-4 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
```

#### 4.5 Error Display

**Location**: `/apps/ui-initiative-resource/src/components/feedback/ErrorDisplay.tsx`

**Responsibilities**:
- Display user-friendly error messages
- Provide retry button
- Suggest actions for common errors

**Interface**:
```typescript
interface ErrorDisplayProps {
  error: Error;
  onRetry: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <AlertCircle className="h-12 w-12 text-destructive mb-4" />
      <h2 className="text-xl font-semibold mb-2">Failed to load initiatives</h2>
      <p className="text-muted-foreground mb-4">{error.message}</p>
      <Button onClick={onRetry} variant="default">
        Try Again
      </Button>
    </div>
  );
};
```

### 5. Custom Hooks

#### 5.1 useInitiatives Hook

**Location**: `/apps/ui-initiative-resource/src/hooks/useInitiatives.ts`

**Responsibilities**:
- Fetch initiative resources from API using React Query
- Handle caching with 5-minute stale time per NFRs
- Provide loading, error, and data states
- Support retry logic with exponential backoff

**Dependencies**:
- `@tanstack/react-query`
- `apiClient` for HTTP requests

**Interface**:
```typescript
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/apiClient';

export interface InitiativeResource {
  id: string;
  name: string;
  description?: string;
  confluenceUrl?: string;
  jiraUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export const useInitiatives = () => {
  return useQuery({
    queryKey: ['initiatives'],
    queryFn: async () => {
      const response = await apiClient.get<InitiativeResource[]>(
        '/initiative-resources'
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
```

#### 5.2 useSearch Hook

**Location**: `/apps/ui-initiative-resource/src/hooks/useSearch.ts`

**Responsibilities**:
- Manage search state
- Filter initiatives based on search term
- Case-insensitive matching on name and description
- Debounce search for performance

**Interface**:
```typescript
import { useState, useMemo } from 'react';
import { InitiativeResource } from './useInitiatives';

export const useSearch = (initiatives: InitiativeResource[]) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return initiatives;

    const lowerSearch = searchTerm.toLowerCase();
    return initiatives.filter(
      (initiative) =>
        initiative.name.toLowerCase().includes(lowerSearch) ||
        initiative.description?.toLowerCase().includes(lowerSearch)
    );
  }, [initiatives, searchTerm]);

  return {
    searchTerm,
    setSearchTerm,
    filteredData,
  };
};
```

### 6. API Client

#### 6.1 Axios API Client

**Location**: `/apps/ui-initiative-resource/src/lib/apiClient.ts`

**Responsibilities**:
- Configure Axios instance with base URL
- Add authentication interceptor for JWT tokens
- Handle common error responses
- Transform request/response data

**Dependencies**:
- `axios` (already in monorepo)

**Interface**:
```typescript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### 7. Styling and Theming

#### 7.1 Tailwind Configuration

**Location**: `/apps/ui-initiative-resource/tailwind.config.js`

**Responsibilities**:
- Configure Tailwind with shadcn/ui theme
- Define custom colors and spacing
- Enable JIT mode for optimal bundle size

**Configuration**:
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        // ... other shadcn/ui color definitions
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
```

#### 7.2 Global Styles

**Location**: `/apps/ui-initiative-resource/src/styles/globals.css`

**Responsibilities**:
- Import Tailwind directives
- Define CSS custom properties for shadcn/ui
- Set base styles for HTML elements

**Content**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    /* ... other CSS variables */
  }
}
```

## Data Models

### Initiative Resource Type

```typescript
// Location: /apps/ui-initiative-resource/src/types/initiative.ts

export interface InitiativeResource {
  id: string;                  // UUID from backend
  name: string;                // Required field
  description?: string;        // Optional, truncated to 150 chars in UI
  confluenceUrl?: string;      // Optional external link
  jiraUrl?: string;            // Optional external link
  createdAt: string;           // ISO 8601 timestamp
  updatedAt: string;           // ISO 8601 timestamp
}

export interface InitiativeResourcesResponse {
  data: InitiativeResource[];
  total: number;
}
```

### API Response Types

```typescript
// Success response
interface SuccessResponse<T> {
  data: T;
  status: number;
}

// Error response
interface ErrorResponse {
  error: true;
  message: string;
  statusCode: number;
  details?: unknown;
}
```

## API Integration

### Endpoint Configuration

| Operation | Method | Endpoint                 | Response Type              | Used By           |
|-----------|--------|--------------------------|----------------------------|-------------------|
| List All  | GET    | `/initiative-resources`  | `InitiativeResource[]`     | `useInitiatives`  |

**Note**: Only read operation is needed for MVP dashboard. Create/Update/Delete operations are out of scope.

### Request Headers

```typescript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer {jwt_token}',  // Added by interceptor
}
```

### Error Handling Strategy

1. **Network Errors**: Display "Network connection failed" with retry
2. **401 Unauthorized**: Redirect to login page
3. **404 Not Found**: Display "No initiatives found"
4. **500 Server Error**: Display "Server error, please try again later"
5. **Timeout**: Retry with exponential backoff (3 attempts max)

## Sequence Diagrams

### Primary Flow: Load and Display Dashboard

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant DashboardPage
    participant useInitiatives
    participant apiClient
    participant Backend API
    participant Database

    User->>Browser: Navigate to /dashboard
    Browser->>DashboardPage: Render component
    DashboardPage->>useInitiatives: Call hook
    useInitiatives->>useInitiatives: Check React Query cache

    alt Data in cache and fresh
        useInitiatives-->>DashboardPage: Return cached data
        DashboardPage->>Browser: Render cards grid
    else Data stale or not cached
        DashboardPage->>Browser: Show loading skeletons
        useInitiatives->>apiClient: GET /initiative-resources
        apiClient->>apiClient: Add auth token interceptor
        apiClient->>Backend API: HTTP GET request
        Backend API->>Database: Query initiative_resources
        Database-->>Backend API: Return rows
        Backend API-->>apiClient: 200 OK with JSON array
        apiClient-->>useInitiatives: Response data
        useInitiatives->>useInitiatives: Cache data (5 min staleTime)
        useInitiatives-->>DashboardPage: Return initiatives array
        DashboardPage->>Browser: Render InitiativeCardsGrid
        Browser->>Browser: Apply responsive grid layout
    end

    Browser-->>User: Display initiative cards
```

### Search and Filter Flow

```mermaid
sequenceDiagram
    participant User
    participant SearchBar
    participant useSearch
    participant InitiativeCardsGrid

    User->>SearchBar: Type search term
    SearchBar->>useSearch: setSearchTerm(value)
    useSearch->>useSearch: Update state
    useSearch->>useSearch: Filter initiatives (useMemo)
    useSearch->>useSearch: Case-insensitive match on name/description
    useSearch-->>InitiativeCardsGrid: Return filteredData
    InitiativeCardsGrid->>InitiativeCardsGrid: Re-render with filtered items
    InitiativeCardsGrid-->>User: Display filtered cards

    User->>SearchBar: Click Clear button
    SearchBar->>useSearch: setSearchTerm('')
    useSearch->>useSearch: Clear filter
    useSearch-->>InitiativeCardsGrid: Return all initiatives
    InitiativeCardsGrid-->>User: Display all cards
```

### Error Handling Flow

```mermaid
sequenceDiagram
    participant User
    participant DashboardPage
    participant useInitiatives
    participant apiClient
    participant ErrorDisplay

    User->>DashboardPage: Load page
    DashboardPage->>useInitiatives: Fetch data
    useInitiatives->>apiClient: GET request
    apiClient->>apiClient: Network timeout

    alt Retry attempt 1
        apiClient->>apiClient: Retry after 1s
        apiClient-->>useInitiatives: Failure
    end

    alt Retry attempt 2
        apiClient->>apiClient: Retry after 2s
        apiClient-->>useInitiatives: Failure
    end

    alt Retry attempt 3
        apiClient->>apiClient: Retry after 4s
        apiClient-->>useInitiatives: Failure
    end

    useInitiatives-->>DashboardPage: Error state
    DashboardPage->>ErrorDisplay: Render error component
    ErrorDisplay-->>User: Show error message with retry button

    User->>ErrorDisplay: Click "Try Again"
    ErrorDisplay->>useInitiatives: refetch()
    useInitiatives->>apiClient: Retry GET request
```

### External Link Navigation Flow

```mermaid
sequenceDiagram
    participant User
    participant InitiativeCard
    participant Browser

    User->>InitiativeCard: Click Confluence link
    InitiativeCard->>InitiativeCard: Verify href, target, rel attributes
    InitiativeCard->>Browser: Navigate to confluenceUrl
    Browser->>Browser: Open new tab (target="_blank")
    Browser->>Browser: Apply security (rel="noopener noreferrer")
    Browser-->>User: Display Confluence page in new tab

    Note over User,Browser: Original dashboard tab remains open
```

## Technology Decisions

### 1. NX React Plugin with Vite

**Decision**: Use `@nx/react` with Vite bundler
**Rationale**:
- Consistent with existing NX monorepo patterns
- Vite provides fast HMR and optimized builds
- Already configured for libraries in monorepo (`@nx/vite` plugin in nx.json)
- Better dev experience than Webpack for React apps

### 2. shadcn/ui for Component Library

**Decision**: Use shadcn/ui instead of Material-UI or Ant Design
**Rationale**:
- Modern, accessible components built on Radix UI
- Copy-paste approach gives full control over components
- No runtime dependency - components are in your codebase
- Excellent TypeScript support
- Tailwind CSS integration is first-class
- Smaller bundle size than traditional component libraries

### 3. React Query for State Management

**Decision**: Use `@tanstack/react-query` instead of Redux or Context API
**Rationale**:
- Purpose-built for server state management
- Built-in caching, invalidation, and refetching
- Automatic retry with exponential backoff
- Loading and error states handled declaratively
- 5-minute cache aligns with NFR requirements
- Smaller learning curve than Redux for this use case

### 4. Axios for HTTP Client

**Decision**: Use Axios instead of native Fetch API
**Rationale**:
- Already in monorepo dependencies (`axios`: "^1.12.2")
- Interceptor pattern simplifies auth token injection
- Better error handling than fetch
- Automatic JSON transformation
- Request/response interceptors for cross-cutting concerns

### 5. Vitest for Unit Testing

**Decision**: Use Vitest instead of Jest
**Rationale**:
- Already used for backend testing in monorepo
- Native Vite integration (faster than Jest with Vite)
- Compatible API with Jest (easy migration if needed)
- Better watch mode performance
- Consistent tooling across monorepo

### 6. Playwright for E2E Testing

**Decision**: Use Playwright instead of Cypress
**Rationale**:
- Already configured in NX monorepo (`@nx/playwright` in package.json)
- Better browser coverage (Chromium, Firefox, WebKit)
- Native multi-tab support (needed for Confluence link testing)
- Faster test execution
- Better CI/CD integration

### 7. Environment Variables with Vite

**Decision**: Use Vite's `import.meta.env` instead of `process.env`
**Rationale**:
- Standard approach for Vite applications
- Type-safe with `vite-env.d.ts`
- Supports `.env.local` for local overrides
- `VITE_` prefix prevents accidental exposure of secrets

**Environment Variables**:
```bash
# .env
VITE_API_BASE_URL=http://localhost:3000

# .env.production
VITE_API_BASE_URL=https://api.production.com
```

### 8. No Global State Management

**Decision**: Use React Query + Local State instead of Redux/Zustand
**Rationale**:
- Dashboard is read-only with simple search filter
- React Query handles server state
- `useState` sufficient for search term (local UI state)
- Avoids complexity of global state management
- Can add Zustand later if needed for user preferences

## Test Strategy

### Unit Testing Approach

**Test Stack**:
- Vitest for test runner
- React Testing Library for component testing
- MSW (Mock Service Worker) for API mocking

**Test Organization**:
```
src/
├── components/
│   ├── initiative/
│   │   ├── InitiativeCard.tsx
│   │   └── InitiativeCard.test.tsx
│   ├── search/
│   │   ├── SearchBar.tsx
│   │   └── SearchBar.test.tsx
├── hooks/
│   ├── useInitiatives.ts
│   └── useInitiatives.test.ts
└── lib/
    ├── apiClient.ts
    └── apiClient.test.ts
```

**Test Scenarios**:

1. **Component Tests**
   - InitiativeCard renders name, description, and link
   - SearchBar controlled input updates on change
   - LoadingState displays skeleton cards
   - ErrorDisplay shows error message and retry button

2. **Hook Tests**
   - useInitiatives fetches data successfully
   - useInitiatives handles errors with retry
   - useSearch filters case-insensitively
   - useSearch returns all items when search is cleared

3. **Integration Tests**
   - DashboardPage loads and displays cards
   - Search filters cards in real-time
   - Error state displays when API fails

### E2E Testing Approach

**Test Stack**:
- Playwright for browser automation
- Test fixtures for predictable data
- Local test environment with mock backend

**Test Environment Setup**:
```typescript
// e2e/fixtures/mockApiServer.ts
import { rest } from 'msw';
import { setupServer } from 'msw/node';

export const mockInitiatives = [
  { id: '1', name: 'Initiative Alpha', description: 'First initiative' },
  { id: '2', name: 'Initiative Beta', description: 'Second initiative' },
  // ... 10+ items for testing
];

export const server = setupServer(
  rest.get('/initiative-resources', (req, res, ctx) => {
    return res(ctx.status(200), ctx.json(mockInitiatives));
  })
);
```

**Test Scenarios**:

1. **Dashboard Loading Flow** (Story 1)
   - Navigate to /dashboard
   - Verify loading skeletons appear
   - Verify cards render with correct data
   - Test responsive layout at 320px, 768px, 1024px viewports

2. **Card Display** (Story 2)
   - Verify card shows name prominently
   - Verify description is truncated at 150 characters
   - Verify Confluence link is visible
   - Verify link has `target="_blank"` and `rel="noopener noreferrer"`

3. **External Navigation** (Story 3)
   - Click Confluence link
   - Verify new page context opens (Playwright can detect this)
   - Verify original page remains open

4. **Loading States** (Story 4)
   - Mock slow API response (2s delay)
   - Verify skeleton cards appear
   - Mock API error
   - Verify error message displays
   - Click retry button
   - Verify data loads successfully

5. **Search Functionality** (Story 5)
   - Type in search bar
   - Verify cards filter in real-time (<100ms)
   - Verify case-insensitive matching
   - Clear search
   - Verify all cards return

**Test Data Requirements** (from requirements):
- Valid initiative with all fields
- Initiative with missing Confluence URL
- Initiative with 500+ character description
- Initiative with special characters in name

### Accessibility Testing

**Tools**:
- axe-core via Playwright (`@axe-core/playwright`)
- Manual keyboard navigation testing
- Screen reader testing (VoiceOver on Mac, NVDA on Windows)

**Accessibility Criteria**:
- All interactive elements keyboard navigable
- Proper ARIA labels on search bar and cards
- Color contrast meets WCAG 2.1 AA (4.5:1 for text)
- Focus indicators visible on all interactive elements
- External link icons have `aria-label`

**Automated Accessibility Tests**:
```typescript
// e2e/accessibility.spec.ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('dashboard meets WCAG 2.1 AA standards', async ({ page }) => {
  await page.goto('/dashboard');

  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});
```

## File Structure

```
apps/ui-initiative-resource/
├── project.json                          # NX project configuration
├── vite.config.ts                        # Vite configuration
├── tailwind.config.js                    # Tailwind CSS configuration
├── tsconfig.json                         # TypeScript configuration
├── .env                                  # Environment variables (gitignored)
├── .env.example                          # Example environment variables
├── src/
│   ├── main.tsx                          # Application entry point
│   ├── App.tsx                           # Root component with providers
│   ├── vite-env.d.ts                     # Vite environment types
│   ├── styles/
│   │   └── globals.css                   # Global styles with Tailwind
│   ├── pages/
│   │   └── DashboardPage.tsx             # Main dashboard page
│   ├── components/
│   │   ├── layouts/
│   │   │   ├── AdminLayout.tsx
│   │   │   └── AdminLayout.test.tsx
│   │   ├── initiative/
│   │   │   ├── InitiativeCard.tsx
│   │   │   ├── InitiativeCard.test.tsx
│   │   │   ├── InitiativeCardsGrid.tsx
│   │   │   └── InitiativeCardsGrid.test.tsx
│   │   ├── search/
│   │   │   ├── SearchBar.tsx
│   │   │   └── SearchBar.test.tsx
│   │   ├── feedback/
│   │   │   ├── LoadingState.tsx
│   │   │   ├── ErrorDisplay.tsx
│   │   │   └── ErrorDisplay.test.tsx
│   │   └── ui/                           # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── input.tsx
│   │       └── skeleton.tsx
│   ├── hooks/
│   │   ├── useInitiatives.ts
│   │   ├── useInitiatives.test.ts
│   │   ├── useSearch.ts
│   │   └── useSearch.test.ts
│   ├── lib/
│   │   ├── apiClient.ts
│   │   ├── apiClient.test.ts
│   │   └── utils.ts                      # Utility functions (cn, etc.)
│   ├── types/
│   │   └── initiative.ts                 # TypeScript type definitions
│   └── test/
│       ├── setup.ts                      # Test setup file
│       └── mocks/
│           └── handlers.ts               # MSW mock handlers
├── e2e/
│   ├── dashboard.spec.ts                 # E2E tests for dashboard
│   ├── search.spec.ts                    # E2E tests for search
│   ├── accessibility.spec.ts             # Accessibility tests
│   └── fixtures/
│       └── mockData.ts                   # Test data fixtures
└── public/
    └── index.html                        # HTML entry point

apps/ui-initiative-resource-e2e/          # NX E2E project
├── project.json
├── playwright.config.ts
└── src/
    └── example.spec.ts
```

## shadcn/ui Setup

### Installation Steps

1. **Initialize shadcn/ui in app**:
```bash
npx shadcn-ui@latest init
```

2. **Install required components**:
```bash
npx shadcn-ui@latest add card
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add skeleton
```

3. **Configure `components.json`**:
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "apps/ui-initiative-resource/tailwind.config.js",
    "css": "apps/ui-initiative-resource/src/styles/globals.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

## React Query Setup

### QueryClient Configuration

**Location**: `/apps/ui-initiative-resource/src/App.tsx`

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,        // 5 minutes (NFR requirement)
      refetchOnWindowFocus: false,      // Don't refetch on window focus
      retry: 3,                          // Retry failed requests 3 times
      retryDelay: (attemptIndex) =>
        Math.min(1000 * 2 ** attemptIndex, 30000),  // Exponential backoff
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardPage />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

## Performance Optimizations

### 1. Code Splitting

**Strategy**: Use React.lazy for route-based code splitting

```typescript
// main.tsx
import { lazy, Suspense } from 'react';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));

function App() {
  return (
    <Suspense fallback={<LoadingState />}>
      <DashboardPage />
    </Suspense>
  );
}
```

### 2. Virtualization for Large Lists

**Implementation**: Use `@tanstack/react-virtual` if > 50 initiatives

```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

export const InitiativeCardsGrid = ({ initiatives }) => {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: initiatives.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 200, // Estimated card height
    overscan: 5,
  });

  if (initiatives.length < 50) {
    // Standard rendering for small lists
    return <StandardGrid initiatives={initiatives} />;
  }

  // Virtual rendering for large lists
  return (
    <div ref={parentRef} style={{ height: '600px', overflow: 'auto' }}>
      {virtualizer.getVirtualItems().map((virtualRow) => (
        <InitiativeCard key={virtualRow.key} initiative={initiatives[virtualRow.index]} />
      ))}
    </div>
  );
};
```

### 3. Image Optimization

**Note**: No images in MVP, but future enhancements could include initiative logos.

### 4. Bundle Size Optimization

- Tree-shaking enabled by Vite
- shadcn/ui components are individual files (no large library bundle)
- React Query DevTools only in development

**Expected Bundle Sizes**:
- Main bundle: ~150KB gzipped
- Vendor bundle (React, React Query): ~50KB gzipped
- Total initial load: ~200KB gzipped

## Security Considerations

### 1. Authentication

**Implementation**:
- JWT token stored in `localStorage`
- Token included in all API requests via interceptor
- Redirect to login on 401 responses
- Token refresh logic (if backend supports it)

### 2. XSS Prevention

**Mitigations**:
- React automatically escapes content in JSX
- Use `dangerouslySetInnerHTML` only for sanitized content
- Validate and sanitize any user input (search term)

### 3. CORS Configuration

**Backend Configuration Required**:
```typescript
// apps/principal-architect-service/src/main.ts
app.enableCors({
  origin: ['http://localhost:4200', 'https://app.production.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

### 4. External Link Security

**Implementation**:
- All external links use `rel="noopener noreferrer"`
- Prevents reverse tabnapping attacks
- Example in InitiativeCard component

## Deployment Considerations

### 1. Build Configuration

**Production Build**:
```bash
nx build ui-initiative-resource --configuration=production
```

**Vite Build Options**:
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    target: 'es2015',
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          query: ['@tanstack/react-query'],
        },
      },
    },
  },
});
```

### 2. Environment Variables

**Production Environment**:
```bash
VITE_API_BASE_URL=https://api.production.com
```

### 3. Static Hosting

**Recommended Platforms**:
- Vercel (zero-config for Vite)
- Netlify
- AWS S3 + CloudFront
- Nginx static server

**SPA Routing Configuration** (for React Router):
```nginx
# nginx.conf
location / {
  try_files $uri $uri/ /index.html;
}
```

## Success Criteria

1. **NX Setup**: React app created with Vite bundler successfully
2. **shadcn/ui Integration**: Components render correctly with Tailwind
3. **API Integration**: Successfully fetch and display initiative resources
4. **Search Functionality**: Real-time filtering with <100ms response time
5. **Responsive Design**: Grid adjusts correctly at 320px, 768px, 1024px viewports
6. **Loading States**: Skeleton cards display during API requests
7. **Error Handling**: Error messages display with retry functionality
8. **Accessibility**: Zero critical violations in axe-core audit
9. **Performance**: Initial load <2 seconds on 3G connection
10. **Testing**: E2E tests passing for all 5 user stories

## Future Enhancements (Out of Scope for MVP)

1. **CRUD Operations**: Create, edit, delete initiatives from UI
2. **Advanced Filtering**: Filter by date, tags, status
3. **User Preferences**: Save search queries, custom views
4. **Export Functionality**: Export to CSV/PDF
5. **Detailed Initiative Pages**: Dedicated page per initiative
6. **Collaboration Features**: Comments, mentions, notifications
7. **Analytics**: Usage tracking, metrics dashboard
8. **Offline Support**: Service worker with cache-first strategy
9. **Multi-language Support**: i18n with react-i18next
10. **Dark Mode**: Theme toggle with system preference detection

## Requirements Traceability Matrix

### Story 1: View Initiative Resources Dashboard

| Requirement                        | Component            | Implementation                                      |
|------------------------------------|----------------------|-----------------------------------------------------|
| Grid layout of cards               | InitiativeCardsGrid  | Tailwind grid classes: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` |
| Admin-like header and navigation   | AdminLayout          | Header with title, semantic HTML structure          |
| Responsive across viewports        | Tailwind breakpoints | Mobile-first responsive grid                        |

### Story 2: View Initiative Resource Card Details

| Requirement                        | Component        | Implementation                           |
|------------------------------------|------------------|------------------------------------------|
| Display name prominently           | InitiativeCard   | CardTitle with larger font size          |
| Show description (truncated)       | InitiativeCard   | Truncate at 150 chars with ellipsis      |
| Visible Confluence link            | InitiativeCard   | Link in CardContent with external icon   |
| Consistent styling with shadcn/ui  | Card components  | shadcn/ui Card, CardHeader, CardContent  |

### Story 3: Navigate to Confluence Documentation

| Requirement                  | Component      | Implementation                                    |
|------------------------------|----------------|---------------------------------------------------|
| Confluence link opens new tab | InitiativeCard | `target="_blank"`                                |
| External link security        | InitiativeCard | `rel="noopener noreferrer"`                      |
| Clearly identifiable link     | InitiativeCard | External link icon, underline, primary color     |

### Story 4: Handle API Loading States

| Requirement                    | Component     | Implementation                           |
|--------------------------------|---------------|------------------------------------------|
| Loading indicator              | LoadingState  | shadcn/ui Skeleton cards                 |
| Error message on failure       | ErrorDisplay  | Error component with message             |
| Retry option                   | ErrorDisplay  | Button that calls `refetch()`            |

### Story 5: Search and Filter Initiatives

| Requirement                        | Component      | Implementation                             |
|------------------------------------|----------------|--------------------------------------------|
| Real-time filtering                | useSearch hook | useMemo filters on searchTerm change       |
| Case-insensitive search            | useSearch hook | toLowerCase() before matching              |
| Clearing search shows all items    | SearchBar      | Clear button sets searchTerm to ''         |

### Business Rules Implementation

| Business Rule                      | Component           | Implementation                                      |
|------------------------------------|---------------------|-----------------------------------------------------|
| Fetch from backend API             | useInitiatives      | apiClient.get('/initiative-resources')              |
| 12 cards per page with pagination  | InitiativeCardsGrid | Pagination logic (future enhancement for MVP)       |
| Truncate description at 150 chars  | InitiativeCard      | substring(0, 147) + '...'                           |
| External links open in new tabs    | InitiativeCard      | target="_blank", rel="noopener noreferrer"          |
| 3-column grid on desktop           | Tailwind classes    | lg:grid-cols-3                                      |
| 2-column grid on tablet            | Tailwind classes    | md:grid-cols-2                                      |
| Single column on mobile            | Tailwind classes    | grid-cols-1                                         |

### Non-Functional Requirements Implementation

| NFR                                | Component          | Implementation                                      |
|------------------------------------|--------------------|----------------------------------------------------|
| Page load <2s on 3G                | Vite build config  | Code splitting, minification, tree-shaking         |
| API cache for 5 minutes            | React Query config | staleTime: 5 * 60 * 1000                           |
| Virtualization for 50+ items       | @tanstack/react-virtual | Conditional rendering based on count          |
| Auth headers on API calls          | apiClient          | Request interceptor adds JWT token                 |
| Sanitize user-generated content    | React              | Automatic escaping in JSX                          |
| CORS configuration                 | Backend setup      | enableCors with allowed origins                    |
| WCAG 2.1 AA compliance             | Components         | ARIA labels, keyboard navigation, color contrast   |
| Keyboard navigable                 | shadcn/ui          | Built-in keyboard support                          |
| ARIA labels and roles              | Components         | aria-label on links, semantic HTML                 |
| Color contrast ratios              | Tailwind theme     | WCAG AA compliant color palette                    |
| Support latest 2 browser versions  | Vite config        | target: 'es2015', browserslist config              |

### Test Coverage Traceability

| Test Type         | Component                | File                                  | Coverage                            |
|-------------------|--------------------------|---------------------------------------|-------------------------------------|
| Unit tests        | InitiativeCard           | InitiativeCard.test.tsx               | Rendering, truncation, links        |
| Unit tests        | SearchBar                | SearchBar.test.tsx                    | Input handling, clear button        |
| Unit tests        | useInitiatives           | useInitiatives.test.ts                | API calls, caching, error handling  |
| Unit tests        | useSearch                | useSearch.test.ts                     | Filtering logic                     |
| Integration tests | DashboardPage            | DashboardPage.test.tsx                | Page composition                    |
| E2E tests         | Dashboard loading        | e2e/dashboard.spec.ts                 | Full flow, responsive layout        |
| E2E tests         | Search functionality     | e2e/search.spec.ts                    | Real-time filtering                 |
| E2E tests         | External navigation      | e2e/dashboard.spec.ts                 | Confluence link behavior            |
| E2E tests         | Loading and error states | e2e/dashboard.spec.ts                 | Skeletons, error display, retry     |
| Accessibility     | WCAG compliance          | e2e/accessibility.spec.ts             | axe-core audit                      |

### Component Dependency Map

```
requirements.md (User Stories)
    ↓
design.md (This Document)
    ↓
    ├─ NX React App Setup
    │   └─ ui-initiative-resource (Vite + TypeScript + Tailwind)
    │
    ├─ shadcn/ui Components
    │   ├─ Card (display initiatives)
    │   ├─ Input (search bar)
    │   ├─ Button (retry, clear)
    │   └─ Skeleton (loading states)
    │
    ├─ Custom Components
    │   ├─ DashboardPage → Story 1
    │   ├─ AdminLayout → Story 1
    │   ├─ InitiativeCard → Story 2
    │   ├─ InitiativeCardsGrid → Story 1, 4
    │   ├─ SearchBar → Story 5
    │   ├─ LoadingState → Story 4
    │   └─ ErrorDisplay → Story 4
    │
    ├─ Hooks
    │   ├─ useInitiatives → API integration, caching
    │   └─ useSearch → Filtering logic
    │
    ├─ API Client
    │   └─ apiClient.ts → Backend integration, auth
    │
    ├─ Types
    │   └─ initiative.ts → Data models
    │
    └─ Tests
        ├─ Unit tests (Vitest + React Testing Library)
        ├─ E2E tests (Playwright)
        └─ Accessibility tests (axe-core)
```

### Implementation Completeness Checklist

- [ ] NX React app created with Vite
- [ ] shadcn/ui installed and configured
- [ ] Tailwind CSS configured with theme
- [ ] React Query setup with QueryClient
- [ ] API client with auth interceptor
- [ ] DashboardPage component
- [ ] AdminLayout component
- [ ] InitiativeCard component
- [ ] InitiativeCardsGrid component
- [ ] SearchBar component
- [ ] LoadingState component
- [ ] ErrorDisplay component
- [ ] useInitiatives hook
- [ ] useSearch hook
- [ ] Unit tests for all components
- [ ] E2E tests for all user stories
- [ ] Accessibility audit passing
- [ ] Responsive design tested at breakpoints
- [ ] Performance metrics validated
- [ ] Documentation updated

### Gap Analysis

**No Critical Gaps** - All requirements from requirements.md are addressed in the design.

**MVP Limitations** (as per requirements):
- No CRUD operations (read-only dashboard)
- No advanced filtering beyond text search
- No user preference persistence
- No export functionality
- No detailed initiative pages (link to Confluence instead)
- No pagination UI (will implement when >12 items exist)

**Additional Implementation Beyond Requirements:**
- TypeScript for type safety
- React Query DevTools for development
- MSW for API mocking in tests
- Code splitting for performance
- Virtualization strategy for large datasets
- Comprehensive accessibility testing
