/**
 * E2E Test Setup
 *
 * This file runs before all E2E tests to ensure the correct environment
 * is configured. Environment variables set here are available to all tests.
 *
 * This is automatically loaded by vitest.config.ts
 */

// Ensure E2E_TEST is set for database configuration
process.env.E2E_TEST = 'true';
process.env.NODE_ENV = 'test';

// Set database URL if not already set
if (!process.env.DATABASE_E2E_URL) {
  process.env.DATABASE_E2E_URL = 'sqlite:data/initiative_resources_e2e.db';
}

// Set API port for E2E tests (different from dev port 3001)
if (!process.env.PORT) {
  process.env.PORT = '3002';
}

console.log('E2E Test Environment Configured:');
console.log(`  - E2E_TEST: ${process.env.E2E_TEST}`);
console.log(`  - NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`  - DATABASE_E2E_URL: ${process.env.DATABASE_E2E_URL}`);
console.log(`  - PORT: ${process.env.PORT}`);
