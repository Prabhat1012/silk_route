// Simple Railway production starter that avoids Vite imports
import express from 'express';
import { registerRoutes } from './server/routes.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Starting Railway production server...');

// Environment validation
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is required');
  process.exit(1);
}

// Set production defaults
process.env.NODE_ENV = 'production';
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'railway-default-secret-' + Math.random().toString(36).substring(2, 15);
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Request logging
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`${req.method} ${req.path}`);
  }
  next();
});

try {
  // Initialize routes
  const server = await registerRoutes(app);

  // Serve static files (built frontend)
  const distPath = path.join(__dirname, 'dist', 'public');
  app.use(express.static(distPath));

  // SPA fallback
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });

  // Error handling
  app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  });

  // Start server
  const port = process.env.PORT || 5000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`✅ Server running on port ${port}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV}`);
    console.log(`💾 Database: Connected`);
  });

} catch (error) {
  console.error('❌ Failed to start server:', error.message);
  process.exit(1);
}