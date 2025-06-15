@echo off
echo ==========================================
echo    Silk Route - Local Setup Script
echo ==========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please download and install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js detected
echo.

REM Install dependencies
echo Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo ✓ Dependencies installed
echo.

REM Install cross-env for Windows compatibility
echo Installing Windows compatibility tools...
call npm install --save-dev cross-env
if %errorlevel% neq 0 (
    echo ERROR: Failed to install cross-env
    pause
    exit /b 1
)

echo ✓ Windows compatibility tools installed
echo.

REM Check if .env file exists
if not exist ".env" (
    echo Creating .env file...
    (
        echo # Silk Route Environment Configuration
        echo # Update DATABASE_URL with your PostgreSQL connection
        echo DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/silkroute
        echo.
        echo # JWT Secret
        echo JWT_SECRET=a82f4019b6900f0d444f218640e7c5697516793ae1d8e7b0f89d72e9d48c9b3b
        echo.
        echo # Environment
        echo NODE_ENV=development
        echo.
        echo # Server Configuration
        echo PORT=5000
        echo HOST=localhost
        echo.
        echo # Admin Configuration
        echo ADMIN_EMAIL=admin@silkroute.com
        echo ADMIN_PASSWORD=admin123
        echo.
        echo # Log Level
        echo LOG_LEVEL=info
    ) > .env
    
    echo ✓ .env file created
    echo.
    echo IMPORTANT: Please update the DATABASE_URL in .env file with your PostgreSQL credentials
    echo Example: DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/silkroute
    echo.
) else (
    echo ✓ .env file already exists
    echo.
)

echo ==========================================
echo          Setup Complete!
echo ==========================================
echo.
echo Next steps:
echo 1. Make sure PostgreSQL is running
echo 2. Update DATABASE_URL in .env file if needed
echo 3. Run: npm run db:push
echo 4. Run: start.bat to launch the application
echo.
echo For one-click startup, use: start.bat
echo.
pause