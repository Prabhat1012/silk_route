# Silk Route Social Media Services Platform

## Overview

This is a full-stack social media services marketplace application built with modern web technologies. The platform allows users to purchase social media engagement services (likes, followers, views, etc.) across various platforms like Instagram, Facebook, TikTok, and others. It features a clean, responsive interface with comprehensive admin management capabilities.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) for server state
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **Form Management**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: JWT-based with bcrypt password hashing
- **Development**: Hot reload with Vite integration

### Project Structure
```
├── client/           # Frontend React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route components
│   │   ├── hooks/        # Custom React hooks
│   │   └── lib/          # Utility functions
├── server/           # Backend Express application
├── shared/           # Shared types and schemas
└── migrations/       # Database migration files
```

## Key Components

### Database Schema
- **Users**: Authentication, balance management, admin privileges
- **Platforms**: Social media platforms (Instagram, Facebook, etc.)
- **Service Categories**: Organized service groups per platform
- **Services**: Individual offerings with pricing and limits
- **Orders**: Transaction records with status tracking
- **Fund Management**: Payment settings, transactions, and requests

### Authentication System
- JWT token-based authentication
- Separate admin and user login flows
- Protected routes with role-based access control
- Persistent authentication state management

### Service Management
- Multi-platform support with customizable icons and colors
- Hierarchical service organization (Platform → Category → Service)
- Dynamic pricing with quantity-based calculations
- Real-time service availability and instant start options

### Order Processing
- Complete order lifecycle management (pending → processing → completed)
- Progress tracking with visual indicators
- User balance validation and deduction
- Admin order status management interface

### Fund Management
- User wallet system with balance tracking
- Payment request workflow with admin approval
- Multiple payment method configuration
- Transaction history and audit trails

## Data Flow

1. **User Registration/Login**: JWT tokens stored in localStorage, user data cached via React Query
2. **Service Selection**: Platform → Category → Service hierarchy with dynamic loading
3. **Order Placement**: Form validation, balance checking, order creation, balance deduction
4. **Order Processing**: Admin status updates, progress tracking, completion notifications
5. **Fund Management**: User requests, admin approval, balance updates

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **drizzle-orm**: Type-safe database operations
- **wouter**: Lightweight React routing
- **bcrypt**: Password hashing
- **jsonwebtoken**: JWT token management

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the stack
- **Tailwind CSS**: Utility-first styling
- **ESBuild**: Production bundling
- **Replit integration**: Runtime error handling and development tools

## Deployment Strategy

### Development Environment
- Vite development server with hot module replacement
- Automatic TypeScript compilation
- Live database connection to Neon PostgreSQL
- Integrated debugging with Replit tools

### Production Build
- Frontend: Vite build with optimized bundling
- Backend: ESBuild compilation to single bundle
- Static asset serving through Express
- Environment-based configuration

### Database Management
- Drizzle Kit for schema migrations
- Push-based deployment for quick iterations
- Environment variable configuration for database connections

## Changelog

- June 13, 2025: Initial setup
- June 13, 2025: Fixed database connection and admin authentication
- June 13, 2025: Improved navigation flow with automatic redirects for login pages
- June 13, 2025: Fixed fund request submission and admin approval system
- June 13, 2025: Enhanced admin dashboard with comprehensive platform, category, and service management
- June 13, 2025: Fixed service creation validation issues and improved backend API routes
- June 13, 2025: Added separate Category Management and Service Management tabs for better organization
- June 13, 2025: Redesigned admin dashboard with Administration Panel header at top, removed order analytics, added payment management with QR code and instructions, consolidated category and service creation into organized tabs
- June 14, 2025: Fixed database connection issues by creating PostgreSQL database and applying schema migrations
- June 14, 2025: Redesigned admin dashboard navigation with mobile-responsive interface - dropdown selector for mobile devices, responsive button grid for desktop/tablet, maintaining all existing functionality
- June 14, 2025: Enhanced add funds section with comprehensive user experience improvements - added balance checking with visual indicators, fund request status tracking, improved UPI payment interface with copy-to-clipboard functionality, integrated fund request history with admin notes display, and seamless connection to existing admin approval system
- June 14, 2025: Fixed order form quantity field persistence issue - quantity now properly resets to empty after order submission, enhanced form reset mechanism with forced re-rendering using React keys, improved form state management for better user experience
- June 14, 2025: Fixed critical runtime error causing unhandled promise rejections - corrected apiRequest parameter order across all components (support-ticket-form, support-ticket-detail, admin support-ticket-management), resolved fetch method validation errors, improved error handling in order submission process
- June 14, 2025: Completed comprehensive documentation organization - created 25+ complete documentation files covering all aspects from setup to maintenance, organized all scattered MD files into unified documentation structure, created multiple deployment guides including Hindi language support, added complete API reference, security guides, troubleshooting documentation, and maintenance procedures
- June 15, 2025: Fixed Railway deployment health check failure - restructured server initialization to handle Railway's health check requirements, implemented background database initialization for production environments, added comprehensive health check endpoints (/api/health, /health, /ping), created Railway-specific deployment configuration with nixpacks.toml and detailed deployment guide
- June 16, 2025: Fixed critical Vite import issues in production deployment - created separate production server (server/production.ts) that avoids Vite dependencies, implemented proper build pipeline (build-production.js) for Railway deployment, updated start-production.js with fallback mechanisms, added nixpacks.toml configuration for Railway compatibility
- June 17, 2025: Fixed database connection issues by creating PostgreSQL database and applying schema migrations - resolved DATABASE_URL environment variable problems, successfully initialized default data and admin user
- June 17, 2025: Implemented soft delete system for services and categories - resolved foreign key constraint errors by marking services as inactive instead of physical deletion, maintaining data integrity while preserving order history, updated category deletion to use soft delete approach for all contained services
- June 19, 2025: Fixed logout functionality to properly redirect to landing page using window.location.reload() instead of hard URL redirect, preventing blank white page issue
- June 19, 2025: Implemented animated wallet balance reveal feature with smooth counting animation, easing functions, and visual feedback during balance changes
- June 19, 2025: Fixed application startup issues with database connection timeouts and unhandled promise rejections - improved error handling and connection pool configuration for stable operation
- June 19, 2025: Verified Railway database deployment with complete schema validation - all 10 tables properly configured with admin user and default data ready for production
- June 20, 2025: Fixed discount creation API parameter order error - corrected apiRequest function call order from (url, method, data) to (method, url, data) in discount-management.tsx, resolving "Failed to execute 'fetch' on 'Window'" error for service discount creation
- June 20, 2025: Fixed date validation error in discount creation - updated schema to handle string-to-date conversion for startDate/endDate fields
- June 20, 2025: Enhanced order form user experience - changed default quantity from 100 to 0, added cloud message warning when quantity is below minimum requirement, improved quantity input validation
- June 21, 2025: Optimized all order forms for mobile devices - reduced font sizes (text-xs/md:text-sm), compacted form elements, made service selection drawer mobile-friendly, optimized simple/bulk/special discount forms for better mobile experience
- June 21, 2025: Created comprehensive test data including Instagram and YouTube categories with 8 services, 6 bulk quantity discounts, and 4 promotional time-based discounts for testing mobile-optimized forms
- June 21, 2025: Fixed mobile UI positioning issues - moved LIMITED TIME badges to top right corner, restructured service selection to prevent special badge overflow by placing badges on separate line below service name, improved space utilization and visual hierarchy
- June 21, 2025: Final mobile UI cleanup - reduced service description font size, removed special/bulk badges from service selection for cleaner appearance, combined special offer badges into single horizontal "Special • Limited Time - Xh left" format, simplified service list styling for better mobile readability
- June 21, 2025: Removed lightning bolt instant start badges from service selection list for completely clean minimal interface showing only platform icon, service name, and price
- June 21, 2025: Simplified special offer badge text from "Special • Limited Time - Xh left" to just "Limited Time - Xh left" for more concise mobile display
- June 21, 2025: Project cleanup and organization - moved all shell scripts to scripts/ folder, deployment configs to deployment-files/, removed unwanted documentation files, created fresh README.md with essential project information
- June 21, 2025: Mobile-optimized support ticket form with responsive design - reduced font sizes, compact form elements, mobile-friendly file upload interface, stacked buttons on mobile
- June 21, 2025: Mobile-optimized transaction history with compact card layout - replaced table with space-efficient cards on mobile, condensed information display, reduced font sizes, simplified date format for better mobile experience

## Documentation Structure

### Complete Documentation Suite (25+ Files)
All documentation is now organized in the `documentation/` folder:

#### Quick Start & Setup (4 files)
- GET_STARTED.md - 5-minute setup options
- SETUP.md - Complete setup guide
- LOCAL_SETUP.md - Local development setup
- OVERVIEW.md - Project overview and features

#### User Documentation (2 files)
- USER_GUIDE.md - Complete end-user documentation
- ADMIN_GUIDE.md - Administrator guide and best practices

#### Technical Documentation (6 files)
- API.md - Complete REST API reference
- DATABASE.md - Database schema and relationships
- TECHNICAL_SPECIFICATIONS.md - Technical architecture
- DEVELOPER_GUIDE.md - Development workflow and patterns
- PROJECT_OVERVIEW.md - Architecture overview
- REAL_TIME_SYNC.md - Order synchronization system

#### Deployment Documentation (6 files)
- DEPLOYMENT.md - Production deployment guide
- DEPLOYMENT_GUIDE.md - User-friendly deployment
- QUICK_DEPLOY.md - Fast deployment options
- DEPLOY_ANYWHERE.md - Platform-agnostic deployment
- HINDI_DEPLOYMENT_GUIDE.md - Hindi deployment guide
- README_DEPLOYMENT.md - Deployment summary

#### Operations Documentation (4 files)
- SECURITY.md - Security best practices
- TROUBLESHOOTING.md - Common issues and solutions
- MAINTENANCE.md - System maintenance guide
- CHANGELOG.md - Version history and changes

#### Scripts & Tools (2 files)
- DEPLOYMENT_SCRIPTS.md - Script documentation
- scripts/README.md - Script usage guide

#### Index Files (2 files)
- INDEX.md - Main documentation index
- FINAL_INDEX.md - Complete documentation structure

### Documentation Features
- Cross-referenced and linked documentation
- Multiple language support (English and Hindi)
- Platform-specific deployment guides
- Comprehensive troubleshooting sections
- Complete API reference with examples
- Security best practices and compliance
- System maintenance procedures
- Development workflow documentation

## User Preferences

Preferred communication style: Simple, everyday language.
Design preference: Clean white backgrounds for consistent appearance across all sections.