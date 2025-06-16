import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { createServer } from "net";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Enhanced logging middleware for Railway
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  const method = req.method;
  const userAgent = req.headers['user-agent'] || 'unknown';
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  
  // Log incoming requests
  if (path.startsWith('/api')) {
    console.log(`[${new Date().toISOString()}] ${method} ${path} - ${ip} - ${userAgent}`);
  }

  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `[${new Date().toISOString()}] ${method} ${path} ${res.statusCode} in ${duration}ms`;
      
      // Add response data for errors or important endpoints
      if (res.statusCode >= 400 || path === '/api/health') {
        if (capturedJsonResponse) {
          logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
        }
      }

      if (logLine.length > 200) {
        logLine = logLine.slice(0, 199) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Log error details for Railway logs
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

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    try {
      serveStatic(app);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.warn('Static file serving failed, continuing without frontend:', errorMessage);
      // Add a fallback route for when static files aren't available
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
          return res.status(404).json({ error: 'API endpoint not found' });
        }
        res.status(503).json({ 
          error: 'Frontend not available', 
          message: 'Server is running but frontend build is missing' 
        });
      });
    }
  }

  // Function to find available port
  const findAvailablePort = async (startPort: number): Promise<number> => {
    return new Promise((resolve, reject) => {
      const testServer = createServer();
      testServer.listen(startPort, '0.0.0.0', () => {
        const port = testServer.address()?.port;
        testServer.close(() => {
          resolve(port);
        });
      });
      testServer.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE') {
          findAvailablePort(startPort + 1).then(resolve).catch(reject);
        } else {
          reject(err);
        }
      });
    });
  };

  // Use Railway's PORT environment variable or find available port starting from 5000
  const preferredPort = process.env.PORT || process.env.RAILWAY_PORT || 5000;
  const port = process.env.PORT || process.env.RAILWAY_PORT || await findAvailablePort(5000);
  const host = "0.0.0.0"; // Railway requires binding to 0.0.0.0
  
  server.listen(Number(port), host, () => {
    console.log(`🚀 Server started successfully`);
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Listening on: ${host}:${port}`);
    console.log(`💾 Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
    console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? 'Configured' : 'Using default'}`);
    log(`serving on port ${port}`);
  }).on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Please stop other processes or use a different port.`);
      process.exit(1);
    } else {
      console.error('Server failed to start:', err);
      process.exit(1);
    }
  });
})();
