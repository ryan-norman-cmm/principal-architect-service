/// <reference types='vitest' />
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/product-initiatives-api',
  plugins: [],
  resolve: {
    alias: {
      '@product-initiatives-api/technical-requirements-models': resolve(
        __dirname,
        '../../libs/technical-requirements-models/src/index.ts'
      ),
      '@product-initiatives-api/architecture-decision-records-models': resolve(
        __dirname,
        '../../libs/architecture-decision-records-models/src/index.ts'
      ),
      '@product-initiatives-api/confluence-client': resolve(
        __dirname,
        '../../libs/confluence-client/src/index.ts'
      ),
    },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },
  test: {
    name: 'product-initiatives-api',
    watch: false,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['reflect-metadata'],
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
  },
}));
