import baseConfig from '../../eslint.config.mjs';

export default [
  ...baseConfig,
  {
    ignores: ['out-tsc/**', 'dist/**', '**/*.d.ts'],
  },
  {
    files: ['**/*.controller.ts', '**/*.service.ts', '**/*.module.ts'],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'off',
    },
  },
];
