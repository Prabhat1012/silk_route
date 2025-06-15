@echo off
echo ==========================================
echo    Silk Route - Quick Start
echo ==========================================
echo.

REM Auto-detect PostgreSQL and set DATABASE_URL
echo Detecting PostgreSQL installation...

REM Try common PostgreSQL ports
set POSTGRES_PORT=5432
set DATABASE_FOUND=0

REM Check if PostgreSQL is running on 5432
netstat -an | findstr :5432 >nul 2>&1
if %errorlevel% equ 0 (
    set POSTGRES_PORT=5432
    set DATABASE_FOUND=1
)

REM Check if PostgreSQL is running on 3000
if %DATABASE_FOUND%==0 (
    netstat -an | findstr :3000 >nul 2>&1
    if %errorlevel% equ 0 (
        set POSTGRES_PORT=3000
        set DATABASE_FOUND=1
    )
)

REM Prompt for PostgreSQL password
if %DATABASE_FOUND%==1 (
    echo ✓ PostgreSQL detected on port %POSTGRES_PORT%
    set /p PG_PASSWORD="Enter PostgreSQL password for user 'postgres': "
    set DATABASE_URL=postgresql://postgres:%PG_PASSWORD%@localhost:%POSTGRES_PORT%/silkroute
) else (
    echo WARNING: PostgreSQL not detected on common ports
    set /p DATABASE_URL="Enter full DATABASE_URL: "
)

echo.
echo Setting up environment...

REM Create or update .env file
(
    echo DATABASE_URL=%DATABASE_URL%
    echo JWT_SECRET=a82f4019b6900f0d444f218640e7c5697516793ae1d8e7b0f89d72e9d48c9b3b
    echo NODE_ENV=development
    echo PORT=5000
    echo HOST=localhost
    echo ADMIN_EMAIL=admin@silkroute.com
    echo ADMIN_PASSWORD=admin123
    echo LOG_LEVEL=info
) > .env

echo ✓ Environment configured
echo.

REM Install dependencies if needed
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    call npm install --save-dev cross-env
    echo ✓ Dependencies installed
    echo.
)

REM Create database if it doesn't exist
echo Creating database 'silkroute'...
psql -U postgres -h localhost -p %POSTGRES_PORT% -c "CREATE DATABASE IF NOT EXISTS silkroute;" 2>nul
if %errorlevel% neq 0 (
    echo Note: Database creation skipped ^(may already exist^)
)

REM Set up database schema
echo Setting up database tables...
call npm run db:push
if %errorlevel% neq 0 (
    echo ERROR: Database setup failed
    echo Please check your PostgreSQL connection
    pause
    exit /b 1
)

echo ✓ Database ready
echo.

REM Start the application
echo ==========================================
echo    Starting Silk Route Application
echo ==========================================
echo.
echo Application URL: http://localhost:5000
echo Admin Email: admin@silkroute.com
echo Admin Password: admin123
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev