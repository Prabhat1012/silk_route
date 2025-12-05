# Silk Route - Social Media Services Platform

A modern, responsive social media services marketplace where users can purchase engagement services (likes, followers, views, etc.) across multiple platforms like Instagram, Facebook, TikTok, and YouTube.

## Features

- **Multi-Platform Support**: Instagram, Facebook, TikTok, YouTube services
- **Smart Pricing**: Quantity-based discounts and time-limited promotions
- **User Wallet System**: Secure balance management with payment requests
- **Admin Dashboard**: Complete platform, service, and order management
- **Mobile Optimized**: Responsive design for all device sizes
- **Real-time Updates**: Live order tracking and status updates

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Database**
   - PostgreSQL database is automatically configured in Replit
   - Schema migrations run automatically on startup

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Access the Application**
   - Frontend: `http://localhost:5000`
   - Admin Login: Use credentials from initial setup

## Tech Stack

- **Frontend**: React 18 + TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js + Express, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT with bcrypt
- **Build**: Vite for development and production

## Project Structure

```
├── client/          # React frontend application
├── server/          # Express backend API
├── shared/          # Shared types and schemas
├── scripts/         # Deployment and build scripts
├── deployment-files/# Platform-specific deployment configs
└── documentation/   # Complete project documentation
```

## Default Admin Account

- **Email**: admin@silkroute.com
- **Password**: admin123

## Available Services

The platform comes pre-configured with:
- Instagram services (likes, followers, views, comments)
- YouTube services (views, subscribers, likes, comments)
- Bulk quantity discounts (20% off 1000+, 35% off 5000+)
- Time-limited promotional offers

## Development

- Hot reload enabled for both frontend and backend
- TypeScript compilation with strict type checking
- Comprehensive error handling and logging
- Mobile-first responsive design

## Deployment

Deployment configurations are available in `deployment-files/` for:
- Railway
- Render
- Vercel
- Docker

See `documentation/` for detailed deployment guides.

## Support

The platform includes a built-in support ticket system for user assistance and admin management.# silk_route
