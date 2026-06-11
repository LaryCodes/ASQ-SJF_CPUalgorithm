@echo off
echo ========================================
echo Starting CPU Scheduler Application
echo ========================================
echo.
echo This will start both backend and frontend servers
echo.

echo Starting Backend (Java Spring Boot) in new window...
start "CPU Scheduler Backend" cmd /k "cd /d %~dp0 & call start-backend.bat"

echo.
echo Waiting 10 seconds for backend to initialize...
timeout /t 10 /nobreak

echo.
echo Starting Frontend (Next.js) in new window...
start "CPU Scheduler Frontend" cmd /k "cd /d %~dp0 & call start-frontend.bat"

echo.
echo ========================================
echo Both servers are starting...
echo ========================================
echo.
echo Backend: http://localhost:8080
echo Frontend: http://localhost:3000
echo.
echo Check the opened windows for server status
echo.
pause
