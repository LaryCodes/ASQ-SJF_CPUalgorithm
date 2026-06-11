@echo off
echo ========================================
echo Starting CPU Scheduler Backend (Java Spring Boot)
echo ========================================
echo.

cd backend

echo Checking Maven installation...
mvn --version
if errorlevel 1 (
    echo ERROR: Maven is not installed or not in PATH
    echo Please install Maven from: https://maven.apache.org/download.cgi
    pause
    exit /b 1
)

echo.
echo Checking Java installation...
java --version
if errorlevel 1 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install Java 17 or higher
    pause
    exit /b 1
)

echo.
echo Installing dependencies...
call mvn clean install -DskipTests

echo.
echo Starting Spring Boot application...
echo Backend will be available at: http://localhost:8080
echo Press Ctrl+C to stop the server
echo.

call mvn spring-boot:run

pause
