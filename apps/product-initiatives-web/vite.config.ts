/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import { nxCopyAssetsPlugin } from '@nx/vite/plugins/nx-copy-assets.plugin';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig(() => {
  const uiPort = parseInt(process.env.UI_PORT || '4209', 10);

  return {
    root: __dirname,
    cacheDir: '../node_modules/.vite/ui-initiative-resource',
    server: {
      port: uiPort,
      host: 'localhost',
      strictPort: false,
    },
    preview: {
      port: uiPort,
      host: 'localhost',
    },
    plugins: [
      react(),
      tailwindcss(),
      nxViteTsPaths(),
      nxCopyAssetsPlugin(['*.md']),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    // Uncomment this if you are using workers.
    // worker: {
    //  plugins: [ nxViteTsPaths() ],
    // },
    build: {
      outDir: '../dist/ui-initiative-resource',
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: {
        transformMixedEsModules: true,
      },
    },
    test: {
      name: 'ui-initiative-resource',
      watch: false,
      globals: true,
      environment: 'jsdom',
      include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      setupFiles: ['./src/test/setup.ts'],
      reporters: ['default'],
      coverage: {
        reportsDirectory: '../coverage/ui-initiative-resource',
        provider: 'v8' as const,
      },
    },
  };
});
