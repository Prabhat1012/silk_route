#!/bin/bash

# ▲ Vercel Deployment Helper for Silk Route
# This script creates the necessary configuration for Vercel deployment

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "▲ Vercel Deployment Helper for Silk Route"
echo "========================================"

# Create vercel.json configuration
echo -e "${BLUE}Creating vercel.json configuration...${NC}"

cat > vercel.json << 'EOF'
{
  "version": 2,
  "builds": [
    {
      "src": "server/index.ts",
      "use": "@vercel/node"
    },
    {
      "src": "client/dist/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/server/index.ts"
    },
    {
      "src": "/(.*)",
      "dest": "/client/dist/$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  },
  "functions": {
    "server/index.ts": {
      "maxDuration": 30
    }
  }
}
EOF

# Update package.json for Vercel build
echo -e "${BLUE}Updating package.json for Vercel...${NC}"

# Create vercel build script
if ! grep -q '"vercel-build"' package.json; then
    echo -e "${YELLOW}You need to add this script to package.json:${NC}"
    echo '"vercel-build": "npm run build"'
fi

# Install Vercel CLI if not present
if ! command -v vercel &> /dev/null; then
    echo -e "${BLUE}Installing Vercel CLI...${NC}"
    npm install -g vercel
fi

echo -e "${GREEN}✅ Vercel configuration created!${NC}"
echo ""
echo "Database setup required (choose one):"
echo "1. Neon: https://neon.tech (recommended)"
echo "2. Supabase: https://supabase.com"
echo "3. PlanetScale: https://planetscale.com"
echo ""
echo "Deployment steps:"
echo "1. Set up your database and get connection string"
echo "2. Run: vercel"
echo "3. Follow the prompts to deploy"
echo "4. Set environment variables in Vercel dashboard:"
echo "   - DATABASE_URL=<your_database_connection_string>"
echo "   - JWT_SECRET=<generate_random_32_char_string>"
echo "   - NODE_ENV=production"
echo ""
echo "Quick deploy command:"
echo "vercel --prod"
echo ""
echo "Default admin credentials after deployment:"
echo "Email: admin@silkroute.com"
echo "Password: admin123"