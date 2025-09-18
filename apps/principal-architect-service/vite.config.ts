/// <reference types='vitest' />
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/principal-architect-service',
  plugins: [],
  resolve: {
    alias: {
      '@principal-architect-service/technical-requirements-models': resolve(
        __dirname,
        '../../libs/technical-requirements-models/src/index.ts'
      ),
    },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },
  test: {
    name: 'principal-architect-service',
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
