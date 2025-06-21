#!/bin/bash

# Railway Deployment Script for Silk Route
echo "🚀 Starting Railway deployment for Silk Route..."

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Please install it first:"
    echo "npm install -g @railway/cli"
    exit 1
fi

# Login check
if ! railway whoami &> /dev/null; then
    echo "🔐 Please login to Railway first:"
    railway login
fi

# Create new project or link existing
echo "📁 Setting up Railway project..."
if [ ! -f "railway.json" ]; then
    railway init
else
    echo "✅ Railway configuration found"
fi

# Add PostgreSQL addon
echo "🗄️  Adding PostgreSQL database..."
railway add --plugin postgresql

# Set environment variables
echo "⚙️  Setting environment variables..."
railway variables set NODE_ENV=production
railway variables set JWT_SECRET="$(openssl rand -base64 32)"
railway variables set ADMIN_EMAIL="admin@silkroute.com"
railway variables set ADMIN_PASSWORD="admin123"

echo "🔧 Environment variables set. Please update ADMIN_EMAIL and ADMIN_PASSWORD after deployment!"

# Deploy
echo "🚀 Deploying to Railway..."
railway up

echo "✅ Deployment complete!"
echo "📱 Your app will be available at your Railway domain"
echo "🔑 Default admin credentials:"
echo "   Email: admin@silkroute.com"
echo "   Password: admin123"
echo "⚠️  IMPORTANT: Change the admin password after first login!"