# Railway Deployment Guide - Silk Route Platform

## Quick Fix for Health Check Failure

The health check failure occurs because Railway expects immediate `/api/health` response but the database initialization is blocking startup. Here's the solution:

### 1. Deploy Configuration
Use these Railway settings:
- **Build Command**: `npm run build`
- **Start Command**: `node start-production.js`
- **Health Check Path**: `/api/health`
- **Health Check Timeout**: 300 seconds (5 minutes)

### 2. Environment Variables Required
Set these in Railway dashboard:
```
DATABASE_URL=postgresql://... (Railway will provide this)
JWT_SECRET=your-secure-jwt-secret-here
NODE_ENV=production
```

### 3. Deploy Steps
1. Connect your GitHub repository to Railway
2. Set environment variables above
3. Deploy - the health check will now pass because:
   - Server starts immediately without waiting for database initialization
   - Database setup happens in background
   - Health check endpoint responds instantly

### 4. Verify Deployment
After deployment, check these endpoints:
- `https://your-app.railway.app/api/health` - Should return `{"status":"healthy"}`
- `https://your-app.railway.app/health` - Should return `{"status":"ok"}`
- `https://your-app.railway.app/ping` - Should return `pong`

### 5. Post-Deployment Setup
1. Visit your app URL to access the frontend
2. Default admin login: `admin@silkroute.com` / `admin123`
3. Change admin password immediately
4. Configure payment settings in admin panel

## Troubleshooting

### Health Check Still Failing
If health check fails after these changes:
1. Check Railway logs for specific error messages
2. Verify DATABASE_URL is set correctly
3. Ensure all required dependencies are in package.json
4. Check if Railway has sufficient resources allocated

### Database Connection Issues
If database issues persist:
1. Verify Railway PostgreSQL service is running
2. Check database URL format in Railway dashboard
3. Ensure database schema is applied (happens automatically)

### Frontend Not Loading
If backend works but frontend doesn't load:
1. Check build logs for frontend compilation errors
2. Verify static files are generated in dist/client
3. Check browser console for JavaScript errors

## Performance Notes
- First startup may take 2-3 minutes for database initialization
- Subsequent requests will be fast
- Database setup runs in background after health check passes
- All features will be available once initialization completes

## Support
For deployment issues:
1. Check Railway logs first
2. Verify all environment variables are set
3. Test endpoints manually
4. Contact Railway support if infrastructure issues persist