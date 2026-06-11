'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Cpu, RotateCcw, CpuIcon, Sparkles } from 'lucide-react';
import { Process } from '@/types';

interface ProcessInputProps {
  onProcessesSubmit: (processes: Process[]) => void;
  isLoading: boolean;
}

const COLORS = [
  '#0df276', '#ffc800', '#ff5500', '#10b981', '#ffd700',
  '#ff3b00', '#a3ff12', '#ff7700'
];

export default function ProcessInput({ onProcessesSubmit, isLoading }: ProcessInputProps) {
  const [processes, setProcesses] = useState<Process[]>([
    { id: 'P1', arrivalTime: 0, burstTime: 10 },
    { id: 'P2', arrivalTime: 1, burstTime: 4 },
    { id: 'P3', arrivalTime: 2, burstTime: 2 },
    { id: 'P4', arrivalTime: 3, burstTime: 6 },
    { id: 'P5', arrivalTime: 4, burstTime: 8 },
  ]);

  const [activePulseIndex, setActivePulseIndex] = useState<{ index: number, field: string } | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('scheduler_processes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setProcesses(parsed);
      }
    } catch {}
  }, []);

  // Persist to localStorage on change
  const persist = (p: Process[]) => {
    setProcesses(p);
    localStorage.setItem('scheduler_processes', JSON.stringify(p));
  };

  const addProcess = () => {
    if (processes.length >= 8) return;
    const newId = `P${processes.length + 1}`;
    persist([...processes, { id: newId, arrivalTime: 0, burstTime: 2 }]);
  };

  const removeProcess = (index: number) => {
    if (processes.length > 1) persist(processes.filter((_, i) => i !== index));
  };

  const updateFieldValue = (index: number, field: 'arrivalTime' | 'burstTime', increment: boolean) => {
    const updated = [...processes];
    let newValue = increment ? (updated[index][field] || 0) + 1 : (updated[index][field] || 0) - 1;
    if (field === 'arrivalTime') newValue = Math.max(0, newValue);
    else newValue = Math.max(1, newValue);
    updated[index][field] = newValue;
    persist(updated);
    setActivePulseIndex({ index, field });
    setTimeout(() => setActivePulseIndex(null), 350);
  };

  const updateFieldDirect = (index: number, field: 'arrivalTime' | 'burstTime', raw: string) => {
    const updated = [...processes];
    const val = parseInt(raw) || 0;
    updated[index][field] = field === 'burstTime' ? Math.max(1, val) : Math.max(0, val);
    persist(updated);
  };

  const updateProcessId = (index: number, val: string) => {
    const updated = [...processes];
    updated[index].id = val;
    persist(updated);
  };

  const handleSubmit = () => {
    if (!processes.every(p => p.id.trim() !== '' && p.burstTime > 0 && p.arrivalTime >= 0)) {
      alert('Check all parameters: Burst > 0, Arrival >= 0');
      return;
    }
    onProcessesSubmit(processes);
  };

  const loadExample1 = () => persist([
    { id: 'P1', arrivalTime: 0, burstTime: 10 },
    { id: 'P2', arrivalTime: 1, burstTime: 4 },
    { id: 'P3', arrivalTime: 2, burstTime: 2 },
    { id: 'P4', arrivalTime: 3, burstTime: 6 },
    { id: 'P5', arrivalTime: 4, burstTime: 8 },
  ]);

  const loadExample2 = () => persist([
    { id: 'P1', arrivalTime: 0, burstTime: 7 },
    { id: 'P2', arrivalTime: 2, burstTime: 4 },
    { id: 'P3', arrivalTime: 4, burstTime: 1 },
    { id: 'P4', arrivalTime: 5, burstTime: 4 },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold font-orbitron text-slate-100 flex items-center gap-2">
            <CpuIcon className="text-emerald-400 w-5 h-5 animate-pulse" /> Silicon Memory Configurator
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-mono-tech">
            Slot custom process modules onto the 3D motherboard bus • Values persist across sessions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={loadExample1}
            className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-xs font-orbitron border border-slate-800 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 transition-all flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Profile α
          </button>
          <button onClick={loadExample2}
            className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-xs font-orbitron border border-slate-800 hover:border-amber-500/30 text-slate-400 hover:text-amber-400 transition-all flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Profile β
          </button>
        </div>
      </div>

      {/* PCB Board Container */}
      <div className="pcb-board rounded-2xl p-6 relative overflow-hidden">
        {/* Decorative top neon line */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
        {/* Subtle radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(13,242,118,0.04),transparent_50%)] pointer-events-none" />

        {/* Board header */}
        <div className="flex justify-between items-center mb-6 relative z-10">
          <div className="flex items-center space-x-2">
            <span className="led-dot animate-pulse" />
            <span className="text-[10px] font-orbitron text-emerald-400/80 uppercase tracking-widest">
              L1 Processor Bus [8 slots max]
            </span>
          </div>
          <span className="text-[9px] font-mono-tech text-slate-600">
            VOLTAGE: 1.25V // BUS SPEED: 3200MT/s // PERSISTENT
          </span>
        </div>

        {/* Process Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 relative z-10">
          <AnimatePresence mode="popLayout">
            {processes.map((process, index) => {
              const chipColor = COLORS[index % COLORS.length];
              return (
                <motion.div key={process.id + index} layout
                  initial={{ opacity: 0, scale: 0.85, rotateX: 35, y: 25 }}
                  animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85, rotateX: -25, y: -20 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                  className="chip-slot rounded-xl p-4 relative overflow-hidden group"
                  style={{ perspective: '800px' }}
                >
                  {/* Top color accent */}
                  <div className="absolute top-0 left-0 w-full h-[3px]" style={{
                    background: `linear-gradient(90deg, ${chipColor}, ${chipColor}88)`,
                    boxShadow: `0 0 12px ${chipColor}40`
                  }} />

                  {/* LED indicator */}
                  <div className="absolute top-2.5 right-2.5">
                    <span className="w-[5px] h-[5px] rounded-full inline-block animate-pulse"
                      style={{ background: chipColor, boxShadow: `0 0 6px ${chipColor}` }} />
                  </div>

                  {/* Background circuit watermark */}
                  <div className="absolute -right-2 -bottom-2 opacity-[0.03] pointer-events-none">
                    <Cpu className="w-14 h-14 text-emerald-400" />
                  </div>

                  {/* ID header */}
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[9px] font-orbitron text-slate-500">SLOT:</span>
                      <input type="text" value={process.id} maxLength={5}
                        onChange={(e) => updateProcessId(index, e.target.value)}
                        className="w-14 bg-slate-950/80 border border-slate-800 focus:border-emerald-500/50 rounded px-1.5 py-0.5 text-center text-xs font-bold font-mono-tech text-slate-200 outline-none transition-colors" />
                    </div>
                    {processes.length > 1 && (
                      <button onClick={() => removeProcess(index)}
                        className="p-1 rounded bg-slate-950/60 border border-slate-900 hover:border-red-500/40 text-slate-600 hover:text-red-400 transition-all"
                        title="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                    )}
                  </div>

                  {/* Arrival Time */}
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center bg-slate-950/60 rounded-lg p-2 border border-slate-900/60">
                      <div>
                        <span className="text-[8px] font-orbitron text-slate-500 uppercase block">Arrival</span>
                        <span className="text-[10px] text-slate-500 block font-mono-tech">AT ms</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <button type="button" onClick={() => updateFieldValue(index, 'arrivalTime', false)}
                          className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-500 hover:text-emerald-400 transition-all font-mono-tech flex items-center justify-center text-xs font-bold">-</button>
                        <input type="number" min="0" value={process.arrivalTime}
                          onChange={(e) => updateFieldDirect(index, 'arrivalTime', e.target.value)}
                          className={`w-12 bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded px-1 py-0.5 text-center text-xs font-bold font-mono-tech text-slate-200 outline-none transition-all duration-300 ${
                            activePulseIndex?.index === index && activePulseIndex?.field === 'arrivalTime'
                              ? 'text-emerald-400 scale-110 shadow-glow-emerald border-emerald-500/60' : ''
                          }`} />
                        <button type="button" onClick={() => updateFieldValue(index, 'arrivalTime', true)}
                          className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-500 hover:text-emerald-400 transition-all font-mono-tech flex items-center justify-center text-xs font-bold">+</button>
                      </div>
                    </div>

                    {/* Burst Time */}
                    <div className="flex justify-between items-center bg-slate-950/60 rounded-lg p-2 border border-slate-900/60">
                      <div>
                        <span className="text-[8px] font-orbitron text-slate-500 uppercase block">Burst</span>
                        <span className="text-[10px] text-slate-500 block font-mono-tech">BT ms</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <button type="button" onClick={() => updateFieldValue(index, 'burstTime', false)}
                          className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-500 hover:text-amber-400 transition-all font-mono-tech flex items-center justify-center text-xs font-bold">-</button>
                        <input type="number" min="1" value={process.burstTime}
                          onChange={(e) => updateFieldDirect(index, 'burstTime', e.target.value)}
                          className={`w-12 bg-slate-950 border border-slate-800 focus:border-amber-500/50 rounded px-1 py-0.5 text-center text-xs font-bold font-mono-tech text-slate-200 outline-none transition-all duration-300 ${
                            activePulseIndex?.index === index && activePulseIndex?.field === 'burstTime'
                              ? 'text-amber-400 scale-110 shadow-glow-amber border-amber-500/60' : ''
                          }`} />
                        <button type="button" onClick={() => updateFieldValue(index, 'burstTime', true)}
                          className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-500 hover:text-amber-400 transition-all font-mono-tech flex items-center justify-center text-xs font-bold">+</button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Empty slot placeholders */}
            {Array.from({ length: Math.max(0, 8 - processes.length) }).map((_, i) => (
              <div key={`empty-${i}`}
                className="rounded-xl border border-dashed border-emerald-900/30 flex flex-col items-center justify-center min-h-[160px] text-slate-800 bg-slate-950/20 pointer-events-none">
                <Cpu className="w-5 h-5 opacity-10 mb-1 text-emerald-500" />
                <span className="text-[8px] font-orbitron tracking-wider text-slate-700">PCIe SLOT VACANT</span>
              </div>
            ))}
          </AnimatePresence>
        </div>

        {/* Footer Controls */}
        <div className="mt-8 pt-6 border-t border-emerald-900/20 flex flex-col sm:flex-row justify-between items-center gap-4 relative z-10">
          <button onClick={addProcess} disabled={processes.length >= 8}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/60 text-xs font-orbitron border border-slate-800 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
            <Plus className="w-4 h-4 text-emerald-400" /> SLOT NEW CHIP
          </button>

          <motion.button onClick={handleSubmit} disabled={isLoading}
            whileHover={{ scale: 1.03, boxShadow: '0 0 35px rgba(13, 242, 118, 0.25)' }}
            whileTap={{ scale: 0.97 }}
            className={`w-full sm:w-auto px-10 py-4 rounded-xl font-orbitron text-xs font-bold tracking-widest relative overflow-hidden transition-all ${
              isLoading
                ? 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
                : 'bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 text-slate-950 shadow-[0_0_25px_rgba(13,242,118,0.2)]'
            }`}>
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-slate-700 border-t-emerald-400 rounded-full animate-spin" />
                INITIALIZING...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2 uppercase">
                <Sparkles className="w-4 h-4 animate-pulse" /> INITIALIZE SCHEDULER ENGINE
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
