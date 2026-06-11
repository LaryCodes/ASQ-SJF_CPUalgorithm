@echo off
echo ========================================
echo Starting CPU Scheduler Frontend (Next.js)
echo ========================================
echo.

cd frontend

echo Checking Node.js installation...
node --version
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo Checking npm installation...
npm --version
if errorlevel 1 (
    echo ERROR: npm is not installed
    pause
    exit /b 1
)

echo.
echo Installing dependencies...
call npm install

echo.
echo Starting Next.js development server...
echo Frontend will be available at: http://localhost:3000
echo.
echo For mobile access:
echo 1. Find your IP address using: ipconfig
echo 2. Access from mobile: http://YOUR_IP:3000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

pause
