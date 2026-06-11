# CPU Scheduler: ASQ-SJF vs Traditional SJF

A comprehensive Operating System scheduling simulator comparing **Traditional Shortest Job First (SJF)** with the **Adaptive Smart Quantum Shortest Job First (ASQ-SJF)** algorithm.

## 🚀 Features

- **Dual Algorithm Implementation**: Traditional SJF and optimized ASQ-SJF
- **Visual Gantt Charts**: Interactive visualization of process execution
- **Real-time Comparison**: Side-by-side performance metrics
- **Responsive PWA**: Works on desktop and mobile devices
- **RESTful API**: Java Spring Boot backend with Maven
- **Modern Frontend**: Next.js 14 with TypeScript and Tailwind CSS

## 📊 ASQ-SJF Algorithm

The **Adaptive Smart Quantum Shortest Job First** algorithm combines:

1. **Shortest Job First Priority**: Shorter jobs get preference
2. **Adaptive Time Quantum**: Dynamic TQ = Average Burst Time / 2
3. **Aging Factor**: Prevents starvation with priority scoring
4. **Smart Scheduling**: Processes waiting longer gain priority

### Priority Formula
```
Priority Score = Remaining Burst Time - (Waiting Time × Aging Factor)
```

## 🏗️ Architecture

```
cpu-scheduler-project/
├── backend/                 # Java Spring Boot (Maven)
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/scheduler/cpuscheduler/
│   │       │       ├── controller/
│   │       │       ├── service/
│   │       │       └── model/
│   │       └── resources/
│   └── pom.xml
├── frontend/               # Next.js 14 with TypeScript
│   ├── app/
│   ├── components/
│   ├── types/
│   ├── utils/
│   └── package.json
└── README.md
```

## 🔧 Prerequisites

- **Java 17+** (for backend)
- **Maven 3.6+** (for backend)
- **Node.js 18+** (for frontend)
- **npm or yarn** (for frontend)

## 📦 Installation & Setup

### Backend Setup (Java Spring Boot)

```bash
# Navigate to backend directory
cd backend

# Install dependencies and run
mvn clean install
mvn spring-boot:run
```

Backend will run on: `http://localhost:8080`

### Frontend Setup (Next.js)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will run on: `http://localhost:3000`

## 🌐 API Endpoints

### Base URL: `http://localhost:8080/api/scheduler`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/traditional-sjf` | Run Traditional SJF |
| POST | `/asq-sjf` | Run Optimized ASQ-SJF |
| POST | `/compare` | Compare both algorithms |

### Request Body Example
```json
[
  { "id": "P1", "arrivalTime": 0, "burstTime": 10 },
  { "id": "P2", "arrivalTime": 1, "burstTime": 4 },
  { "id": "P3", "arrivalTime": 2, "burstTime": 2 },
  { "id": "P4", "arrivalTime": 3, "burstTime": 6 },
  { "id": "P5", "arrivalTime": 4, "burstTime": 8 }
]
```

## 📱 PWA Features

The application is a Progressive Web App that can be:
- Installed on mobile devices
- Used offline (after first load)
- Shared via port forwarding to mobile devices

### Access on Mobile
1. Start the frontend server
2. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
3. Access from mobile: `http://YOUR_IP:3000`
4. Add to home screen for PWA experience

## 📈 Performance Metrics

The system calculates and compares:

- **Average Waiting Time (AWT)**
- **Average Turnaround Time (ATT)**
- **Total Turnaround Time**
- **Completion Times per Process**

## 🎯 Example Results

### Example 1: 5 Processes

| Process | Arrival | Burst |
|---------|---------|-------|
| P1 | 0 | 10 |
| P2 | 1 | 4 |
| P3 | 2 | 2 |
| P4 | 3 | 6 |
| P5 | 4 | 8 |

**Results:**
- Traditional SJF: AWT = 10.0, Total TAT = 80
- Optimized ASQ-SJF: AWT = 8.8, Total TAT = 74
- **Improvement**: 1.2 reduction in AWT, 6 units in TAT

## 🛠️ Technologies Used

### Backend
- Java 17
- Spring Boot 3.2.0
- Maven
- Lombok

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Recharts (for visualizations)
- Axios (for API calls)
- next-pwa (for PWA support)

## 📝 Testing

### Test the Backend
```bash
# From backend directory
mvn test
```

### Test the API
```bash
# Health check
curl http://localhost:8080/api/scheduler/health

# Compare algorithms
curl -X POST http://localhost:8080/api/scheduler/compare \
  -H "Content-Type: application/json" \
  -d '[{"id":"P1","arrivalTime":0,"burstTime":10}]'
```

## 🎨 Screenshots

The application includes:
- Process input table with add/remove functionality
- Gantt chart visualization for both algorithms
- Performance comparison charts
- Detailed metrics tables
- Responsive mobile design

## 🤝 Contributing

This is an academic project demonstrating:
- CPU scheduling algorithms
- Full-stack development with Java & Next.js
- RESTful API design
- PWA implementation

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

CPU Scheduler Project - OS Course Assignment

## 🔗 References

- Operating System Concepts (Silberschatz, Galvin, Gagne)
- Process Scheduling Algorithms Research
- Spring Boot Documentation
- Next.js Documentation
