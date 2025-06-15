# Railway Deployment Guide for Silk Route

## Prerequisites
1. Railway account
2. GitHub repository with this code
3. PostgreSQL database (Railway provides this)

## Environment Variables Required on Railway

Set these environment variables in your Railway project:

```
DATABASE_URL=postgresql://... (automatically provided by Railway PostgreSQL addon)
JWT_SECRET=your-secure-jwt-secret-here
NODE_ENV=production
PORT=3000
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=your-secure-admin-password
```

## Deployment Steps

1. **Connect Repository**: Link your GitHub repository to Railway
2. **Add PostgreSQL**: Add PostgreSQL addon to your project
3. **Set Environment Variables**: Add the variables listed above
4. **Deploy**: Railway will automatically build and deploy

## Railway Configuration Files

- `railway.json` - Railway deployment configuration
- `nixpacks.toml` - Build configuration
- `Procfile` - Process configuration
- `build.js` - Custom build script
- `start-production.js` - Production startup script

## Database Migration

The application automatically runs database migrations on startup using `npm run db:push`. This ensures your database schema is always up to date.

## Health Check

The application includes a health check endpoint at `/api/health` that Railway uses to verify the deployment is working correctly.

## Troubleshooting

1. **Build Failures**: Check the build logs in Railway dashboard
2. **Database Errors**: Ensure DATABASE_URL is properly set
3. **JWT Errors**: Verify JWT_SECRET is configured
4. **Port Issues**: Railway automatically sets PORT, don't override it

## Post-Deployment

1. Access your application at the Railway-provided URL
2. Register an admin account or use the default credentials
3. Configure payment settings in the admin panel
4. Add platforms and services as needed

Your Silk Route application will be fully functional and ready for production use.