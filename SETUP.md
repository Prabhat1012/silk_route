
# Setup Guide - Silk Route Platform

This guide covers setup for the Silk Route Social Media Services Platform across different environments.

## 🚀 Quick Start on Replit

### Instant Setup
1. Fork this Replit project
2. Click "Run" - everything is configured automatically
3. Access your app at the provided Replit URL
4. Admin panel: `/admin/login` (admin@silkroute.com / admin123)

The Replit environment automatically handles:
- PostgreSQL database provisioning
- Environment variable configuration
- Database schema migration
- Default admin user creation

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
- Initialize database tables automatically
- Create default admin user (admin@silkroute.com / admin123)
- Start frontend and backend servers on port 5000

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
- Verify landing page loads
- Check browser console for errors

### 2. Authentication Test
- Register new user account
- Login with created credentials
- Verify JWT token storage

### 3. Admin Panel Test
- Navigate to `/admin/login`
- Login with default admin credentials
- Verify admin dashboard access

### 4. Database Connectivity
- Check application logs for database connection
- Verify tables created in PostgreSQL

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
