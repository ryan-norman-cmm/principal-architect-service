/// <reference types='vitest' />
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  cacheDir: '../../node_modules/.vite/libs/confluence-client',

  plugins: [],

  resolve: {
    alias: {
      '@product-initiatives-api/architecture-decision-records-models': resolve(
        __dirname,
        '../../libs/architecture-decision-records-models/src/index.ts'
      ),
    },
  },

  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },

  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/libs/confluence-client',
      provider: 'v8',
    },
  },
});
