#!/bin/bash

# 🚂 Railway One-Click Deploy Script for Silk Route
# This script helps you deploy to Railway with minimal configuration

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🚂 Railway Deployment Helper for Silk Route"
echo "==========================================="

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo -e "${YELLOW}Railway CLI not found. Installing...${NC}"
    npm install -g @railway/cli
fi

echo -e "${BLUE}1. Login to Railway${NC}"
railway login

echo -e "${BLUE}2. Creating new Railway project...${NC}"
railway init

echo -e "${BLUE}3. Adding PostgreSQL database...${NC}"
railway add --database postgresql

echo -e "${BLUE}4. Setting environment variables...${NC}"
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=$JWT_SECRET

echo -e "${BLUE}5. Deploying application...${NC}"
railway up

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "Your app is being deployed. You can:"
echo "1. Check deployment status: railway status"
echo "2. View logs: railway logs"
echo "3. Open your app: railway open"
echo ""
echo "Default admin credentials:"
echo "Email: admin@silkroute.com"
echo "Password: admin123"
echo ""
echo "⚠️  Remember to change the admin password after first login!"