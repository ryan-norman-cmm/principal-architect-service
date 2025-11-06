# Implementation Tasks

## Feature: UI Initiative Resource Dashboard

**Status:** Not Started
**Start Date:** 2025-10-21
**Target Completion:** 2025-10-28

## MVP Constraints ✅

- **Max Tables:** 0 (read-only dashboard - uses existing backend)
- **Max Tasks:** 7 implementation tasks
- **Timeline:** 5-7 days total
- **Complexity Check:** First React app in monorepo - establishes patterns for future apps

## MVP Implementation (5-7 Days)

### Task 1: NX React App Setup with Vite, Tailwind, and shadcn/ui

- **Status:** [ ] Not Started
- **Estimated Time:** 4-6 hours
- **Dependencies:** None
- **Acceptance Criteria:**
  - [ ] Test setup configured first (Vitest + React Testing Library)
  - [ ] Sample component test written and passing (Red-Green-Refactor)
  - [ ] NX React app generated with Vite bundler
  - [ ] TypeScript configured with strict mode
  - [ ] Tailwind CSS installed and configured
  - [ ] shadcn/ui initialized with components.json
  - [ ] Core shadcn/ui components installed (Card, Button, Input, Skeleton)
  - [ ] Path aliases configured (@/ pointing to src/)
  - [ ] Global styles setup with CSS variables
  - [ ] App renders with shadcn/ui component (smoke test)
  - [ ] Development server runs on port 4200
- **Files to Create:**
  - [ ] `apps/ui-initiative-resource/project.json` - NX project configuration
  - [ ] `apps/ui-initiative-resource/vite.config.ts` - Vite configuration with path aliases
  - [ ] `apps/ui-initiative-resource/tailwind.config.js` - Tailwind with shadcn/ui theme
  - [ ] `apps/ui-initiative-resource/tsconfig.json` - TypeScript configuration
  - [ ] `apps/ui-initiative-resource/tsconfig.app.json` - App-specific TypeScript config
  - [ ] `apps/ui-initiative-resource/components.json` - shadcn/ui configuration
  - [ ] `apps/ui-initiative-resource/src/main.tsx` - Application entry point
  - [ ] `apps/ui-initiative-resource/src/App.tsx` - Root component
  - [ ] `apps/ui-initiative-resource/src/App.test.tsx` - Root component test
  - [ ] `apps/ui-initiative-resource/src/styles/globals.css` - Global styles with Tailwind
  - [ ] `apps/ui-initiative-resource/src/vite-env.d.ts` - Vite environment types
  - [ ] `apps/ui-initiative-resource/src/components/ui/card.tsx` - shadcn/ui Card
  - [ ] `apps/ui-initiative-resource/src/components/ui/button.tsx` - shadcn/ui Button
  - [ ] `apps/ui-initiative-resource/src/components/ui/input.tsx` - shadcn/ui Input
  - [ ] `apps/ui-initiative-resource/src/components/ui/skeleton.tsx` - shadcn/ui Skeleton
  - [ ] `apps/ui-initiative-resource/src/lib/utils.ts` - Utility functions (cn helper)
  - [ ] `apps/ui-initiative-resource/.env.example` - Environment variables template
  - [ ] `apps/ui-initiative-resource/README.md` - Setup and development instructions

### Task 2: Data Models, API Client, and React Query Integration

- **Status:** [ ] Not Started
- **Estimated Time:** 4-6 hours
- **Dependencies:** Task 1
- **Acceptance Criteria:**
  - [ ] Unit tests written for API client (Red)
  - [ ] Tests cover: successful requests, auth headers, error handling, 401 redirects
  - [ ] API client implementation passes tests (Green)
  - [ ] Code refactored for maintainability (Refactor)
  - [ ] Unit tests written for useInitiatives hook (Red)
  - [ ] Tests cover: loading state, success state, error state, retry logic, caching
  - [ ] useInitiatives hook implementation passes tests (Green)
  - [ ] TypeScript interfaces defined for InitiativeResource
  - [ ] Axios client configured with base URL from environment
  - [ ] Request interceptor adds JWT token from localStorage
  - [ ] Response interceptor handles 401 errors
  - [ ] React Query setup with QueryClient
  - [ ] useInitiatives hook fetches from /initiative-resources
  - [ ] 5-minute cache (staleTime) configured per NFR
  - [ ] Retry logic with exponential backoff (3 attempts max)
  - [ ] Mock Service Worker (MSW) setup for testing
- **Files to Create:**
  - [ ] `apps/ui-initiative-resource/src/types/initiative.ts` - TypeScript types
  - [ ] `apps/ui-initiative-resource/src/lib/apiClient.ts` - Axios instance
  - [ ] `apps/ui-initiative-resource/src/lib/apiClient.test.ts` - API client unit tests
  - [ ] `apps/ui-initiative-resource/src/hooks/useInitiatives.ts` - React Query hook
  - [ ] `apps/ui-initiative-resource/src/hooks/useInitiatives.test.ts` - Hook unit tests
  - [ ] `apps/ui-initiative-resource/src/test/setup.ts` - Test setup file
  - [ ] `apps/ui-initiative-resource/src/test/mocks/handlers.ts` - MSW mock handlers
  - [ ] `apps/ui-initiative-resource/.env` - Local environment variables (gitignored)

### Task 3: Core UI Components (Layout, Cards, Grid)

- **Status:** [ ] Not Started
- **Estimated Time:** 6-8 hours
- **Dependencies:** Task 2
- **Acceptance Criteria:**
  - [ ] Component tests written first for each component (Red)
  - [ ] AdminLayout test: renders header, title, children
  - [ ] InitiativeCard test: displays name, truncates description at 150 chars, shows link
  - [ ] InitiativeCardsGrid test: renders cards, handles loading/error states
  - [ ] Implementations pass all tests (Green)
  - [ ] Components refactored for reusability (Refactor)
  - [ ] AdminLayout component created with header and navigation
  - [ ] InitiativeCard component displays name, description, Confluence link
  - [ ] Description truncated to 150 characters per business rules
  - [ ] External link has target="\_blank" and rel="noopener noreferrer"
  - [ ] InitiativeCardsGrid displays cards in responsive grid
  - [ ] Grid uses Tailwind: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
  - [ ] LoadingState component shows skeleton cards (6 placeholders)
  - [ ] ErrorDisplay component shows error message and retry button
  - [ ] All components use shadcn/ui styling
  - [ ] Proper ARIA labels for accessibility
- **Files to Create:**
  - [ ] `apps/ui-initiative-resource/src/components/layouts/AdminLayout.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/layouts/AdminLayout.test.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/initiative/InitiativeCard.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/initiative/InitiativeCard.test.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/initiative/InitiativeCardsGrid.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/initiative/InitiativeCardsGrid.test.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/feedback/LoadingState.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/feedback/LoadingState.test.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/feedback/ErrorDisplay.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/feedback/ErrorDisplay.test.tsx`

### Task 4: Search Functionality and Filtering

- **Status:** [ ] Not Started
- **Estimated Time:** 4-5 hours
- **Dependencies:** Task 3
- **Acceptance Criteria:**
  - [ ] Unit tests written for useSearch hook (Red)
  - [ ] Tests cover: filtering by name, filtering by description, case-insensitive, clearing search
  - [ ] useSearch implementation passes tests (Green)
  - [ ] SearchBar component tests written (Red)
  - [ ] Tests cover: controlled input, clear button, onChange callback
  - [ ] SearchBar implementation passes tests (Green)
  - [ ] Code refactored for clarity (Refactor)
  - [ ] useSearch hook filters initiatives based on search term
  - [ ] Filtering is case-insensitive
  - [ ] Filters match on both name and description
  - [ ] useMemo optimization for performance
  - [ ] SearchBar component with shadcn/ui Input
  - [ ] Clear button appears when search has value
  - [ ] Real-time filtering updates grid
  - [ ] Search updates within 100ms per NFR requirement
  - [ ] DashboardPage orchestrates SearchBar and InitiativeCardsGrid
- **Files to Create:**
  - [ ] `apps/ui-initiative-resource/src/hooks/useSearch.ts`
  - [ ] `apps/ui-initiative-resource/src/hooks/useSearch.test.ts`
  - [ ] `apps/ui-initiative-resource/src/components/search/SearchBar.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/search/SearchBar.test.tsx`
  - [ ] `apps/ui-initiative-resource/src/pages/DashboardPage.tsx`
  - [ ] `apps/ui-initiative-resource/src/pages/DashboardPage.test.tsx`

### Task 5: Loading and Error States Integration

- **Status:** [ ] Not Started
- **Estimated Time:** 3-4 hours
- **Dependencies:** Task 4
- **Acceptance Criteria:**
  - [ ] Integration tests written for full flow (Red)
  - [ ] Tests cover: loading → success, loading → error → retry → success
  - [ ] Implementation passes integration tests (Green)
  - [ ] LoadingState displays during initial data fetch
  - [ ] ErrorDisplay shows when API fails with retry functionality
  - [ ] Retry button triggers refetch from React Query
  - [ ] Success state displays filtered cards
  - [ ] Empty state shows when no results match search
  - [ ] All state transitions smooth and user-friendly
  - [ ] Error messages are descriptive and actionable
  - [ ] React Query DevTools available in development
- **Files to Create:**
  - [ ] `apps/ui-initiative-resource/src/components/feedback/EmptyState.tsx`
  - [ ] `apps/ui-initiative-resource/src/components/feedback/EmptyState.test.tsx`
  - [ ] `apps/ui-initiative-resource/src/App.tsx` - Update with QueryClientProvider
  - [ ] `apps/ui-initiative-resource/src/App.test.tsx` - Update with integration tests

### Task 6: E2E Tests with Playwright

- **Status:** [ ] Not Started
- **Estimated Time:** 6-8 hours
- **Dependencies:** Task 5
- **Acceptance Criteria:**
  - [ ] Playwright E2E project generated by NX
  - [ ] E2E test environment configured with MSW or mock backend
  - [ ] Dashboard loading test written and passing
  - [ ] Test verifies: navigation, loading skeletons, cards render, responsive grid
  - [ ] Card display test written and passing
  - [ ] Test verifies: name visible, description truncated, Confluence link correct
  - [ ] External link navigation test written and passing
  - [ ] Test verifies: new tab opens, security attributes present
  - [ ] Search functionality test written and passing
  - [ ] Test verifies: typing filters cards, clearing shows all, case-insensitive
  - [ ] Loading and error states test written and passing
  - [ ] Test verifies: skeletons display, error message shows, retry works
  - [ ] Accessibility test with axe-core written and passing
  - [ ] Test verifies: WCAG 2.1 AA compliance, no critical violations
  - [ ] Responsive design test written and passing
  - [ ] Test verifies: correct grid at 320px, 768px, 1024px viewports
  - [ ] All 5 user stories covered by E2E tests
- **Files to Create:**
  - [ ] `apps/ui-initiative-resource-e2e/project.json` - E2E project config
  - [ ] `apps/ui-initiative-resource-e2e/playwright.config.ts` - Playwright configuration
  - [ ] `apps/ui-initiative-resource-e2e/src/dashboard-loading.spec.ts` - Story 1 test
  - [ ] `apps/ui-initiative-resource-e2e/src/card-display.spec.ts` - Story 2 test
  - [ ] `apps/ui-initiative-resource-e2e/src/external-navigation.spec.ts` - Story 3 test
  - [ ] `apps/ui-initiative-resource-e2e/src/loading-error-states.spec.ts` - Story 4 test
  - [ ] `apps/ui-initiative-resource-e2e/src/search-functionality.spec.ts` - Story 5 test
  - [ ] `apps/ui-initiative-resource-e2e/src/accessibility.spec.ts` - Accessibility test
  - [ ] `apps/ui-initiative-resource-e2e/src/responsive-design.spec.ts` - Responsive test
  - [ ] `apps/ui-initiative-resource-e2e/src/fixtures/mockData.ts` - Test data fixtures

### Task 7: Final Integration, Polish, and Deployment Preparation

- **Status:** [ ] Not Started
- **Estimated Time:** 3-4 hours
- **Dependencies:** Task 6
- **Acceptance Criteria:**
  - [ ] All tests passing (unit, integration, E2E, accessibility)
  - [ ] Test coverage meets minimum 80% for business logic
  - [ ] Code review completed and feedback addressed
  - [ ] No console warnings or errors in browser
  - [ ] Performance validated: page load < 2s on 3G
  - [ ] Bundle size optimized: main bundle < 150KB gzipped
  - [ ] Environment variables documented in .env.example
  - [ ] Production build configuration verified
  - [ ] Vite build produces optimized output
  - [ ] CORS configuration documented for backend team
  - [ ] README updated with setup, development, testing instructions
  - [ ] Screenshots added to documentation
  - [ ] Deployment instructions documented
  - [ ] Feature ready for user acceptance testing
- **Files to Create/Update:**
  - [ ] `apps/ui-initiative-resource/vite.config.ts` - Update with production optimizations
  - [ ] `apps/ui-initiative-resource/README.md` - Update with complete documentation
  - [ ] `apps/ui-initiative-resource/.env.example` - Update with all required variables
  - [ ] `apps/ui-initiative-resource/DEPLOYMENT.md` - Deployment guide
  - [ ] `specs/ui-initiative-resource/IMPLEMENTATION_NOTES.md` - Implementation decisions

## Completion Checklist

- [ ] All 7 tasks completed
- [ ] All acceptance criteria met
- [ ] Unit tests passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] E2E tests passing (all 5 user stories)
- [ ] Accessibility tests passing (WCAG 2.1 AA)
- [ ] Code reviewed and approved
- [ ] Documentation complete
- [ ] Performance benchmarks met
- [ ] Security review completed
- [ ] Ready for deployment

## Notes

- This is the first React app in the monorepo - establishes patterns for future apps
- Focus on TDD throughout: Red → Green → Refactor for every component/hook
- Use MSW (Mock Service Worker) for API mocking in tests
- Reference design.md for detailed component interfaces and architecture
- shadcn/ui components should be copied manually due to Nx monorepo structure
- Ensure path aliases work in both Vite (runtime) and TypeScript (compile-time)

## Risk Assessment

- **High Risk:**
  - shadcn/ui CLI may not work in Nx monorepo (Mitigation: Manual component installation)
  - Path alias configuration can be tricky (Mitigation: Configure in both tsconfig and vite.config)
  - First React app means no existing patterns (Mitigation: Follow design.md closely)
- **Medium Risk:**
  - React Query caching behavior may need tuning (Mitigation: Start with 5-min staleTime, adjust if needed)
  - Responsive grid may need viewport testing (Mitigation: E2E tests at multiple breakpoints)
  - CORS configuration between frontend and backend (Mitigation: Document requirements for backend team)
- **Mitigation Strategies:**
  - Reference common-gotchas.md for Nx-specific issues
  - Test each component in isolation before integration
  - Use React Query DevTools for cache debugging
  - Run E2E tests on CI to catch integration issues early

## TDD Approach Summary

Every task follows the Red-Green-Refactor cycle:

1. **Red:** Write failing tests first (unit, integration, or E2E)
2. **Green:** Write minimal code to make tests pass
3. **Refactor:** Clean up code while keeping tests green

Test files are created before implementation files in each task's file list.
