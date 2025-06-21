#!/bin/bash

# 🎨 Render Deployment Helper for Silk Route
# This script creates the necessary files for Render deployment

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🎨 Render Deployment Helper for Silk Route"
echo "========================================="

# Create render.yaml for easier deployment
echo -e "${BLUE}Creating render.yaml configuration...${NC}"

cat > render.yaml << 'EOF'
databases:
  - name: silkroute-db
    databaseName: silkroute
    user: silkroute
    region: ohio

services:
  - type: web
    name: silkroute-app
    env: node
    region: ohio
    plan: free
    buildCommand: npm install && npm run build
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        fromDatabase:
          name: silkroute-db
          property: connectionString
      - key: JWT_SECRET
        generateValue: true
    autoDeploy: true
EOF

# Create build script if it doesn't exist
if ! grep -q '"build"' package.json; then
    echo -e "${YELLOW}Adding build script to package.json...${NC}"
    # This would need manual editing, so we'll just inform the user
    echo "Add this to your package.json scripts section:"
    echo '"build": "npm run build:client && npm run build:server"'
fi

echo -e "${GREEN}✅ Render configuration created!${NC}"
echo ""
echo "Next steps:"
echo "1. Push your code to GitHub"
echo "2. Go to https://render.com"
echo "3. Create new Web Service"
echo "4. Connect your GitHub repository"
echo "5. Render will automatically use the render.yaml configuration"
echo ""
echo "Or manually configure:"
echo "• Build Command: npm install && npm run build"
echo "• Start Command: npm start"
echo "• Add environment variables:"
echo "  - NODE_ENV=production"
echo "  - DATABASE_URL=<your_database_url>"
echo "  - JWT_SECRET=<generate_random_string>"
echo ""
echo "Default admin credentials after deployment:"
echo "Email: admin@silkroute.com"
echo "Password: admin123"