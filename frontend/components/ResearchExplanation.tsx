'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, ShieldAlert, Award, Clock, Shuffle, ArrowRight } from 'lucide-react';

interface ExplCard {
  id: string;
  title: string;
  shortTitle: string;
  icon: React.ReactNode;
  tag: string;
  summary: string;
  mathFormula?: string;
  diagram: React.ReactNode;
  highlights: string[];
}

export default function ResearchExplanation() {
  const [activeCardId, setActiveCardId] = useState<string>('dynamic-quantum');

  const cards: ExplCard[] = [
    {
      id: 'dynamic-quantum',
      title: 'Dynamic Time Quantum',
      shortTitle: 'Dynamic TQ',
      tag: 'Adaptive Execution Limits',
      icon: <Clock className="w-5 h-5 text-emerald-400" />,
      summary: 'Eliminates arbitrary static slices. Calculates a customized quantum at engine start based on global arrival characteristics.',
      mathFormula: 'TQ = max(2, ceil(Σ Burst_i / (2 × n)))',
      highlights: [
        'Calculated dynamically from initial process characteristics.',
        'Enforces a minimum quantum of 2 to restrict thrashing.',
        'Prevents standard Round-Robin context overhead.'
      ],
      diagram: (
        <div className="flex flex-col items-center justify-center h-full space-y-3 p-4 bg-slate-950/40 rounded-lg border border-slate-900/40">
          <div className="text-[9px] text-slate-500 uppercase tracking-widest font-orbitron">Quantum Distribution</div>
          <div className="flex items-center space-x-2 w-full max-w-[240px]">
            <div className="h-6 flex-1 bg-emerald-950/20 border border-emerald-500/20 rounded flex items-center justify-center text-[9px] text-emerald-400 font-mono-tech">P1 (10)</div>
            <div className="h-6 flex-1 bg-amber-950/20 border border-amber-500/20 rounded flex items-center justify-center text-[9px] text-amber-400 font-mono-tech">P2 (4)</div>
            <div className="h-6 flex-1 bg-coral-950/20 border border-orange-500/20 rounded flex items-center justify-center text-[9px] text-orange-400 font-mono-tech">P3 (2)</div>
          </div>
          <div className="text-sm font-mono-tech text-emerald-400 font-semibold">Avg: 5.33 → TQ: 3</div>
          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-amber-500 h-1.5 w-[56%]" />
          </div>
        </div>
      )
    },
    {
      id: 'aging-mechanism',
      title: 'Aging Engine',
      shortTitle: 'Aging Engine',
      tag: 'Starvation Prevention',
      icon: <ShieldAlert className="w-5 h-5 text-amber-400" />,
      summary: 'Ensures older processes waiting in the Ready Queue steadily accumulate waiting bonuses, dynamically lowering their sorting score to avoid CPU starvation.',
      mathFormula: 'WaitTime = (CurrentTime - ArrivalTime) - TimeExecuted',
      highlights: [
        'Chronological tracking of waiting processes.',
        'Increments weight for every cycle spent sitting in the Ready Queue.',
        'Ensures long-duration processes do not get locked out indefinitely.'
      ],
      diagram: (
        <div className="flex flex-col justify-center h-full space-y-2 p-4 bg-slate-950/40 rounded-lg border border-slate-900/40">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">P1 waiting in Queue:</span>
            <span className="text-amber-400 font-mono-tech">+1 / tick</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-[9px] font-mono-tech text-slate-600">t=0</div>
            <div className="flex-1 h-3 bg-slate-900 rounded overflow-hidden">
              <div className="h-full bg-slate-700 w-1/4" />
            </div>
            <div className="text-[9px] text-slate-500 font-mono-tech">Score: 10</div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-[9px] font-mono-tech text-slate-600">t=4</div>
            <div className="flex-1 h-3 bg-slate-900 rounded overflow-hidden border border-amber-500/20">
              <div className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 w-3/4" />
            </div>
            <div className="text-[9px] text-amber-400 font-mono-tech font-bold">Score: 6 🔥</div>
          </div>
        </div>
      )
    },
    {
      id: 'adaptive-priority',
      title: 'Adaptive Priority Calculation',
      shortTitle: 'Adaptive Priority',
      tag: 'Multi-criteria Sorting',
      icon: <Award className="w-5 h-5 text-orange-400" />,
      summary: 'Calculates runtime priority by dynamically comparing remaining CPU requirements against waiting time penalty. Forces automatic queue reshuffling.',
      mathFormula: 'PriorityScore = RemainingBurst - WaitingTime',
      highlights: [
        'Combines shortest burst with overall queue latency.',
        'Lower Priority Score = higher dispatch precedence.',
        'Sorts by Score → Remaining Burst → Arrival Time.'
      ],
      diagram: (
        <div className="flex flex-col justify-center h-full space-y-3 p-4 bg-slate-950/40 rounded-lg border border-slate-900/40">
          <div className="grid grid-cols-3 gap-2 text-center text-[9px] uppercase font-orbitron text-slate-500 border-b border-slate-900/40 pb-1">
            <span>Process</span><span>Rem. Burst</span><span>Priority</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono-tech">
            <span className="text-slate-300">P1 (Wait: 8)</span>
            <span className="text-slate-400">10 ms</span>
            <span className="text-amber-400 font-bold font-orbitron">2.0</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono-tech">
            <span className="text-slate-300">P2 (Wait: 1)</span>
            <span className="text-slate-400">4 ms</span>
            <span className="text-emerald-400 font-bold font-orbitron">3.0</span>
          </div>
          <div className="text-[9px] text-center text-slate-600 italic">P1 dispatched first despite larger burst!</div>
        </div>
      )
    },
    {
      id: 'anti-starvation',
      title: 'Anti-Starvation Bound',
      shortTitle: 'Anti-Starvation',
      tag: 'Bounded Latency Guarantee',
      icon: <Shuffle className="w-5 h-5 text-emerald-400" />,
      summary: 'Traditional SJF allows short processes to continuously bypass heavy jobs, causing infinite starvation. ASQ-SJF guarantees a bound on waiting times.',
      highlights: [
        'Limits the maximum queue latency for heavy-computation processes.',
        'Dynamically bridges the gap between interactive and batch jobs.',
        'Combines responsive scheduling with deterministic completion bounds.'
      ],
      diagram: (
        <div className="flex flex-col items-center justify-center h-full p-4 bg-slate-950/40 rounded-lg border border-slate-900/40 space-y-2">
          <div className="text-[9px] uppercase font-orbitron text-slate-500">Starvation Threshold</div>
          <div className="flex items-center space-x-1 w-full justify-center">
            <div className="px-2 py-0.5 rounded bg-red-950/20 border border-red-500/20 text-[9px] text-red-400">SJF</div>
            <ArrowRight className="w-3 h-3 text-slate-600" />
            <div className="px-2 py-0.5 rounded bg-slate-900/60 border border-slate-800 text-[9px] text-slate-400">Infinite Delay</div>
          </div>
          <div className="flex items-center space-x-1 w-full justify-center">
            <div className="px-2 py-0.5 rounded bg-emerald-950/20 border border-emerald-500/20 text-[9px] text-emerald-400">ASQ</div>
            <ArrowRight className="w-3 h-3 text-slate-600" />
            <div className="px-2 py-0.5 rounded bg-emerald-950/10 border border-emerald-500/15 text-[9px] text-emerald-400">Bounded ✓</div>
          </div>
        </div>
      )
    },
    {
      id: 'hybrid-approach',
      title: 'Hybrid Preemptive Strategy',
      shortTitle: 'Hybrid Strategy',
      tag: 'SJF + Round Robin + Priority',
      icon: <Cpu className="w-5 h-5 text-emerald-400" />,
      summary: 'Uses a smart preemption threshold. Avoids splitting processes if they are within a single quantum of completing, maximizing CPU throughput.',
      highlights: [
        'If remaining burst <= TQ, execution runs to completion directly.',
        'Avoids redundant context switching and register swaps.',
        'Delivers optimal balance between latency and scheduling overhead.'
      ],
      diagram: (
        <div className="flex flex-col justify-center h-full space-y-2 p-4 bg-slate-950/40 rounded-lg border border-slate-900/40 text-xs">
          <div className="text-[9px] uppercase font-orbitron text-slate-500">Decision Branch</div>
          <div className="p-1.5 rounded bg-slate-900/60 border border-slate-800 font-mono-tech text-[9px] text-slate-400">
            Remaining Burst (4) &gt; TQ (3) ?
          </div>
          <div className="flex space-x-2 text-[9px] font-semibold">
            <span className="flex-1 p-1.5 bg-red-950/15 border border-red-500/15 rounded text-red-400/80 text-center">Yes → Yield</span>
            <span className="flex-1 p-1.5 bg-emerald-950/15 border border-emerald-500/15 rounded text-emerald-400 text-center">No → Complete</span>
          </div>
        </div>
      )
    }
  ];

  const activeCard = cards.find(c => c.id === activeCardId) || cards[0];

  return (
    <div className="mb-card rounded-xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/4 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-500/3 rounded-full filter blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-slate-900/40 pb-4 relative z-10">
        <div>
          <h2 className="text-lg md:text-xl font-bold font-orbitron text-slate-100 flex items-center gap-2">
            <Cpu className="text-emerald-400 animate-pulse-glow" /> ASQ-SJF Research Lab
          </h2>
          <p className="text-xs text-slate-500 mt-1">Core algorithm features explained</p>
        </div>

        <div className="flex flex-wrap gap-1 mt-4 md:mt-0 bg-slate-950/40 p-1 rounded-lg border border-slate-900/40">
          {cards.map((card) => (
            <button key={card.id} onClick={() => setActiveCardId(card.id)}
              className={`px-3 py-1.5 rounded-md text-[9px] font-medium font-orbitron transition-all ${
                activeCardId === card.id
                  ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 shadow-glow-emerald'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {card.shortTitle}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[280px] relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCardId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6 h-full"
          >
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div className="flex-1 flex flex-col justify-center">{activeCard.diagram}</div>
              {activeCard.mathFormula ? (
                <div className="p-3 bg-slate-950/60 border border-slate-900/40 rounded-lg">
                  <div className="text-[8px] uppercase font-orbitron text-slate-600 mb-1">Formula</div>
                  <div className="text-xs font-mono-tech text-emerald-400 overflow-x-auto whitespace-nowrap">{activeCard.mathFormula}</div>
                </div>
              ) : (
                <div className="p-3 bg-slate-950/20 border border-slate-900/20 rounded-lg flex items-center justify-center min-h-[50px]">
                  <span className="text-[9px] font-orbitron text-slate-700 uppercase tracking-wider">Concept-driven mechanism</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-slate-900/60 border border-slate-800 rounded-lg">{activeCard.icon}</div>
                  <div>
                    <span className="text-[9px] font-orbitron tracking-widest text-amber-500/80 uppercase">{activeCard.tag}</span>
                    <h3 className="text-base font-bold text-slate-100 font-orbitron">{activeCard.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{activeCard.summary}</p>
                <div className="space-y-2 border-t border-slate-900/40 pt-3">
                  <div className="text-[8px] uppercase tracking-wider font-orbitron text-slate-600 mb-1">Key Advantages</div>
                  {activeCard.highlights.map((h, i) => (
                    <div key={i} className="flex items-start text-xs text-slate-400 space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0 shadow-[0_0_4px_#0df276]" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-[9px] font-mono-tech text-slate-600 mt-6 pt-2 border-t border-slate-900/40 flex justify-between items-center">
                <span>ASQ-SJF SIMULATION MODULE</span>
                <span className="text-emerald-500/40 font-orbitron animate-pulse-glow">ACTIVE</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
