package com.scheduler.cpuscheduler.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ComparisonResult {
    private SchedulingResult traditionalSJF;
    private SchedulingResult optimizedASQSJF;
    private double waitingTimeImprovement;
    private double turnaroundTimeImprovement;
    private String betterAlgorithm;
}
