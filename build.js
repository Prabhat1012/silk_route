import { build } from 'esbuild';
import { execSync } from 'child_process';

async function buildProject() {
  try {
    // Build frontend with optimizations
    console.log('Building frontend...');
    execSync('vite build --mode production', { 
      stdio: 'inherit',
      env: { 
        ...process.env, 
        NODE_ENV: 'production',
        VITE_API_URL: process.env.RAILWAY_STATIC_URL || ''
      }
    });

    // Build backend
    console.log('Building backend...');
    await build({
      entryPoints: ['server/index.ts'],
      bundle: true,
      platform: 'node',
      target: 'node18',
      format: 'esm',
      outdir: 'dist',
      external: [
        'pg-native',
        'lightningcss',
        'bufferutil',
        'utf-8-validate',
        'fsevents'
      ],
      packages: 'external',
      banner: {
        js: 'import { createRequire } from "module"; const require = createRequire(import.meta.url);'
      },
      minify: true,
      sourcemap: false,
      treeShaking: true
    });

    console.log('Build completed successfully!');
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

buildProject();