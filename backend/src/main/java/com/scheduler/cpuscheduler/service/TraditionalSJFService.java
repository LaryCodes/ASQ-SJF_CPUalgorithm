package com.scheduler.cpuscheduler.service;

import com.scheduler.cpuscheduler.model.GanttChartSegment;
import com.scheduler.cpuscheduler.model.Process;
import com.scheduler.cpuscheduler.model.SchedulingResult;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class TraditionalSJFService {

    /**
     * Traditional Shortest Job First (Non-Preemptive) Algorithm
     * Executes the shortest job first without interruption
     */
    public SchedulingResult schedule(List<Process> inputProcesses) {
        List<Process> processes = deepCopyProcesses(inputProcesses);
        List<GanttChartSegment> ganttChart = new ArrayList<>();
        List<Process> readyQueue = new ArrayList<>();
        List<Process> completed = new ArrayList<>();
        
        int currentTime = 0;
        int totalProcesses = processes.size();
        
        while (completed.size() < totalProcesses) {
            // Add all arrived processes to ready queue
            for (Process p : processes) {
                if (p.getArrivalTime() <= currentTime && 
                    !readyQueue.contains(p) && 
                    !completed.contains(p)) {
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
            
            // Sort by burst time (SJF criterion)
            readyQueue.sort(Comparator.comparingInt(Process::getBurstTime)
                .thenComparingInt(Process::getArrivalTime));
            
            // Execute the shortest job
            Process currentProcess = readyQueue.remove(0);
            
            if (currentProcess.getStartTime() == -1) {
                currentProcess.setStartTime(currentTime);
            }
            
            int startTime = currentTime;
            int endTime = currentTime + currentProcess.getBurstTime();
            
            // Add to Gantt chart
            ganttChart.add(new GanttChartSegment(
                currentProcess.getId(), 
                startTime, 
                endTime
            ));
            
            currentTime = endTime;
            currentProcess.setCompletionTime(currentTime);
            currentProcess.calculateTurnaroundTime();
            currentProcess.calculateWaitingTime();
            
            completed.add(currentProcess);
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
            "Traditional SJF",
            null
        );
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
