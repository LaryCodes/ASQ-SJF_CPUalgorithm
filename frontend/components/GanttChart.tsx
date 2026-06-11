'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { GanttChartSegment } from '@/types';
import { Clock, Info } from 'lucide-react';

interface GanttChartProps {
  traditionalSegments: GanttChartSegment[];
  optimizedSegments: GanttChartSegment[];
  colorMap: Record<string, string>;
  currentTime?: number;
}

export default function GanttChart({ traditionalSegments, optimizedSegments, colorMap, currentTime = -1 }: GanttChartProps) {
  if (!traditionalSegments.length && !optimizedSegments.length) return null;

  const tradMax = traditionalSegments.length ? Math.max(...traditionalSegments.map(s => s.endTime)) : 0;
  const optMax = optimizedSegments.length ? Math.max(...optimizedSegments.map(s => s.endTime)) : 0;
  const maxTime = Math.max(tradMax, optMax, 1);

  const allIds = Array.from(new Set([...traditionalSegments.map(s => s.processId), ...optimizedSegments.map(s => s.processId)])).sort();

  const Track = ({ segments, label, accent }: { segments: GanttChartSegment[]; label: string; accent: string }) => (
    <div className="relative mb-6">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[9px] font-orbitron uppercase tracking-wider" style={{ color: accent }}>{label}</span>
        {segments === optimizedSegments && optMax < tradMax && optMax > 0 && (
          <span className="text-emerald-400 text-[8px] font-mono-tech font-bold">⚡ {tradMax - optMax}ms faster</span>
        )}
      </div>
      <div className="h-9 bg-slate-950/50 rounded-lg border border-slate-900/40 flex overflow-hidden relative">
        {segments.map((seg, idx) => {
          const isPast = currentTime >= 0 && seg.endTime <= currentTime;
          const isActive = currentTime >= 0 && currentTime >= seg.startTime && currentTime < seg.endTime;
          return (
            <div key={idx}
              className="relative h-full flex items-center justify-center border-r border-slate-950/30 group cursor-help transition-all duration-300"
              style={{
                width: `${(seg.duration / maxTime) * 100}%`,
                backgroundColor: colorMap[seg.processId] || '#475569',
                opacity: currentTime >= 0 ? (isPast || isActive ? 1 : 0.2) : 0.8,
                boxShadow: isActive ? 'inset 0 0 12px rgba(255,255,255,0.35)' : 'none',
              }}
            >
              <span className="font-mono-tech text-slate-950 font-bold text-[10px]">{seg.processId}</span>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-40 bg-[#040a07]/95 border border-emerald-900/30 p-2.5 rounded-lg text-[9px] font-mono-tech text-slate-300 shadow-2xl backdrop-blur-sm w-24 text-center pointer-events-none">
                <div className="font-bold text-slate-100 uppercase border-b border-slate-900/40 pb-1 mb-1">{seg.processId}</div>
                <div>Start: {seg.startTime}</div>
                <div>End: {seg.endTime}</div>
                <div className="text-emerald-400">Dur: {seg.duration}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="mb-card rounded-xl p-6">
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
          <h3 className="text-sm font-bold font-orbitron text-slate-200 uppercase tracking-widest">Execution Timeline</h3>
        </div>
        {currentTime >= 0 && (
          <span className="text-[9px] font-mono-tech bg-slate-950/60 border border-slate-900 px-2.5 py-1 rounded-lg text-emerald-400">
            TICK: <strong className="font-orbitron">{currentTime}</strong> ms
          </span>
        )}
      </div>

      <div className="relative overflow-x-auto pb-4">
        <div className="relative min-w-[600px] py-2">
          {/* Playhead */}
          {currentTime >= 0 && currentTime <= maxTime && (
            <motion.div
              className="absolute top-0 bottom-0 w-[2px] z-30 pointer-events-none"
              style={{
                left: `${(currentTime / maxTime) * 100}%`,
                background: 'linear-gradient(to bottom, #0df276, #ffc800)',
                boxShadow: '0 0 10px rgba(13, 242, 118, 0.7)',
              }}
              transition={{ type: 'tween', ease: 'linear', duration: 0.1 }}
            />
          )}

          <Track segments={traditionalSegments} label="Traditional SJF (Non-Preemptive)" accent="#94a3b8" />
          <Track segments={optimizedSegments} label="ASQ-SJF (Adaptive Preemptive)" accent="#0df276" />

          {/* Time axis */}
          <div className="relative pt-2 border-t border-slate-900/40 flex justify-between text-[9px] font-mono-tech text-slate-600">
            <span>0ms</span>
            <span>{Math.floor(maxTime * 0.25)}ms</span>
            <span>{Math.floor(maxTime * 0.5)}ms</span>
            <span>{Math.floor(maxTime * 0.75)}ms</span>
            <span>{maxTime}ms</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-slate-900/40 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center space-x-1">
          <Info className="w-3 h-3 text-slate-600" />
          <span className="text-[8px] font-mono-tech text-slate-600">Hover blocks to inspect metrics</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {allIds.map((id) => (
            <div key={id} className="flex items-center space-x-1 bg-slate-950/40 border border-slate-900/40 px-2 py-0.5 rounded">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colorMap[id] }} />
              <span className="text-[9px] font-mono-tech text-slate-400 font-bold">{id}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
