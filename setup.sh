#!/bin/bash

echo "=========================================="
echo "    Silk Route - Local Setup Script"
echo "=========================================="
echo

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}ERROR: Node.js is not installed!${NC}"
    echo "Please download and install Node.js from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✓ Node.js detected${NC}"
echo

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}ERROR: npm is not installed!${NC}"
    echo "Please install npm with Node.js"
    exit 1
fi

echo -e "${GREEN}✓ npm detected${NC}"
echo

# Install dependencies
echo "Installing dependencies..."
if npm install; then
    echo -e "${GREEN}✓ Dependencies installed${NC}"
    echo
else
    echo -e "${RED}ERROR: Failed to install dependencies${NC}"
    exit 1
fi

# Install cross-env for cross-platform compatibility
echo "Installing cross-platform compatibility tools..."
if npm install --save-dev cross-env; then
    echo -e "${GREEN}✓ Cross-platform tools installed${NC}"
    echo
else
    echo -e "${RED}ERROR: Failed to install cross-env${NC}"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cat > .env << 'EOF'
# Silk Route Environment Configuration
# Update DATABASE_URL with your PostgreSQL connection
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/silkroute

# JWT Secret
JWT_SECRET=a82f4019b6900f0d444f218640e7c5697516793ae1d8e7b0f89d72e9d48c9b3b

# Environment
NODE_ENV=development

# Server Configuration
PORT=5000
HOST=localhost

# Admin Configuration
ADMIN_EMAIL=admin@silkroute.com
ADMIN_PASSWORD=admin123

# Log Level
LOG_LEVEL=info
EOF
    
    echo -e "${GREEN}✓ .env file created${NC}"
    echo
    echo -e "${YELLOW}IMPORTANT: Please update the DATABASE_URL in .env file with your PostgreSQL credentials${NC}"
    echo "Example: DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/silkroute"
    echo
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
    echo
fi

echo "=========================================="
echo -e "${GREEN}          Setup Complete!${NC}"
echo "=========================================="
echo
echo "Next steps:"
echo "1. Make sure PostgreSQL is running"
echo "2. Update DATABASE_URL in .env file if needed"
echo "3. Run: npm run db:push"
echo "4. Run: ./start.sh to launch the application"
echo
echo "For one-click startup, use: ./start.sh"
echo

# Make start.sh executable
if [ -f "start.sh" ]; then
    chmod +x start.sh
    echo -e "${GREEN}✓ Made start.sh executable${NC}"
fi

echo "Press Enter to continue..."
read