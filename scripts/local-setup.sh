#!/bin/bash

# 🚀 Silk Route Local Setup Script
# Automated setup for local development environment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_header() {
    echo -e "${PURPLE}================================${NC}"
    echo -e "${PURPLE}$1${NC}"
    echo -e "${PURPLE}================================${NC}"
}

print_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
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

print_info() {
    echo -e "${CYAN}[INFO]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to generate JWT secret
generate_jwt_secret() {
    if command_exists node; then
        node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    elif command_exists openssl; then
        openssl rand -hex 32
    else
        echo "$(date +%s)$(shuf -i 1000-9999 -n 1)abcdef1234567890$(date +%N)" | head -c 64
    fi
}

# Function to detect OS
detect_os() {
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo "linux"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        echo "macos"
    elif [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
        echo "windows"
    else
        echo "unknown"
    fi
}

# Function to check prerequisites
check_prerequisites() {
    print_step "Checking prerequisites..."
    
    local missing_deps=()
    
    # Check Node.js
    if command_exists node; then
        NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_VERSION" -lt 18 ]; then
            print_warning "Node.js version is $NODE_VERSION. Recommended version is 18+."
            print_info "Download latest Node.js from: https://nodejs.org/"
        else
            print_success "Node.js $(node -v) is installed"
        fi
    else
        missing_deps+=("Node.js")
    fi
    
    # Check npm
    if command_exists npm; then
        print_success "npm $(npm -v) is installed"
    else
        missing_deps+=("npm")
    fi
    
    # Check git (optional)
    if command_exists git; then
        print_success "Git $(git --version | cut -d' ' -f3) is installed"
    else
        print_warning "Git is not installed (optional for development)"
    fi
    
    if [ ${#missing_deps[@]} -ne 0 ]; then
        print_error "Missing required dependencies: ${missing_deps[*]}"
        echo ""
        echo "Please install the missing dependencies:"
        echo "• Node.js 18+: https://nodejs.org/"
        echo "• Git (optional): https://git-scm.com/"
        echo ""
        exit 1
    fi
}

# Function to install dependencies
install_dependencies() {
    print_step "Installing project dependencies..."
    
    if [ ! -f "package.json" ]; then
        print_error "package.json not found. Are you in the correct directory?"
        exit 1
    fi
    
    print_info "This may take a few minutes..."
    npm install
    print_success "Dependencies installed successfully"
}

# Function to setup environment
setup_environment() {
    print_step "Setting up environment configuration..."
    
    if [ -f ".env" ]; then
        print_warning ".env file already exists"
        read -p "Do you want to overwrite it? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "Keeping existing .env file"
            return
        fi
    fi
    
    print_info "Creating .env file..."
    
    # Generate JWT secret
    JWT_SECRET=$(generate_jwt_secret)
    
    # Create .env file
    cat > .env << EOF
# Silk Route Environment Configuration
# Generated on $(date)

# Database Configuration
# Update this with your actual database URL
DATABASE_URL=postgresql://postgres:password@localhost:5432/silkroute

# JWT Secret (automatically generated)
JWT_SECRET=$JWT_SECRET

# Environment
NODE_ENV=development

# Server Configuration
PORT=5000

# Admin Configuration (change these after first login!)
ADMIN_EMAIL=admin@silkroute.com
ADMIN_PASSWORD=admin123

# Optional Configuration
LOG_LEVEL=info
EOF
    
    print_success ".env file created successfully"
    print_warning "Remember to update DATABASE_URL with your actual database connection string"
}

# Function to setup database
setup_database() {
    print_step "Setting up database..."
    
    # Check if DATABASE_URL is configured
    if grep -q "postgresql://postgres:password@localhost:5432/silkroute" .env 2>/dev/null; then
        print_warning "Default database URL detected"
        echo ""
        echo "Database setup options:"
        echo "1. Use cloud database (Neon - recommended for beginners)"
        echo "2. Use local PostgreSQL (advanced users)"
        echo "3. Skip database setup for now"
        echo ""
        read -p "Choose option (1-3): " -n 1 -r
        echo
        
        case $REPLY in
            1)
                print_info "Cloud database setup:"
                echo "1. Go to https://neon.tech"
                echo "2. Sign up with GitHub/Google"
                echo "3. Create new project"
                echo "4. Copy connection string"
                echo "5. Update DATABASE_URL in .env file"
                echo ""
                read -p "Press Enter after updating .env with your database URL..."
                ;;
            2)
                setup_local_postgres
                ;;
            3)
                print_info "Skipping database setup"
                print_warning "You'll need to configure DATABASE_URL before running the application"
                return
                ;;
            *)
                print_info "Invalid option, skipping database setup"
                return
                ;;
        esac
    fi
    
    # Test database connection and initialize
    print_info "Initializing database schema..."
    if npm run db:push 2>/dev/null; then
        print_success "Database initialized successfully"
        print_info "Default admin user created: admin@silkroute.com / admin123"
    else
        print_warning "Database initialization failed"
        print_info "This is normal if database is not configured yet"
        print_info "Run 'npm run db:push' after configuring your database"
    fi
}

# Function to setup local PostgreSQL
setup_local_postgres() {
    print_step "Local PostgreSQL setup..."
    
    OS=$(detect_os)
    
    case $OS in
        "linux")
            print_info "For Ubuntu/Debian, run:"
            echo "sudo apt update"
            echo "sudo apt install postgresql postgresql-contrib"
            echo "sudo -u postgres createdb silkroute"
            ;;
        "macos")
            if command_exists brew; then
                print_info "Installing PostgreSQL with Homebrew..."
                brew install postgresql
                brew services start postgresql
                createdb silkroute 2>/dev/null || true
            else
                print_info "Install Homebrew first, then run:"
                echo "brew install postgresql"
                echo "brew services start postgresql"
                echo "createdb silkroute"
            fi
            ;;
        "windows")
            print_info "Download PostgreSQL from:"
            echo "https://www.postgresql.org/download/windows/"
            echo "After installation, create a database named 'silkroute'"
            ;;
        *)
            print_info "Please install PostgreSQL manually for your system"
            ;;
    esac
    
    echo ""
    read -p "Press Enter after PostgreSQL is installed and database 'silkroute' is created..."
}

# Function to build application
build_application() {
    print_step "Building application..."
    
    if npm run build 2>/dev/null; then
        print_success "Application built successfully"
    else
        print_warning "Build failed, but development mode should still work"
        print_info "You can run the app in development mode with 'npm run dev'"
    fi
}

# Function to create helpful scripts
create_scripts() {
    print_step "Creating helpful scripts..."
    
    # Create start script for different platforms
    if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
        # Windows batch file
        cat > start-dev.bat << 'EOF'
@echo off
echo Starting Silk Route Development Server...
echo.
echo Frontend: http://localhost:5000
echo Admin Panel: http://localhost:5000/admin/login
echo Default Admin: admin@silkroute.com / admin123
echo.
echo Press Ctrl+C to stop the server
echo.
npm run dev
EOF
        print_success "Created start-dev.bat for Windows"
    else
        # Unix shell script
        cat > start-dev.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Silk Route Development Server..."
echo ""
echo "Frontend: http://localhost:5000"
echo "Admin Panel: http://localhost:5000/admin/login"
echo "Default Admin: admin@silkroute.com / admin123"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""
npm run dev
EOF
        chmod +x start-dev.sh
        print_success "Created start-dev.sh for Mac/Linux"
    fi
}

# Function to show final instructions
show_final_instructions() {
    print_header "🎉 Setup Complete!"
    
    echo ""
    print_success "Silk Route SMM Panel is ready for local development!"
    echo ""
    
    print_info "Quick Start:"
    if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
        echo "  • Double-click start-dev.bat"
        echo "  • Or run: npm run dev"
    else
        echo "  • Run: ./start-dev.sh"
        echo "  • Or run: npm run dev"
    fi
    echo ""
    
    print_info "Access Points:"
    echo "  • Frontend: http://localhost:5000"
    echo "  • Admin Panel: http://localhost:5000/admin/login"
    echo "  • Default Admin: admin@silkroute.com / admin123"
    echo ""
    
    print_info "Important Next Steps:"
    echo "  1. Update DATABASE_URL in .env if not done already"
    echo "  2. Run 'npm run db:push' to initialize database"
    echo "  3. Change admin password after first login"
    echo "  4. Configure payment settings in admin panel"
    echo "  5. Add platforms and services"
    echo ""
    
    print_info "Development Commands:"
    echo "  • npm run dev          - Start development server"
    echo "  • npm run build        - Build for production"
    echo "  • npm run db:push      - Update database schema"
    echo "  • npm run db:studio    - Open database visual editor"
    echo ""
    
    print_info "Documentation:"
    echo "  • LOCAL_SETUP.md       - Detailed setup guide"
    echo "  • API.md              - API documentation"
    echo "  • DEVELOPER_GUIDE.md  - Development guide"
    echo ""
    
    if grep -q "postgresql://postgres:password@localhost:5432/silkroute" .env 2>/dev/null; then
        print_warning "Don't forget to update DATABASE_URL in .env with your actual database!"
    fi
    
    echo ""
    read -p "Would you like to start the development server now? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Starting development server..."
        echo ""
        npm run dev
    else
        print_info "Setup complete! Run 'npm run dev' when ready to start developing."
    fi
}

# Main execution function
main() {
    print_header "🚀 Silk Route Local Setup"
    echo ""
    print_info "This script will set up the Silk Route SMM Panel for local development"
    echo ""
    
    check_prerequisites
    install_dependencies
    setup_environment
    setup_database
    build_application
    create_scripts
    show_final_instructions
}

# Handle script arguments
case "${1:-setup}" in
    setup|-s|--setup)
        main
        ;;
    help|-h|--help)
        echo "Silk Route Local Setup Script"
        echo "Usage: $0 [OPTION]"
        echo ""
        echo "Options:"
        echo "  setup, -s, --setup      Run full setup process (default)"
        echo "  help, -h, --help        Show this help message"
        echo ""
        echo "This script will:"
        echo "  • Check prerequisites (Node.js, npm)"
        echo "  • Install project dependencies"
        echo "  • Create environment configuration"
        echo "  • Setup database connection"
        echo "  • Build the application"
        echo "  • Create helper scripts"
        echo ""
        ;;
    *)
        print_error "Unknown option: $1"
        echo "Run '$0 help' for usage information"
        exit 1
        ;;
esac