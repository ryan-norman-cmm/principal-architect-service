import { afterAll, afterEach, beforeAll } from 'vitest';
import { setupServer } from 'msw/node';
import { handlers } from './mocks/handlers';
import '@testing-library/jest-dom';

/**
 * Setup MSW mock server for API testing
 * Server is started before all tests and stopped after all tests
 */
export const server = setupServer(...handlers);

// Start server before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset handlers after each test to prevent test interference
afterEach(() => server.resetHandlers());

// Clean up after all tests
afterAll(() => server.close());
