package com.scheduler.cpuscheduler.service;

import com.scheduler.cpuscheduler.model.ComparisonResult;
import com.scheduler.cpuscheduler.model.Process;
import com.scheduler.cpuscheduler.model.SchedulingResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SchedulerComparisonService {

    @Autowired
    private TraditionalSJFService traditionalSJFService;
    
    @Autowired
    private ASQSJFService asqsjfService;
    
    /**
     * Compare both scheduling algorithms and return comprehensive results
     */
    public ComparisonResult compareAlgorithms(List<Process> processes) {
        // Run both algorithms
        SchedulingResult traditionalResult = traditionalSJFService.schedule(processes);
        SchedulingResult optimizedResult = asqsjfService.schedule(processes);
        
        // Calculate improvements
        double waitingTimeImprovement = 
            traditionalResult.getAverageWaitingTime() - optimizedResult.getAverageWaitingTime();
        
        double turnaroundTimeImprovement = 
            traditionalResult.getTotalTurnaroundTime() - optimizedResult.getTotalTurnaroundTime();
        
        // Determine better algorithm
        String betterAlgorithm;
        if (optimizedResult.getAverageWaitingTime() < traditionalResult.getAverageWaitingTime() &&
            optimizedResult.getTotalTurnaroundTime() < traditionalResult.getTotalTurnaroundTime()) {
            betterAlgorithm = "ASQ-SJF (Optimized)";
        } else if (optimizedResult.getAverageWaitingTime() > traditionalResult.getAverageWaitingTime() &&
                   optimizedResult.getTotalTurnaroundTime() > traditionalResult.getTotalTurnaroundTime()) {
            betterAlgorithm = "Traditional SJF";
        } else {
            betterAlgorithm = "Mixed Results";
        }
        
        return new ComparisonResult(
            traditionalResult,
            optimizedResult,
            waitingTimeImprovement,
            turnaroundTimeImprovement,
            betterAlgorithm
        );
    }
}
