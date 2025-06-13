
# Setup Guide - Silk Route Platform

This guide will help you set up the Silk Route Social Media Services Platform on your local machine.

## Prerequisites Check

Before starting, ensure you have:

```bash
# Check Node.js version (should be 18+)
node --version

# Check npm version
npm --version

# Check if PostgreSQL is installed (optional for local setup)
psql --version
```

## Step-by-Step Setup

### 1. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
DATABASE_URL="your-postgresql-connection-string"

# JWT Secret (generate using: openssl rand -base64 32)
JWT_SECRET="your-32-character-random-string"

# Server Configuration
NODE_ENV="development"
PORT=5000

# Optional Admin Setup
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="secure-password"
```

### 2. Database Setup Options

#### Option A: Local PostgreSQL Setup

1. **Install PostgreSQL:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   
   # macOS with Homebrew
   brew install postgresql
   brew services start postgresql
   
   # Windows
   # Download from https://www.postgresql.org/download/windows/
   ```

2. **Create Database:**
   ```bash
   sudo -u postgres psql
   CREATE DATABASE silk_route_db;
   CREATE USER silk_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE silk_route_db TO silk_user;
   \q
   ```

3. **Update .env:**
   ```env
   DATABASE_URL="postgresql://silk_user:your_password@localhost:5432/silk_route_db"
   ```

#### Option B: Cloud Database Setup (Recommended)

1. **Neon (Free Tier Available):**
   - Visit https://neon.tech
   - Create account and new project
   - Copy connection string to .env

2. **Supabase (Free Tier Available):**
   - Visit https://supabase.com
   - Create new project
   - Go to Settings > Database
   - Copy connection string to .env

### 3. Installation Process

```bash
# 1. Install dependencies
npm install

# 2. Push database schema
npm run db:push

# 3. Verify installation
npm run check
```

### 4. Initial Data Setup

#### Create Admin User

1. **Method 1: Through Registration**
   ```bash
   # Start the application
   npm run dev
   
   # Register at http://localhost:5000/register
   # Then update database manually:
   ```
   
   Connect to your database and run:
   ```sql
   UPDATE users SET "isAdmin" = true WHERE email = 'your-admin-email@example.com';
   ```

2. **Method 2: Direct Database Insert**
   ```sql
   -- Replace with bcrypt hash of your password
   INSERT INTO users (email, password, "firstName", "lastName", balance, "isAdmin") 
   VALUES ('admin@example.com', '$2b$10$hash_here', 'Admin', 'User', 0, true);
   ```

#### Add Sample Platforms and Services

```sql
-- Insert platforms
INSERT INTO platforms (name, icon, color) VALUES 
('Instagram', 'fab fa-instagram', '#E4405F'),
('Facebook', 'fab fa-facebook', '#1877F2'),
('TikTok', 'fab fa-tiktok', '#000000'),
('YouTube', 'fab fa-youtube', '#FF0000'),
('Twitter', 'fab fa-twitter', '#1DA1F2');

-- Insert service categories (replace platform IDs as needed)
INSERT INTO service_categories (name, "platformId") VALUES 
('🏆 Premium Services', 1),
('👥 Followers', 1),
('❤️ Likes', 1),
('👀 Views', 1);

-- Insert sample services
INSERT INTO services (name, description, "categoryId", "pricePerThousand", "minQuantity", "maxQuantity", "isInstantStart") VALUES 
('Instagram Post Likes', 'High quality likes for your Instagram posts', 1, '5.00', 100, 10000, true),
('Instagram Followers', 'Real Instagram followers', 2, '15.00', 100, 5000, false),
('Instagram Views', 'Video views for Instagram reels', 4, '3.00', 1000, 50000, true);
```

### 5. Running the Application

```bash
# Development mode (with hot reload)
npm run dev

# Production build and run
npm run build
npm start
```

The application will be available at:
- **Frontend:** http://localhost:5000
- **Admin Panel:** http://localhost:5000/admin/login

### 6. Verification Steps

1. **Check Frontend:**
   - Visit http://localhost:5000
   - Should see the landing page

2. **Test Registration:**
   - Register a new user account
   - Login successfully

3. **Test Admin Panel:**
   - Login to admin panel
   - Should see dashboard

4. **Test API Endpoints:**
   ```bash
   # Test platforms endpoint
   curl http://localhost:5000/api/platforms
   
   # Should return JSON array of platforms
   ```

## Common Setup Issues

### Database Connection Issues

**Error: "Connection refused"**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL if not running
sudo systemctl start postgresql
```

**Error: "Database does not exist"**
```bash
# Create database manually
createdb silk_route_db
```

### Node.js Issues

**Error: "Module not found"**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Error: "Permission denied"**
```bash
# Fix npm permissions (Linux/macOS)
sudo chown -R $(whoami) ~/.npm
```

### Port Issues

**Error: "Port 5000 already in use"**
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use different port in .env
PORT=3000
```

## Development Workflow

### Database Changes

```bash
# After modifying shared/schema.ts
npm run db:push

# For production, you might want to use migrations
npx drizzle-kit generate:pg
```

### Code Style

```bash
# Check TypeScript
npm run check

# The project uses Prettier and ESLint (if configured)
```

### Testing Endpoints

Use tools like Postman, Insomnia, or curl to test API endpoints:

```bash
# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","firstName":"Test","lastName":"User"}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Next Steps

1. **Customize the platform:**
   - Update branding in `client/src/index.css`
   - Modify platform colors and icons
   - Add your payment methods

2. **Add more services:**
   - Use the admin panel to add services
   - Configure pricing and limits

3. **Deploy to production:**
   - Build the application: `npm run build`
   - Deploy to your hosting platform
   - Set up production database
   - Configure environment variables

## Getting Help

If you encounter issues:

1. Check the console logs for error messages
2. Verify all environment variables are set
3. Ensure database is accessible
4. Check that all dependencies are installed
5. Review the troubleshooting section in README.md

For additional support, please refer to the main README.md file or create an issue in the repository.
