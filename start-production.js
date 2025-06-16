import { execSync } from 'child_process';
import { readdirSync } from 'fs';

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:', missingEnvVars);
  process.exit(1);
}

// Set default JWT_SECRET if not provided
if (!process.env.JWT_SECRET) {
  console.log('JWT_SECRET not set, generating a default one (not recommended for production)');
  process.env.JWT_SECRET = 'railway-default-secret-' + Math.random().toString(36).substring(2, 15);
}

// Force Railway environment detection
if (process.env.RAILWAY_ENVIRONMENT_NAME || process.env.RAILWAY_PROJECT_ID) {
  process.env.RAILWAY_ENVIRONMENT = 'true';
  console.log('Railway environment detected and configured');
}

console.log('Environment validation passed');
console.log('Node Environment:', process.env.NODE_ENV);
console.log('Database URL configured:', process.env.DATABASE_URL ? 'Yes' : 'No');

// Set production environment
process.env.NODE_ENV = 'production';

// Railway-specific configuration
if (process.env.RAILWAY_ENVIRONMENT) {
  console.log('Railway environment detected');
  console.log('Railway Port:', process.env.RAILWAY_PORT || 'not set');
  console.log('Port:', process.env.PORT || 'not set');
}

// Skip database migration on Railway (causes issues with build environment)
console.log('Skipping database migration in production startup...');

// Start the production server
console.log('Starting production server...');
console.log('Current working directory:', process.cwd());

try {
  console.log('Available files:', readdirSync('./dist').join(', '));
} catch (error) {
  console.log('Could not list dist files:', error.message);
}

try {
  // First build the production version
  console.log('Building production server...');
  await import('./build-production.js');
  
  // Then start the production server
  console.log('Starting production server...');
  await import('./dist/server.js');
  console.log('Production server started successfully');
} catch (error) {
  console.error('Failed to start production server:', error);
  console.error('Error stack:', error.stack);
  
  // Fallback: try direct production server
  try {
    console.log('Attempting direct server startup...');
    const { execSync } = await import('child_process');
    execSync('npx tsx server/production.ts', { stdio: 'inherit' });
  } catch (fallbackError) {
    console.error('All startup methods failed:', fallbackError);
    process.exit(1);
  }
}