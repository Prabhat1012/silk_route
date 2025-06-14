
# Setup Guide - Silk Route Platform

This guide covers setup for the Silk Route Social Media Services Platform across different environments.

## 🚀 Quick Start on Replit

### Instant Setup
1. Fork this Replit project
2. Click "Run" - everything is configured automatically
3. Database will be provisioned and schema pushed automatically
4. Default admin user is created: admin@silkroute.com / admin123
5. Access your app at the provided Replit URL
6. Admin panel: Navigate to `/admin/login` for administration

The Replit environment automatically handles:
- PostgreSQL database provisioning and configuration
- Environment variable setup (DATABASE_URL, JWT_SECRET, etc.)
- Database schema migration via Drizzle
- Default data initialization (admin user, sample platforms)
- Hot reloading for development
- Port configuration and SSL certificates

## 💻 Local Development Setup

### Prerequisites
```bash
# Verify Node.js version (18+ required)
node --version

# Verify npm
npm --version
```

### Step 1: Project Setup
```bash
# Clone the repository
git clone <repository-url>
cd silk-route-platform

# Install dependencies
npm install
```

### Step 2: Database Configuration
Choose one option for PostgreSQL setup:

#### Option A: Cloud Database (Recommended)
1. **Neon (Recommended)**
   - Sign up at [neon.tech](https://neon.tech)
   - Create new project
   - Copy connection string

2. **Supabase**
   - Sign up at [supabase.com](https://supabase.com)
   - Create new project
   - Get connection string from settings

3. **Railway**
   - Sign up at [railway.app](https://railway.app)
   - Add PostgreSQL service
   - Copy connection details

#### Option B: Local PostgreSQL
```bash
# Install PostgreSQL (macOS)
brew install postgresql
brew services start postgresql

# Install PostgreSQL (Ubuntu/Debian)
sudo apt update
sudo apt install postgresql postgresql-contrib

# Create database
createdb silk_route_db
```

### Step 3: Environment Configuration
Create `.env` file in root directory:

```env
# Database - Use your connection string
DATABASE_URL="postgresql://username:password@host:5432/database"

# JWT Secret - Generate with: openssl rand -base64 32
JWT_SECRET="your-generated-secret-key-here"

# Server Configuration
NODE_ENV="development"
PORT=5000
```

### Step 4: Database Setup & Launch
```bash
# Push database schema
npm run db:push

# Start the application
npm run dev
```

The application will:
- Initialize database tables automatically using Drizzle ORM
- Create default admin user (admin@silkroute.com / admin123)
- Set up default payment settings
- Initialize sample platforms (Instagram, Facebook, TikTok, YouTube, Twitter)
- Start frontend and backend servers on port 5000
- Enable hot reloading for development

## 🛠️ Development Workflow

### Daily Development
```bash
# Start development server
npm run dev

# Watch for file changes (automatic)
# Frontend: Hot module replacement
# Backend: Automatic restart with tsx
```

### Database Operations
```bash
# Update database schema
npm run db:push

# Reset database (if needed)
# Manually drop tables and re-run npm run db:push
```

### Code Quality
```bash
# TypeScript compilation check
npx tsc --noEmit

# Code formatting (if configured)
npm run format
```

## 🔧 Configuration Options

### Environment Variables
```env
# Required
DATABASE_URL="postgresql://..."
JWT_SECRET="secure-random-string"

# Optional
NODE_ENV="development"
PORT=5000
ADMIN_EMAIL="custom@admin.com"
ADMIN_PASSWORD="custom-password"
```

### Database Configuration
The application uses Drizzle ORM with PostgreSQL:
- Schema defined in `shared/schema.ts`
- Migrations handled by `npm run db:push`
- Connection pooling via Neon serverless driver

## ✅ Verification Steps

### 1. Application Health Check
- Visit `http://localhost:5000`
- Verify landing page loads with platform grid
- Check browser console for errors
- Confirm Vite hot reloading is working

### 2. Authentication Test
- Register new user account from homepage
- Login with created credentials
- Verify JWT token storage in browser
- Check user dashboard loads properly

### 3. Admin Panel Test
- Navigate to `/admin/login`
- Login with default admin credentials (admin@silkroute.com / admin123)
- Verify admin dashboard shows statistics
- Test platform management features
- Check service configuration options

### 4. Database Connectivity
- Check application logs for successful database connection
- Verify all tables created in PostgreSQL
- Confirm default data is populated (platforms, admin user)
- Test CRUD operations through admin panel

### 5. Feature Testing
- Test order creation flow
- Check fund request system
- Verify support ticket functionality
- Test real-time order status updates

## 🐛 Troubleshooting

### Common Issues

**Database Connection Failed**
```bash
# Check DATABASE_URL format
echo $DATABASE_URL

# Test direct connection
psql $DATABASE_URL
```

**Port Already in Use**
```bash
# Find process using port 5000
lsof -ti:5000 | xargs kill

# Or change port in .env
PORT=3000
```

**Module Not Found**
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

**TypeScript Errors**
```bash
# Check TypeScript configuration
npx tsc --noEmit

# Verify imports and types
```

### Development Tips
- Use browser DevTools for frontend debugging
- Check terminal output for backend errors
- Monitor database queries in development
- Use TypeScript strict mode for type safety

## 📋 Next Steps

After successful setup:
1. Explore the application features
2. Review the codebase structure
3. Check API documentation in `API.md`
4. Read deployment guide in `DEPLOYMENT.md`
5. Customize branding and styling as needed
