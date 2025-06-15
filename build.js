import { build } from 'esbuild';
import { execSync } from 'child_process';

async function buildProject() {
  try {
    console.log('Starting build process...');
    console.log('Node version:', process.version);
    console.log('Environment:', process.env.NODE_ENV);
    
    // Verify vite is available
    try {
      execSync('npx vite --version', { stdio: 'pipe' });
      console.log('Vite dependency verified');
    } catch (error) {
      console.error('Vite not found in dependencies');
      throw error;
    }

    // Build frontend with optimizations
    console.log('Building frontend with Vite...');
    execSync('npx vite build --mode production', { 
      stdio: 'inherit',
      env: { 
        ...process.env, 
        NODE_ENV: 'production',
        VITE_API_URL: process.env.RAILWAY_STATIC_URL || process.env.RAILWAY_PUBLIC_DOMAIN || ''
      }
    });
    console.log('Frontend build completed');

    // Verify and copy frontend build output to expected location
    const fs = await import('fs');
    const path = await import('path');
    
    if (fs.existsSync('dist/public')) {
      // Copy from dist/public to server/public for Railway compatibility
      execSync('mkdir -p server/public && cp -r dist/public/* server/public/', { stdio: 'inherit' });
      console.log('Frontend build copied to server/public for Railway compatibility');
    } else if (fs.existsSync('dist/client')) {
      // Copy from dist/client to server/public
      execSync('mkdir -p server/public && cp -r dist/client/* server/public/', { stdio: 'inherit' });
      console.log('Frontend build copied from dist/client to server/public');
    } else {
      throw new Error('Frontend build output not found in dist/public or dist/client');
    }

    // Build backend
    console.log('Building backend with ESBuild...');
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
        'fsevents',
        '@replit/vite-plugin-cartographer',
        '@replit/vite-plugin-runtime-error-modal'
      ],
      packages: 'external',
      banner: {
        js: 'import { createRequire } from "module"; const require = createRequire(import.meta.url);'
      },
      minify: true,
      sourcemap: false,
      treeShaking: true,
      logLevel: 'info'
    });
    console.log('Backend build completed');

    // Verify backend build output
    if (!fs.existsSync('dist/index.js')) {
      throw new Error('Backend build output not found');
    }

    console.log('Build completed successfully!');
    console.log('Output files:');
    console.log('- Frontend: dist/client/');
    console.log('- Backend: dist/index.js');
    
  } catch (error) {
    console.error('Build failed with error:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
    process.exit(1);
  }
}

buildProject();