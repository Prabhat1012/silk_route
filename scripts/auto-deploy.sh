#!/bin/bash

# 🚀 Silk Route Auto-Deploy Script
# This script automates the complete deployment process from 0 to 100%

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to generate JWT secret
generate_jwt_secret() {
    if command_exists node; then
        node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    else
        openssl rand -hex 32 2>/dev/null || echo "your-super-secure-jwt-secret-change-this-immediately"
    fi
}

# Main deployment function
deploy() {
    echo "🚀 Starting Silk Route Auto-Deployment"
    echo "========================================"
    
    # Step 1: Check prerequisites
    print_status "Checking prerequisites..."
    
    if ! command_exists node; then
        print_error "Node.js is not installed. Please install Node.js 18+ and try again."
        echo "Download from: https://nodejs.org/"
        exit 1
    fi
    
    if ! command_exists npm; then
        print_error "npm is not installed. Please install npm and try again."
        exit 1
    fi
    
    # Check Node.js version
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_warning "Node.js version is $NODE_VERSION. Recommended version is 18+."
    fi
    
    print_success "Prerequisites check completed"
    
    # Step 2: Install dependencies
    print_status "Installing dependencies..."
    if [ -f "package.json" ]; then
        npm install
        print_success "Dependencies installed"
    else
        print_error "package.json not found. Are you in the correct directory?"
        exit 1
    fi
    
    # Step 3: Environment setup
    print_status "Setting up environment variables..."
    
    if [ ! -f ".env" ]; then
        print_status "Creating .env file..."
        
        # Generate JWT secret
        JWT_SECRET=$(generate_jwt_secret)
        
        cat > .env << EOF
# Silk Route Environment Configuration
# Generated on $(date)

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/silkroute

# JWT Secret (automatically generated)
JWT_SECRET=$JWT_SECRET

# Environment
NODE_ENV=development

# Server Configuration
PORT=5000

# Admin Configuration (change these!)
ADMIN_EMAIL=admin@silkroute.com
ADMIN_PASSWORD=admin123
EOF
        
        print_success ".env file created"
        print_warning "Please update DATABASE_URL in .env file with your actual database connection string"
    else
        print_success ".env file already exists"
    fi
    
    # Step 4: Database setup check
    print_status "Checking database configuration..."
    
    if grep -q "postgresql://username:password@localhost:5432/silkroute" .env; then
        print_warning "Default database URL detected. You need to configure a real database."
        echo ""
        echo "Quick database options:"
        echo "1. Neon (Free):     https://neon.tech"
        echo "2. Supabase (Free): https://supabase.com"
        echo "3. Railway (Free):  https://railway.app"
        echo ""
        echo "After setting up a database, update the DATABASE_URL in .env and run this script again."
        echo ""
        read -p "Do you want to continue with local setup anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_status "Deployment paused. Update DATABASE_URL and run again."
            exit 0
        fi
    fi
    
    # Step 5: Database migration (if database is configured)
    print_status "Setting up database schema..."
    
    if npm run db:push 2>/dev/null; then
        print_success "Database schema initialized"
    else
        print_warning "Database schema setup failed. Check your DATABASE_URL and database connectivity."
        print_status "You can run 'npm run db:push' manually after fixing database configuration."
    fi
    
    # Step 6: Build application
    print_status "Building application for production..."
    
    if npm run build; then
        print_success "Application built successfully"
    else
        print_error "Build failed. Check for TypeScript errors or missing dependencies."
        exit 1
    fi
    
    # Step 7: Final checks
    print_status "Running final checks..."
    
    # Check if TypeScript compiles without errors
    if command_exists npx && npx tsc --noEmit --skipLibCheck 2>/dev/null; then
        print_success "TypeScript compilation check passed"
    else
        print_warning "TypeScript compilation check failed or TypeScript not available"
    fi
    
    # Step 8: Deployment summary
    echo ""
    echo "🎉 Deployment Complete!"
    echo "======================="
    print_success "Silk Route platform is ready to deploy!"
    echo ""
    echo "Next steps:"
    echo "1. Update DATABASE_URL in .env with your real database"
    echo "2. Run 'npm run db:push' to initialize database"
    echo "3. Run 'npm run dev' for development or 'npm start' for production"
    echo "4. Access admin panel at http://localhost:5000/admin/login"
    echo "5. Default admin credentials: admin@silkroute.com / admin123"
    echo ""
    echo "For cloud deployment:"
    echo "• Railway: https://railway.app (recommended)"
    echo "• Render: https://render.com"
    echo "• Vercel: https://vercel.com"
    echo ""
    echo "Documentation:"
    echo "• Setup Guide: ./SETUP.md"
    echo "• Quick Deploy: ./QUICK_DEPLOY.md"
    echo "• API Docs: ./API.md"
    echo ""
    
    # Step 9: Optional local server start
    echo "Would you like to start the development server now?"
    read -p "Start development server? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Starting development server..."
        echo "Server will be available at: http://localhost:5000"
        echo "Admin panel: http://localhost:5000/admin/login"
        echo "Press Ctrl+C to stop the server"
        echo ""
        npm run dev
    else
        print_status "Deployment completed. Run 'npm run dev' to start the development server."
    fi
}

# Cloud deployment helper functions
deploy_railway() {
    echo "🚂 Railway Deployment Guide"
    echo "========================="
    echo "1. Go to https://railway.app"
    echo "2. Sign up with GitHub"
    echo "3. Create new project → Add PostgreSQL"
    echo "4. Deploy from GitHub repository"
    echo "5. Set environment variables:"
    echo "   DATABASE_URL=\${{Postgres.DATABASE_URL}}"
    echo "   JWT_SECRET=$(generate_jwt_secret)"
    echo "   NODE_ENV=production"
    echo ""
    echo "Your app will be live at: https://your-app.railway.app"
}

deploy_render() {
    echo "🎨 Render Deployment Guide"
    echo "========================="
    echo "1. Go to https://render.com"
    echo "2. Create PostgreSQL database (free tier)"
    echo "3. Create web service from GitHub"
    echo "4. Build command: npm install && npm run build"
    echo "5. Start command: npm start"
    echo "6. Set environment variables with your database URL"
    echo ""
    echo "Your app will be live at: https://your-app.onrender.com"
}

deploy_vercel() {
    echo "▲ Vercel Deployment Guide"
    echo "========================"
    echo "1. Set up external database (Neon, Supabase, PlanetScale)"
    echo "2. Go to https://vercel.com"
    echo "3. Import GitHub repository"
    echo "4. Set environment variables"
    echo "5. Deploy!"
    echo ""
    echo "Your app will be live at: https://your-app.vercel.app"
}

# Help function
show_help() {
    echo "Silk Route Auto-Deploy Script"
    echo "Usage: $0 [OPTION]"
    echo ""
    echo "Options:"
    echo "  deploy, -d, --deploy     Run full deployment process"
    echo "  railway, -r, --railway   Show Railway deployment guide"
    echo "  render, --render         Show Render deployment guide"
    echo "  vercel, -v, --vercel     Show Vercel deployment guide"
    echo "  help, -h, --help         Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 deploy                # Full local deployment"
    echo "  $0 railway               # Railway deployment guide"
    echo "  ./auto-deploy.sh         # Full local deployment (default)"
    echo ""
}

# Main script logic
case "${1:-deploy}" in
    deploy|-d|--deploy)
        deploy
        ;;
    railway|-r|--railway)
        deploy_railway
        ;;
    render|--render)
        deploy_render
        ;;
    vercel|-v|--vercel)
        deploy_vercel
        ;;
    help|-h|--help)
        show_help
        ;;
    *)
        print_error "Unknown option: $1"
        show_help
        exit 1
        ;;
esac