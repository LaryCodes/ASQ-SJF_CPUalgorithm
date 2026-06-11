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
  const active = runningProcess !== null;
  const isASQ = algorithmName.includes('ASQ');

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

      {/* 1. CPU Monitor */}
      <div className="mb-card rounded-xl p-4 flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(13,242,118,0.03),transparent)] pointer-events-none" />
        <div className="flex justify-between items-center z-10 relative mb-3">
          <h3 className="text-[10px] font-bold font-orbitron text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className={`w-3.5 h-3.5 ${active ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} /> Monitor
          </h3>
          <span className={`px-1.5 py-0.5 rounded text-[7px] font-orbitron border ${
            active ? 'bg-emerald-950/30 text-emerald-300 border-emerald-500/20' : 'bg-slate-950/60 text-slate-700 border-slate-800'
          }`}>{active ? 'ACTIVE' : 'IDLE'}</span>
        </div>

        <div className="flex-1 flex items-center justify-center relative z-10 my-2">
          <div className={`w-16 h-16 rounded-lg bg-slate-950/60 border-2 flex flex-col items-center justify-center transition-all duration-500 ${
            active ? 'border-emerald-400/50 shadow-[0_0_20px_rgba(13,242,118,0.12)]' : 'border-slate-900'
          }`}>
            <span className="text-[6px] font-orbitron text-slate-700">CORE 0</span>
            {active ? (
              <motion.span key={runningProcess?.id} initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                className="text-sm font-bold font-orbitron text-emerald-300">{runningProcess?.id}</motion.span>
            ) : (
              <span className="text-xs font-bold font-orbitron text-slate-800">—</span>
            )}
            <span className="text-[6px] font-orbitron text-amber-500/60">{isASQ ? 'ASQ' : 'SJF'}</span>
          </div>
        </div>

        <div className="border-t border-slate-900/50 pt-2 grid grid-cols-2 gap-2 text-xs font-mono-tech z-10 relative">
          <div>
            <span className="text-slate-700 block text-[7px] font-orbitron">CLOCK</span>
            <span className="text-slate-400 font-orbitron text-[11px]">{currentTime}</span>
          </div>
          <div>
            <span className="text-slate-700 block text-[7px] font-orbitron">UTIL</span>
            <span className={`font-orbitron text-[11px] ${active ? 'text-emerald-400' : 'text-slate-700'}`}>{active ? '100%' : '0%'}</span>
          </div>
        </div>
      </div>

      {/* 2. Aging Engine */}
      <div className="mb-card rounded-xl p-4 flex flex-col relative">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-[10px] font-bold font-orbitron text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" /> Aging
          </h3>
          <span className="text-[7px] font-orbitron text-slate-700">STARVATION GUARD</span>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[110px] space-y-1">
          {readyQueue.length > 0 ? readyQueue.map((p) => {
            const waitBonus = currentTime - p.arrivalTime - (p.burstTime - (p.remainingBurstTime || 0));
            return (
              <div key={p.id} className="flex justify-between items-center bg-slate-950/30 border border-slate-900/40 rounded px-2 py-1 text-[10px] font-mono-tech">
                <div className="flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-emerald-400 shadow-[0_0_4px_#0df276]" />
                  <span className="text-slate-400 font-bold">{p.id}</span>
                </div>
                <div className="flex gap-2 text-[8px]">
                  <span className="text-slate-600">W:{waitBonus}</span>
                  <span className="text-amber-400 font-bold">{p.priorityScore?.toFixed(0) ?? '-'}</span>
                </div>
              </div>
            );
          }) : (
            <p className="text-[8px] text-slate-800 italic font-mono-tech text-center py-4">No waiting threads</p>
          )}
        </div>

        <div className="border-t border-slate-900/40 pt-2 mt-2 text-[8px] text-slate-600 font-mono-tech flex items-start gap-1">
          <Info className="w-3 h-3 text-emerald-500/50 flex-shrink-0 mt-0.5" />
          <span>{isASQ ? 'Score drops as wait grows.' : 'No aging in traditional SJF.'}</span>
        </div>
      </div>

      {/* 3. Dynamic Quantum */}
      <div className="mb-card rounded-xl p-4 flex flex-col relative">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-[10px] font-bold font-orbitron text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 animate-pulse" /> Quantum
          </h3>
          <span className="text-[7px] font-orbitron text-slate-700">DYNAMIC TQ</span>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-3 my-2">
          <div className="flex justify-around items-center text-center">
            <div>
              <span className="text-[7px] text-slate-700 block font-orbitron">AVG BURST</span>
              <span className="text-base font-bold font-orbitron text-slate-300">{averageBurstTime.toFixed(1)}</span>
            </div>
            <span className="text-slate-700 font-orbitron text-sm">÷2</span>
            <div>
              <span className="text-[7px] text-emerald-400/70 block font-orbitron">TQ</span>
              <span className="text-xl font-bold font-orbitron gradient-text animate-pulse-glow">{timeQuantum}</span>
            </div>
          </div>

          <div className="bg-slate-950/40 rounded-lg border border-slate-900/40 p-2 text-center">
            <code className="text-[10px] font-mono-tech text-amber-400/80">TQ = max(2, ⌈AvgBurst/2⌉)</code>
          </div>
        </div>

        <div className="border-t border-slate-900/40 pt-2 text-[8px] text-slate-600 font-mono-tech flex items-start gap-1">
          <Info className="w-3 h-3 text-amber-500/50 flex-shrink-0 mt-0.5" />
          <span>{isASQ ? 'Quantum prevents context-switch overhead.' : 'TQ bypassed in non-preemptive SJF.'}</span>
        </div>
      </div>
    </div>
  );
}
