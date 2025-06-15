# Silk Route - Railway Deployment Ready

## Quick Deploy to Railway

### Option 1: One-Click Deploy
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template)

### Option 2: Manual Deployment

1. **Fork this repository** to your GitHub account
2. **Create Railway account** at [railway.app](https://railway.app)
3. **Create new project** and connect your GitHub repository
4. **Add PostgreSQL database** addon to your project
5. **Set environment variables**:
   ```
   NODE_ENV=production
   JWT_SECRET=your-secure-random-string-here
   ADMIN_EMAIL=admin@yourdomain.com
   ADMIN_PASSWORD=your-secure-password
   ```
6. **Deploy** - Railway will automatically build and deploy

## Environment Variables Required

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string (auto-set by Railway) | `postgresql://...` |
| `JWT_SECRET` | Secure random string for JWT tokens | `your-jwt-secret` |
| `NODE_ENV` | Environment mode | `production` |
| `ADMIN_EMAIL` | Admin account email | `admin@yourdomain.com` |
| `ADMIN_PASSWORD` | Admin account password | `SecurePassword123` |

## Post-Deployment Steps

1. Access your application at the Railway-provided URL
2. Login with your admin credentials
3. Configure payment settings in admin panel
4. Add social media platforms and services
5. Start accepting orders!

## Features Ready for Production

✅ **Database**: PostgreSQL with automatic migrations  
✅ **Authentication**: JWT-based secure authentication  
✅ **Admin Panel**: Complete management interface  
✅ **Payment Integration**: Ready for payment processor setup  
✅ **Order Management**: Full order lifecycle handling  
✅ **Support System**: Built-in ticket management  
✅ **Real-time Updates**: Live order status tracking  
✅ **Responsive Design**: Mobile and desktop optimized  

## Architecture

- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT + bcrypt
- **Build System**: Optimized for Railway deployment

## Health Check

The application includes a health check endpoint at `/api/health` for monitoring.

## Support

For deployment issues, check the Railway logs or contact support through the application's built-in ticket system.