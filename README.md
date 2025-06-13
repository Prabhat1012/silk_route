
# Silk Route Social Media Services Platform

A full-stack social media services marketplace application built with modern web technologies. The platform allows users to purchase social media engagement services (likes, followers, views, etc.) across various platforms like Instagram, Facebook, TikTok, and others.

## 🚀 Features

- **User Authentication**: JWT-based authentication with separate admin and user portals
- **Service Management**: Multi-platform support with hierarchical service organization
- **Order Processing**: Complete order lifecycle management with progress tracking
- **Fund Management**: User wallet system with payment request workflow
- **Admin Dashboard**: Comprehensive admin panel for managing orders, services, and users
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

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd silk-route-platform
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Setup

#### Option A: Local PostgreSQL
1. Install PostgreSQL on your system
2. Create a new database:
```sql
CREATE DATABASE silk_route_db;
```

#### Option B: Cloud PostgreSQL (Recommended)
1. Sign up for a PostgreSQL service (Neon, Supabase, etc.)
2. Create a new database and get the connection string

### 4. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/silk_route_db"

# JWT Secret (generate a secure random string)
JWT_SECRET="your-super-secure-jwt-secret-key-here"

# Server Configuration
NODE_ENV="development"
PORT=5000

# Optional: Admin User (for initial setup)
ADMIN_EMAIL="admin@silkroute.com"
ADMIN_PASSWORD="admin123"
```

### 5. Database Migration
```bash
npm run db:push
```

### 6. Seed Initial Data (Optional)

You can manually add initial data through the admin panel or by running SQL commands:

```sql
-- Insert sample platforms
INSERT INTO platforms (name, icon, color) VALUES 
('Instagram', 'fab fa-instagram', '#E4405F'),
('Facebook', 'fab fa-facebook', '#1877F2'),
('TikTok', 'fab fa-tiktok', '#000000'),
('YouTube', 'fab fa-youtube', '#FF0000');

-- Insert sample admin user (password: admin123)
INSERT INTO users (email, password, "firstName", "lastName", balance, "isAdmin") VALUES 
('admin@silkroute.com', '$2b$10$hash_here', 'Admin', 'User', 0, true);
```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

This will start:
- Frontend development server on `http://localhost:5000`
- Backend API server
- Hot module replacement for both frontend and backend

### Production Build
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
│   │   │   ├── navbar.tsx  # Navigation component
│   │   │   ├── order-form.tsx
│   │   │   ├── order-history.tsx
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
│   ├── index.ts           # Server entry point
│   └── vite.ts            # Vite integration
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Zod schemas and types
├── migrations/             # Database migration files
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
- `PUT /api/admin/orders/:id/status` - Update order status (admin)

### Fund Management
- `POST /api/fund-requests` - Create fund request
- `GET /api/fund-requests` - Get user fund requests
- `GET /api/admin/fund-requests` - Get all fund requests (admin)
- `PUT /api/admin/fund-requests/:id/approve` - Approve fund request (admin)

## 👤 Default Admin Access

After setting up the database, create an admin user:

1. Register a normal user account
2. Manually update the database to set `isAdmin = true` for that user:
```sql
UPDATE users SET "isAdmin" = true WHERE email = 'your-email@example.com';
```

3. Access admin panel at `/admin/login`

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
- Track order history and status
- Real-time balance updates

### Admin Features
- Manage all orders and update status
- Approve/reject fund requests
- View system statistics
- Manage services and pricing
- User management capabilities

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

## 📞 Support

For support and questions, please create an issue in the repository or contact the development team.
