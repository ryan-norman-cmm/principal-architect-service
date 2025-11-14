import baseConfig from '../eslint.config.mjs';

export default [
  ...baseConfig,
  {
    ignores: [
      'vite.config.js',
      'vite.config.ts',
      'vite.config.mjs',
      'vite.config.mts',
    ],
  },
  {
    files: ['**/*.json'],
    rules: {
      '@nx/dependency-checks': [
        'error',
        {
          ignoredFiles: [
            '{projectRoot}/eslint.config.{js,cjs,mjs,ts,cts,mts}',
            '{projectRoot}/vite.config.{js,ts,mjs,mts}',
          ],
        },
      ],
    },
    languageOptions: {
      parser: await import('jsonc-eslint-parser'),
    },
  },
];
