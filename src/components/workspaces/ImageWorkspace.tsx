import React, { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Upload, Download, Copy, Check, Sparkles, Volume2, Square } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { IMAGE_TOOL_MAP } from '../../engines/imageEngine';
import { createSampleImageCanvas, processImageOnCanvas } from '../../engines/canvasFilters';
import { ParamControls } from './ParamControls';

function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

export const ImageWorkspace: React.FC<{ tool: ToolDefinition }> = ({ tool }) => {
  const spec = IMAGE_TOOL_MAP[tool.id];
  const buildDefaults = useCallback(() => {
    const d: Record<string, string | number | boolean> = { ...(spec?.defaultParams ?? {}) };
    spec?.params?.forEach((p) => {
      if (d[p.key] === undefined) d[p.key] = p.defaultValue;
    });
    return d;
  }, [spec]);

  const [params, setParams] = useState<Record<string, string | number | boolean>>(buildDefaults);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | HTMLCanvasElement | null>(null);
  const [origBytes, setOrigBytes] = useState<number>(0);
  const [outUrl, setOutUrl] = useState<string>('');
  const [outBytes, setOutBytes] = useState<number>(0);
  const [outDims, setOutDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [exportMime, setExportMime] = useState<'image/png' | 'image/jpeg' | 'image/webp'>(
    (spec?.outputMime as 'image/png' | 'image/jpeg' | 'image/webp') || 'image/png'
  );
  const [copied, setCopied] = useState(false);

  // Mode-specific states
  const [qrSvg, setQrSvg] = useState('');
  const [qrPng, setQrPng] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [svgInput, setSvgInput] = useState(
    '<!-- Sample SVG -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">\n  <rect width="120" height="120" rx="24" fill="#6366f1" />\n  <circle cx="60" cy="60" r="32" fill="#ffffff" />\n</svg>'
  );
  const [base64In, setBase64In] = useState('');
  const [asciiOut, setAsciiOut] = useState('');
  const [inspectData, setInspectData] = useState<{
    w: number;
    h: number;
    aspect: string;
    avgHex: string;
    palette: string[];
    dataUri: string;
  } | null>(null);
  const [gridTiles, setGridTiles] = useState<string[]>([]);

  // Web Audio Tone Generator state
  const [freq, setFreq] = useState(440);
  const [wave, setWave] = useState<OscillatorType>('sine');
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<{ ctx: AudioContext; osc: OscillatorNode } | null>(null);

  useEffect(() => {
    setParams(buildDefaults());
    setExportMime((spec?.outputMime as 'image/png' | 'image/jpeg' | 'image/webp') || 'image/png');
    setCopied(false);
    if (!sourceImg) {
      const sample = createSampleImageCanvas();
      setSourceImg(sample);
      sample.toBlob((b) => setOrigBytes(b?.size ?? 0), 'image/png');
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.osc.stop();
        audioRef.current.ctx.close();
        audioRef.current = null;
        setPlaying(false);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool.id]);

  const handleUpload = (file: File) => {
    setOrigBytes(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setSourceImg(img);
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const loadSample = () => {
    const sample = createSampleImageCanvas();
    setSourceImg(sample);
    sample.toBlob((b) => setOrigBytes(b?.size ?? 0), 'image/png');
  };

  // Run mode effects
  useEffect(() => {
    if (!spec) return;

    if (spec.mode === 'canvas-filter' && sourceImg) {
      const canvas = processImageOnCanvas(sourceImg, spec.op || 'convert', params, exportMime);
      setOutDims({ w: canvas.width, h: canvas.height });
      const q = (Number(params.quality) || 88) / 100;
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          setOutBytes(blob.size);
          setOutUrl((prev) => {
            if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        },
        exportMime,
        q
      );
    }

    if (spec.mode === 'qr-code') {
      const text = String(params.text || 'https://omniforge.dev');
      const size = Number(params.size) || 320;
      const color = { dark: String(params.fg || '#0f172a'), light: String(params.bg || '#ffffff') };
      QRCode.toString(text, { type: 'svg', width: size, color, margin: 2 }).then(setQrSvg).catch(() => {});
      QRCode.toDataURL(text, { width: size, color, margin: 2 }).then(setQrPng).catch(() => {});
    }

    if (spec.mode === 'barcode') {
      const val = String(params.code || 'OMNI-2026');
      const c = document.createElement('canvas');
      c.width = 520;
      c.height = 180;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = String(params.bg || '#ffffff');
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = String(params.fg || '#0f172a');
      // Deterministic Code-style bar pattern from character codes
      let x = 28;
      const drawBar = (w: number) => { ctx.fillRect(x, 20, w, 118); x += w; };
      drawBar(4); x += 2; drawBar(2); x += 4;
      for (let i = 0; i < val.length && x < 470; i++) {
        const code = val.charCodeAt(i);
        for (let b = 0; b < 6; b++) {
          const w = ((code >> b) & 1) ? 4 : 2;
          if (b % 2 === 0) drawBar(w);
          else x += w;
        }
        x += 3;
      }
      drawBar(2); x += 2; drawBar(4);
      ctx.font = '600 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(val, c.width / 2, 162);
      setOutUrl(c.toDataURL('image/png'));
    }

    if (spec.mode === 'placeholder') {
      const w = Math.max(32, Math.min(2560, Number(params.width) || 800));
      const h = Math.max(32, Math.min(2560, Number(params.height) || 450));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = String(params.bg || '#e2e8f0');
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = String(params.fg || '#475569');
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = String(params.fg || '#475569');
      const label = String(params.label || `${w} × ${h}`);
      ctx.font = `700 ${Math.max(16, Math.min(64, Math.round(Math.min(w, h) / 7)))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, w / 2, h / 2);
      setOutDims({ w, h });
      setOutUrl(c.toDataURL('image/png'));
    }

    if (spec.mode === 'gradient-wallpaper') {
      const c = document.createElement('canvas');
      c.width = 1280;
      c.height = 720;
      const ctx = c.getContext('2d')!;
      const rad = ((Number(params.angle) || 135) * Math.PI) / 180;
      const x1 = 640 - Math.cos(rad) * 640;
      const y1 = 360 - Math.sin(rad) * 360;
      const x2 = 640 + Math.cos(rad) * 640;
      const y2 = 360 + Math.sin(rad) * 360;
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, String(params.c1 || '#4f46e5'));
      g.addColorStop(0.5, String(params.c2 || '#ec4899'));
      g.addColorStop(1, String(params.c3 || '#06b6d4'));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
      setOutDims({ w: 1280, h: 720 });
      setOutUrl(c.toDataURL('image/png'));
    }

    if (spec.mode === 'svg-wave') {
      const col = String(params.color || '#6366f1');
      const waves = Number(params.waves) || 3;
      const amp = Number(params.amp) || 45;
      const W = 1200, H = 220, mid = 110;
      let d = `M 0 ${mid}`;
      const seg = W / (waves * 2);
      for (let i = 0; i < waves * 2; i++) {
        const x1 = i * seg + seg / 2;
        const y1 = i % 2 === 0 ? mid - amp : mid + amp;
        const x2 = (i + 1) * seg;
        d += ` Q ${x1.toFixed(0)} ${y1.toFixed(0)}, ${x2.toFixed(0)} ${mid}`;
      }
      d += ` L ${W} ${H} L 0 ${H} Z`;
      setSvgMarkup(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">\n  <path d="${d}" fill="${col}" />\n</svg>`);
    }

    if (spec.mode === 'svg-blob') {
      const col = String(params.color || '#8b5cf6');
      const pts = Math.max(4, Number(params.points) || 7);
      const seed = Number(params.seed) || 42;
      const cx = 150, cy = 150, baseR = 95;
      const coords = Array.from({ length: pts }, (_, i) => {
        const ang = (i / pts) * Math.PI * 2;
        const jitter = Math.sin(seed * 1.7 + i * 2.3) * 24;
        const r = baseR + jitter;
        return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
      });
      let d = '';
      for (let i = 0; i < pts; i++) {
        const p0 = coords[i];
        const p1 = coords[(i + 1) % pts];
        const mx = (p0[0] + p1[0]) / 2;
        const my = (p0[1] + p1[1]) / 2;
        d += i === 0 ? `M ${mx.toFixed(1)} ${my.toFixed(1)}` : '';
        const next = coords[(i + 2) % pts];
        const mx2 = (p1[0] + next[0]) / 2;
        const my2 = (p1[1] + next[1]) / 2;
        d += ` Q ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}, ${mx2.toFixed(1)} ${my2.toFixed(1)}`;
      }
      setSvgMarkup(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">\n  <path d="${d} Z" fill="${col}" />\n</svg>`);
    }

    if (spec.mode === 'svg-optimizer') {
      const opt = svgInput
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s+/g, ' ')
        .replace(/>\s+</g, '><')
        .trim();
      setSvgMarkup(opt);
    }

    if (spec.mode === 'image-to-ascii' && sourceImg) {
      const cols = Math.max(24, Math.min(140, Number(params.cols) || 80));
      const sw = sourceImg instanceof HTMLImageElement ? sourceImg.naturalWidth : sourceImg.width;
      const sh = sourceImg instanceof HTMLImageElement ? sourceImg.naturalHeight : sourceImg.height;
      const rows = Math.max(10, Math.round((sh / sw) * cols * 0.5));
      const c = document.createElement('canvas');
      c.width = cols;
      c.height = rows;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(sourceImg, 0, 0, cols, rows);
      const data = ctx.getImageData(0, 0, cols, rows).data;
      const ramp = '@%#*+=-:. ';
      const lines: string[] = [];
      for (let y = 0; y < rows; y++) {
        let line = '';
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          line += ramp[Math.min(ramp.length - 1, Math.floor((lum / 255) * (ramp.length - 1)))];
        }
        lines.push(line);
      }
      setAsciiOut(lines.join('\n'));
    }

    if (spec.mode === 'image-inspector' && sourceImg) {
      const sw = sourceImg instanceof HTMLImageElement ? sourceImg.naturalWidth : sourceImg.width;
      const sh = sourceImg instanceof HTMLImageElement ? sourceImg.naturalHeight : sourceImg.height;
      const c = document.createElement('canvas');
      c.width = sw;
      c.height = sh;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(sourceImg, 0, 0);
      const dataUri = c.toDataURL('image/png');
      // Sample 40x40 thumbnail for palette & avg color
      const sm = document.createElement('canvas');
      sm.width = 40;
      sm.height = 40;
      sm.getContext('2d')!.drawImage(sourceImg, 0, 0, 40, 40);
      const px = sm.getContext('2d')!.getImageData(0, 0, 40, 40).data;
      let rSum = 0, gSum = 0, bSum = 0;
      const buckets = new Map<string, number>();
      for (let i = 0; i < px.length; i += 4) {
        rSum += px[i]; gSum += px[i + 1]; bSum += px[i + 2];
        const qr = Math.round(px[i] / 32) * 32;
        const qg = Math.round(px[i + 1] / 32) * 32;
        const qb = Math.round(px[i + 2] / 32) * 32;
        const hex = `#${[qr, qg, qb].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
        buckets.set(hex, (buckets.get(hex) ?? 0) + 1);
      }
      const n = px.length / 4;
      const toH = (x: number) => Math.round(x / n).toString(16).padStart(2, '0');
      const avgHex = `#${toH(rSum)}${toH(gSum)}${toH(bSum)}`;
      const palette = [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([h]) => h);
      const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b));
      const d = g(sw, sh) || 1;
      setInspectData({ w: sw, h: sh, aspect: `${sw / d}:${sh / d}`, avgHex, palette, dataUri });
    }

    if (spec.mode === 'grid-split' && sourceImg) {
      const rows = Number(params.rows) || 2;
      const cols = Number(params.cols) || 2;
      const sw = sourceImg instanceof HTMLImageElement ? sourceImg.naturalWidth : sourceImg.width;
      const sh = sourceImg instanceof HTMLImageElement ? sourceImg.naturalHeight : sourceImg.height;
      const tw = Math.floor(sw / cols);
      const th = Math.floor(sh / rows);
      const tiles: string[] = [];
      for (let r = 0; r < rows; r++) {
        for (let cl = 0; cl < cols; cl++) {
          const tc = document.createElement('canvas');
          tc.width = tw;
          tc.height = th;
          tc.getContext('2d')!.drawImage(sourceImg, cl * tw, r * th, tw, th, 0, 0, tw, th);
          tiles.push(tc.toDataURL('image/png'));
        }
      }
      setGridTiles(tiles);
    }
  }, [spec, sourceImg, params, exportMime, svgInput]);

  if (!spec) return null;

  const copyText = async (txt: string) => {
    await navigator.clipboard.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadUrl = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  const toggleTone = () => {
    if (playing && audioRef.current) {
      audioRef.current.osc.stop();
      audioRef.current.ctx.close();
      audioRef.current = null;
      setPlaying(false);
      return;
    }
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    osc.type = wave;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    audioRef.current = { ctx, osc };
    setPlaying(true);
  };

  // === AUDIO MODE ===
  if (spec.mode === 'tone-generator') {
    return (
      <div className="space-y-5 max-w-xl">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
          <div>
            <div className="flex justify-between text-sm font-medium mb-2">
              <span>Frequency</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">{freq} Hz</span>
            </div>
            <input
              type="range"
              min={20}
              max={2000}
              value={freq}
              onChange={(e) => {
                const f = Number(e.target.value);
                setFreq(f);
                if (audioRef.current) audioRef.current.osc.frequency.value = f;
              }}
              className="w-full accent-indigo-600"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[100, 256, 432, 440, 528, 1000].map((hz) => (
                <button
                  key={hz}
                  type="button"
                  onClick={() => {
                    setFreq(hz);
                    if (audioRef.current) audioRef.current.osc.frequency.value = hz;
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-mono bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 cursor-pointer"
                >
                  {hz} Hz
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            {(['sine', 'square', 'sawtooth', 'triangle'] as OscillatorType[]).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setWave(w);
                  if (audioRef.current) audioRef.current.osc.type = w;
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer border ${
                  wave === w
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTone}
            className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              playing ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {playing ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {playing ? 'Stop Tone' : 'Play Tone'}
          </button>
        </div>
      </div>
    );
  }

  // === QR CODE MODE ===
  if (spec.mode === 'qr-code') {
    return (
      <div className="space-y-5">
        <ParamControls params={spec.params ?? []} values={params} onChange={(k, v) => setParams((p) => ({ ...p, [k]: v }))} />
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
            {qrPng && <img src={qrPng} alt="QR Code" className="w-60 h-60 rounded-lg" />}
          </div>
          <div className="flex flex-col gap-2.5">
            <button type="button" onClick={() => downloadUrl(qrPng, `${tool.id}.png`)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer">
              <Download className="w-4 h-4" /> Download PNG
            </button>
            <button
              type="button"
              onClick={() => downloadUrl(`data:image/svg+xml;utf8,${encodeURIComponent(qrSvg)}`, `${tool.id}.svg`)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download SVG
            </button>
            <button type="button" onClick={() => copyText(qrSvg)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-medium cursor-pointer">
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />} Copy SVG Markup
            </button>
          </div>
        </div>
      </div>
    );
  }

  // === SVG WAVE / BLOB / OPTIMIZER ===
  if (spec.mode === 'svg-wave' || spec.mode === 'svg-blob' || spec.mode === 'svg-optimizer') {
    return (
      <div className="space-y-4">
        <ParamControls params={spec.params ?? []} values={params} onChange={(k, v) => setParams((p) => ({ ...p, [k]: v }))} />
        {spec.mode === 'svg-optimizer' && (
          <textarea value={svgInput} onChange={(e) => setSvgInput(e.target.value)} rows={6} className="w-full p-3 rounded-xl font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        )}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center min-h-48" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
        <div className="flex gap-2">
          <button type="button" onClick={() => copyText(svgMarkup)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy SVG
          </button>
          <button type="button" onClick={() => downloadUrl(`data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`, `${tool.id}.svg`)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Download .svg
          </button>
        </div>
        <pre className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950 text-xs font-mono overflow-x-auto">{svgMarkup}</pre>
      </div>
    );
  }

  // === STANDALONE CANVAS GENERATORS (BARCODE / PLACEHOLDER / WALLPAPER) ===
  if (spec.mode === 'barcode' || spec.mode === 'placeholder' || spec.mode === 'gradient-wallpaper') {
    return (
      <div className="space-y-4">
        <ParamControls params={spec.params ?? []} values={params} onChange={(k, v) => setParams((p) => ({ ...p, [k]: v }))} />
        <div className="p-6 rounded-2xl bg-slate-100/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-4">
          {outUrl && <img src={outUrl} alt={tool.name} className="max-h-96 rounded-xl shadow-md border border-slate-200 dark:border-slate-700" />}
          <button type="button" onClick={() => downloadUrl(outUrl, `${tool.id}.png`)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer">
            <Download className="w-4 h-4" /> Download PNG
          </button>
        </div>
      </div>
    );
  }

  // === BASE64 TO IMAGE ===
  if (spec.mode === 'base64-to-image') {
    const src = base64In.trim().startsWith('data:') ? base64In.trim() : base64In.trim() ? `data:image/png;base64,${base64In.trim()}` : '';
    return (
      <div className="space-y-4">
        <textarea value={base64In} onChange={(e) => setBase64In(e.target.value)} rows={5} placeholder="Paste data:image/png;base64,... or raw base64 string here" className="w-full p-4 rounded-xl font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        {src && (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-3">
            <img src={src} alt="Decoded" className="max-h-80 rounded-lg" />
            <button type="button" onClick={() => downloadUrl(src, 'decoded-image.png')} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">
              <Download className="w-4 h-4" /> Download Image
            </button>
          </div>
        )}
      </div>
    );
  }

  // === UPLOAD-BASED MODES (CANVAS FILTER, INSPECTOR, ASCII, GRID SPLIT) ===
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60">
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer">
          <Upload className="w-4 h-4" />
          Upload Image
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
        </label>
        <button type="button" onClick={loadSample} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-medium cursor-pointer">
          <Sparkles className="w-4 h-4 text-amber-500" /> Reset to Sample Image
        </button>
        <span className="text-xs text-slate-500 dark:text-slate-400">100% private — processed locally via HTML5 Canvas.</span>
      </div>

      <ParamControls params={spec.params ?? []} values={params} onChange={(k, v) => setParams((p) => ({ ...p, [k]: v }))} />

      {spec.mode === 'image-to-ascii' && (
        <div className="space-y-2">
          <button type="button" onClick={() => copyText(asciiOut)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy ASCII Art
          </button>
          <pre className="p-4 rounded-xl bg-slate-950 text-emerald-400 font-mono text-[9px] leading-[1.05] overflow-x-auto">{asciiOut}</pre>
        </div>
      )}

      {spec.mode === 'image-inspector' && inspectData && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"><div className="text-xs text-slate-500">Dimensions</div><div className="text-lg font-bold">{inspectData.w} × {inspectData.h}</div></div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"><div className="text-xs text-slate-500">Aspect Ratio</div><div className="text-lg font-bold">{inspectData.aspect}</div></div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"><div className="text-xs text-slate-500">Megapixels</div><div className="text-lg font-bold">{((inspectData.w * inspectData.h) / 1e6).toFixed(2)} MP</div></div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"><div className="text-xs text-slate-500">Average Color</div><div className="flex items-center gap-2 font-mono font-bold"><span className="w-4 h-4 rounded" style={{ background: inspectData.avgHex }} />{inspectData.avgHex}</div></div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase text-slate-500 mb-2">Dominant Palette Swatches (Click to Copy)</div>
            <div className="flex flex-wrap gap-2">
              {inspectData.palette.map((hex) => (
                <button key={hex} type="button" onClick={() => copyText(hex)} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs cursor-pointer hover:scale-105 transition-transform">
                  <span className="w-4 h-4 rounded-full border border-black/10" style={{ background: hex }} /> {hex}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span className="font-semibold uppercase">Base64 Data URI</span>
              <button type="button" onClick={() => copyText(inspectData.dataUri)} className="text-indigo-600 font-semibold cursor-pointer">{copied ? 'Copied!' : 'Copy Data URI'}</button>
            </div>
            <textarea readOnly value={inspectData.dataUri} rows={4} className="w-full p-3 rounded-xl font-mono text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800" />
          </div>
        </div>
      )}

      {spec.mode === 'grid-split' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {gridTiles.map((tile, i) => (
            <div key={i} className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col gap-2">
              <img src={tile} alt={`Tile ${i + 1}`} className="w-full rounded-lg" />
              <button type="button" onClick={() => downloadUrl(tile, `${tool.id}-tile-${i + 1}.png`)} className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer">
                Download Tile #{i + 1}
              </button>
            </div>
          ))}
        </div>
      )}

      {spec.mode === 'canvas-filter' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>Output: <strong className="text-slate-900 dark:text-slate-100">{outDims.w} × {outDims.h}px</strong></span>
              <span>Original: <strong>{formatBytes(origBytes)}</strong></span>
              <span>Processed: <strong className="text-emerald-600 dark:text-emerald-400">{formatBytes(outBytes)}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={exportMime}
                onChange={(e) => setExportMime(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/webp">WebP</option>
              </select>
              <button
                type="button"
                onClick={() => downloadUrl(outUrl, `${tool.id}.${exportMime.split('/')[1]}`)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer shadow-sm"
              >
                <Download className="w-4 h-4" /> Download Result
              </button>
            </div>
          </div>

          <div className="flex justify-center p-4 rounded-xl bg-[repeating-conic-gradient(#cbd5e1_0%_25%,transparent_0%_50%)] dark:bg-[repeating-conic-gradient(#1e293b_0%_25%,#0f172a_0%_50%)] [background-size:20px_20px]">
            {outUrl && <img src={outUrl} alt="Processed Preview" className="max-h-[420px] rounded shadow-md object-contain" />}
          </div>
        </div>
      )}
    </div>
  );
};
