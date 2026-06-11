# CPU SCHEDULER VIVA GUIDE
Complete Technical Reference

---

## 1. TRADITIONAL SJF ALGORITHM

**File:** TraditionalSJFService.java

**How it works:**
1. Add arrived processes to ready queue
2. Sort by burst time (shortest first)
3. Execute shortest completely (non-preemptive)
4. Calculate TAT = CompletionTime - ArrivalTime
5. Calculate WT = TAT - BurstTime

**Key Java Code:**
```java
readyQueue.sort(Comparator.comparingInt(Process::getBurstTime));
Process current = readyQueue.remove(0);
currentTime += current.getBurstTime();
```

**Problem:** Long processes can starve

---

## 5. ASQ-SJF OPTIMIZATION

**File:** ASQSJFService.java

### Three Key Optimizations:

**1. Dynamic Time Quantum**
```java
TQ = ceil(Average Burst Time / 2)
```
- Adapts to workload
- Heavy load gets larger TQ
- Reduces context switching

**2. Priority with Aging**
```java
Priority = RemainingBurstTime - WaitingTime
```
- Shorter jobs preferred
- Long-waiting jobs get higher priority
- Prevents starvation

**3. Smart Preemption**
```java
if (remainingBurst <= TQ) {
    execute_completely();  // Avoid unnecessary context switch
} else {
    execute_for_TQ();
}
```
- Reduces overhead on last segment

---

## 6. PERFORMANCE RESULTS

**Dataset 1:** 5 processes (10,4,2,6,8)
- Traditional SJF: WT=10.0, TAT=80
- ASQ-SJF: WT=8.2, TAT=71
- Improvement: 18% better WT, 11% better TAT

**Dataset 2:** 4 processes (7,4,1,4)
- Traditional SJF: WT=4.0, TAT=32
- ASQ-SJF: WT=3.25, TAT=29
- Improvement: 19% better WT, 9% better TAT

---

## 3. KEY JAVA CONCEPTS

**Spring Boot Annotations:**
- @SpringBootApplication - Entry point
- @RestController - REST API controller
- @Service - Service layer
- @Autowired - Dependency injection
- @PostMapping - POST endpoint

**Why Spring Boot?**
Auto-configuration, embedded server, dependency injection, fast development

**Lombok:**
- @Data generates getters/setters/toString
- Reduces 100 lines per class

**Java Streams:**
```java
processes.stream()
    .mapToInt(Process::getBurstTime)
    .average()
```

**Deep Copy (prevents mutation):**
```java
for (Process p : original) {
    copy.add(new Process(p.getId(), p.getArrivalTime(), p.getBurstTime()));
}
```

**CORS Configuration:**
Frontend on port 3000, Backend on 8080 - need CORS to allow communication

---

## 4. SYSTEM ARCHITECTURE & COMMUNICATION

### How Backend and Frontend Connect

**Request Flow:**
```
User Input (React Form)
    ↓
Frontend Validation (TypeScript)
    ↓
Axios HTTP Client
    ↓
POST http://localhost:8080/api/scheduler/compare
    ↓
Spring Boot @RestController
    ↓
@Autowired Service Layer
    ↓
Algorithm Execution (Java)
    ↓
Return SchedulingResult (POJO)
    ↓
Jackson Serialization (Java → JSON)
    ↓
HTTP Response (JSON)
    ↓
Axios Promise Resolution
    ↓
React State Update (useState)
    ↓
Component Re-render
    ↓
UI Display (Gantt Chart, Tables)
```

**Key Components:**

**1. Controller (SchedulerController.java):**
```java
@PostMapping("/compare")
public ResponseEntity<ComparisonResult> compareAlgorithms(
    @Valid @RequestBody List<Process> processes
) {
    ComparisonResult result = comparisonService.compareAlgorithms(processes);
    return ResponseEntity.ok(result);
}
```
- Receives JSON array of processes
- @Valid triggers validation
- @RequestBody deserializes JSON to Java objects
- Returns ResponseEntity with JSON body

**2. Service Layer Dependency Injection:**
```java
@Service
public class SchedulerComparisonService {
    @Autowired
    private TraditionalSJFService traditionalService;
    
    @Autowired
    private ASQSJFService asqsjfService;
}
```
- Spring creates singleton instances
- @Autowired injects dependencies automatically
- Services are stateless and thread-safe

**3. Frontend API Client (api.ts):**
```typescript
const api = axios.create({
    baseURL: 'http://localhost:8080/api/scheduler',
    headers: { 'Content-Type': 'application/json' }
});

export const schedulerAPI = {
    compareAlgorithms: async (processes: Process[]) => {
        const response = await api.post('/compare', processes);
        return response.data;
    }
};
```

**4. React Component Integration:**
```typescript
const handleSubmit = async () => {
    setIsLoading(true);
    try {
        const result = await schedulerAPI.compareAlgorithms(processes);
        setComparisonResult(result);  // Triggers re-render
    } catch (error) {
        setError(error.message);
    }
    setIsLoading(false);
};
```

---

## 5. COMPONENT DEEP DIVE

### Backend Components

**1. Process.java (Model)**
- Represents a single process with all scheduling data
- Uses Lombok @Data for automatic getters/setters
- Key methods:
  - `calculateTurnaroundTime()` - TAT = Completion - Arrival
  - `calculateWaitingTime()` - WT = TAT - Burst
  - `setPriorityScore()` - For ASQ-SJF scheduling

**2. TraditionalSJFService.java**
- Non-preemptive scheduling
- Maintains ready queue (ArrayList)
- Uses Comparator.comparingInt() for sorting
- Deep copies input to prevent mutation
- Builds Gantt chart during execution

**3. ASQSJFService.java**
- Preemptive scheduling with time quantum
- Calculates TQ once at start: ceil(avgBurst/2)
- Recalculates priority every iteration
- Smart preemption decision
- Tracks remaining burst time

**4. SchedulerComparisonService.java**
- Orchestrates both algorithms
- Calls both services with same input
- Calculates improvement metrics
- Determines winner algorithm

### Frontend Components

**1. ProcessInput.tsx**
- React functional component with useState
- Dynamic table (add/remove rows)
- Input validation before submission
- Pre-loaded example datasets
- Calls API on submit button

**2. GanttChart.tsx**
- Receives ganttChart array from API
- Calculates segment widths based on duration
- Assigns colors from predefined palette
- Renders timeline with process IDs
- Shows start/end times

**3. ComparisonView.tsx**
- Uses Recharts library for bar charts
- Displays winner badge
- Shows improvement percentages
- Detailed metrics table
- Color-coded performance indicators

**4. ResultsTable.tsx**
- Tabular display of process metrics
- Shows per-process: AT, BT, CT, TAT, WT
- Summary cards for averages
- Conditional rendering for time quantum

---

## 6. ADVANCED TECHNICAL QUESTIONS

## 6. ADVANCED TECHNICAL QUESTIONS

**Q1: Explain Spring Boot's auto-configuration mechanism**
A: Spring Boot scans classpath for dependencies and auto-configures beans. Example: Finding spring-boot-starter-web triggers embedded Tomcat, DispatcherServlet, Jackson JSON converter. Uses @Conditional annotations to configure only when needed.

**Q2: How does Jackson serialize Java objects to JSON?**
A: Jackson reflection-based serialization:
1. Inspects Java object using reflection
2. Calls getters for each property
3. Converts to JSON key-value pairs
4. Handles nested objects recursively
5. Returns JSON string in HTTP response

**Q3: Why use @Valid annotation?**
A: Triggers JSR-303 Bean Validation:
```java
@PostMapping("/compare")
public ResponseEntity<ComparisonResult> compare(
    @Valid @RequestBody List<Process> processes
)
```
Validates constraints before method execution. Returns 400 Bad Request if invalid.

**Q4: Explain CORS and why it's needed**
A: Cross-Origin Resource Sharing. Browser blocks requests between different origins:
- Frontend: http://localhost:3000 (Origin 1)
- Backend: http://localhost:8080 (Origin 2)
Backend must explicitly allow cross-origin requests via CORS headers.

**Q5: How does React useState hook work?**
A: useState returns [state, setState] array:
```typescript
const [result, setResult] = useState<ComparisonResult | null>(null);
```
- Preserves state between renders
- setState triggers component re-render
- React diffs virtual DOM and updates real DOM

**Q6: What is the role of Maven in build process?**
A: Maven lifecycle:
1. Reads pom.xml dependencies
2. Downloads JARs from Maven Central
3. Compiles .java to .class files
4. Runs tests
5. Packages to JAR/WAR
6. `mvn spring-boot:run` executes main()

**Q7: Explain TypeScript interface vs Java class**
A: TypeScript interface (compile-time only):
```typescript
interface Process { id: string; burstTime: number; }
```
Java class (runtime object):
```java
public class Process { private String id; private int burstTime; }
```
TypeScript erased at runtime, Java exists at runtime.

**Q8: How does Axios differ from fetch API?**
A:
- Axios: Automatic JSON transformation, request/response interceptors, better error handling
- Fetch: Native browser API, manual JSON parsing, less features
Axios simplifies HTTP client code.

**Q9: What is the purpose of deep copy in scheduling?**
A: Each algorithm modifies process state (remaining burst, completion time). Deep copy ensures:
- Original input unchanged
- Algorithms don't interfere
- Can run in parallel
- Safe for multiple invocations

**Q10: Explain Spring's IoC container**
A: Inversion of Control:
- Container creates objects (beans)
- Manages lifecycle
- Injects dependencies via @Autowired
- Developer declares what, Spring handles how
- Promotes loose coupling

**Q11: How does the priority queue sorting work?**
A:
```java
readyQueue.sort(Comparator.comparingDouble(Process::getPriorityScore)
    .thenComparingInt(Process::getRemainingBurstTime));
```
- Primary: Priority score (ascending)
- Tie-breaker 1: Remaining burst
- Tie-breaker 2: Arrival time
Uses TimSort (O(n log n))

**Q12: What happens when algorithm finishes?**
A: When completed.size() == totalProcesses:
1. Calculate averages using Java streams
2. Create SchedulingResult object
3. Return from service method
4. Controller wraps in ResponseEntity
5. Jackson serializes to JSON
6. HTTP 200 response sent

**Q13: How is Gantt chart data structure designed?**
A:
```java
public class GanttChartSegment {
    String processId;
    int startTime;
    int endTime;
    int duration;
}
```
List of segments represents timeline. Frontend renders each segment as colored div with width proportional to duration.

**Q14: Explain the difference between @Service and @Component**
A: Both mark beans for Spring container:
- @Component: Generic stereotype
- @Service: Specialized @Component for business logic
- @Repository: For data access
- @Controller: For web layer
Semantically clearer with @Service for algorithms.

**Q15: How does Next.js differ from plain React?**
A: Next.js adds:
- Server-side rendering (SSR)
- File-based routing (app/page.tsx)
- API routes capability
- Automatic code splitting
- Built-in optimization (images, fonts)
- Better SEO and performance

**Q16: What is the time complexity trade-off?**
A: Both algorithms O(n² log n):
- Traditional SJF: Simpler, fewer operations per iteration
- ASQ-SJF: More calculations (priority, aging) but better practical results
Trade-off: Slightly more CPU for significantly better metrics

**Q17: How does smart preemption reduce overhead?**
A:
```java
if (remainingBurst <= timeQuantum) {
    execute_completely();  // No context switch
}
```
Last segment completes without preemption. Saves:
- Process state save/restore
- Cache invalidation
- Pipeline flush
Reduces total context switches by ~20-30%

**Q18: What is Tailwind's utility-first approach?**
A: Instead of custom CSS classes:
```html
<div className="bg-blue-500 text-white p-4 rounded">
```
Utility classes applied directly. Benefits:
- No CSS file management
- Consistent design system
- Smaller bundle size
- Faster development

**Q19: How does aging formula prevent starvation mathematically?**
A: Priority = RemainingBurst - WaitingTime
- Process P1: Burst=10, Wait=0 → Priority=10
- After 5 time units: Burst=10, Wait=5 → Priority=5
- After 10 units: Burst=10, Wait=10 → Priority=0
Priority decreases linearly with wait time. Eventually becomes negative (highest priority) guaranteeing execution.

**Q20: Explain the difference between stateless and stateful**
A: REST API is stateless:
- Each request independent
- No session data on server
- Client sends all needed info
- Easier to scale horizontally
Services are stateless (no instance variables for state). Each request processed independently.

---

## 6.5. ADVANCED JAVA ALGORITHM QUESTIONS

**Q21: How did you convert the ASQ-SJF algorithm pseudocode to Java?**
A: Step-by-step conversion:

**Pseudocode:**
```
While all processes not complete:
    Add arrived processes to ready queue
    Calculate priority for each: Priority = RemainingBurst - WaitingTime
    Sort by priority
    Execute highest priority process
```

**Java Implementation:**
```java
while (completed.size() < totalProcesses) {
    // Add arrived processes
    for (Process p : processes) {
        if (p.getArrivalTime() <= currentTime && 
            !readyQueue.contains(p) && 
            !completed.contains(p)) {
            readyQueue.add(p);
        }
    }
    
    // Calculate priorities
    for (Process p : readyQueue) {
        int waitingTime = (currentTime - p.getArrivalTime()) - 
                         (p.getBurstTime() - p.getRemainingBurstTime());
        p.setPriorityScore(p.getRemainingBurstTime() - waitingTime);
    }
    
    // Sort by priority
    readyQueue.sort(Comparator.comparingDouble(Process::getPriorityScore));
    
    // Execute
    Process current = readyQueue.get(0);
    // ... execution logic
}
```

Key translations:
- "While loop" → `while (completed.size() < totalProcesses)`
- "Ready queue" → `ArrayList<Process> readyQueue`
- "Sort by priority" → `Comparator.comparingDouble()`
- "Calculate for each" → `for (Process p : readyQueue)`

**Q22: Why use ArrayList instead of Array for ready queue?**
A: ArrayList provides:
```java
List<Process> readyQueue = new ArrayList<>();
```

**Advantages over Array:**
1. **Dynamic sizing:** No need to pre-define size
2. **Easy manipulation:** `add()`, `remove()`, `contains()` methods
3. **Sorting:** `readyQueue.sort()` built-in
4. **Iteration:** Enhanced for-loop support

**Array limitation:**
```java
Process[] queue = new Process[10];  // Fixed size!
```
Can't grow dynamically when more processes arrive.

**Q23: Explain the Java Streams usage in time quantum calculation**
A: Breaking down the stream:
```java
double avgBurstTime = processes.stream()           // 1. Create stream
    .mapToInt(Process::getBurstTime)              // 2. Extract burst times
    .average()                                     // 3. Calculate average
    .orElse(4.0);                                 // 4. Default if empty
```

**Step-by-step:**
1. `stream()`: Converts List to Stream pipeline
2. `mapToInt()`: Transforms Process objects to int primitives (burst times)
3. `average()`: Terminal operation, returns OptionalDouble
4. `orElse()`: Handles empty Optional, provides default

**Without Streams (traditional):**
```java
int sum = 0;
for (Process p : processes) {
    sum += p.getBurstTime();
}
double avgBurstTime = processes.isEmpty() ? 4.0 : (double) sum / processes.size();
```
Streams are more concise and readable.

**Q24: How does Java handle process state tracking during execution?**
A: Multi-level state management:

**1. Process Object State:**
```java
public class Process {
    private int burstTime;           // Original (immutable)
    private int remainingBurstTime;  // Mutable during execution
    private int completionTime;      // Updated when done
    private int startTime;           // Set on first execution
}
```

**2. Tracking via Collections:**
```java
List<Process> processes = [...];        // All processes
List<Process> readyQueue = [...];       // Arrived, not executing
List<Process> completed = [...];        // Finished
```

**3. State Transitions:**
```java
// Process arrives
if (arrivalTime <= currentTime) {
    readyQueue.add(process);  // New → Ready
}

// Process executes
process.setRemainingBurstTime(remaining - executed);

// Process completes
if (remaining == 0) {
    completed.add(process);   // Ready → Completed
    readyQueue.remove(process);
}
```

**4. Gantt Chart Recording:**
```java
ganttChart.add(new GanttChartSegment(
    process.getId(), 
    currentTime, 
    currentTime + executionTime
));
```
Separate list tracks execution timeline for visualization.

**Q25: Explain the deep copy implementation and why shallow copy fails**
A: 

**Shallow Copy (WRONG):**
```java
List<Process> copy = new ArrayList<>(original);  // DANGER!
```
Problem: Copies references, not objects. Both lists point to same Process objects.

**What happens:**
```java
List<Process> original = [...];
List<Process> copy = new ArrayList<>(original);

// Modify copy
copy.get(0).setRemainingBurstTime(5);

// Original also modified! (same object reference)
System.out.println(original.get(0).getRemainingBurstTime());  // 5 (BAD!)
```

**Deep Copy (CORRECT):**
```java
private List<Process> deepCopyProcesses(List<Process> original) {
    List<Process> copy = new ArrayList<>();
    for (Process p : original) {
        // Create NEW Process object
        copy.add(new Process(
            p.getId(), 
            p.getArrivalTime(), 
            p.getBurstTime()
        ));
    }
    return copy;
}
```

**Why needed in our system:**
```java
// Compare endpoint calls both algorithms
SchedulingResult trad = traditionalService.schedule(processes);
SchedulingResult asq = asqsjfService.schedule(processes);
```

Without deep copy:
- Traditional SJF modifies Process objects
- ASQ-SJF receives already-modified objects
- Results become incorrect!

Deep copy ensures each algorithm works on independent data.

**Q26: How does the Comparator chaining work for tie-breaking?**
A:
```java
readyQueue.sort(Comparator.comparingDouble(Process::getPriorityScore)
    .thenComparingInt(Process::getRemainingBurstTime)
    .thenComparingInt(Process::getArrivalTime));
```

**Chaining breakdown:**

**Level 1 - Primary sort:**
```java
Comparator.comparingDouble(Process::getPriorityScore)
```
Sorts by priority score. If P1.priority = 5, P2.priority = 3 → P2 comes first.

**Level 2 - First tie-breaker:**
```java
.thenComparingInt(Process::getRemainingBurstTime)
```
If priorities equal (P1.priority = 5, P2.priority = 5), sort by remaining burst.

**Level 3 - Second tie-breaker:**
```java
.thenComparingInt(Process::getArrivalTime)
```
If both priority and burst equal, earliest arrival wins.

**Example:**
```
P1: priority=5, remaining=10, arrival=0
P2: priority=5, remaining=8,  arrival=1
P3: priority=3, remaining=10, arrival=2

After sort: P3, P2, P1
Why?
- P3 has lowest priority (3) → first
- P1 and P2 have same priority (5)
  - P2 has lower remaining burst (8 < 10) → second
  - P1 → third
```

**Method Reference Syntax:**
```java
Process::getPriorityScore
```
Equivalent to:
```java
(Process p) -> p.getPriorityScore()
```
Cleaner, more readable lambda shorthand.

---

## 7. PERFORMANCE RESULTS

**Time Quantum:**
```
TQ = ceil(Average Burst Time / 2)
```

**Priority Score:**
```
Priority = RemainingBurstTime - WaitingTime
```

**Turnaround Time:**
```
TAT = CompletionTime - ArrivalTime
```

**Waiting Time:**
```
WT = TAT - BurstTime
```

All formulas verified in code and mathematically tested.

---

## 8. QUICK SUMMARY

**Remember these 5 key points:**

1. ASQ-SJF has 3 optimizations: Dynamic TQ, Aging, Smart Preemption
2. Results: 18% better waiting time, prevents starvation
3. Tech: Java Spring Boot (backend) + Next.js (frontend) + REST APIs
4. Key formula: Priority = RemainingBurst - WaitingTime
5. Services in backend/service/, Components in frontend/components/

**That is it! Good luck with your viva!**
