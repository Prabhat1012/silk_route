#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚂 Starting Railway build process...');

try {
  // Check if node_modules exists
  if (!fs.existsSync('node_modules')) {
    console.log('📦 Installing dependencies...');
    execSync('npm ci', { stdio: 'inherit' });
  }

  // Build frontend with Vite
  console.log('🔨 Building frontend...');
  execSync('npx vite build', { stdio: 'inherit' });

  // Build backend with esbuild
  console.log('🔧 Building backend...');
  execSync('npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist', { stdio: 'inherit' });

  // Copy static assets
  console.log('📁 Copying static assets...');
  if (fs.existsSync('client/public')) {
    execSync('cp -r client/public/* dist/client/', { stdio: 'inherit' });
  }

  // Create production package.json
  const prodPackageJson = {
    "name": "silk-route-production",
    "version": "1.0.0",
    "type": "module",
    "scripts": {
      "start": "node index.js"
    },
    "dependencies": {
      "pg": "^8.11.0",
      "drizzle-orm": "^0.28.0",
      "express": "^4.18.0",
      "jsonwebtoken": "^9.0.0",
      "bcrypt": "^5.1.0",
      "web-push": "^3.6.0",
      "ws": "^8.16.0"
    }
  };

  fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

  console.log('✅ Railway build completed successfully!');

} catch (error) {
  console.error('❌ Railway build failed:', error.message);
  process.exit(1);
}