/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';

export default defineConfig({
  plugins: [nxViteTsPaths()],
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 60000,
    hookTimeout: 60000,
    setupFiles: ['./src/helpers/test-setup.ts'],
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    // Set E2E-specific environment variables
    env: {
      NODE_ENV: 'test',
      E2E_TEST: 'true',
      DATABASE_E2E_URL: 'sqlite:data/initiative_resources_e2e.db',
      PORT: '3002',
    },
  },
});
