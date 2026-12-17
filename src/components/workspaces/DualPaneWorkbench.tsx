import React, { useEffect, useState, useCallback } from 'react';
import { Copy, Check, Download, RotateCcw, Sparkles, RefreshCw, ArrowRightLeft } from 'lucide-react';
import type { ToolParamDef } from '../../types/tool';
import { ParamControls } from './ParamControls';

interface DualPaneWorkbenchProps {
  toolId: string;
  mode: 'single' | 'dual' | 'generator';
  sampleInput: string;
  sampleInput2?: string;
  params?: ToolParamDef[];
  execute: (
    input: string,
    params: Record<string, string | number | boolean>,
    input2?: string
  ) => Promise<string> | string;
}

export const DualPaneWorkbench: React.FC<DualPaneWorkbenchProps> = ({
  toolId,
  mode,
  sampleInput,
  sampleInput2 = '',
  params = [],
  execute,
}) => {
  const buildDefaults = useCallback(() => {
    const d: Record<string, string | number | boolean> = {};
    for (const p of params) d[p.key] = p.defaultValue;
    return d;
  }, [params]);

  const [input, setInput] = useState(sampleInput);
  const [input2, setInput2] = useState(sampleInput2);
  const [paramVals, setParamVals] = useState<Record<string, string | number | boolean>>(buildDefaults);
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    setInput(sampleInput);
    setInput2(sampleInput2);
    setParamVals(buildDefaults());
    setCopied(false);
  }, [toolId, sampleInput, sampleInput2, buildDefaults]);

  useEffect(() => {
    let active = true;
    Promise.resolve(execute(input, paramVals, input2))
      .then((res) => {
        if (active) setOutput(res);
      })
      .catch((err) => {
        if (active) setOutput(`Error: ${(err as Error).message}`);
      });
    return () => {
      active = false;
    };
  }, [input, input2, paramVals, execute, nonce]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${toolId}-output.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = (s: string) => {
    const chars = s.length;
    const words = s.trim() ? s.trim().split(/\s+/).length : 0;
    const lines = s ? s.split(/\r?\n/).length : 0;
    return `${chars.toLocaleString()} chars · ${words.toLocaleString()} words · ${lines.toLocaleString()} lines`;
  };

  return (
    <div className="space-y-4">
      <ParamControls
        params={params}
        values={paramVals}
        onChange={(k, v) => setParamVals((prev) => ({ ...prev, [k]: v }))}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {mode !== 'generator' && (
            <button
              type="button"
              onClick={() => {
                setInput(sampleInput);
                if (mode === 'dual') setInput2(sampleInput2);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Load Sample
            </button>
          )}
          {mode === 'single' && output && (
            <button
              type="button"
              onClick={() => setInput(output)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-500" />
              Use Output as Input
            </button>
          )}
          {mode === 'generator' && (
            <button
              type="button"
              onClick={() => setNonce((n) => n + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Regenerate
            </button>
          )}
          {mode !== 'generator' && (
            <button
              type="button"
              onClick={() => {
                setInput('');
                setInput2('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Result'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Save .txt
          </button>
        </div>
      </div>

      {mode === 'generator' ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase tracking-wider">Generated Output</span>
            <span>{stats(output)}</span>
          </div>
          <textarea
            readOnly
            value={output}
            rows={12}
            className="w-full p-4 rounded-xl font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none resize-y"
          />
        </div>
      ) : (
        <div className={`grid gap-4 ${mode === 'dual' ? 'grid-cols-1 lg:grid-cols-3' : 'grid-cols-1 lg:grid-cols-2'}`}>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold uppercase tracking-wider">{mode === 'dual' ? 'Input A' : 'Input'}</span>
              <span>{stats(input)}</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={13}
              placeholder="Paste or type your content here..."
              className="w-full p-4 rounded-xl font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>

          {mode === 'dual' && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold uppercase tracking-wider">Input B</span>
                <span>{stats(input2)}</span>
              </div>
              <textarea
                value={input2}
                onChange={(e) => setInput2(e.target.value)}
                rows={13}
                placeholder="Second input for comparison..."
                className="w-full p-4 rounded-xl font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold uppercase tracking-wider">Output</span>
              <span>{stats(output)}</span>
            </div>
            <textarea
              readOnly
              value={output}
              rows={13}
              className="w-full p-4 rounded-xl font-mono text-sm bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none resize-y"
            />
          </div>
        </div>
      )}
    </div>
  );
};
