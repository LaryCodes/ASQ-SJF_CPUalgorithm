export interface Process {
  id: string;
  arrivalTime: number;
  burstTime: number;
  remainingBurstTime?: number;
  waitingTime?: number;
  turnaroundTime?: number;
  completionTime?: number;
  startTime?: number;
  priorityScore?: number;
}

export interface GanttChartSegment {
  processId: string;
  startTime: number;
  endTime: number;
  duration: number;
}

export interface SchedulingResult {
  processes: Process[];
  ganttChart: GanttChartSegment[];
  averageWaitingTime: number;
  averageTurnaroundTime: number;
  totalTurnaroundTime: number;
  algorithmName: string;
  timeQuantum?: number;
}

export interface ComparisonResult {
  traditionalSJF: SchedulingResult;
  optimizedASQSJF: SchedulingResult;
  waitingTimeImprovement: number;
  turnaroundTimeImprovement: number;
  betterAlgorithm: string;
}
