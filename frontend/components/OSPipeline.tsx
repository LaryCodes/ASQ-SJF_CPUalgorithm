'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Database, Play, CheckCircle2 } from 'lucide-react';
import { Process } from '@/types';

interface OSPipelineProps {
  ramProcesses: Process[];
  readyQueue: Process[];
  runningProcess: Process | null;
  completedProcesses: Process[];
  colorMap: Record<string, string>;
  currentTime: number;
}

export default function OSPipeline({
  ramProcesses, readyQueue, runningProcess, completedProcesses, colorMap, currentTime,
}: OSPipelineProps) {

  const StageHeader = ({ num, label, icon, color, active }: { num: number; label: string; icon: React.ReactNode; color: string; active?: boolean }) => (
    <div className="mb-3">
      <div className="flex justify-between items-center">
        <h4 className="text-xs font-bold font-orbitron uppercase tracking-wider flex items-center gap-1.5" style={{ color }}>
          {icon} {label}
        </h4>
        <div className="flex items-center gap-1">
          <span className="w-[5px] h-[5px] rounded-full" style={{
            background: active ? color : '#1e293b',
            boxShadow: active ? `0 0 6px ${color}` : 'none',
            animation: active ? 'pulse 2s infinite' : 'none'
          }} />
          <span className="text-[9px] font-orbitron text-slate-600">S{num}</span>
        </div>
      </div>
      <div className="neon-line-emerald mt-1.5 opacity-30" />
    </div>
  );

  return (
    <div className="w-full space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        {/* Stage 1: RAM */}
        <div className="mb-card rounded-xl p-4 min-h-[200px] flex flex-col relative overflow-hidden">
          <StageHeader num={1} label="System RAM" icon={<Database className="w-4 h-4" />} color="#0df276" active={ramProcesses.length > 0} />
          <p className="text-[9px] text-slate-600 font-mono-tech mb-3">Unarrived memory blocks</p>
          <div className="flex-1 flex flex-wrap gap-2 items-start content-start">
            <AnimatePresence>
              {ramProcesses.map((p) => (
                <motion.div key={p.id} layoutId={`chip-${p.id}`}
                  initial={{ scale: 0.7, opacity: 0, rotateX: 30 }}
                  animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                  className="chip-slot rounded-lg px-2.5 py-2 flex flex-col items-center min-w-[65px] relative"
                >
                  <div className="absolute top-0 left-0 w-[3px] h-full rounded-l-lg" style={{ background: colorMap[p.id] }} />
                  <span className="text-[10px] font-bold font-mono-tech text-slate-300">{p.id}</span>
                  <span className="text-[8px] text-slate-500 font-mono-tech">A:{p.arrivalTime} B:{p.burstTime}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {ramProcesses.length === 0 && (
              <span className="text-[9px] text-slate-700 italic font-mono-tech w-full text-center py-6">Cache Empty</span>
            )}
          </div>
        </div>

        {/* Stage 2: Ready Queue */}
        <div className="mb-card rounded-xl p-4 min-h-[200px] flex flex-col relative overflow-hidden">
          <StageHeader num={2} label="Ready Queue" icon={<Play className="w-4 h-4" />} color="#0df276" active={readyQueue.length > 0} />
          <p className="text-[9px] text-slate-600 font-mono-tech mb-3">Sorted by adaptive priority</p>
          <div className="flex-1 flex flex-col gap-2 overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {readyQueue.map((p, i) => (
                <motion.div key={p.id} layoutId={`chip-${p.id}`}
                  initial={{ scale: 0.8, opacity: 0, x: -15 }}
                  animate={{ scale: 1, opacity: 1, x: 0 }}
                  exit={{ scale: 0.8, opacity: 0, x: 15 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  className="chip-slot rounded-lg px-3 py-2 flex items-center justify-between relative"
                >
                  <div className="absolute top-0 left-0 w-[3px] h-full rounded-l-lg" style={{ background: colorMap[p.id] }} />
                  <div className="flex items-center gap-2 ml-2">
                    {i === 0 && <span className="text-[7px] px-1 py-px rounded font-orbitron bg-amber-500/15 text-amber-400 border border-amber-500/25">NEXT</span>}
                    <span className="text-[10px] font-bold font-mono-tech text-slate-300">{p.id}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[8px] font-mono-tech">
                    <span className="text-slate-500">Rem: <strong className="text-slate-300">{p.remainingBurstTime}</strong></span>
                    <span className="text-amber-400 font-bold">Score: {p.priorityScore !== undefined ? p.priorityScore.toFixed(1) : '-'}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {readyQueue.length === 0 && (
              <span className="text-[9px] text-slate-700 italic font-mono-tech w-full text-center py-6">No Processes Ready</span>
            )}
          </div>
        </div>

        {/* Stage 3: CPU Core */}
        <div className="mb-card rounded-xl p-4 min-h-[200px] flex flex-col relative overflow-hidden" style={{ borderBottomColor: 'rgba(255, 200, 0, 0.4)' }}>
          <StageHeader num={3} label="CPU Core" icon={<Cpu className="w-4 h-4" />} color="#ffc800" active={!!runningProcess} />
          <p className="text-[9px] text-slate-600 font-mono-tech mb-3">ASQ-SJF Executor</p>
          <div className="flex-1 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {runningProcess ? (
                <motion.div key={runningProcess.id} layoutId={`chip-${runningProcess.id}`}
                  initial={{ scale: 0.6, rotate: -8 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="flex flex-col items-center gap-3 w-full max-w-[140px]"
                >
                  {/* Rotating fan */}
                  <div className="relative w-16 h-16 rounded-full border border-amber-500/20 flex items-center justify-center bg-slate-950/60">
                    <svg className="w-11 h-11 text-amber-500/30 animate-fan" viewBox="0 0 100 100">
                      <path fill="currentColor" d="M50 10 A12 12 0 0 1 62 25 L50 50 Z" />
                      <path fill="currentColor" d="M90 50 A12 12 0 0 1 75 62 L50 50 Z" />
                      <path fill="currentColor" d="M50 90 A12 12 0 0 1 38 75 L50 50 Z" />
                      <path fill="currentColor" d="M10 50 A12 12 0 0 1 25 38 L50 50 Z" />
                    </svg>
                    <span className="absolute text-xs font-bold font-orbitron text-amber-400">{runningProcess.id}</span>
                  </div>
                  <div className="text-center w-full">
                    <span className="text-[10px] text-emerald-400 font-mono-tech font-semibold block">
                      Remaining: {runningProcess.remainingBurstTime} ms
                    </span>
                    <div className="mt-1 w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                      <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500"
                        initial={{ width: '100%' }}
                        animate={{ width: `${((runningProcess.remainingBurstTime || 0) / runningProcess.burstTime) * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-4">
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-slate-800 flex items-center justify-center mx-auto mb-2 animate-spin" style={{ animationDuration: '10s' }}>
                    <Cpu className="w-4 h-4 text-slate-800" />
                  </div>
                  <span className="text-[9px] font-orbitron text-slate-700 uppercase tracking-widest">IDLE</span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Stage 4: Completed */}
        <div className="mb-card rounded-xl p-4 min-h-[200px] flex flex-col relative overflow-hidden" style={{ borderBottomColor: 'rgba(255, 85, 0, 0.35)' }}>
          <StageHeader num={4} label="Finished" icon={<CheckCircle2 className="w-4 h-4" />} color="#ff5500" active={completedProcesses.length > 0} />
          <p className="text-[9px] text-slate-600 font-mono-tech mb-3">Completed execution cycles</p>
          <div className="flex-1 flex flex-wrap gap-2 items-start content-start">
            <AnimatePresence>
              {completedProcesses.map((p) => (
                <motion.div key={p.id} layoutId={`chip-${p.id}`}
                  initial={{ scale: 0.7, opacity: 0, rotateZ: -10 }}
                  animate={{ scale: 1, opacity: 1, rotateZ: 0 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 18 }}
                  className="rounded-lg bg-slate-900/40 border border-slate-800/50 px-2.5 py-1.5 flex flex-col items-center min-w-[60px] relative"
                >
                  <span className="text-[10px] font-bold font-mono-tech text-slate-500">{p.id}</span>
                  <span className="text-[8px] text-emerald-500 font-mono-tech">Done ✓</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {completedProcesses.length === 0 && (
              <span className="text-[9px] text-slate-700 italic font-mono-tech w-full text-center py-6">Awaiting Results</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
