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

## User Preferences

Preferred communication style: Simple, everyday language.