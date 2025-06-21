#!/bin/bash

# Silk Route Deployment Script
echo "🚀 Starting Silk Route deployment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'.' -f1 | cut -d'v' -f2)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. You have version $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp .env.example .env
    echo "📝 Please edit .env file with your database URL and JWT secret"
    echo "💡 Generate JWT secret with: node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\""
    exit 1
fi

# Build the application
echo "🔨 Building application..."
npm run build

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build completed successfully"
else
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi

# Setup database
echo "🗄️  Setting up database..."
npm run db:push

if [ $? -eq 0 ]; then
    echo "✅ Database setup completed"
else
    echo "❌ Database setup failed. Please check your DATABASE_URL in .env"
    exit 1
fi

echo "🎉 Deployment completed successfully!"
echo ""
echo "To start the production server:"
echo "npm start"
echo ""
echo "Default admin credentials:"
echo "Email: admin@silkroute.com"
echo "Password: admin123"
echo "⚠️  Change these credentials immediately after first login!"