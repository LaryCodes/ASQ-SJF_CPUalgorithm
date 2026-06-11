package com.scheduler.cpuscheduler.controller;

import com.scheduler.cpuscheduler.model.ComparisonResult;
import com.scheduler.cpuscheduler.model.Process;
import com.scheduler.cpuscheduler.model.SchedulingResult;
import com.scheduler.cpuscheduler.service.ASQSJFService;
import com.scheduler.cpuscheduler.service.SchedulerComparisonService;
import com.scheduler.cpuscheduler.service.TraditionalSJFService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scheduler")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class SchedulerController {

    @Autowired
    private TraditionalSJFService traditionalSJFService;
    
    @Autowired
    private ASQSJFService asqsjfService;
    
    @Autowired
    private SchedulerComparisonService comparisonService;
    
    /**
     * Execute Traditional SJF algorithm
     */
    @PostMapping("/traditional-sjf")
    public ResponseEntity<SchedulingResult> runTraditionalSJF(@Valid @RequestBody List<Process> processes) {
        if (processes == null || processes.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        SchedulingResult result = traditionalSJFService.schedule(processes);
        return ResponseEntity.ok(result);
    }
    
    /**
     * Execute Optimized ASQ-SJF algorithm
     */
    @PostMapping("/asq-sjf")
    public ResponseEntity<SchedulingResult> runASQSJF(@Valid @RequestBody List<Process> processes) {
        if (processes == null || processes.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        SchedulingResult result = asqsjfService.schedule(processes);
        return ResponseEntity.ok(result);
    }
    
    /**
     * Compare both algorithms
     */
    @PostMapping("/compare")
    public ResponseEntity<ComparisonResult> compareAlgorithms(@Valid @RequestBody List<Process> processes) {
        if (processes == null || processes.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        ComparisonResult result = comparisonService.compareAlgorithms(processes);
        return ResponseEntity.ok(result);
    }
    
    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("CPU Scheduler API is running");
    }
}
