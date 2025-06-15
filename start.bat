@echo off
echo ==========================================
echo    Silk Route - Application Launcher
echo ==========================================
echo.

REM Check if .env file exists
if not exist ".env" (
    echo ERROR: .env file not found!
    echo Please run setup.bat first to configure the environment
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo ERROR: Dependencies not installed!
    echo Please run setup.bat first to install dependencies
    pause
    exit /b 1
)

echo Starting Silk Route application...
echo.

REM Check if PostgreSQL is running by attempting to connect
echo Checking PostgreSQL connection...
for /f "tokens=2 delims==" %%a in ('findstr "DATABASE_URL" .env') do set DATABASE_URL=%%a

REM Try to push database schema
echo Setting up database tables...
call npm run db:push
if %errorlevel% neq 0 (
    echo.
    echo WARNING: Database connection failed!
    echo Please make sure:
    echo 1. PostgreSQL is running
    echo 2. Database credentials in .env file are correct
    echo 3. Database 'silkroute' exists
    echo.
    echo You can create the database by running:
    echo   psql -U postgres -c "CREATE DATABASE silkroute;"
    echo.
    set /p continue="Continue anyway? (y/n): "
    if /i not "%continue%"=="y" (
        echo Exiting...
        pause
        exit /b 1
    )
)

echo.
echo ✓ Database setup complete
echo.

REM Start the application
echo Starting application server...
echo.
echo Application will be available at: http://localhost:5000
echo Default admin login:
echo   Email: admin@silkroute.com
echo   Password: admin123
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev