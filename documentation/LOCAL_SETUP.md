# 💻 Local Development Setup Guide

## Prerequisites

### Required Software
- **Node.js 18+**: Download from [nodejs.org](https://nodejs.org/)
- **Git**: Download from [git-scm.com](https://git-scm.com/)
- **Code Editor**: VS Code recommended ([code.visualstudio.com](https://code.visualstudio.com/))

### Database Options (Choose One)

#### Option 1: Cloud Database (Recommended)
**Neon (Free)**
1. Go to [neon.tech](https://neon.tech)
2. Sign up with GitHub/Google
3. Create new project
4. Copy connection string

**Supabase (Alternative)**
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Go to Settings → Database
4. Copy connection string

#### Option 2: Local PostgreSQL
**Windows:**
1. Download PostgreSQL from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Install with default settings
3. Remember the password you set for 'postgres' user

**macOS:**
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql
createdb silkroute
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb silkroute
```

## Quick Setup (Automated)

### 1. Download the Project
```bash
# Method 1: Download ZIP
# Go to GitHub repository → Code → Download ZIP
# Extract to your desired folder

# Method 2: Git Clone (if you have git)
git clone https://github.com/your-username/silk-route-smm-panel.git
cd silk-route-smm-panel
```

### 2. Run Automated Setup
```bash
# Make setup script executable (Mac/Linux)
chmod +x local-setup.sh

# Run the setup script
./local-setup.sh
```

## Manual Setup (Step by Step)

### 1. Install Dependencies
```bash
# Open terminal/command prompt in project folder
npm install
```

### 2. Environment Configuration
Create `.env` file in the project root:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/silkroute

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secure-32-character-secret-key-here

# Environment
NODE_ENV=development

# Server Configuration
PORT=5000

# Admin Configuration
ADMIN_EMAIL=admin@silkroute.com
ADMIN_PASSWORD=admin123
```

**For Cloud Database (Neon/Supabase):**
```env
DATABASE_URL=postgresql://username:password@host:5432/database_name
```

**For Local PostgreSQL:**
```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/silkroute
```

### 3. Generate JWT Secret
```bash
# Method 1: Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Method 2: Using OpenSSL (Mac/Linux)
openssl rand -hex 32

# Method 3: Online Generator
# Visit: https://generate-secret.vercel.app/32
```

### 4. Database Setup
```bash
# Initialize database schema and default data
npm run db:push
```

### 5. Start Development Server
```bash
npm run dev
```

### 6. Access the Application
- **Frontend**: http://localhost:5000
- **Admin Panel**: http://localhost:5000/admin/login
- **Default Admin**: admin@silkroute.com / admin123

## Development Commands

### Essential Commands
```bash
# Start development server (with hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Update database schema
npm run db:push

# Open database studio (visual interface)
npm run db:studio

# Type checking
npm run typecheck
```

### Database Commands
```bash
# Reset database (careful - deletes all data)
npm run db:push

# Generate database migrations
npm run db:generate

# View database in browser
npm run db:studio
```

## Project Structure

```
silk-route/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom hooks
│   │   └── pages/          # Page components
├── server/                 # Node.js backend
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database operations
│   └── db.ts              # Database connection
├── shared/                 # Shared code
│   └── schema.ts          # Database schema
├── .env                   # Environment variables
└── package.json           # Dependencies
```

## Troubleshooting

### Common Issues

**"Cannot find module" errors:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Database connection failed:**
```bash
# Check your DATABASE_URL format
echo $DATABASE_URL

# Test database connection
npm run db:push
```

**Port already in use:**
```bash
# Kill process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill
```

**Admin login not working:**
- Default credentials: admin@silkroute.com / admin123
- Make sure database is initialized: `npm run db:push`
- Check if JWT_SECRET is set in .env

### Development Tips

**Hot Reloading:**
- Frontend changes auto-reload
- Backend changes restart server automatically
- Database schema changes require `npm run db:push`

**Debugging:**
- Check browser console for frontend errors
- Check terminal output for backend errors
- Use `console.log()` for debugging

**Database Management:**
```bash
# View database visually
npm run db:studio

# Reset and reinitialize
npm run db:push
```

## Environment Variables Reference

```env
# Required
DATABASE_URL=postgresql://user:pass@host:port/database
JWT_SECRET=32-character-random-string
NODE_ENV=development

# Optional
PORT=5000                           # Server port
ADMIN_EMAIL=admin@silkroute.com    # Default admin email
ADMIN_PASSWORD=admin123            # Default admin password
LOG_LEVEL=info                     # Logging level
```

## IDE Setup (VS Code)

### Recommended Extensions
- TypeScript and JavaScript Language Features
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- Auto Rename Tag
- Prettier - Code formatter
- GitLens

### VS Code Settings
Create `.vscode/settings.json`:
```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "emmet.includeLanguages": {
    "typescript": "html",
    "typescriptreact": "html"
  }
}
```

## Next Steps After Setup

1. **Change Admin Password**: Login and change default credentials
2. **Configure Payment Settings**: Add QR code and payment instructions
3. **Add Platforms**: Configure social media platforms
4. **Create Services**: Add services with pricing
5. **Test User Flow**: Register test user and place order
6. **Customize Branding**: Update colors and branding

Your Silk Route SMM panel is now running locally and ready for development!