package com.scheduler.cpuscheduler.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SchedulingResult {
    private List<Process> processes;
    private List<GanttChartSegment> ganttChart;
    private double averageWaitingTime;
    private double averageTurnaroundTime;
    private int totalTurnaroundTime;
    private String algorithmName;
    private Integer timeQuantum;
}
