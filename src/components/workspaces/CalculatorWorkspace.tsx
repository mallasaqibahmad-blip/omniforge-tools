import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Copy, Check, Play, Pause, RotateCcw, Flag } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { CALCULATOR_MAP } from '../../engines/calculatorEngine';

export const CalculatorWorkspace: React.FC<{ tool: ToolDefinition }> = ({ tool }) => {
  const spec = CALCULATOR_MAP[tool.id];

  const buildDefaults = useCallback(() => {
    const d: Record<string, string | number> = {};
    spec?.inputs.forEach((inp) => { d[inp.key] = inp.defaultValue; });
    return d;
  }, [spec]);

  const [values, setValues] = useState<Record<string, string | number>>(buildDefaults);
  const [copied, setCopied] = useState('');

  // Live timer state (countdown / stopwatch / pomodoro)
  const [running, setRunning] = useState(false);
  const [ms, setMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const [pomMode, setPomMode] = useState<'focus' | 'break'>('focus');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const defs = buildDefaults();
    setValues(defs);
    setRunning(false);
    setLaps([]);
    setPomMode('focus');
    if (spec?.liveMode === 'countdown') setMs(Number(defs.minutes ?? 5) * 60 * 1000);
    else if (spec?.liveMode === 'pomodoro') setMs(Number(defs.focusMin ?? 25) * 60 * 1000);
    else setMs(0);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [tool.id, spec, buildDefaults]);

  useEffect(() => {
    if (!running || !spec?.liveMode) return;
    const step = spec.liveMode === 'stopwatch' ? 50 : 250;
    let last = performance.now();
    timerRef.current = window.setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      setMs((prev) => {
        if (spec.liveMode === 'stopwatch') return prev + delta;
        const next = prev - delta;
        if (next <= 0) {
          setRunning(false);
          return 0;
        }
        return next;
      });
    }, step);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [running, spec?.liveMode]);

  if (!spec) return null;

  const fmtClock = (totalMs: number, showCentis = false) => {
    const totSec = Math.max(0, Math.floor(totalMs / 1000));
    const hrs = Math.floor(totSec / 3600);
    const mins = Math.floor((totSec % 3600) / 60);
    const secs = totSec % 60;
    const centis = Math.floor((totalMs % 1000) / 10);
    const base = hrs > 0
      ? `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    return showCentis ? `${base}.${String(centis).padStart(2, '0')}` : base;
  };

  if (spec.liveMode) {
    return (
      <div className="max-w-xl space-y-5">
        {spec.liveMode !== 'stopwatch' && (
          <div className="flex flex-wrap gap-2">
            {(spec.liveMode === 'pomodoro'
              ? [
                  { label: 'Focus (25m)', m: 25, mode: 'focus' as const },
                  { label: 'Short Break (5m)', m: 5, mode: 'break' as const },
                  { label: 'Long Break (15m)', m: 15, mode: 'break' as const },
                ]
              : [
                  { label: '1 min', m: 1, mode: 'focus' as const },
                  { label: '5 min', m: 5, mode: 'focus' as const },
                  { label: '10 min', m: 10, mode: 'focus' as const },
                  { label: '30 min', m: 30, mode: 'focus' as const },
                ]
            ).map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => { setRunning(false); setPomMode(p.mode); setMs(p.m * 60 * 1000); }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-5">
          {spec.liveMode === 'pomodoro' && (
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase ${pomMode === 'focus' ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
              {pomMode === 'focus' ? 'Focus Session' : 'Break Time'}
            </span>
          )}
          <div className="font-mono text-5xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {fmtClock(ms, spec.liveMode === 'stopwatch')}
          </div>
          {ms === 0 && spec.liveMode !== 'stopwatch' && (
            <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">Time is up!</div>
          )}
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start'}
            </button>
            {spec.liveMode === 'stopwatch' && (
              <button
                type="button"
                onClick={() => setLaps((l) => [ms, ...l])}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold cursor-pointer"
              >
                <Flag className="w-4 h-4" /> Lap
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setLaps([]);
                setMs(spec.liveMode === 'stopwatch' ? 0 : (spec.liveMode === 'pomodoro' ? 25 : 5) * 60 * 1000);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>

        {laps.length > 0 && (
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
            {laps.map((lapMs, i) => (
              <div key={i} className="px-4 py-2 flex justify-between font-mono text-sm">
                <span className="text-slate-500">Lap #{laps.length - i}</span>
                <span className="font-bold">{fmtClock(lapMs, true)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const out = spec.compute(values);

  const copyMetric = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 1400);
  };

  return (
    <div className="space-y-5">
      {spec.inputs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {spec.inputs.map((inp) => (
            <div key={inp.key} className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{inp.label}</label>
              {inp.type === 'select' ? (
                <select
                  value={String(values[inp.key] ?? inp.defaultValue)}
                  onChange={(e) => setValues((p) => ({ ...p, [inp.key]: e.target.value }))}
                  className="px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                >
                  {inp.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input
                  type={inp.type}
                  min={inp.min}
                  max={inp.max}
                  step={inp.step ?? 'any'}
                  value={String(values[inp.key] ?? inp.defaultValue)}
                  onChange={(e) => setValues((p) => ({ ...p, [inp.key]: e.target.value }))}
                  className="px-3 py-2 rounded-xl text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {out.metrics.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => copyMetric(m.value, m.label)}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              m.highlight
                ? 'bg-indigo-50/70 dark:bg-indigo-950/35 border-indigo-200 dark:border-indigo-800 hover:border-indigo-400'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{m.label}</span>
              {copied === m.label ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 opacity-40" />}
            </div>
            <div className={`font-mono text-lg font-bold break-words ${m.highlight ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-900 dark:text-slate-100'}`}>
              {m.value}
            </div>
          </button>
        ))}
      </div>

      {out.formula && (
        <div className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 font-mono text-xs text-slate-600 dark:text-slate-300">
          Formula: {out.formula}
        </div>
      )}

      {out.notes && (
        <div className="text-xs text-slate-500 dark:text-slate-400">{out.notes}</div>
      )}

      {out.table && out.table.rows.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase">
              <tr>
                {out.table.headers.map((h) => <th key={h} className="px-4 py-2.5">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {out.table.rows.slice(0, 60).map((row, ri) => (
                <tr key={ri} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {row.map((cell, ci) => <td key={ci} className="px-4 py-2">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
