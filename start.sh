#!/bin/bash

echo "=========================================="
echo "    Silk Route - Application Launcher"
echo "=========================================="
echo

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${RED}ERROR: .env file not found!${NC}"
    echo "Please run ./setup.sh first to configure the environment"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${RED}ERROR: Dependencies not installed!${NC}"
    echo "Please run ./setup.sh first to install dependencies"
    exit 1
fi

echo "Starting Silk Route application..."
echo

# Check PostgreSQL connection and set up database
echo "Setting up database tables..."
if npm run db:push; then
    echo -e "${GREEN}✓ Database setup complete${NC}"
    echo
else
    echo
    echo -e "${YELLOW}WARNING: Database connection failed!${NC}"
    echo "Please make sure:"
    echo "1. PostgreSQL is running"
    echo "2. Database credentials in .env file are correct"
    echo "3. Database 'silkroute' exists"
    echo
    echo "You can create the database by running:"
    echo "  psql -U postgres -c \"CREATE DATABASE silkroute;\""
    echo
    read -p "Continue anyway? (y/n): " continue
    if [[ ! $continue =~ ^[Yy]$ ]]; then
        echo "Exiting..."
        exit 1
    fi
fi

# Start the application
echo "Starting application server..."
echo
echo -e "${GREEN}Application will be available at: http://localhost:5000${NC}"
echo "Default admin login:"
echo "  Email: admin@silkroute.com"
echo "  Password: admin123"
echo
echo "Press Ctrl+C to stop the server"
echo

npm run dev