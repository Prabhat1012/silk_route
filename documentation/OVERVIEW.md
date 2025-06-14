# Silk Route - Social Media Services Platform

## Project Overview

Silk Route is a comprehensive social media services marketplace platform that allows users to purchase engagement services (likes, followers, views, etc.) across various social media platforms. The application features a modern, responsive interface with comprehensive admin management capabilities.

## Key Features

### User Features
- **Multi-Platform Support**: Services for Instagram, Facebook, TikTok, YouTube, and more
- **Service Selection**: Hierarchical organization (Platform → Category → Service)
- **Order Management**: Complete order lifecycle with real-time progress tracking
- **Wallet System**: Integrated balance management with secure payment processing
- **Support System**: Comprehensive ticket-based support with admin interaction

### Admin Features
- **Dashboard Analytics**: Order statistics, revenue tracking, and user metrics
- **Platform Management**: Add, edit, and manage social media platforms
- **Service Management**: Create and organize service categories and offerings
- **Order Processing**: Bulk order status updates and progress management
- **Payment Management**: Configure payment methods and process fund requests
- **User Administration**: Manage user accounts and admin privileges
- **Support Management**: Handle support tickets and customer communications

## Technology Stack

### Frontend
- **React 18** with TypeScript for type safety
- **Wouter** for lightweight client-side routing
- **TanStack Query** for server state management and caching
- **Tailwind CSS** with shadcn/ui for modern UI components
- **React Hook Form** with Zod validation for form management
- **Vite** for fast development and optimized builds

### Backend
- **Node.js** with Express.js framework
- **TypeScript** with ES modules for type safety
- **PostgreSQL** database with Neon serverless hosting
- **Drizzle ORM** for type-safe database operations
- **JWT Authentication** with bcrypt for password security
- **WebSocket** support for real-time features

### Development Tools
- **Vite** integration for hot module replacement
- **ESBuild** for production bundling
- **Drizzle Kit** for database migrations
- **TypeScript** compilation across the stack

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-specific components
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utility functions and configurations
├── server/                 # Backend Express application
│   ├── routes.ts           # API route definitions
│   ├── storage.ts          # Database abstraction layer
│   ├── db.ts              # Database connection setup
│   └── vite.ts            # Vite development integration
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Drizzle database schema and types
├── documentation/          # Project documentation
└── migrations/            # Database migration files
```

## Getting Started

1. **Environment Setup**: Ensure PostgreSQL database is provisioned
2. **Database Migration**: Run `npm run db:push` to apply schema
3. **Development Server**: Execute `npm run dev` to start the application
4. **Access Application**: Navigate to `http://localhost:5000`

## Default Admin Access

The system automatically creates an admin user on first startup:
- **Email**: admin@example.com
- **Password**: admin123

**Important**: Change the default admin credentials immediately after first login.

## Recent Updates

- June 14, 2025: Fixed database connection issues and applied complete schema
- June 14, 2025: Enhanced mobile responsiveness across all admin interfaces
- June 14, 2025: Improved fund management system with UPI integration
- June 14, 2025: Fixed order form persistence and error handling
- June 14, 2025: Resolved critical runtime errors in support ticket system

## Documentation Index

- [Technical Specifications](./TECHNICAL_SPECIFICATIONS.md) - Detailed technical architecture
- [API Documentation](./API.md) - Complete API reference
- [Database Schema](./DATABASE.md) - Database structure and relationships
- [Deployment Guide](./DEPLOYMENT.md) - Production deployment instructions
- [Developer Guide](./DEVELOPER_GUIDE.md) - Development setup and guidelines
- [User Guide](./USER_GUIDE.md) - End-user documentation
- [Admin Guide](./ADMIN_GUIDE.md) - Administrator documentation
- [Security Guide](./SECURITY.md) - Security best practices
- [Troubleshooting](./TROUBLESHOOTING.md) - Common issues and solutions