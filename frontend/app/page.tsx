'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, SkipForward, SkipBack, RotateCcw,
  Tv, Minimize2, Check, AlertTriangle, ShieldCheck, Sparkles, Terminal
} from 'lucide-react';

import ProcessInput from '@/components/ProcessInput';
import ComparisonView from '@/components/ComparisonView';
import ResultsTable from '@/components/ResultsTable';
import GanttChart from '@/components/GanttChart';
import MotherboardBackground from '@/components/MotherboardBackground';
import ResearchExplanation from '@/components/ResearchExplanation';
import OSPipeline from '@/components/OSPipeline';
import DashboardPanels from '@/components/DashboardPanels';

import { schedulerAPI } from '@/utils/api';
import { Process, ComparisonResult, SchedulingResult, GanttChartSegment } from '@/types';

const COLORS = [
  '#0df276', '#ffc800', '#ff5500', '#10b981', '#ffd700',
  '#ff3b00', '#a3ff12', '#ff7700'
];

export default function Home() {
  const [originalProcesses, setOriginalProcesses] = useState<Process[]>([]);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Playback state variables
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(1);
  const [simAlg, setSimAlg] = useState<'asq-sjf' | 'traditional-sjf'>('asq-sjf');

  // Custom display/mode settings
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [isPoweringOn, setIsPoweringOn] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(1);

  // Create a persistent mapping of Process ID to a specific color
  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    const list = comparisonResult?.optimizedASQSJF?.processes || originalProcesses;
    list.forEach((p, idx) => {
      map[p.id] = COLORS[idx % COLORS.length];
    });
    return map;
  }, [comparisonResult, originalProcesses]);

  // Handle API submission and trigger simulation initialization sequences
  const handleProcessesSubmit = async (processes: Process[]) => {
    setIsLoading(true);
    setError(null);
    setComparisonResult(null);
    setCurrentTime(0);
    setIsPlaying(false);

    // Deep copy original processes to compare remaining fields later
    setOriginalProcesses(processes.map(p => ({ ...p })));

    try {
      const result = await schedulerAPI.compareAlgorithms(processes);
      setComparisonResult(result);

      // Cinematic Power-on sequence
      setIsPoweringOn(true);
      setTimeout(() => {
        setIsPoweringOn(false);
        setIsPlaying(true);
        setActiveStep(3); // Auto transition to Step 3 on successful run
      }, 1500);

    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Telemetry Link Failed. Ensure the Spring Boot CPU scheduling backend is running locally on port 8080.'
      );
      console.error('API Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Maximum timeline duration across algorithms
  const maxSimTime = useMemo(() => {
    if (!comparisonResult) return 0;
    const activeResult = simAlg === 'asq-sjf' ? comparisonResult.optimizedASQSJF : comparisonResult.traditionalSJF;
    if (!activeResult.ganttChart.length) return 0;
    return Math.max(...activeResult.ganttChart.map(s => s.endTime));
  }, [comparisonResult, simAlg]);

  // Simulation playback loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && comparisonResult) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= maxSimTime) {
            setIsPlaying(false);
            return maxSimTime;
          }
          return prev + 1;
        });
      }, 1000 / playSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playSpeed, maxSimTime, comparisonResult]);

  // Step-by-step state calculations based on Gantt Chart data
  const simState = useMemo(() => {
    if (!comparisonResult) {
      return {
        ramProcesses: [],
        readyQueue: [],
        runningProcess: null,
        completedProcesses: [],
        timeQuantum: 2,
        averageBurstTime: 4,
        totalProcessesCount: 0,
        algorithmName: ''
      };
    }

    const schedResult = simAlg === 'asq-sjf' ? comparisonResult.optimizedASQSJF : comparisonResult.traditionalSJF;
    const { ganttChart, processes, timeQuantum = 2 } = schedResult;

    // 1. RAM (Processes that have not arrived yet at tick `currentTime`)
    const ramProcesses = originalProcesses.filter(p => p.arrivalTime > currentTime);

    // 2. Completed (Processes completed at or before `currentTime`)
    const completedProcesses = processes.filter(p => p.completionTime !== undefined && p.completionTime <= currentTime);

    // 3. Running process: segment matching the current tick
    const activeSegment = ganttChart.find(seg => seg.startTime <= currentTime && currentTime < seg.endTime);

    let runningProcess: Process | null = null;
    if (activeSegment) {
      const procDetails = processes.find(p => p.id === activeSegment.processId);
      if (procDetails) {
        // Calculate remaining burst time based on time spent in this segment
        let executed = 0;
        ganttChart.forEach(seg => {
          if (seg.processId === activeSegment.processId) {
            if (seg.endTime <= currentTime) {
              executed += seg.duration;
            } else if (seg.startTime <= currentTime && currentTime < seg.endTime) {
              executed += (currentTime - seg.startTime);
            }
          }
        });
        const original = originalProcesses.find(o => o.id === activeSegment.processId)!;
        runningProcess = {
          ...procDetails,
          remainingBurstTime: Math.max(0, original.burstTime - executed)
        };
      }
    }

    // 4. Ready Queue: Arrived, not completed, and not currently inside the CPU Core
    const runningId = runningProcess ? runningProcess.id : null;
    let readyQueue = processes.filter(p => p.arrivalTime <= currentTime && p.completionTime !== undefined && p.completionTime > currentTime && p.id !== runningId);

    // Apply active remaining burst times and priority scores for queue elements
    readyQueue = readyQueue.map(p => {
      const original = originalProcesses.find(o => o.id === p.id)!;
      let executed = 0;
      ganttChart.forEach(seg => {
        if (seg.processId === p.id) {
          if (seg.endTime <= currentTime) {
            executed += seg.duration;
          } else if (seg.startTime <= currentTime && currentTime < seg.endTime) {
            executed += (currentTime - seg.startTime);
          }
        }
      });
      const remainingBurstTime = Math.max(0, original.burstTime - executed);

      const timeSinceArrival = currentTime - p.arrivalTime;
      const timeExecuted = original.burstTime - remainingBurstTime;
      const actualWaitingTime = timeSinceArrival - timeExecuted;
      const priorityScore = remainingBurstTime - actualWaitingTime;

      return {
        ...p,
        remainingBurstTime,
        priorityScore
      };
    });

    // Sort ready queue to show sorting order based on active scheduling rules
    if (simAlg === 'asq-sjf') {
      readyQueue.sort((a, b) => {
        if (a.priorityScore! !== b.priorityScore!) {
          return a.priorityScore! - b.priorityScore!;
        }
        if (a.remainingBurstTime! !== b.remainingBurstTime!) {
          return a.remainingBurstTime! - b.remainingBurstTime!;
        }
        return a.arrivalTime - b.arrivalTime;
      });
    } else {
      readyQueue.sort((a, b) => {
        if (a.burstTime !== b.burstTime) {
          return a.burstTime - b.burstTime;
        }
        return a.arrivalTime - b.arrivalTime;
      });
    }

    // Average burst time calculations for display
    const totalBurst = originalProcesses.reduce((acc, p) => acc + p.burstTime, 0);
    const averageBurstTime = originalProcesses.length ? totalBurst / originalProcesses.length : 0;

    return {
      ramProcesses,
      readyQueue,
      runningProcess,
      completedProcesses,
      timeQuantum,
      averageBurstTime,
      totalProcessesCount: originalProcesses.length,
      algorithmName: schedResult.algorithmName
    };
  }, [comparisonResult, currentTime, simAlg, originalProcesses]);

  return (
    <main className="min-h-screen relative text-slate-100 flex flex-col justify-between mesh-bg">

      {/* Animated Motherboard canvas */}
      <MotherboardBackground />

      {/* Header bar — true glassmorphism */}
      <header className="border-b border-emerald-900/15 sticky top-0 z-40 px-4 py-3.5" style={{
        background: 'rgba(3, 8, 5, 0.45)',
        backdropFilter: 'blur(24px) saturate(1.8)',
        WebkitBackdropFilter: 'blur(24px) saturate(1.8)',
        boxShadow: '0 4px 30px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)'
      }}>
        <div className="container mx-auto max-w-7xl flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-emerald-400 to-amber-500 flex items-center justify-center shadow-[0_0_18px_rgba(13,242,118,0.25)]">
              <span className="font-orbitron font-black text-slate-950 text-sm">ASQ</span>
            </div>
            <div>
              <h1 className="text-sm font-bold font-orbitron tracking-widest gradient-text uppercase">
                ASQ-SJF SCHEDULER ENGINE
              </h1>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className="led-dot animate-pulse" style={{ width: '5px', height: '5px' }} />
                <span className="text-[9px] font-mono-tech text-slate-500">SYSTEM: ONLINE</span>
                <span className="text-slate-700 text-[9px] font-mono-tech">//</span>
                <span className="text-[9px] font-mono-tech text-emerald-400/70">TELEMETRY SYNCED</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {comparisonResult && (
              <button
                onClick={() => setIsPresentationMode(!isPresentationMode)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-orbitron font-semibold transition-all border flex items-center gap-2 ${isPresentationMode
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30 shadow-glow-emerald'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-emerald-500/20'
                  }`}
              >
                <Tv className="w-4 h-4" />
                {isPresentationMode ? 'EXIT PRESENTATION' : 'PRESENTATION MODE'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="container mx-auto px-4 py-5 max-w-7xl flex-1 space-y-6">

        {/* Cinematic Powering On / Initialization Overlay */}
        <AnimatePresence>
          {isPoweringOn && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#020503]/95 z-50 flex flex-col items-center justify-center text-center backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                className="space-y-4 max-w-md p-6"
              >
                <div className="w-16 h-16 rounded-full border-2 border-t-emerald-400 border-r-transparent border-b-amber-500 border-l-transparent animate-spin mx-auto flex items-center justify-center">
                  <Terminal className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="font-orbitron font-bold text-lg text-slate-200 tracking-wider">
                  BOOTING SCHEDULING ENGINES
                </h3>
                <div className="text-[10px] font-mono-tech text-slate-500 space-y-1">
                  <div>[ <span className="text-emerald-400">OK</span> ] Allocating Virtual Memory Registers...</div>
                  <div>[ <span className="text-emerald-400">OK</span> ] Calibrating Time Quantum parameters...</div>
                  <div>[ <span className="text-amber-400">OK</span> ] Bootstrapping SJF & ASQ-SJF Core threads...</div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Futuristic Stepped Progress Indicator */}
        {!isPresentationMode && (
          <div className="w-full max-w-2xl mx-auto mb-8 px-4 relative z-20">
            <div className="relative flex items-center justify-between w-full">
              {/* Background line */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-slate-950 border-b border-slate-900" />
              {/* Active progress line */}
              <div 
                className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-500" 
                style={{ width: activeStep === 1 ? '0%' : activeStep === 2 ? '50%' : '100%' }}
              />

              {[
                { step: 1, label: 'Theory Lab', desc: 'ASQ-SJF Primer' },
                { step: 2, label: 'Configuration', desc: 'Process setup' },
                { step: 3, label: 'Simulation Core', desc: 'Realtime deck', disabled: !comparisonResult }
              ].map((s) => {
                const isActive = activeStep === s.step;
                const isCompleted = activeStep > s.step;
                const isDisabled = s.disabled;
                
                return (
                  <button
                    key={s.step}
                    disabled={isDisabled}
                    onClick={() => setActiveStep(s.step)}
                    className="relative flex flex-col items-center group focus:outline-none z-10"
                    title={isDisabled ? "Simulate a process configuration in Step 2 to unlock" : ""}
                  >
                    <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-orbitron text-[10px] font-bold transition-all duration-300 ${
                      isActive 
                        ? 'bg-slate-950 border-emerald-400 text-emerald-400 shadow-[0_0_12px_rgba(13,242,118,0.45)]'
                        : isCompleted
                          ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400'
                          : isDisabled
                            ? 'bg-slate-950 border-slate-900 text-slate-700 cursor-not-allowed'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}>
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.step}
                    </div>
                    <span className={`text-[9px] font-orbitron uppercase tracking-wider mt-2 font-bold transition-colors ${
                      isActive ? 'text-emerald-400' : isDisabled ? 'text-slate-700' : 'text-slate-400 group-hover:text-slate-200'
                    }`}>
                      {s.label}
                    </span>
                    <span className="text-[7px] font-mono-tech text-slate-600 hidden sm:block">
                      {s.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* normal flow: presentation vs wizard step display */}
        {isPresentationMode && comparisonResult ? (
          /* Presentation Mode overrides step controls & shows simulation core directly */
          <div className="space-y-5">
            {/* Simulator Control deck */}
            <div className="mb-card rounded-2xl p-4 relative overflow-hidden animated-border">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center space-x-3">
                  <span className="text-[10px] font-orbitron text-slate-500 uppercase tracking-wider block">
                    ACTIVE MONITOR PROTOCOL:
                  </span>
                  <div className="flex p-0.5 bg-slate-950/60 rounded-lg border border-slate-900">
                    <button
                      onClick={() => setSimAlg('asq-sjf')}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-orbitron font-bold tracking-wider transition-all ${simAlg === 'asq-sjf'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/25 shadow-glow-emerald'
                          : 'text-slate-500 hover:text-slate-300'
                        }`}
                    >
                      ASQ-SJF (OPTIMIZED)
                    </button>
                    <button
                      onClick={() => setSimAlg('traditional-sjf')}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-orbitron font-bold tracking-wider transition-all ${simAlg === 'traditional-sjf'
                          ? 'bg-amber-950/40 text-amber-400 border border-amber-500/25 shadow-glow-amber'
                          : 'text-slate-500 hover:text-slate-300'
                        }`}
                    >
                      TRADITIONAL SJF
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentTime(prev => Math.max(0, prev - 1)); }}
                    className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 transition-all"
                    title="Step Backward"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={`p-3 rounded-full border flex items-center justify-center transition-all shadow-lg ${isPlaying
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(13,242,118,0.3)]'
                        : 'bg-gradient-to-r from-emerald-400 to-amber-400 border-emerald-300 text-slate-950 shadow-[0_0_20px_rgba(13,242,118,0.25)]'
                      }`}
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 fill-current" />}
                  </button>

                  <button
                    onClick={() => { setIsPlaying(false); setCurrentTime(prev => Math.min(maxSimTime, prev + 1)); }}
                    className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 transition-all"
                    title="Step Forward"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => { setIsPlaying(false); setCurrentTime(0); }}
                    className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-amber-500/30 text-slate-400 hover:text-amber-400 transition-all"
                    title="Reset Simulation"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-orbitron text-slate-500 uppercase">SPEED:</span>
                  <div className="flex bg-slate-950/60 rounded-lg border border-slate-900 p-0.5">
                    {[0.5, 1, 2, 4].map(speed => (
                      <button
                        key={speed}
                        onClick={() => setPlaySpeed(speed)}
                        className={`px-2 py-1 text-[9px] font-mono-tech rounded transition-all ${playSpeed === speed
                            ? 'bg-slate-900 text-emerald-400 font-bold'
                            : 'text-slate-600 hover:text-slate-400'
                          }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center space-x-4">
                <span className="text-[9px] font-mono-tech text-slate-500">0ms</span>
                <input
                  type="range"
                  min="0"
                  max={maxSimTime}
                  value={currentTime}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCurrentTime(parseInt(e.target.value) || 0);
                  }}
                  className="flex-1 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-400 outline-none"
                  style={{
                    background: `linear-gradient(to right, #0df276 0%, #ffc800 ${(currentTime / maxSimTime) * 100}%, #0a1510 ${(currentTime / maxSimTime) * 100}%, #0a1510 100%)`
                  }}
                />
                <span className="text-[9px] font-mono-tech text-slate-400">{maxSimTime}ms</span>
              </div>
            </div>

            <OSPipeline
              ramProcesses={simState.ramProcesses}
              readyQueue={simState.readyQueue}
              runningProcess={simState.runningProcess}
              completedProcesses={simState.completedProcesses}
              colorMap={colorMap}
              currentTime={currentTime}
            />

            <DashboardPanels
              runningProcess={simState.runningProcess}
              readyQueue={simState.readyQueue}
              currentTime={currentTime}
              timeQuantum={simState.timeQuantum}
              averageBurstTime={simState.averageBurstTime}
              totalProcessesCount={simState.totalProcessesCount}
              algorithmName={simState.algorithmName}
            />

            <GanttChart
              traditionalSegments={comparisonResult.traditionalSJF.ganttChart}
              optimizedSegments={comparisonResult.optimizedASQSJF.ganttChart}
              colorMap={colorMap}
              currentTime={currentTime}
            />

            <ComparisonView comparison={comparisonResult} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ResultsTable
                processes={comparisonResult.traditionalSJF.processes}
                algorithmName={comparisonResult.traditionalSJF.algorithmName}
                averageWaitingTime={comparisonResult.traditionalSJF.averageWaitingTime}
                averageTurnaroundTime={comparisonResult.traditionalSJF.averageTurnaroundTime}
                totalTurnaroundTime={comparisonResult.traditionalSJF.totalTurnaroundTime}
                colorMap={colorMap}
              />
              <ResultsTable
                processes={comparisonResult.optimizedASQSJF.processes}
                algorithmName={comparisonResult.optimizedASQSJF.algorithmName}
                averageWaitingTime={comparisonResult.optimizedASQSJF.averageWaitingTime}
                averageTurnaroundTime={comparisonResult.optimizedASQSJF.averageTurnaroundTime}
                totalTurnaroundTime={comparisonResult.optimizedASQSJF.totalTurnaroundTime}
                timeQuantum={comparisonResult.optimizedASQSJF.timeQuantum}
                colorMap={colorMap}
              />
            </div>

            <ResearchExplanation />
          </div>
        ) : (
          /* Normal Stepped Flow mode */
          <div className="relative overflow-hidden min-h-[500px]">
            <AnimatePresence mode="wait">
              {activeStep === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: -25 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 25 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <ResearchExplanation />
                  <div className="flex justify-end pr-2">
                    <motion.button
                      whileHover={{ scale: 1.02, boxShadow: '0 0 15px rgba(16,185,129,0.2)' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveStep(2)}
                      className="px-6 py-3 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-400 font-orbitron font-bold text-xs flex items-center gap-2 transition-all"
                    >
                      PROCEED TO CONFIGURATION <SkipForward className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {activeStep === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: -25 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 25 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <ProcessInput onProcessesSubmit={handleProcessesSubmit} isLoading={isLoading} />
                  
                  {error && (
                    <div className="p-4 glass-panel rounded-xl flex items-start gap-3 border-l-4 border-l-amber-500">
                      <AlertTriangle className="text-amber-400 w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold font-orbitron text-amber-400 uppercase tracking-widest">
                          Link Interrupted
                        </h4>
                        <p className="text-xs text-slate-400 mt-1">{error}</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeStep === 3 && comparisonResult && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: -25 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 25 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  {/* Simulator Control deck */}
                  <div className="mb-card rounded-2xl p-4 relative overflow-hidden animated-border">
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                      <div className="flex items-center space-x-3">
                        <span className="text-[10px] font-orbitron text-slate-500 uppercase tracking-wider block">
                          ACTIVE MONITOR PROTOCOL:
                        </span>
                        <div className="flex p-0.5 bg-slate-950/60 rounded-lg border border-slate-900">
                          <button
                            onClick={() => setSimAlg('asq-sjf')}
                            className={`px-3 py-1.5 rounded-md text-[10px] font-orbitron font-bold tracking-wider transition-all ${simAlg === 'asq-sjf'
                                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/25 shadow-glow-emerald'
                                : 'text-slate-500 hover:text-slate-300'
                              }`}
                          >
                            ASQ-SJF (OPTIMIZED)
                          </button>
                          <button
                            onClick={() => setSimAlg('traditional-sjf')}
                            className={`px-3 py-1.5 rounded-md text-[10px] font-orbitron font-bold tracking-wider transition-all ${simAlg === 'traditional-sjf'
                                ? 'bg-amber-950/40 text-amber-400 border border-amber-500/25 shadow-glow-amber'
                                : 'text-slate-500 hover:text-slate-300'
                              }`}
                          >
                            TRADITIONAL SJF
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => { setIsPlaying(false); setCurrentTime(prev => Math.max(0, prev - 1)); }}
                          className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 transition-all"
                          title="Step Backward"
                        >
                          <SkipBack className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setIsPlaying(!isPlaying)}
                          className={`p-3 rounded-full border flex items-center justify-center transition-all shadow-lg ${isPlaying
                              ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(13,242,118,0.3)]'
                              : 'bg-gradient-to-r from-emerald-400 to-amber-400 border-emerald-300 text-slate-950 shadow-[0_0_20px_rgba(13,242,118,0.25)]'
                            }`}
                          title={isPlaying ? 'Pause' : 'Play'}
                        >
                          {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 fill-current" />}
                        </button>

                        <button
                          onClick={() => { setIsPlaying(false); setCurrentTime(prev => Math.min(maxSimTime, prev + 1)); }}
                          className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 transition-all"
                          title="Step Forward"
                        >
                          <SkipForward className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => { setIsPlaying(false); setCurrentTime(0); }}
                          className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-amber-500/30 text-slate-400 hover:text-amber-400 transition-all"
                          title="Reset Simulation"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-orbitron text-slate-500 uppercase">SPEED:</span>
                        <div className="flex bg-slate-950/60 rounded-lg border border-slate-900 p-0.5">
                          {[0.5, 1, 2, 4].map(speed => (
                            <button
                              key={speed}
                              onClick={() => setPlaySpeed(speed)}
                              className={`px-2 py-1 text-[9px] font-mono-tech rounded transition-all ${playSpeed === speed
                                  ? 'bg-slate-900 text-emerald-400 font-bold'
                                  : 'text-slate-600 hover:text-slate-400'
                                }`}
                            >
                              {speed}x
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center space-x-4">
                      <span className="text-[9px] font-mono-tech text-slate-500">0ms</span>
                      <input
                        type="range"
                        min="0"
                        max={maxSimTime}
                        value={currentTime}
                        onChange={(e) => {
                          setIsPlaying(false);
                          setCurrentTime(parseInt(e.target.value) || 0);
                        }}
                        className="flex-1 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-400 outline-none"
                        style={{
                          background: `linear-gradient(to right, #0df276 0%, #ffc800 ${(currentTime / maxSimTime) * 100}%, #0a1510 ${(currentTime / maxSimTime) * 100}%, #0a1510 100%)`
                        }}
                      />
                      <span className="text-[9px] font-mono-tech text-slate-400">{maxSimTime}ms</span>
                    </div>
                  </div>

                  <OSPipeline
                    ramProcesses={simState.ramProcesses}
                    readyQueue={simState.readyQueue}
                    runningProcess={simState.runningProcess}
                    completedProcesses={simState.completedProcesses}
                    colorMap={colorMap}
                    currentTime={currentTime}
                  />

                  <DashboardPanels
                    runningProcess={simState.runningProcess}
                    readyQueue={simState.readyQueue}
                    currentTime={currentTime}
                    timeQuantum={simState.timeQuantum}
                    averageBurstTime={simState.averageBurstTime}
                    totalProcessesCount={simState.totalProcessesCount}
                    algorithmName={simState.algorithmName}
                  />

                  <GanttChart
                    traditionalSegments={comparisonResult.traditionalSJF.ganttChart}
                    optimizedSegments={comparisonResult.optimizedASQSJF.ganttChart}
                    colorMap={colorMap}
                    currentTime={currentTime}
                  />

                  <ComparisonView comparison={comparisonResult} />

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ResultsTable
                      processes={comparisonResult.traditionalSJF.processes}
                      algorithmName={comparisonResult.traditionalSJF.algorithmName}
                      averageWaitingTime={comparisonResult.traditionalSJF.averageWaitingTime}
                      averageTurnaroundTime={comparisonResult.traditionalSJF.averageTurnaroundTime}
                      totalTurnaroundTime={comparisonResult.traditionalSJF.totalTurnaroundTime}
                      colorMap={colorMap}
                    />
                    <ResultsTable
                      processes={comparisonResult.optimizedASQSJF.processes}
                      algorithmName={comparisonResult.optimizedASQSJF.algorithmName}
                      averageWaitingTime={comparisonResult.optimizedASQSJF.averageWaitingTime}
                      averageTurnaroundTime={comparisonResult.optimizedASQSJF.averageTurnaroundTime}
                      totalTurnaroundTime={comparisonResult.optimizedASQSJF.totalTurnaroundTime}
                      timeQuantum={comparisonResult.optimizedASQSJF.timeQuantum}
                      colorMap={colorMap}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-emerald-900/15 py-6 text-center text-slate-600 text-xs" style={{
        background: 'rgba(3, 8, 5, 0.4)',
        backdropFilter: 'blur(20px) saturate(1.5)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.5)',
      }}>
        <div className="container mx-auto px-4 max-w-7xl flex flex-col sm:flex-row justify-between items-center gap-2 font-mono-tech">
          <p>© 2026 CPU Architecture Scheduling Simulation Lab. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="text-[10px] text-emerald-500/40 flex items-center gap-1 font-orbitron">
              <ShieldCheck className="w-3.5 h-3.5" /> SECURE CONSOLE PROTOCOL
            </span>
          </div>
        </div>
      </footer>

    </main>
  );
}
