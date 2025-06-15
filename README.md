# Silk Route - Social Media Service Marketplace

A comprehensive social media service marketplace platform with PostgreSQL database integration, secure payment processing, and robust admin management capabilities.

## Quick Start (Windows)

### Option 1: Fully Automated Setup
Double-click `quick-start.bat` - this will:
- Auto-detect PostgreSQL installation
- Prompt for database password
- Install all dependencies
- Create database and tables
- Launch the application

### Option 2: Step-by-Step Setup
1. **Initial Setup**: Double-click `setup.bat`
2. **Configure Database**: Edit `.env` file with your PostgreSQL credentials
3. **Launch App**: Double-click `start.bat`

## Quick Start (Linux/Mac)

### Option 1: Automated Setup
```bash
chmod +x setup.sh start.sh
./setup.sh
./start.sh
```

### Option 2: Manual Setup
```bash
npm install
npm install --save-dev cross-env
cp .env.example .env
# Edit .env with your database credentials
npm run db:push
npm run dev
```

## Prerequisites

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **PostgreSQL** - [Download here](https://www.postgresql.org/download/)

## Database Setup

### Windows (using psql)
```cmd
# Open SQL Shell (psql)
# Press Enter for defaults, enter your password
CREATE DATABASE silkroute;
\q
```

### Linux/Mac
```bash
createdb silkroute
# or
psql -U postgres -c "CREATE DATABASE silkroute;"
```

## Environment Configuration

The application uses a `.env` file for configuration:

```env
# Required
DATABASE_URL=postgresql://postgres:password@localhost:5432/silkroute

# Optional (with defaults)
PORT=5000
HOST=localhost
NODE_ENV=development
ADMIN_EMAIL=admin@silkroute.com
ADMIN_PASSWORD=admin123
```

## Default Admin Access

- **URL**: http://localhost:5000
- **Email**: admin@silkroute.com
- **Password**: admin123

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push database schema changes
- `npm run check` - Type checking

## Project Structure

```
├── client/                 # Frontend React application
├── server/                 # Backend Express application
├── shared/                 # Shared types and schemas
├── setup.bat              # Windows setup script
├── start.bat              # Windows launcher
├── setup.sh               # Linux/Mac setup script
├── start.sh               # Linux/Mac launcher
└── quick-start.bat        # Fully automated Windows setup
```

## Features

- **Service Marketplace**: Browse and order social media services
- **Admin Dashboard**: Manage services, orders, and users
- **Payment Integration**: Secure payment processing
- **Order Management**: Track order status and progress
- **Support System**: Built-in ticket support system
- **Multi-platform**: Support for various social media platforms

## Troubleshooting

### Common Issues

**Database Connection Failed**
- Ensure PostgreSQL is running
- Check credentials in `.env` file
- Verify database exists: `psql -U postgres -l`

**Port Already in Use**
- Change PORT in `.env` file
- Kill existing process: `taskkill /f /im node.exe` (Windows)

**Dependencies Issues**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

**Windows Networking Error (ENOTSUP)**
- This is handled automatically by using `localhost` instead of `0.0.0.0`

### Getting Help

1. Check the logs in the terminal
2. Verify PostgreSQL service is running
3. Ensure `.env` file is properly configured
4. Try the automated setup scripts

## Development

Built with:
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT with bcrypt
- **Real-time**: WebSocket support

## License

MIT License