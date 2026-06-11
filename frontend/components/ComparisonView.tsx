'use client';

import React, { useEffect, useState } from 'react';
import { ComparisonResult } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingDown, TrendingUp, Award, Activity, Zap } from 'lucide-react';

interface ComparisonViewProps {
  comparison: ComparisonResult;
}

function AnimatedCounter({ value, duration = 1500, decimals = 1 }: { value: number; duration?: number; decimals?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setCount(p * value);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value, duration]);
  return <span>{count.toFixed(decimals)}</span>;
}

export default function ComparisonView({ comparison }: ComparisonViewProps) {
  const trad = comparison.traditionalSJF;
  const opt = comparison.optimizedASQSJF;

  const wImprove = trad.averageWaitingTime > 0 ? ((trad.averageWaitingTime - opt.averageWaitingTime) / trad.averageWaitingTime) * 100 : 0;
  const tImprove = trad.averageTurnaroundTime > 0 ? ((trad.averageTurnaroundTime - opt.averageTurnaroundTime) / trad.averageTurnaroundTime) * 100 : 0;

  const isASQWinner = comparison.betterAlgorithm.includes('ASQ');
  const winnerEfficiency = isASQWinner
    ? (trad.averageWaitingTime > 0 ? ((trad.averageWaitingTime - opt.averageWaitingTime) / trad.averageWaitingTime) * 100 : 0)
    : (opt.averageWaitingTime > 0 ? ((opt.averageWaitingTime - trad.averageWaitingTime) / opt.averageWaitingTime) * 100 : 0);

  const chartData = [
    { name: 'Avg Wait', 'Traditional SJF': trad.averageWaitingTime, 'ASQ-SJF': opt.averageWaitingTime },
    { name: 'Avg Turnaround', 'Traditional SJF': trad.averageTurnaroundTime, 'ASQ-SJF': opt.averageTurnaroundTime },
    { name: 'Total Turnaround', 'Traditional SJF': trad.totalTurnaroundTime, 'ASQ-SJF': opt.totalTurnaroundTime },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
      return (
        <div className="bg-[#040a07]/95 border border-emerald-900/40 p-3 rounded-lg text-xs font-mono-tech shadow-2xl backdrop-blur-sm">
          <p className="text-slate-400 font-bold uppercase tracking-wider mb-2">{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-6 py-0.5">
              <span>{p.name}:</span><span className="font-bold">{p.value.toFixed(1)} ms</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const waitingDelta = comparison.waitingTimeImprovement;
  const waitingValue = waitingDelta >= 0 ? `-${waitingDelta.toFixed(2)} ms` : `+${Math.abs(waitingDelta).toFixed(2)} ms`;
  const waitingSub = waitingDelta >= 0 ? 'Waiting Time Reduction' : 'Waiting Time Increase';
  const waitingIcon = waitingDelta >= 0 
    ? <TrendingDown className="w-5 h-5 text-emerald-400" />
    : <TrendingUp className="w-5 h-5 text-amber-500" />;

  const turnaroundDelta = comparison.turnaroundTimeImprovement;
  const turnaroundValue = turnaroundDelta >= 0 ? `-${turnaroundDelta.toFixed(0)} ms` : `+${Math.abs(turnaroundDelta).toFixed(0)} ms`;
  const turnaroundSub = turnaroundDelta >= 0 ? 'Total Turnaround Saved' : 'Total Turnaround Added';
  const turnaroundIcon = turnaroundDelta >= 0 
    ? <TrendingDown className="w-5 h-5 text-emerald-400" />
    : <TrendingUp className="w-5 h-5 text-amber-500" />;

  return (
    <div className="space-y-6">

      {/* Winner banner */}
      <div className="relative overflow-hidden mb-card rounded-xl p-5" style={{ borderBottomColor: 'rgba(13, 242, 118, 0.3)' }}>
        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-full filter blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-emerald-500/20 text-emerald-400 shadow-glow-emerald animate-pulse">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[9px] font-orbitron tracking-widest text-slate-600 uppercase">Simulation Results</span>
              <h3 className="text-base font-bold font-orbitron text-slate-200">
                Winner: <span className="text-emerald-400">{comparison.betterAlgorithm}</span>
              </h3>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[8px] font-mono-tech text-slate-600 block uppercase">Winner Efficiency Score</span>
            <div className="text-3xl font-bold font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">
              +{winnerEfficiency >= 0 ? <AnimatedCounter value={winnerEfficiency} /> : 0}%
            </div>
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Wait Time Delta', value: waitingValue, sub: waitingSub, pct: wImprove, icon: waitingIcon },
          { label: 'Turnaround Delta', value: turnaroundValue, sub: turnaroundSub, pct: tImprove, icon: turnaroundIcon },
          { label: 'Avg Wait Contrast', value: null, sub: null, pct: null, icon: <Activity className="w-5 h-5 text-emerald-400" />, custom: (
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono-tech"><span className="text-slate-500">TRAD:</span><span className="text-slate-300">{trad.averageWaitingTime.toFixed(2)} ms</span></div>
              <div className="flex justify-between text-xs font-mono-tech border-t border-slate-900/40 pt-1"><span className="text-slate-500">ASQ:</span><span className="text-emerald-400 font-bold">{opt.averageWaitingTime.toFixed(2)} ms</span></div>
            </div>
          )},
          { label: 'Avg TAT Contrast', value: null, sub: null, pct: null, icon: <Zap className="w-5 h-5 text-amber-400" />, custom: (
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono-tech"><span className="text-slate-500">TRAD:</span><span className="text-slate-300">{trad.averageTurnaroundTime.toFixed(2)} ms</span></div>
              <div className="flex justify-between text-xs font-mono-tech border-t border-slate-900/40 pt-1"><span className="text-slate-500">ASQ:</span><span className="text-amber-400 font-bold">{opt.averageTurnaroundTime.toFixed(2)} ms</span></div>
            </div>
          )},
        ].map((card, i) => (
          <div key={i} className="mb-card rounded-xl p-5 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-[8px] font-orbitron text-slate-600 uppercase tracking-widest">{card.label}</span>
              {card.icon}
            </div>
            <div className="my-3">
              {card.custom ? card.custom : (
                <>
                  <div className="text-xl font-bold font-orbitron text-slate-200">{card.value}</div>
                  <span className="text-[9px] text-slate-600 font-mono-tech mt-1 block">{card.sub}</span>
                </>
              )}
            </div>
            {card.pct !== null && (
              <div className="text-[9px] font-mono-tech border-t border-slate-900/40 pt-2 flex justify-between">
                <span className="text-slate-600">Improvement:</span>
                <span className={`font-bold ${card.pct >= 0 ? 'text-emerald-400' : 'text-amber-500'}`}>
                  {card.pct >= 0 ? `+${card.pct.toFixed(1)}%` : `${card.pct.toFixed(1)}%`}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="mb-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <span className="led-dot" />
            <h3 className="text-sm font-bold font-orbitron text-slate-200 uppercase tracking-widest">Comparison Graph</h3>
          </div>
          <span className="text-[8px] font-mono-tech text-slate-600">SCALE: MS</span>
        </div>
        <div className="h-80 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{ fontFamily: 'Share Tech Mono', fontSize: 10 }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontFamily: 'Share Tech Mono', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.015)' }} />
              <Legend wrapperStyle={{ fontFamily: 'Share Tech Mono', color: 'rgba(255,255,255,0.6)', fontSize: '10px', paddingTop: '10px' }} />
              <Bar dataKey="Traditional SJF" fill="#ffc800" radius={[4, 4, 0, 0]} opacity={0.75} />
              <Bar dataKey="ASQ-SJF" fill="#0df276" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
