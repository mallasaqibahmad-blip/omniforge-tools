import React from 'react';
import type { ToolParamDef } from '../../types/tool';

interface ParamControlsProps {
  params: ToolParamDef[];
  values: Record<string, string | number | boolean>;
  onChange: (key: string, value: string | number | boolean) => void;
}

export const ParamControls: React.FC<ParamControlsProps> = ({ params, values, onChange }) => {
  if (!params.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-100/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70">
      {params.map((p) => {
        const val = values[p.key] ?? p.defaultValue;

        if (p.type === 'boolean') {
          return (
            <label
              key={p.key}
              className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer select-none pt-1"
            >
              <input
                type="checkbox"
                checked={Boolean(val)}
                onChange={(e) => onChange(p.key, e.target.checked)}
                className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
              />
              {p.label}
            </label>
          );
        }

        if (p.type === 'select') {
          return (
            <div key={p.key} className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{p.label}</label>
              <select
                value={String(val)}
                onChange={(e) => onChange(p.key, e.target.value)}
                className="px-3 py-1.5 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {p.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (p.type === 'range') {
          return (
            <div key={p.key} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{p.label}</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{String(val)}</span>
              </div>
              <input
                type="range"
                min={p.min ?? 0}
                max={p.max ?? 100}
                step={p.step ?? 1}
                value={Number(val)}
                onChange={(e) => onChange(p.key, Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          );
        }

        if (p.type === 'color') {
          return (
            <div key={p.key} className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{p.label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={String(val)}
                  onChange={(e) => onChange(p.key, e.target.value)}
                  className="w-9 h-8 rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-transparent"
                />
                <input
                  type="text"
                  value={String(val)}
                  onChange={(e) => onChange(p.key, e.target.value)}
                  className="flex-1 px-2.5 py-1 rounded-lg text-sm font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          );
        }

        return (
          <div key={p.key} className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{p.label}</label>
            <input
              type={p.type === 'number' ? 'number' : 'text'}
              min={p.min}
              max={p.max}
              step={p.step}
              placeholder={p.placeholder}
              value={String(val)}
              onChange={(e) =>
                onChange(p.key, p.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)
              }
              className="px-3 py-1.5 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        );
      })}
    </div>
  );
};
