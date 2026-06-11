package com.scheduler.cpuscheduler.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Process {
    private String id;
    private int arrivalTime;
    private int burstTime;
    private int remainingBurstTime;
    private int waitingTime;
    private int turnaroundTime;
    private int completionTime;
    private int startTime;
    private double priorityScore;
    
    public Process(String id, int arrivalTime, int burstTime) {
        this.id = id;
        this.arrivalTime = arrivalTime;
        this.burstTime = burstTime;
        this.remainingBurstTime = burstTime;
        this.waitingTime = 0;
        this.turnaroundTime = 0;
        this.completionTime = 0;
        this.startTime = -1;
        this.priorityScore = 0.0;
    }
    
    public void calculateWaitingTime() {
        this.waitingTime = this.turnaroundTime - this.burstTime;
    }
    
    public void calculateTurnaroundTime() {
        this.turnaroundTime = this.completionTime - this.arrivalTime;
    }
    
    public void updatePriorityScore(int agingFactor) {
        this.priorityScore = this.remainingBurstTime - (this.waitingTime * agingFactor);
    }
    
    public void setPriorityScore(double score) {
        this.priorityScore = score;
    }
}
