# CPU Scheduler Backend - Java Spring Boot

RESTful API for CPU scheduling algorithms implementation.

## Tech Stack

- Java 17
- Spring Boot 3.2.0
- Maven
- Lombok

## Project Structure

```
src/main/java/com/scheduler/cpuscheduler/
├── controller/
│   └── SchedulerController.java    # REST API endpoints
├── service/
│   ├── TraditionalSJFService.java  # Traditional SJF implementation
│   ├── ASQSJFService.java          # Optimized ASQ-SJF implementation
│   └── SchedulerComparisonService.java  # Comparison logic
└── model/
    ├── Process.java                # Process model
    ├── GanttChartSegment.java     # Gantt chart data
    ├── SchedulingResult.java      # Algorithm results
    └── ComparisonResult.java      # Comparison data
```

## Running the Backend

```bash
# Clean and install dependencies
mvn clean install

# Run the application
mvn spring-boot:run

# Or build JAR and run
mvn package
java -jar target/cpu-scheduler-1.0.0.jar
```

Server runs on: `http://localhost:8080`

## API Endpoints

### 1. Health Check
```
GET /api/scheduler/health
```

### 2. Run Traditional SJF
```
POST /api/scheduler/traditional-sjf
Content-Type: application/json

Body:
[
  { "id": "P1", "arrivalTime": 0, "burstTime": 10 },
  { "id": "P2", "arrivalTime": 1, "burstTime": 4 }
]
```

### 3. Run Optimized ASQ-SJF
```
POST /api/scheduler/asq-sjf
Content-Type: application/json

Body: [same as above]
```

### 4. Compare Both Algorithms
```
POST /api/scheduler/compare
Content-Type: application/json

Body: [same as above]
```

## CORS Configuration

Backend is configured to accept requests from:
- `http://localhost:3000`
- `http://localhost:3001`

## Algorithm Implementation

### Traditional SJF (Non-Preemptive)
- Selects shortest job from ready queue
- Executes to completion without interruption
- No time quantum

### ASQ-SJF (Adaptive Smart Quantum)
- Dynamic time quantum: TQ = Average Burst Time / 2
- Priority scoring with aging factor
- Preemptive execution with intelligent switching
- Prevents starvation

## Testing

```bash
# Run tests
mvn test

# Run with coverage
mvn clean test jacoco:report
```

## Configuration

Edit `src/main/resources/application.properties`:

```properties
server.port=8080
logging.level.com.scheduler.cpuscheduler=DEBUG
```

## Dependencies

All managed by Maven - see `pom.xml`:
- spring-boot-starter-web
- spring-boot-starter-validation
- lombok
- spring-boot-starter-test
