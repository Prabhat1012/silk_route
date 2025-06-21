import { build } from 'esbuild';
import { execSync } from 'child_process';

console.log('Building production application...');

// Step 1: Build the frontend with Vite
console.log('1. Building frontend...');
try {
  execSync('vite build', { stdio: 'inherit' });
  console.log('✓ Frontend build completed');
} catch (error) {
  console.error('Frontend build failed:', error.message);
  process.exit(1);
}

// Step 2: Build the backend server (production version without Vite)
console.log('2. Building backend...');
try {
  await build({
    entryPoints: ['server/production.ts'],
    bundle: true,
    platform: 'node',
    target: 'node18',
    format: 'esm',
    outfile: 'dist/server.js',
    external: ['pg-native'], // Exclude native dependencies
    packages: 'external'
  });
  console.log('✓ Backend build completed');
} catch (error) {
  console.error('Backend build failed:', error);
  process.exit(1);
}

console.log('✓ Production build completed successfully');