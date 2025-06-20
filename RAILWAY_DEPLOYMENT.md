# Railway Deployment Guide for Silk Route

## Quick Deploy to Railway

### Prerequisites
- Railway account (sign up at railway.app)
- GitHub repository with your code

### Step 1: Connect Repository
1. Go to Railway.app and login
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your Silk Route repository

### Step 2: Configure Environment Variables
Add these environment variables in Railway:
```
NODE_ENV=production
DATABASE_URL=[Railway will auto-provide PostgreSQL URL]
JWT_SECRET=[Generate a secure secret]
```

### Step 3: Database Setup
1. Add PostgreSQL service in Railway
2. Railway will automatically set DATABASE_URL
3. Database tables will be created automatically on first deployment

### Step 4: Deploy
1. Railway will automatically build using nixpacks.toml configuration
2. Build process will:
   - Install dependencies
   - Build frontend with Vite
   - Build backend with esbuild
   - Start production server

### Step 5: Custom Domain (Optional)
1. Go to your project settings in Railway
2. Add custom domain under "Domains" section
3. Update DNS records as instructed

## Build Configuration

The project uses `nixpacks.toml` for Railway-specific build configuration:

```toml
[phases.build]
cmds = [
  "npm ci",
  "npx vite build",
  "npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist"
]

[phases.start]
cmd = "npm start"

[variables]
NODE_ENV = "production"
```

## Features Available After Deployment

✅ Complete social media service marketplace
✅ User registration and authentication
✅ Admin dashboard with comprehensive management
✅ Real-time order processing
✅ Fund management system
✅ Support ticket system
✅ Responsive design for mobile and desktop
✅ PostgreSQL database with automatic migrations
✅ Secure payment processing setup

## Troubleshooting

### Build Failures
- Check Railway logs for specific error messages
- Ensure all dependencies are in package.json
- Verify environment variables are set correctly

### Database Issues
- Railway automatically provisions PostgreSQL
- Database schema is created automatically
- Check DATABASE_URL environment variable

### Performance
- Railway provides automatic scaling
- Static assets are served efficiently
- Database connection pooling is configured

## Post-Deployment
1. Access your admin panel at: `your-app-url.railway.app/admin/login`
2. Default admin credentials: admin@silkroute.com / password: a
3. Change admin credentials immediately
4. Configure payment settings in admin dashboard
5. Add your social media service platforms and categories

Your Silk Route platform is now live and ready for users!