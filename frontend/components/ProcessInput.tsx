'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Cpu, RotateCcw, Sparkles, Zap, ChevronRight } from 'lucide-react';
import { Process } from '@/types';

interface ProcessInputProps {
  onProcessesSubmit: (processes: Process[]) => void;
  isLoading: boolean;
}

const COLORS = ['#0df276', '#ffc800', '#ff5500', '#10b981', '#ffd700', '#ff3b00', '#a3ff12', '#ff7700'];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
};

const item = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
};

export default function ProcessInput({ onProcessesSubmit, isLoading }: ProcessInputProps) {
  const [processes, setProcesses] = useState<Process[]>([
    { id: 'P1', arrivalTime: 0, burstTime: 10 },
    { id: 'P2', arrivalTime: 1, burstTime: 4 },
    { id: 'P3', arrivalTime: 2, burstTime: 2 },
    { id: 'P4', arrivalTime: 3, burstTime: 6 },
    { id: 'P5', arrivalTime: 4, burstTime: 8 },
  ]);

  const [glowField, setGlowField] = useState<{ i: number; f: string } | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('scheduler_processes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setProcesses(parsed);
      }
    } catch {}
  }, []);

  const persist = (p: Process[]) => {
    setProcesses(p);
    localStorage.setItem('scheduler_processes', JSON.stringify(p));
  };

  const addProcess = () => {
    if (processes.length >= 8) return;
    persist([...processes, { id: `P${processes.length + 1}`, arrivalTime: 0, burstTime: 2 }]);
  };

  const removeProcess = (i: number) => {
    if (processes.length > 1) persist(processes.filter((_, idx) => idx !== i));
  };

  const updateField = (i: number, field: 'arrivalTime' | 'burstTime', inc: boolean) => {
    const u = [...processes];
    let v = inc ? (u[i][field] || 0) + 1 : (u[i][field] || 0) - 1;
    u[i][field] = field === 'burstTime' ? Math.max(1, v) : Math.max(0, v);
    persist(u);
    setGlowField({ i, f: field });
    setTimeout(() => setGlowField(null), 400);
  };

  const updateDirect = (i: number, field: 'arrivalTime' | 'burstTime', raw: string) => {
    const u = [...processes];
    const val = parseInt(raw) || 0;
    u[i][field] = field === 'burstTime' ? Math.max(1, val) : Math.max(0, val);
    persist(u);
  };

  const updateId = (i: number, val: string) => {
    const u = [...processes];
    u[i].id = val;
    persist(u);
  };

  const handleSubmit = () => {
    if (!processes.every(p => p.id.trim() !== '' && p.burstTime > 0 && p.arrivalTime >= 0)) {
      alert('Check all parameters: Burst > 0, Arrival >= 0');
      return;
    }
    onProcessesSubmit(processes);
  };

  const loadProfile = (n: number) => {
    if (n === 1) persist([
      { id: 'P1', arrivalTime: 0, burstTime: 10 },
      { id: 'P2', arrivalTime: 1, burstTime: 4 },
      { id: 'P3', arrivalTime: 2, burstTime: 2 },
      { id: 'P4', arrivalTime: 3, burstTime: 6 },
      { id: 'P5', arrivalTime: 4, burstTime: 8 },
    ]);
    else persist([
      { id: 'P1', arrivalTime: 0, burstTime: 7 },
      { id: 'P2', arrivalTime: 2, burstTime: 4 },
      { id: 'P3', arrivalTime: 4, burstTime: 1 },
      { id: 'P4', arrivalTime: 5, burstTime: 4 },
    ]);
  };

  return (
    <div className="space-y-4">

      {/* ─── Section Title with animated gradient ─── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
      >
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 via-amber-500 to-coral-500 flex items-center justify-center shadow-[0_0_20px_rgba(13,242,118,0.3)]"
          >
            <Cpu className="w-4 h-4 text-slate-950" />
          </motion.div>
          <div>
            <h2 className="text-base font-bold font-orbitron gradient-text tracking-wider">
              SILICON CONFIGURATOR
            </h2>
            <p className="text-[10px] text-slate-600 font-mono-tech mt-0.5">
              Slot process modules • Persistent across sessions
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {[1, 2].map(n => (
            <button key={n} onClick={() => loadProfile(n)}
              className="px-3 py-1.5 rounded-lg text-[10px] font-orbitron border transition-all
                bg-transparent border-slate-800 text-slate-500 hover:text-emerald-400 hover:border-emerald-500/30
                hover:shadow-[0_0_15px_rgba(13,242,118,0.08)]"
            >
              <RotateCcw className="w-3 h-3 inline mr-1" />Profile {n === 1 ? 'α' : 'β'}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ─── Main PCB Container ─── */}
      <div className="pcb-board rounded-2xl p-4 sm:p-5 relative overflow-hidden scan-line-effect">

        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-16 h-16 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-emerald-400/60 to-transparent" />
          <div className="absolute top-0 left-0 h-full w-[1px] bg-gradient-to-b from-emerald-400/60 to-transparent" />
        </div>
        <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none">
          <div className="absolute top-0 right-0 w-full h-[1px] bg-gradient-to-l from-amber-400/50 to-transparent" />
          <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-amber-400/50 to-transparent" />
        </div>
        <div className="absolute bottom-0 left-0 w-16 h-16 pointer-events-none">
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-emerald-400/40 to-transparent" />
          <div className="absolute bottom-0 left-0 h-full w-[1px] bg-gradient-to-t from-emerald-400/40 to-transparent" />
        </div>
        <div className="absolute bottom-0 right-0 w-16 h-16 pointer-events-none">
          <div className="absolute bottom-0 right-0 w-full h-[1px] bg-gradient-to-l from-coral-400/40 to-transparent" />
          <div className="absolute bottom-0 right-0 h-full w-[1px] bg-gradient-to-t from-coral-400/40 to-transparent" />
        </div>

        {/* Board header — compact */}
        <div className="flex justify-between items-center mb-4 relative z-10">
          <div className="flex items-center gap-2">
            <span className="led-dot animate-pulse" />
            <span className="text-[9px] font-orbitron text-emerald-400/80 uppercase tracking-[0.2em]">
              L1 BUS [{processes.length}/8]
            </span>
          </div>
          <div className="flex items-center gap-3 text-[8px] font-mono-tech text-slate-700">
            <span>1.25V</span>
            <span className="w-px h-3 bg-slate-800" />
            <span>3200MT/s</span>
            <span className="w-px h-3 bg-slate-800" />
            <span className="text-emerald-500/50">PERSISTENT</span>
          </div>
        </div>

        {/* ─── Process Grid — tighter, more compact ─── */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 relative z-10"
        >
          <AnimatePresence mode="popLayout">
            {processes.map((p, i) => {
              const c = COLORS[i % COLORS.length];
              const isGlowA = glowField?.i === i && glowField?.f === 'arrivalTime';
              const isGlowB = glowField?.i === i && glowField?.f === 'burstTime';
              const isHover = hoverIdx === i;

              return (
                <motion.div key={p.id + i} layout variants={item}
                  exit={{ opacity: 0, scale: 0.85, y: -15 }}
                  onHoverStart={() => setHoverIdx(i)}
                  onHoverEnd={() => setHoverIdx(null)}
                  className="chip-slot rounded-xl p-3 relative overflow-hidden group"
                  style={{ perspective: '800px' }}
                >
                  {/* Top color bar with glow */}
                  <motion.div
                    className="absolute top-0 left-0 w-full h-[2px]"
                    style={{ background: `linear-gradient(90deg, ${c}, ${c}66)` }}
                    animate={{ boxShadow: isHover ? `0 0 20px ${c}60` : `0 0 8px ${c}30` }}
                  />

                  {/* Bottom accent */}
                  <div className="absolute bottom-0 left-0 w-full h-[2px]"
                    style={{ background: `linear-gradient(90deg, transparent, ${c}40, transparent)` }}
                  />

                  {/* LED + Delete row */}
                  <div className="flex justify-between items-center mb-2.5">
                    <div className="flex items-center gap-2">
                      <motion.span className="w-1.5 h-1.5 rounded-full"
                        animate={{ scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{ background: c, boxShadow: `0 0 8px ${c}` }}
                      />
                      {/* Process ID Input Box Styled as a Chip Badge */}
                      <div className="flex items-center bg-slate-950/80 border border-slate-800 hover:border-slate-700 focus-within:border-emerald-500/50 focus-within:shadow-[0_0_10px_rgba(16,185,129,0.15)] rounded-md px-1.5 py-0.5 transition-all">
                        <input type="text" value={p.id} maxLength={4}
                          onChange={(e) => updateId(i, e.target.value)}
                          title="Click to rename Process"
                          className="w-9 bg-transparent text-[10px] font-bold font-mono-tech text-slate-200 outline-none text-center"
                        />
                      </div>
                    </div>
                    {processes.length > 1 && (
                      <motion.button onClick={() => removeProcess(i)} whileTap={{ scale: 0.85 }}
                        className="p-1 rounded bg-slate-900/50 border border-slate-850 hover:border-red-500/20 text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition-all duration-200"
                        title="Delete Process Slot"
                      ><Trash2 className="w-3 h-3" /></motion.button>
                    )}
                  </div>

                  {/* ─── Arrival Time ─── */}
                  <div className={`flex items-center justify-between rounded-full px-2.5 py-1 mb-2 border transition-all duration-300 ${
                    isGlowA ? 'border-emerald-500/50 shadow-glow-emerald bg-emerald-950/20' : 'border-slate-850 bg-slate-950/50 focus-within:border-slate-700'
                  }`}>
                    <span className="text-[9px] font-orbitron text-slate-300 font-bold uppercase w-8">AT</span>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => updateField(i, 'arrivalTime', false)}
                        className="w-5 h-5 rounded-full bg-slate-900/80 hover:bg-emerald-950/50 border border-slate-800 text-slate-400 hover:text-emerald-400 text-[10px] font-bold flex items-center justify-center transition-all">−</button>
                      <input type="number" min="0" value={p.arrivalTime}
                        onChange={(e) => updateDirect(i, 'arrivalTime', e.target.value)}
                        className={`w-9 bg-slate-950/80 border text-center text-[11px] font-bold font-mono-tech rounded py-0.5 outline-none transition-all ${
                          isGlowA ? 'border-emerald-500/80 text-emerald-400 shadow-glow-emerald bg-emerald-950/40' : 'border-slate-800/85 text-slate-300 hover:border-slate-700 focus:border-emerald-500/50'
                        }`}
                      />
                      <button onClick={() => updateField(i, 'arrivalTime', true)}
                        className="w-5 h-5 rounded-full bg-slate-900/80 hover:bg-emerald-950/50 border border-slate-800 text-slate-400 hover:text-emerald-400 text-[10px] font-bold flex items-center justify-center transition-all">+</button>
                    </div>
                  </div>

                  {/* ─── Burst Time ─── */}
                  <div className={`flex items-center justify-between rounded-full px-2.5 py-1 border transition-all duration-300 ${
                    isGlowB ? 'border-amber-500/50 shadow-glow-amber bg-amber-950/20' : 'border-slate-850 bg-slate-950/50 focus-within:border-slate-700'
                  }`}>
                    <span className="text-[9px] font-orbitron text-slate-300 font-bold uppercase w-8">BT</span>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => updateField(i, 'burstTime', false)}
                        className="w-5 h-5 rounded-full bg-slate-900/80 hover:bg-amber-950/50 border border-slate-800 text-slate-400 hover:text-amber-400 text-[10px] font-bold flex items-center justify-center transition-all">−</button>
                      <input type="number" min="1" value={p.burstTime}
                        onChange={(e) => updateDirect(i, 'burstTime', e.target.value)}
                        className={`w-9 bg-slate-950/80 border text-center text-[11px] font-bold font-mono-tech rounded py-0.5 outline-none transition-all ${
                          isGlowB ? 'border-amber-500/80 text-amber-400 shadow-glow-amber bg-amber-950/40' : 'border-slate-800/85 text-slate-300 hover:border-slate-700 focus:border-amber-500/50'
                        }`}
                      />
                      <button onClick={() => updateField(i, 'burstTime', true)}
                        className="w-5 h-5 rounded-full bg-slate-900/80 hover:bg-amber-950/50 border border-slate-800 text-slate-400 hover:text-amber-400 text-[10px] font-bold flex items-center justify-center transition-all">+</button>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Empty slot placeholder — single minimal one */}
            {processes.length < 8 && (
              <motion.button
                key="add-slot"
                variants={item}
                onClick={addProcess}
                whileHover={{ scale: 1.03, borderColor: 'rgba(13, 242, 118, 0.25)' }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xl border border-dashed border-emerald-900/25 flex flex-col items-center justify-center min-h-[120px] text-slate-700 hover:text-emerald-400 bg-emerald-950/5 hover:bg-emerald-950/15 transition-all cursor-pointer group"
              >
                <Plus className="w-5 h-5 mb-1 group-hover:animate-pulse" />
                <span className="text-[8px] font-orbitron tracking-wider">ADD SLOT</span>
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ─── Footer: Submit Button ─── */}
        <div className="mt-5 pt-4 border-t border-emerald-900/15 flex justify-end relative z-10">
          <motion.button onClick={handleSubmit} disabled={isLoading}
            whileHover={{ scale: 1.02, boxShadow: '0 0 40px rgba(13, 242, 118, 0.2), 0 0 80px rgba(13, 242, 118, 0.08)' }}
            whileTap={{ scale: 0.97 }}
            className={`px-8 py-3 rounded-xl font-orbitron text-[11px] font-bold tracking-widest relative overflow-hidden btn-neon transition-all ${
              isLoading
                ? 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
                : 'bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 text-slate-950 shadow-[0_0_30px_rgba(13,242,118,0.2),0_8px_25px_rgba(0,0,0,0.4)]'
            }`}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-slate-700 border-t-emerald-400 rounded-full animate-spin" />
                INITIALIZING...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4" /> LAUNCH SCHEDULER
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
