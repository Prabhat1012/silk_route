import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Enhanced logging middleware for Railway
app.use((req, res, next) => {
  const start = Date.now();
  const reqPath = req.path;
  const method = req.method;
  
  // Log incoming requests
  if (reqPath.startsWith('/api')) {
    console.log(`[${new Date().toISOString()}] ${method} ${reqPath} - ${req.ip}`);
  }

  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (reqPath.startsWith("/api")) {
      let logLine = `[${new Date().toISOString()}] ${method} ${reqPath} ${res.statusCode} in ${duration}ms`;
      
      // Add response data for errors or important endpoints
      if (res.statusCode >= 400 || reqPath === '/api/health') {
        if (capturedJsonResponse) {
          logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
        }
      }

      if (logLine.length > 200) {
        logLine = logLine.slice(0, 199) + "…";
      }

      console.log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  // Error handling middleware
  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error(`Error ${status} on ${req.method} ${req.path}:`, {
      message: err.message,
      stack: err.stack,
      body: req.body,
      query: req.query,
      headers: req.headers['user-agent']
    });

    res.status(status).json({ 
      message,
      path: req.path,
      method: req.method,
      timestamp: new Date().toISOString()
    });
  });

  // Serve static files in production
  const distPath = path.join(__dirname, '..', 'dist', 'public');
  app.use(express.static(distPath));

  // Handle client-side routing
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });

  // Use Railway's PORT environment variable or default to 5000
  const port = process.env.PORT || process.env.RAILWAY_PORT || 5000;
  const host = "0.0.0.0"; // Railway requires binding to 0.0.0.0
  
  server.listen(Number(port), host, () => {
    console.log(`🚀 Server started successfully`);
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'production'}`);
    console.log(`🌐 Listening on: ${host}:${port}`);
    console.log(`💾 Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
    console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? 'Configured' : 'Using default'}`);
  });
})();