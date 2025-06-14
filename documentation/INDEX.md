# Silk Route - Complete Documentation Index

Welcome to the comprehensive documentation for the Silk Route Social Media Services Platform. This documentation covers everything from basic setup to advanced deployment and administration.

## Documentation Structure

### Getting Started
- **[Overview](./OVERVIEW.md)** - Project overview and key features
- **[Quick Start Guide](../GET_STARTED.md)** - 5-minute setup options
- **[Local Development Setup](./LOCAL_SETUP.md)** - Complete local development guide

### User Documentation
- **[User Guide](./USER_GUIDE.md)** - Complete end-user documentation
- **[Admin Guide](./ADMIN_GUIDE.md)** - Administrator documentation and best practices

### Technical Documentation
- **[API Documentation](./API.md)** - Complete REST API reference
- **[Database Schema](./DATABASE.md)** - Database structure and relationships
- **[Technical Specifications](./TECHNICAL_SPECIFICATIONS.md)** - Detailed technical architecture
- **[Real-time Synchronization](../docs/REAL_TIME_SYNC.md)** - Order sync system documentation

### Deployment Documentation
- **[Deployment Guide](./DEPLOYMENT.md)** - Production deployment instructions (English)
- **[Hindi Deployment Guide](./HINDI_DEPLOYMENT_GUIDE.md)** - Deployment guide in Hindi
- **[Quick Deploy Guide](./QUICK_DEPLOY.md)** - Fast deployment options
- **[Deploy Anywhere Guide](./DEPLOY_ANYWHERE.md)** - Platform-agnostic deployment

### Development Documentation
- **[Developer Guide](./DEVELOPER_GUIDE.md)** - Development setup and guidelines
- **[Project Architecture](./PROJECT_OVERVIEW.md)** - Architecture overview and decisions

### Operations Documentation
- **[Security Guide](./SECURITY.md)** - Security best practices and compliance
- **[Troubleshooting Guide](./TROUBLESHOOTING.md)** - Common issues and solutions

### Deployment Scripts
All deployment scripts are located in `./scripts/`:
- `auto-deploy.sh` - Automated deployment script
- `deploy-railway.sh` - Railway platform deployment
- `deploy-render.sh` - Render platform deployment  
- `deploy-vercel.sh` - Vercel platform deployment
- `local-setup.sh` - Local development setup

## Quick Reference

### Default Admin Access
- **Email**: admin@example.com
- **Password**: admin123
- **Important**: Change these credentials immediately after first login

### Environment Variables
```env
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=your-super-long-random-string-here
NODE_ENV=production
PORT=5000
```

### Essential Commands
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:push      # Apply database schema
npm run db:studio    # Open database visual editor
```

### Tech Stack Summary
- **Frontend**: React 18, TypeScript, TailwindCSS, shadcn/ui
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT with bcrypt
- **State Management**: TanStack Query
- **Routing**: Wouter
- **Forms**: React Hook Form with Zod validation

## Support and Contributing

### Getting Help
1. Check the [Troubleshooting Guide](./TROUBLESHOOTING.md) for common issues
2. Review the [API Documentation](./API.md) for endpoint details
3. Consult the [Security Guide](./SECURITY.md) for security-related questions
4. Use the platform's support ticket system for user-specific issues

### Contributing Guidelines
1. Review the [Developer Guide](./DEVELOPER_GUIDE.md) for development standards
2. Check the [Technical Specifications](./TECHNICAL_SPECIFICATIONS.md) for architecture details
3. Follow the security guidelines outlined in the [Security Guide](./SECURITY.md)
4. Update documentation when making changes

### Project Status
- **Current Version**: 1.0.0
- **Database**: PostgreSQL with complete schema applied
- **Status**: Production ready
- **Last Updated**: June 14, 2025

### Recent Updates
- June 14, 2025: Fixed database connection issues and applied complete schema
- June 14, 2025: Enhanced mobile responsiveness across all interfaces
- June 14, 2025: Improved fund management with UPI integration
- June 14, 2025: Fixed order form persistence and error handling
- June 14, 2025: Resolved runtime errors in support ticket system

For the most current information, always refer to the main project repository and the individual documentation files listed above.