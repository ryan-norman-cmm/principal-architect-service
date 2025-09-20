/// <reference types="vitest" />
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@principal-architect-service/technical-requirements-models':
        path.resolve(
          __dirname,
          '../../libs/technical-requirements-models/src/index.ts'
        ),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['reflect-metadata'],
  },
});
