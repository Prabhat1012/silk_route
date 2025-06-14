# Silk Route - Social Media Service Marketplace

A comprehensive social media marketing (SMM) panel built with modern web technologies. Purchase social media services like likes, followers, views, and comments across multiple platforms with integrated payment processing and admin management.

## Quick Start

### Instant Deployment
```bash
# One-click Railway deployment
curl -sSL https://raw.githubusercontent.com/railwayapp/cli/master/install.sh | sh
./documentation/scripts/deploy-railway.sh

# Or use our automated setup
./documentation/scripts/auto-deploy.sh
```

### Local Development
```bash
# Complete local setup
git clone <repository-url>
cd silk-route
npm install
npm run db:push
npm run dev
```

## Key Features

### User Experience
- Multi-platform support (Instagram, Facebook, TikTok, YouTube, Twitter)
- Real-time order tracking with progress updates
- Integrated wallet system with UPI payments
- Mobile-responsive interface
- Comprehensive support ticket system

### Admin Dashboard
- Revenue analytics and user statistics  
- Bulk order management and status updates
- Platform and service configuration
- Payment settings with QR code integration
- User management and admin controls

## Tech Stack
- **Frontend**: React 18, TypeScript, TailwindCSS, shadcn/ui
- **Backend**: Node.js, Express, PostgreSQL, Drizzle ORM
- **Authentication**: JWT with bcrypt password hashing
- **Deployment**: Railway, Render, Vercel, Replit compatible

## Default Admin Access
- **URL**: `your-app-url/admin/login`
- **Email**: admin@example.com  
- **Password**: admin123
- **Important**: Change credentials immediately after first login

## Complete Documentation

All documentation is organized in the `documentation/` folder:

### Quick Access
- **[Get Started](./documentation/GET_STARTED.md)** - 5-minute setup options
- **[Quick Deploy](./documentation/QUICK_DEPLOY.md)** - Fast deployment guide
- **[Complete Index](./documentation/FINAL_INDEX.md)** - All documentation files

### User Guides
- **[User Guide](./documentation/USER_GUIDE.md)** - End-user documentation
- **[Admin Guide](./documentation/ADMIN_GUIDE.md)** - Administrator manual

### Technical Documentation  
- **[API Reference](./documentation/API.md)** - Complete API documentation
- **[Database Schema](./documentation/DATABASE.md)** - Database structure
- **[Developer Guide](./documentation/DEVELOPER_GUIDE.md)** - Development workflow

### Deployment Options
- **[Deployment Guide](./documentation/DEPLOYMENT_GUIDE.md)** - Production deployment
- **[Deploy Anywhere](./documentation/DEPLOY_ANYWHERE.md)** - Universal deployment
- **[Hindi Guide](./documentation/HINDI_DEPLOYMENT_GUIDE.md)** - Deployment guide in Hindi

### Operations
- **[Security Guide](./documentation/SECURITY.md)** - Security best practices
- **[Troubleshooting](./documentation/TROUBLESHOOTING.md)** - Common issues
- **[Maintenance](./documentation/MAINTENANCE.md)** - System maintenance

## Environment Configuration

```env
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=32-character-random-string
NODE_ENV=production
PORT=5000
```

## Production Deployment

```bash
# Build and start
npm run build
npm start

# Initialize database
npm run db:push
```

## Support

- Check documentation in `documentation/` folder
- Use platform support ticket system for user issues
- Review troubleshooting guide for common problems

Built with modern web technologies for SMM panel operators worldwide.