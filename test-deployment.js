import { execSync } from 'child_process';
import fs from 'fs';

console.log('Testing Railway deployment configuration...');

// Test 1: Check required files exist
const requiredFiles = [
  'railway.json',
  'nixpacks.toml', 
  'build.js',
  'start-production.js',
  'server/index.ts',
  'shared/schema.ts'
];

for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    console.error(`❌ Missing required file: ${file}`);
    process.exit(1);
  }
}
console.log('✅ All required files present');

// Test 2: Check environment variables
const requiredEnvVars = ['DATABASE_URL'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing environment variable: ${envVar}`);
    process.exit(1);
  }
}
console.log('✅ Required environment variables present');

// Test 3: Check TypeScript compilation
try {
  execSync('npx tsc --noEmit', { stdio: 'pipe' });
  console.log('✅ TypeScript compilation successful');
} catch (error) {
  console.error('❌ TypeScript compilation failed');
  console.error(error.stdout?.toString());
  process.exit(1);
}

// Test 4: Test health endpoint
try {
  const response = await fetch('http://localhost:5000/api/health');
  const data = await response.json();
  if (data.status === 'healthy') {
    console.log('✅ Health endpoint working');
  } else {
    console.error('❌ Health endpoint unhealthy');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Health endpoint test failed');
  process.exit(1);
}

console.log('\n🚀 Railway deployment configuration verified!');
console.log('Ready for deployment to Railway without errors.');