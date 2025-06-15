#!/usr/bin/env node
import { execSync } from 'child_process';
import { existsSync } from 'fs';

console.log('🚀 Railway Deployment Script Starting...');
console.log('Node Version:', process.version);
console.log('Environment:', process.env.NODE_ENV || 'development');

// Function to run command with proper logging
function runCommand(command, description) {
  console.log(`\n📋 ${description}`);
  console.log(`🔧 Running: ${command}`);
  
  try {
    const output = execSync(command, { 
      stdio: 'inherit',
      encoding: 'utf8'
    });
    console.log(`✅ ${description} completed successfully`);
    return output;
  } catch (error) {
    console.error(`❌ ${description} failed:`);
    console.error('Exit code:', error.status);
    console.error('Error:', error.message);
    throw error;
  }
}

async function deployToRailway() {
  try {
    // Verify environment
    console.log('\n🔍 Environment Check:');
    console.log('DATABASE_URL:', process.env.DATABASE_URL ? '✅ Set' : '❌ Not set');
    console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '⚠️ Will use default');
    console.log('NODE_ENV:', process.env.NODE_ENV || 'development');

    // Install dependencies
    runCommand('npm ci', 'Installing dependencies');

    // Build frontend
    runCommand('npx vite build --mode production', 'Building frontend');

    // Verify frontend build
    if (!existsSync('dist/client')) {
      throw new Error('Frontend build output not found at dist/client');
    }
    console.log('✅ Frontend build verified');

    // Build backend
    runCommand('npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist --minify', 'Building backend');

    // Verify backend build
    if (!existsSync('dist/index.js')) {
      throw new Error('Backend build output not found at dist/index.js');
    }
    console.log('✅ Backend build verified');

    // Test database migration (non-blocking)
    try {
      if (process.env.DATABASE_URL) {
        runCommand('npm run db:push', 'Running database migration');
        console.log('✅ Database migration completed');
      } else {
        console.log('⚠️ No DATABASE_URL found, skipping migration');
      }
    } catch (error) {
      console.log('⚠️ Database migration failed, continuing anyway');
    }

    console.log('\n🎉 Railway deployment preparation completed successfully!');
    console.log('📦 Build artifacts:');
    console.log('  - Frontend: dist/client/');
    console.log('  - Backend: dist/index.js');
    console.log('  - Start command: node start-production.js');

  } catch (error) {
    console.error('\n💥 Deployment preparation failed:');
    console.error(error.message);
    process.exit(1);
  }
}

deployToRailway();