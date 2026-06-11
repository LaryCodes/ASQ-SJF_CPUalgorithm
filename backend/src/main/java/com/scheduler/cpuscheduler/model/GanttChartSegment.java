package com.scheduler.cpuscheduler.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GanttChartSegment {
    private String processId;
    private int startTime;
    private int endTime;
    private int duration;
    
    public GanttChartSegment(String processId, int startTime, int endTime) {
        this.processId = processId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.duration = endTime - startTime;
    }
}
