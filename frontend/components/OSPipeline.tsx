'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Database, Play, CheckCircle2, ChevronRight } from 'lucide-react';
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

  const StageHeader = ({ label, icon, color, count }: { label: string; icon: React.ReactNode; color: string; count: number }) => (
    <div className="flex justify-between items-center mb-2">
      <h4 className="text-[10px] font-bold font-orbitron uppercase tracking-wider flex items-center gap-1.5" style={{ color }}>
        {icon} {label}
      </h4>
      <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded border" style={{
        color, borderColor: `${color}30`, background: `${color}08`
      }}>{count}</span>
    </div>
  );

  const ChipBadge = ({ p, small, done }: { p: Process; small?: boolean; done?: boolean }) => (
    <motion.div layoutId={`pipe-${p.id}`}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.7, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`flex items-center gap-1.5 rounded-md px-2 py-1 border transition-all ${
        done ? 'bg-slate-900/30 border-slate-800/40' : 'bg-slate-950/40 border-slate-800/30'
      }`}
    >
      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{
        background: done ? '#4a6858' : (colorMap[p.id] || '#475569'),
        boxShadow: done ? 'none' : `0 0 6px ${colorMap[p.id]}50`
      }} />
      <span className={`text-[10px] font-mono-tech font-bold ${done ? 'text-slate-600' : 'text-slate-300'}`}>{p.id}</span>
      {!done && !small && (
        <span className="text-[8px] text-slate-600 font-mono-tech">{p.remainingBurstTime ?? p.burstTime}</span>
      )}
    </motion.div>
  );

  return (
    <div className="w-full">
      {/* Pipeline flow arrow header */}
      <div className="flex items-center gap-1 mb-3 px-1">
        {['RAM', 'READY', 'CPU', 'DONE'].map((s, i) => (
          <React.Fragment key={s}>
            <span className={`text-[8px] font-orbitron tracking-wider ${
              i === 2 ? 'text-amber-400' : i === 3 ? 'text-orange-400/60' : 'text-emerald-400/60'
            }`}>{s}</span>
            {i < 3 && <ChevronRight className="w-3 h-3 text-slate-800" />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* Stage 1: RAM */}
        <div className="mb-card rounded-xl p-3 min-h-[140px] flex flex-col relative overflow-hidden">
          <StageHeader label="RAM" icon={<Database className="w-3.5 h-3.5" />} color="#0df276" count={ramProcesses.length} />
          <div className="flex-1 flex flex-wrap gap-1.5 items-start content-start">
            <AnimatePresence>
              {ramProcesses.map(p => <ChipBadge key={p.id} p={p} small />)}
            </AnimatePresence>
            {ramProcesses.length === 0 && <span className="text-[8px] text-slate-800 italic font-mono-tech w-full text-center py-4">Empty</span>}
          </div>
        </div>

        {/* Stage 2: Ready Queue */}
        <div className="mb-card rounded-xl p-3 min-h-[140px] flex flex-col relative overflow-hidden">
          <StageHeader label="Ready Queue" icon={<Play className="w-3.5 h-3.5" />} color="#0df276" count={readyQueue.length} />
          <div className="flex-1 flex flex-col gap-1 overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {readyQueue.map((p, i) => (
                <motion.div key={p.id} layoutId={`pipe-${p.id}`}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 10, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className="flex items-center justify-between bg-slate-950/30 border border-slate-800/30 rounded-md px-2 py-1"
                >
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{
                      background: colorMap[p.id], boxShadow: `0 0 6px ${colorMap[p.id]}50`
                    }} />
                    {i === 0 && <span className="text-[6px] px-1 py-px rounded font-orbitron bg-amber-500/15 text-amber-400 border border-amber-500/20">NEXT</span>}
                    <span className="text-[10px] font-bold font-mono-tech text-slate-300">{p.id}</span>
                  </div>
                  <span className="text-[8px] text-amber-400 font-mono-tech">{p.priorityScore?.toFixed(0) ?? '-'}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {readyQueue.length === 0 && <span className="text-[8px] text-slate-800 italic font-mono-tech w-full text-center py-4">Empty</span>}
          </div>
        </div>

        {/* Stage 3: CPU Core */}
        <div className="mb-card rounded-xl p-3 min-h-[140px] flex flex-col relative overflow-hidden">
          <StageHeader label="CPU Core" icon={<Cpu className="w-3.5 h-3.5" />} color="#ffc800" count={runningProcess ? 1 : 0} />
          <div className="flex-1 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {runningProcess ? (
                <motion.div key={runningProcess.id} layoutId={`pipe-${runningProcess.id}`}
                  initial={{ scale: 0.6, rotate: -5 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="flex flex-col items-center gap-2 w-full max-w-[120px]"
                >
                  {/* CPU Fan */}
                  <div className="relative w-14 h-14 rounded-full border border-amber-500/25 flex items-center justify-center bg-slate-950/60">
                    <svg className="w-9 h-9 text-amber-500/35 animate-fan" viewBox="0 0 100 100">
                      <path fill="currentColor" d="M50 10 A12 12 0 0 1 62 25 L50 50 Z" />
                      <path fill="currentColor" d="M90 50 A12 12 0 0 1 75 62 L50 50 Z" />
                      <path fill="currentColor" d="M50 90 A12 12 0 0 1 38 75 L50 50 Z" />
                      <path fill="currentColor" d="M10 50 A12 12 0 0 1 25 38 L50 50 Z" />
                    </svg>
                    <span className="absolute text-[11px] font-bold font-orbitron text-amber-400">{runningProcess.id}</span>
                  </div>
                  <div className="w-full">
                    <div className="flex justify-between text-[8px] font-mono-tech text-slate-500 mb-1">
                      <span>Remaining</span>
                      <span className="text-emerald-400 font-bold">{runningProcess.remainingBurstTime}ms</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-1 overflow-hidden">
                      <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500"
                        initial={{ width: '100%' }}
                        animate={{ width: `${((runningProcess.remainingBurstTime || 0) / runningProcess.burstTime) * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center">
                  <div className="w-8 h-8 rounded-full border border-dashed border-slate-800/60 flex items-center justify-center mx-auto mb-1 animate-spin" style={{ animationDuration: '12s' }}>
                    <Cpu className="w-3 h-3 text-slate-800" />
                  </div>
                  <span className="text-[8px] font-orbitron text-slate-800 tracking-widest">IDLE</span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Stage 4: Completed */}
        <div className="mb-card rounded-xl p-3 min-h-[140px] flex flex-col relative overflow-hidden">
          <StageHeader label="Completed" icon={<CheckCircle2 className="w-3.5 h-3.5" />} color="#ff5500" count={completedProcesses.length} />
          <div className="flex-1 flex flex-wrap gap-1.5 items-start content-start">
            <AnimatePresence>
              {completedProcesses.map(p => <ChipBadge key={p.id} p={p} done />)}
            </AnimatePresence>
            {completedProcesses.length === 0 && <span className="text-[8px] text-slate-800 italic font-mono-tech w-full text-center py-4">Pending</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
