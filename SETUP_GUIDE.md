# Setup Guide for CPU Scheduler Project

## Prerequisites Installation

### 1. Install Java 17 or Higher

**Windows:**
1. Download from [Oracle](https://www.oracle.com/java/technologies/downloads/) or [Adoptium](https://adoptium.net/)
2. Run the installer
3. Verify installation:
   ```cmd
   java --version
   ```

### 2. Install Maven

**Windows:**
1. Download from [Maven Official Site](https://maven.apache.org/download.cgi)
2. Extract to `C:\Program Files\Apache\maven`
3. Add to PATH:
   - Right-click "This PC" → Properties
   - Advanced system settings → Environment Variables
   - Add to Path: `C:\Program Files\Apache\maven\bin`
4. Verify:
   ```cmd
   mvn --version
   ```

**Alternative (Using Chocolatey):**
```cmd
choco install maven
```

### 3. Install Node.js

**Windows:**
1. Download from [nodejs.org](https://nodejs.org/) (LTS version)
2. Run the installer (includes npm)
3. Verify:
   ```cmd
   node --version
   npm --version
   ```

## Project Setup

### Quick Start (Recommended)

1. **Start Both Servers:**
   ```cmd
   start-all.bat
   ```
   This will open two command windows for backend and frontend.

2. **Access the Application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080

### Manual Setup

#### Backend Only:
```cmd
start-backend.bat
```

#### Frontend Only:
```cmd
start-frontend.bat
```

## First Time Setup

### Backend (Java Spring Boot)

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Wait for: "Started CpuSchedulerApplication"

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Wait for: "Ready in X seconds"

## Troubleshooting

### Backend Issues

**Problem:** Port 8080 already in use
```bash
# Find process using port 8080
netstat -ano | findstr :8080
# Kill the process (replace PID)
taskkill /F /PID <PID>
```

**Problem:** Maven not found
- Ensure Maven is in PATH
- Restart command prompt after installation

**Problem:** Java version mismatch
- Check: `java --version`
- Must be Java 17 or higher

### Frontend Issues

**Problem:** Port 3000 already in use
```bash
# Kill process on port 3000
npx kill-port 3000
```

**Problem:** Dependencies installation fails
```bash
# Clear cache and reinstall
cd frontend
rmdir /s /q node_modules
del package-lock.json
npm install
```

**Problem:** Cannot connect to backend
- Ensure backend is running on port 8080
- Check `.env.local` has correct API URL
- Verify CORS settings in backend

## Mobile Access (PWA)

### Setup for Mobile Testing:

1. **Find Your IP Address:**
   ```cmd
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., 192.168.1.100)

2. **Update Frontend Environment:**
   Edit `frontend\.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://YOUR_IP:8080
   ```

3. **Restart Frontend:**
   ```cmd
   cd frontend
   npm run dev
   ```

4. **Access from Mobile:**
   - Open browser on mobile
   - Navigate to: `http://YOUR_IP:3000`
   - Click "Add to Home Screen" for PWA

### Requirements for Mobile:
- Both devices on same WiFi network
- Firewall allows connections on ports 3000 and 8080

## Verification

### Test Backend API:

```cmd
curl http://localhost:8080/api/scheduler/health
```

Expected: "CPU Scheduler API is running"

### Test Frontend:
- Open http://localhost:3000
- You should see the CPU Scheduler interface

### Test Full Integration:
1. Enter process data in the frontend
2. Click "Calculate & Compare"
3. Verify results appear with Gantt charts

## Production Build

### Backend JAR:
```bash
cd backend
mvn clean package
java -jar target/cpu-scheduler-1.0.0.jar
```

### Frontend Production:
```bash
cd frontend
npm run build
npm start
```

## Port Configuration

Default ports can be changed:

### Backend (`backend/src/main/resources/application.properties`):
```properties
server.port=8080
```

### Frontend (`frontend/package.json`):
```json
"scripts": {
  "dev": "next dev -p 3001"
}
```

Remember to update CORS configuration in backend if ports change.

## Common Commands

### Backend:
- Clean: `mvn clean`
- Compile: `mvn compile`
- Test: `mvn test`
- Package: `mvn package`
- Run: `mvn spring-boot:run`

### Frontend:
- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build`
- Start: `npm start`
- Lint: `npm run lint`

## Support

For issues:
1. Check console logs in both terminals
2. Verify all prerequisites are installed
3. Ensure ports 3000 and 8080 are free
4. Review error messages in browser console (F12)

## Additional Notes

- Backend hot-reload: Use Spring DevTools (already included)
- Frontend hot-reload: Automatic with Next.js
- Database: Not required (in-memory processing)
- Environment: Development mode by default
