import { build } from 'esbuild';
import { execSync } from 'child_process';

async function buildProject() {
  try {
    // Build frontend
    console.log('Building frontend...');
    execSync('vite build', { stdio: 'inherit' });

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
        'utf-8-validate'
      ],
      packages: 'external',
      banner: {
        js: 'import { createRequire } from "module"; const require = createRequire(import.meta.url);'
      }
    });

    console.log('Build completed successfully!');
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

buildProject();