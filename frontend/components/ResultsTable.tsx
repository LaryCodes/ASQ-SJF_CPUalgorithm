'use client';

import React from 'react';
import { Process } from '@/types';
import { FileText } from 'lucide-react';

interface ResultsTableProps {
  processes: Process[];
  algorithmName: string;
  averageWaitingTime: number;
  averageTurnaroundTime: number;
  totalTurnaroundTime: number;
  timeQuantum?: number;
  colorMap: Record<string, string>;
}

export default function ResultsTable({
  processes, algorithmName, averageWaitingTime, averageTurnaroundTime, totalTurnaroundTime, timeQuantum, colorMap,
}: ResultsTableProps) {

  const isASQ = algorithmName.includes('ASQ');

  return (
    <div className="mb-card rounded-xl p-5 flex flex-col justify-between h-full relative overflow-hidden">
      {/* Top accent line */}
      <div className="absolute top-0 left-0 w-full h-[2px]" style={{
        background: isASQ
          ? 'linear-gradient(90deg, transparent, rgba(13, 242, 118, 0.4), transparent)'
          : 'linear-gradient(90deg, transparent, rgba(255, 200, 0, 0.4), transparent)'
      }} />

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold font-orbitron text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
            <FileText className={`w-4 h-4 ${isASQ ? 'text-emerald-400' : 'text-amber-400'}`} /> {algorithmName} Audit
          </h3>
          {timeQuantum && (
            <span className={`px-2 py-0.5 rounded font-orbitron text-[8px] border ${
              isASQ ? 'bg-emerald-950/30 text-emerald-300 border-emerald-500/20 shadow-glow-emerald' : 'bg-amber-950/30 text-amber-300 border-amber-500/20 shadow-glow-amber'
            }`}>
              TQ: {timeQuantum} ms
            </span>
          )}
        </div>

        <div className="overflow-x-auto border border-slate-900/40 rounded-lg">
          <table className="w-full text-xs font-mono-tech">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-900/60 text-slate-500 uppercase tracking-wider text-left">
                <th className="px-3 py-2 text-[8px] font-orbitron">Process</th>
                <th className="px-3 py-2 text-[8px] font-orbitron">Arrival</th>
                <th className="px-3 py-2 text-[8px] font-orbitron">Burst</th>
                <th className="px-3 py-2 text-[8px] font-orbitron">Completion</th>
                <th className="px-3 py-2 text-[8px] font-orbitron">Turnaround</th>
                <th className="px-3 py-2 text-[8px] font-orbitron">Waiting</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/30">
              {processes.map((process) => (
                <tr key={process.id} className="hover:bg-slate-900/20 transition-colors">
                  <td className="px-3 py-2.5 font-bold flex items-center gap-1.5 text-slate-200">
                    <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: colorMap[process.id] || '#475569' }} />
                    {process.id}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">{process.arrivalTime} ms</td>
                  <td className="px-3 py-2.5 text-slate-500">{process.burstTime} ms</td>
                  <td className="px-3 py-2.5 text-slate-400">{process.completionTime} ms</td>
                  <td className="px-3 py-2.5 text-amber-400/80">{process.turnaroundTime} ms</td>
                  <td className="px-3 py-2.5 text-emerald-400 font-bold">{process.waitingTime} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-900/40 text-center font-mono-tech">
        <div className="bg-slate-950/40 p-2 border border-slate-900/40 rounded-lg">
          <span className="text-[7px] text-slate-600 block uppercase tracking-wider font-orbitron">Avg Wait</span>
          <span className="text-sm font-bold text-emerald-400">{averageWaitingTime.toFixed(2)}ms</span>
        </div>
        <div className="bg-slate-950/40 p-2 border border-slate-900/40 rounded-lg">
          <span className="text-[7px] text-slate-600 block uppercase tracking-wider font-orbitron">Avg TAT</span>
          <span className="text-sm font-bold text-slate-300">{averageTurnaroundTime.toFixed(2)}ms</span>
        </div>
        <div className="bg-slate-950/40 p-2 border border-slate-900/40 rounded-lg">
          <span className="text-[7px] text-slate-600 block uppercase tracking-wider font-orbitron">Total TAT</span>
          <span className="text-sm font-bold text-amber-400">{totalTurnaroundTime}ms</span>
        </div>
      </div>
    </div>
  );
}
