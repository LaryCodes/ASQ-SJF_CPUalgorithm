'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Shield, Zap, Info, Hash } from 'lucide-react';
import { Process } from '@/types';

interface DashboardPanelsProps {
  runningProcess: Process | null;
  readyQueue: Process[];
  currentTime: number;
  timeQuantum: number;
  averageBurstTime: number;
  totalProcessesCount: number;
  algorithmName: string;
}

export default function DashboardPanels({
  runningProcess, readyQueue, currentTime, timeQuantum, averageBurstTime, totalProcessesCount, algorithmName,
}: DashboardPanelsProps) {

  const isCpuActive = runningProcess !== null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

      {/* 1. CPU Engine Monitor */}
      <div className="mb-card rounded-xl p-6 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(13,242,118,0.03),transparent)] pointer-events-none" />

        <div className="flex justify-between items-center z-10 relative">
          <h3 className="text-xs font-bold font-orbitron text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <Cpu className={`w-4 h-4 ${isCpuActive ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} /> Engine Monitor
          </h3>
          <span className={`px-2 py-0.5 rounded text-[8px] font-orbitron border ${
            isCpuActive
              ? 'bg-emerald-950/30 text-emerald-300 border-emerald-500/25 shadow-glow-emerald'
              : 'bg-slate-950/60 text-slate-600 border-slate-800'
          }`}>
            {isCpuActive ? 'PROCESSING' : 'STANDBY'}
          </span>
        </div>

        {/* Chip visualizer */}
        <div className="my-6 flex flex-col items-center justify-center relative z-10">
          <div className={`absolute w-32 h-32 rounded-2xl border border-dashed transition-all duration-700 ${
            isCpuActive ? 'border-emerald-500/20 rotate-45 scale-105' : 'border-slate-900 rotate-0 scale-100'
          }`} />
          <div className={`absolute w-28 h-28 rounded-2xl border transition-all duration-700 ${
            isCpuActive ? 'border-amber-500/15 -rotate-45 scale-110' : 'border-slate-950 rotate-0 scale-100'
          }`} />

          <div className={`w-24 h-24 rounded-xl bg-slate-950/80 border-2 flex flex-col items-center justify-center z-10 transition-all duration-500 shadow-xl ${
            isCpuActive ? 'border-emerald-400/60 shadow-[0_0_20px_rgba(13,242,118,0.15)]' : 'border-slate-900'
          }`}>
            <span className="text-[7px] font-orbitron tracking-widest text-slate-600 uppercase">CORE 0</span>
            {isCpuActive ? (
              <span className="text-lg font-bold font-orbitron text-emerald-300 animate-pulse my-1">{runningProcess?.id}</span>
            ) : (
              <span className="text-sm font-bold font-orbitron text-slate-700 my-1">IDLE</span>
            )}
            <span className="text-[7px] font-orbitron tracking-widest text-amber-500/70">
              {algorithmName.includes('ASQ') ? 'ASQ-SJF' : 'TRAD-SJF'}
            </span>
          </div>
          {isCpuActive && (
            <span className="mt-2 text-[9px] font-mono-tech text-emerald-400/70">Rem: {runningProcess?.remainingBurstTime}ms</span>
          )}
        </div>

        <div className="border-t border-slate-900/60 pt-3 grid grid-cols-2 gap-2 text-xs font-mono-tech z-10 relative">
          <div>
            <span className="text-slate-600 block text-[8px] uppercase tracking-wider font-orbitron">CLOCK</span>
            <span className="text-slate-300 font-semibold font-orbitron flex items-center gap-1">
              <Hash className="w-3 h-3 text-slate-600" /> {currentTime}
            </span>
          </div>
          <div>
            <span className="text-slate-600 block text-[8px] uppercase tracking-wider font-orbitron">UTIL</span>
            <span className={`font-semibold font-orbitron ${isCpuActive ? 'text-emerald-400' : 'text-slate-600'}`}>
              {isCpuActive ? '100%' : '0%'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Aging Engine */}
      <div className="mb-card rounded-xl p-6 flex flex-col justify-between relative">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold font-orbitron text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <Shield className="w-4 h-4" /> Aging Engine
          </h3>
          <span className="text-[8px] font-orbitron text-slate-600 uppercase">STARVATION GUARD</span>
        </div>

        <div className="my-4 flex-1 overflow-y-auto max-h-[140px] pr-1 space-y-1.5">
          {readyQueue.length > 0 ? readyQueue.map((p) => {
            const waitBonus = currentTime - p.arrivalTime - (p.burstTime - (p.remainingBurstTime || 0));
            return (
              <div key={p.id} className="flex justify-between items-center bg-slate-950/40 border border-slate-900/60 rounded-lg p-2 text-xs font-mono-tech">
                <div className="flex items-center space-x-1.5">
                  <span className="w-[5px] h-[5px] rounded-full bg-emerald-400 shadow-[0_0_4px_#0df276]" />
                  <span className="font-bold text-slate-300">{p.id}</span>
                </div>
                <div className="flex items-center space-x-3 text-[9px]">
                  <span className="text-slate-500">Wait: <strong className="text-slate-300">{waitBonus}</strong></span>
                  <span className="text-amber-400 font-semibold">Score: {p.priorityScore?.toFixed(0) ?? '-'}</span>
                </div>
              </div>
            );
          }) : (
            <div className="h-full flex items-center justify-center py-8">
              <p className="text-[9px] text-slate-700 italic font-mono-tech">No waiting threads</p>
            </div>
          )}
        </div>

        <div className="border-t border-slate-900/60 pt-3 text-[9px] text-slate-500 font-mono-tech leading-relaxed flex items-start gap-1">
          <Info className="w-3.5 h-3.5 text-emerald-500/60 flex-shrink-0 mt-0.5" />
          <span>{algorithmName.includes('ASQ') ? 'Score reduces as wait grows, preventing starvation.' : 'Traditional SJF has no aging; long jobs risk starvation.'}</span>
        </div>
      </div>

      {/* 3. Dynamic Quantum */}
      <div className="mb-card rounded-xl p-6 flex flex-col justify-between relative" style={{ borderBottomColor: 'rgba(255, 200, 0, 0.35)' }}>
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold font-orbitron text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
            <Zap className="w-4 h-4 animate-pulse" /> Dynamic Quantum
          </h3>
          <span className="text-[8px] font-orbitron text-slate-600 uppercase">COPROCESSOR</span>
        </div>

        <div className="my-4 flex-1 flex flex-col justify-center space-y-4">
          <div className="flex justify-around items-center text-center">
            <div>
              <span className="text-[8px] text-slate-600 block uppercase tracking-wider font-orbitron">AVG BURST</span>
              <span className="text-lg font-bold font-orbitron text-slate-200">{averageBurstTime.toFixed(2)}</span>
            </div>
            <div className="text-slate-700 font-orbitron text-lg">/ 2 =</div>
            <div>
              <span className="text-[8px] text-emerald-400/70 block uppercase tracking-wider font-orbitron">TQ</span>
              <span className="text-2xl font-bold font-orbitron text-emerald-400 animate-pulse-glow">{timeQuantum}</span>
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-lg border border-slate-900/60 p-2.5 text-center">
            <span className="text-[8px] font-mono-tech text-slate-600 block uppercase tracking-widest mb-1">Formula</span>
            <code className="text-xs font-mono-tech text-amber-400">TQ = max(2, ceil(AvgBurst / 2))</code>
          </div>
        </div>

        <div className="border-t border-slate-900/60 pt-3 text-[9px] text-slate-500 font-mono-tech leading-relaxed flex items-start gap-1">
          <Info className="w-3.5 h-3.5 text-amber-500/60 flex-shrink-0 mt-0.5" />
          <span>{algorithmName.includes('ASQ') ? 'Quantum computed once from initial data. Prevents context-switch overhead.' : 'Traditional SJF is non-preemptive; TQ bypassed.'}</span>
        </div>
      </div>

    </div>
  );
}
