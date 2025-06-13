
# Silk Route Social Media Services Platform

A full-stack social media services marketplace application built with modern web technologies. The platform allows users to purchase social media engagement services (likes, followers, views, etc.) across various platforms like Instagram, Facebook, TikTok, and others.

## 🚀 Features

- **User Authentication**: JWT-based authentication with separate admin and user portals
- **Service Management**: Multi-platform support with hierarchical service organization
- **Order Processing**: Complete order lifecycle management with progress tracking
- **Real-time Synchronization**: Admin and customer order pages stay connected with live updates
- **Fund Management**: User wallet system with payment request workflow
- **Admin Dashboard**: Comprehensive admin panel for managing orders, services, and users
- **Order Notifications**: Real-time status notifications for customers when orders are updated
- **Responsive Design**: Modern UI built with Tailwind CSS and shadcn/ui components

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Wouter** for client-side routing
- **TanStack Query** for server state management
- **Tailwind CSS** with shadcn/ui components
- **React Hook Form** with Zod validation
- **Vite** for build tooling

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **PostgreSQL** with Neon serverless
- **Drizzle ORM** for type-safe database operations
- **JWT** authentication with bcrypt password hashing

## 📋 Prerequisites

- Node.js 18 or higher
- PostgreSQL database (local or cloud)
- npm or yarn package manager

## 🔧 Quick Start

### Running on Replit (Recommended)
1. Fork this Replit project
2. The PostgreSQL database is automatically provisioned
3. Click "Run" to start the application
4. The app will be available at your Replit URL

The application automatically:
- Sets up the PostgreSQL database
- Runs database migrations
- Creates default admin user
- Starts both frontend and backend servers

### Local Development Setup

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd silk-route-platform
```

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Database Setup
Set up PostgreSQL database and get connection string from:
- [Neon](https://neon.tech) (Recommended)
- [Supabase](https://supabase.com)
- Local PostgreSQL installation

#### 4. Environment Configuration
Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@host:5432/database"

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET="your-super-secure-jwt-secret-key-here"

# Server Configuration
NODE_ENV="development"
PORT=5000
```

#### 5. Database Setup
```bash
# Push schema to database
npm run db:push

# Start the application
npm run dev
```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

This starts the full-stack application on port 5000:
- Frontend served by Vite with hot reload
- Backend Express API
- PostgreSQL database connectivity
- Automatic admin user creation

### Production Deployment

#### On Replit
1. Click the "Deploy" button in your Replit project
2. Choose "Autoscale" deployment for production traffic
3. Your app will be available at `<your-app-name>.replit.app`

#### Manual Deployment
```bash
npm run build
npm start
```

## 📁 Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/         # shadcn/ui components
│   │   │   ├── admin/      # Admin-specific components
│   │   │   ├── navbar.tsx  # Navigation component
│   │   │   ├── order-form.tsx
│   │   │   ├── order-history.tsx
│   │   │   ├── order-status-notifications.tsx
│   │   │   └── platform-grid.tsx
│   │   ├── pages/          # Route components
│   │   │   ├── admin/      # Admin panel pages
│   │   │   ├── home.tsx
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility functions
│   │   └── App.tsx
│   └── index.html
├── server/                 # Backend Express application
│   ├── db.ts              # Database configuration
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database operations
│   ├── index.ts           # Server entry point
│   └── vite.ts            # Vite integration
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Zod schemas and types
├── docs/                   # Documentation
│   ├── API.md             # API endpoint documentation
│   └── REAL_TIME_SYNC.md  # Real-time synchronization guide
└── package.json
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/admin/login` - Admin login
- `GET /api/auth/me` - Get current user

### Services
- `GET /api/platforms` - Get all platforms
- `GET /api/service-categories` - Get service categories
- `GET /api/services` - Get all services

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user orders
- `GET /api/admin/orders` - Get all orders (admin)
- `PATCH /api/admin/orders/:id/status` - Update order status (admin)
- `PATCH /api/admin/orders/bulk-update` - Bulk update order status (admin)
- `POST /api/admin/orders/:id/refund` - Process order refund (admin)

### Fund Management
- `POST /api/fund-requests` - Create fund request
- `GET /api/fund-requests` - Get user fund requests
- `GET /api/admin/fund-requests` - Get all fund requests (admin)
- `PUT /api/admin/fund-requests/:id/approve` - Approve fund request (admin)

## 👤 Admin Access

### Default Admin User
The application automatically creates an admin user on first startup:

**Default Admin Credentials:**
- Email: `admin@silkroute.com`
- Password: `admin123`

Access the admin panel at `/admin/login` with these credentials.

### Creating Additional Admin Users
To make an existing user an admin:
```sql
UPDATE users SET "isAdmin" = true WHERE email = 'user@example.com';
```

## 🎨 Customization

### Styling
- Modify `client/src/index.css` for global styles
- Update `tailwind.config.ts` for theme customization
- Colors are defined using CSS variables in the root

### Database Schema
- Modify `shared/schema.ts` for schema changes
- Run `npm run db:push` to apply changes

## 📱 Features Overview

### User Features
- Account registration and login
- Browse services by platform and category
- Place orders with quantity selection
- Add funds to wallet
- Track order history and status with real-time updates
- Receive instant notifications when order status changes
- Real-time balance updates

### Admin Features
- Manage all orders and update status with real-time synchronization
- Bulk order status updates for efficiency
- Process refunds with automatic balance updates
- Approve/reject fund requests
- View system statistics and analytics
- Manage services and pricing
- User management capabilities with balance operations

## 🔄 Real-time Order Synchronization

The platform features a sophisticated real-time synchronization system that keeps admin and customer order pages connected:

### How It Works
- **Automatic Polling**: Customer pages refresh every 30 seconds, admin pages every 15 seconds
- **Cache Invalidation**: When admins update orders, both admin and customer caches are immediately refreshed
- **Live Notifications**: Customers receive instant toast notifications when order status changes
- **Background Updates**: Updates continue even when users are on other tabs

### Synchronization Features
- Order status updates reflect instantly across all views
- Progress tracking synchronizes in real-time
- Bulk order updates are immediately visible to customers
- Refund processing triggers automatic cache refresh
- New orders appear in admin panel within 15 seconds

### Implementation Details
- Uses TanStack Query for efficient cache management
- Implements optimistic updates for better user experience
- Automatic retry logic for failed requests
- Smart background polling that doesn't interfere with user interactions

## 🛡 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Protected API routes with middleware
- Input validation with Zod schemas
- SQL injection prevention with Drizzle ORM

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify DATABASE_URL in .env file
   - Ensure PostgreSQL is running
   - Check network connectivity

2. **JWT Token Issues**
   - Ensure JWT_SECRET is set in .env
   - Clear browser localStorage if needed

3. **Port Already in Use**
   - Kill process using port 5000: `lsof -ti:5000 | xargs kill`
   - Or change PORT in .env file

4. **Module Not Found Errors**
   - Delete node_modules and package-lock.json
   - Run `npm install` again

### Development Tips

- Use browser developer tools for debugging
- Check server logs for API errors
- Monitor database queries in development
- Use React Developer Tools extension

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📚 Additional Documentation

- **[API Documentation](docs/API.md)** - Comprehensive API endpoint reference
- **[Real-time Synchronization Guide](docs/REAL_TIME_SYNC.md)** - Technical details of the order synchronization system

## 🚀 Deployment Guide

### Replit Deployment (Recommended)
1. Ensure your project is working in development mode
2. Click the "Deploy" button in your Replit project
3. Select "Autoscale" for production traffic handling
4. Configure custom domain if needed
5. Your app will be live at `https://your-app-name.replit.app`

### Environment Variables for Production
Ensure these are set in your deployment environment:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secure JWT signing key
- `NODE_ENV=production`

### Database Migration
For production deployments, run database setup:
```bash
npm run db:push
```

## 📞 Support

For support and questions, please create an issue in the repository or contact the development team.
