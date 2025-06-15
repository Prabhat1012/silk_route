import { execSync } from 'child_process';

// Run database migration if needed
try {
  console.log('Running database migration...');
  execSync('npm run db:push', { stdio: 'inherit' });
  console.log('Database migration completed successfully!');
} catch (error) {
  console.error('Database migration failed:', error);
  // Continue anyway - the database might already be set up
}

// Start the production server
console.log('Starting production server...');
import('./dist/index.js');