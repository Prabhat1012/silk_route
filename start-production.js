import { execSync } from 'child_process';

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

console.log('Environment validation passed');
console.log('Node Environment:', process.env.NODE_ENV);
console.log('Database URL configured:', process.env.DATABASE_URL ? 'Yes' : 'No');

// Run database migration if needed
try {
  console.log('Running database migration...');
  execSync('npm run db:push', { stdio: 'inherit' });
  console.log('Database migration completed successfully!');
} catch (error) {
  console.error('Database migration failed:', error);
  console.log('Continuing startup - database may already be configured');
}

// Start the production server
console.log('Starting production server...');
try {
  await import('./dist/index.js');
} catch (error) {
  console.error('Failed to start production server:', error);
  process.exit(1);
}