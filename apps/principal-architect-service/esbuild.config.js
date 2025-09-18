const { build } = require('esbuild');

build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  outfile: 'dist/main.js',
  platform: 'node',
  target: 'node18',
  external: [
    // Keep Node.js built-ins external
    'fs',
    'path',
    'url',
    'crypto',
    'http',
    'https',
    'stream',
    'util',
    'events',
    'buffer',
    'querystring',
    // Keep some large dependencies external to avoid bundling issues
    'express',
    '@nestjs/*',
    'mongoose',
    'rxjs',
  ],
  format: 'cjs',
  sourcemap: true,
  minify: false,
  keepNames: true,
  metafile: true,
}).catch(() => process.exit(1));
