package com.scheduler.cpuscheduler.service;

import com.scheduler.cpuscheduler.model.GanttChartSegment;
import com.scheduler.cpuscheduler.model.Process;
import com.scheduler.cpuscheduler.model.SchedulingResult;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class ASQSJFService {

    /**
     * Adaptive Smart Quantum Shortest Job First (ASQ-SJF) Algorithm
     * 
     * REDESIGNED VERSION - Optimized for performance
     * 
     * This algorithm combines:
     * - Shortest Job First: Prioritizes shorter jobs
     * - Adaptive Time Quantum: Calculated ONCE at start from original burst times
     * - Aging Factor: Processes waiting longer get higher priority
     * - Smart Preemption: Only preempt when beneficial
     * 
     * Priority Score = Remaining Burst Time - Waiting Time
     * Lower score = Higher priority
     */
    public SchedulingResult schedule(List<Process> inputProcesses) {
        List<Process> processes = deepCopyProcesses(inputProcesses);
        List<GanttChartSegment> ganttChart = new ArrayList<>();
        List<Process> readyQueue = new ArrayList<>();
        List<Process> completed = new ArrayList<>();
        
        int currentTime = 0;
        int totalProcesses = processes.size();
        
        // Calculate time quantum ONCE at the beginning using ORIGINAL burst times
        int timeQuantum = calculateDynamicTimeQuantum(processes);
        
        while (completed.size() < totalProcesses) {
            // Add all arrived processes to ready queue
            for (Process p : processes) {
                if (p.getArrivalTime() <= currentTime && 
                    !readyQueue.contains(p) && 
                    !completed.contains(p) &&
                    p.getRemainingBurstTime() > 0) {
                    readyQueue.add(p);
                }
            }
            
            if (readyQueue.isEmpty()) {
                // No process available, jump to next arrival
                currentTime = processes.stream()
                    .filter(p -> !completed.contains(p))
                    .mapToInt(Process::getArrivalTime)
                    .min()
                    .orElse(currentTime + 1);
                continue;
            }
            
            // Update priority scores for all processes in ready queue
            for (Process p : readyQueue) {
                // Calculate actual waiting time
                int timeSinceArrival = currentTime - p.getArrivalTime();
                int timeExecuted = p.getBurstTime() - p.getRemainingBurstTime();
                int actualWaitingTime = timeSinceArrival - timeExecuted;
                
                // Priority = Remaining Burst - Waiting Time (aging factor built-in)
                // Lower score = higher priority
                p.setPriorityScore(p.getRemainingBurstTime() - actualWaitingTime);
            }
            
            // Sort by priority score (lower is better = higher priority)
            readyQueue.sort(Comparator.comparingDouble(Process::getPriorityScore)
                .thenComparingInt(Process::getRemainingBurstTime)
                .thenComparingInt(Process::getArrivalTime));
            
            // Execute the highest priority process (lowest score)
            Process currentProcess = readyQueue.get(0);
            
            if (currentProcess.getStartTime() == -1) {
                currentProcess.setStartTime(currentTime);
            }
            
            int executionTime;
            
            // Smart execution decision:
            // 1. If remaining burst <= TQ, execute completely (avoid unnecessary preemption)
            // 2. Otherwise, execute for TQ
            if (currentProcess.getRemainingBurstTime() <= timeQuantum) {
                // Execute completely
                executionTime = currentProcess.getRemainingBurstTime();
                currentProcess.setRemainingBurstTime(0);
                
                // Add to Gantt chart
                ganttChart.add(new GanttChartSegment(
                    currentProcess.getId(),
                    currentTime,
                    currentTime + executionTime
                ));
                
                currentTime += executionTime;
                currentProcess.setCompletionTime(currentTime);
                currentProcess.calculateTurnaroundTime();
                currentProcess.calculateWaitingTime();
                
                readyQueue.remove(currentProcess);
                completed.add(currentProcess);
            } else {
                // Execute for time quantum
                executionTime = timeQuantum;
                currentProcess.setRemainingBurstTime(
                    currentProcess.getRemainingBurstTime() - timeQuantum
                );
                
                // Add to Gantt chart
                ganttChart.add(new GanttChartSegment(
                    currentProcess.getId(),
                    currentTime,
                    currentTime + executionTime
                ));
                
                currentTime += executionTime;
                
                // Keep in queue for re-evaluation
                // Don't remove - let priority re-calculation determine next execution
            }
        }
        
        // Calculate averages
        double avgWaitingTime = completed.stream()
            .mapToInt(Process::getWaitingTime)
            .average()
            .orElse(0.0);
        
        double avgTurnaroundTime = completed.stream()
            .mapToInt(Process::getTurnaroundTime)
            .average()
            .orElse(0.0);
        
        int totalTurnaroundTime = completed.stream()
            .mapToInt(Process::getTurnaroundTime)
            .sum();
        
        return new SchedulingResult(
            completed,
            ganttChart,
            avgWaitingTime,
            avgTurnaroundTime,
            totalTurnaroundTime,
            "Optimized ASQ-SJF",
            timeQuantum
        );
    }
    
    /**
     * Calculate dynamic time quantum ONCE at start
     * TQ = Average Burst Time / 2
     * Uses ORIGINAL burst times only
     */
    private int calculateDynamicTimeQuantum(List<Process> processes) {
        if (processes.isEmpty()) {
            return 2; // Default minimum
        }
        
        // Use ORIGINAL burst times for TQ calculation
        double avgBurstTime = processes.stream()
            .mapToInt(Process::getBurstTime)
            .average()
            .orElse(4.0);
        
        // TQ = Average / 2, rounded up
        int tq = (int) Math.ceil(avgBurstTime / 2.0);
        
        // Ensure minimum TQ of 2 to reduce excessive context switching
        return Math.max(2, tq);
    }
    
    private List<Process> deepCopyProcesses(List<Process> original) {
        List<Process> copy = new ArrayList<>();
        for (Process p : original) {
            copy.add(new Process(
                p.getId(),
                p.getArrivalTime(),
                p.getBurstTime()
            ));
        }
        return copy;
    }
}
