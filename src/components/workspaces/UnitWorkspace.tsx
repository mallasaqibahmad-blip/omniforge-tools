import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Copy, Check } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import {
  UNIT_DOMAIN_MAP,
  NUMBER_BASES,
  convertUnitValue,
  convertNumberBase,
} from '../../engines/unitEngine';

function formatNum(n: number, precision: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs < 1e-6 || abs >= 1e12) return n.toExponential(Math.min(8, precision));
  return Number(n.toFixed(precision)).toLocaleString(undefined, { maximumFractionDigits: precision });
}

export const UnitWorkspace: React.FC<{ tool: ToolDefinition }> = ({ tool }) => {
  const kind = String(tool.config.kind || 'domain');
  const domainId = String(tool.config.domainId || 'length');
  const domain = UNIT_DOMAIN_MAP[domainId];

  const [fromId, setFromId] = useState(String(tool.config.fromId || 'km'));
  const [toId, setToId] = useState(String(tool.config.toId || 'mi'));
  const [valStr, setValStr] = useState(String(tool.config.defaultValue ?? '1'));
  const [precision, setPrecision] = useState(6);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    setFromId(String(tool.config.fromId || 'km'));
    setToId(String(tool.config.toId || 'mi'));
    setValStr(String(tool.config.defaultValue ?? '1'));
    setCopied('');
  }, [tool.id, tool.config]);

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const copyVal = async (txt: string, key = 'main') => {
    await navigator.clipboard.writeText(txt);
    setCopied(key);
    setTimeout(() => setCopied(''), 1400);
  };

  // === NUMBER BASE / ROMAN MODE ===
  if (kind === 'base') {
    const result = convertNumberBase(valStr, fromId, toId);
    const fromBase = NUMBER_BASES.find((b) => b.id === fromId);
    const toBase = NUMBER_BASES.find((b) => b.id === toId);

    return (
      <div className="space-y-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-500">From ({fromBase?.name})</label>
              <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {NUMBER_BASES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <input value={valStr} onChange={(e) => setValStr(e.target.value)} placeholder="Enter value..." className="w-full px-4 py-3 rounded-xl font-mono text-lg font-bold bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <button type="button" onClick={swap} title="Swap bases" className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-indigo-900/40 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer transition-colors">
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-500">To ({toBase?.name})</label>
              <select value={toId} onChange={(e) => setToId(e.target.value)} className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {NUMBER_BASES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <div className="flex items-center justify-between px-4 py-3 rounded-xl font-mono text-lg font-bold bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300">
                <span className="truncate">{result || '—'}</span>
                <button type="button" onClick={() => copyVal(result)} className="ml-2 text-xs font-sans font-semibold flex items-center gap-1 cursor-pointer">
                  {copied === 'main' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">All Bases Simultaneously</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {NUMBER_BASES.map((b) => {
              const out = convertNumberBase(valStr, fromId, b.id);
              return (
                <button key={b.id} type="button" onClick={() => copyVal(out, b.id)} className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-500 cursor-pointer">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>{b.name}</span>
                    <span className="text-indigo-600">{copied === b.id ? 'Copied!' : b.symbol}</span>
                  </div>
                  <div className="font-mono text-sm font-bold truncate">{out || '—'}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (!domain) return null;

  const numVal = parseFloat(valStr);
  const outVal = convertUnitValue(domain, numVal, fromId, toId);
  const fromUnit = domain.units.find((u) => u.id === fromId);
  const toUnit = domain.units.find((u) => u.id === toId);
  const oneUnitFactor = convertUnitValue(domain, 1, fromId, toId);

  const quickRefs = [1, 5, 10, 25, 50, 100, 500, 1000];

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            1 {fromUnit?.symbol} = {formatNum(oneUnitFactor, 6)} {toUnit?.symbol}
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Decimals:
            <select value={precision} onChange={(e) => setPrecision(Number(e.target.value))} className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono">
              {[2, 4, 6, 8, 10].map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-slate-500">From</label>
            <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {domain.units.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>)}
            </select>
            <input type="number" step="any" value={valStr} onChange={(e) => setValStr(e.target.value)} className="w-full px-4 py-3 rounded-xl font-mono text-xl font-bold bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          <button type="button" onClick={swap} title="Swap units" className="h-12 px-4 rounded-xl bg-slate-100 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-indigo-900/40 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer transition-colors">
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-slate-500">To</label>
            <select value={toId} onChange={(e) => setToId(e.target.value)} className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {domain.units.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>)}
            </select>
            <div className="flex items-center justify-between px-4 py-3 rounded-xl font-mono text-xl font-bold bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300">
              <span className="truncate">{formatNum(outVal, precision)} {toUnit?.symbol}</span>
              <button type="button" onClick={() => copyVal(String(outVal))} className="ml-2 cursor-pointer">
                {copied === 'main' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">All {domain.subcategory} Units</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {domain.units.map((u) => {
            const v = convertUnitValue(domain, numVal, fromId, u.id);
            const str = formatNum(v, precision);
            return (
              <button key={u.id} type="button" onClick={() => copyVal(str, u.id)} className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${u.id === toId ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400'}`}>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span className="truncate">{u.name}</span>
                  <span>{copied === u.id ? '✓' : u.symbol}</span>
                </div>
                <div className="font-mono text-sm font-bold truncate mt-0.5">{str}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Quick Reference Table ({fromUnit?.symbol} → {toUnit?.symbol})
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          {quickRefs.map((q) => (
            <div key={q} className="px-4 py-2.5 flex justify-between text-xs font-mono">
              <span className="text-slate-500">{q} {fromUnit?.symbol}</span>
              <span className="font-semibold">{formatNum(convertUnitValue(domain, q, fromId, toId), 4)} {toUnit?.symbol}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
