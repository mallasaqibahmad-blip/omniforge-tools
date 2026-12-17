import React, { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import {
  DESIGN_CSS_MAP,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToHex,
  rgbToCmyk,
  rgbToHsv,
  contrastRatio,
} from '../../engines/designCssEngine';

const TAILWIND_TOKENS: Array<[string, string]> = [
  ['slate-900', '#0f172a'], ['slate-500', '#64748b'], ['gray-200', '#e5e7eb'],
  ['red-500', '#ef4444'], ['orange-500', '#f97316'], ['amber-500', '#f59e0b'],
  ['yellow-400', '#facc15'], ['lime-500', '#84cc16'], ['emerald-500', '#10b981'],
  ['teal-500', '#14b8a6'], ['cyan-500', '#06b6d4'], ['sky-500', '#0ea5e9'],
  ['blue-600', '#2563eb'], ['indigo-600', '#4f46e5'], ['indigo-500', '#6366f1'],
  ['violet-500', '#8b5cf6'], ['purple-600', '#9333ea'], ['fuchsia-500', '#d946ef'],
  ['pink-500', '#ec4899'], ['rose-500', '#f43f5e'],
];

export const DesignCssWorkspace: React.FC<{ tool: ToolDefinition }> = ({ tool }) => {
  const spec = DESIGN_CSS_MAP[tool.id];
  const preset = spec?.preset ?? {};

  const [hex, setHex] = useState('#6366f1');
  const [hex2, setHex2] = useState('#ec4899');
  const [fgHex, setFgHex] = useState('#0f172a');
  const [bgHex, setBgHex] = useState('#f8fafc');
  const [copied, setCopied] = useState('');

  // CSS controls
  const [angle, setAngle] = useState(Number(preset.angle ?? 135));
  const [gradKind, setGradKind] = useState(String(preset.kind ?? 'linear'));
  const [shX, setShX] = useState(Number(preset.x ?? 0));
  const [shY, setShY] = useState(Number(preset.y ?? 12));
  const [shBlur, setShBlur] = useState(Number(preset.blur ?? 28));
  const [shSpread, setShSpread] = useState(Number(preset.spread ?? -4));
  const [shOp, setShOp] = useState(Number(preset.opacity ?? 25));
  const [shCol, setShCol] = useState(String(preset.color ?? '#4f46e5'));
  const [shInset, setShInset] = useState(false);

  const [glassBlur, setGlassBlur] = useState(Number(preset.blur ?? 16));
  const [glassOp, setGlassOp] = useState(Number(preset.opacity ?? 22));
  const [glassTint, setGlassTint] = useState(String(preset.tint ?? '#ffffff'));

  const [br, setBr] = useState([30, 70, 70, 30, 30, 30, 70, 70]);
  const [flexDir, setFlexDir] = useState('row');
  const [flexJustify, setFlexJustify] = useState('center');
  const [flexAlign, setFlexAlign] = useState('center');
  const [flexGap, setFlexGap] = useState(12);
  const [gridCols, setGridCols] = useState(3);
  const [gridGap, setGridGap] = useState(16);
  const [rot, setRot] = useState(12);
  const [scale, setScale] = useState(1.05);
  const [skew, setSkew] = useState(0);
  const [fBlur, setFBlur] = useState(0);
  const [fBright, setFBright] = useState(110);
  const [fSat, setFSat] = useState(120);
  const [fHue, setFHue] = useState(0);
  const [clipShape, setClipShape] = useState(String(preset.shape ?? 'hexagon'));
  const [triDir, setTriDir] = useState('up');
  const [triSize, setTriSize] = useState(60);
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1280);
  const [minPx, setMinPx] = useState(18);
  const [maxPx, setMaxPx] = useState(48);

  useEffect(() => {
    const p = spec?.preset ?? {};
    if (p.c1) setHex(String(p.c1));
    if (p.c2) setHex2(String(p.c2));
    if (p.angle !== undefined) setAngle(Number(p.angle));
    if (p.kind) setGradKind(String(p.kind));
    if (p.x !== undefined) setShX(Number(p.x));
    if (p.y !== undefined) setShY(Number(p.y));
    if (p.blur !== undefined) { setShBlur(Number(p.blur)); setGlassBlur(Number(p.blur)); }
    if (p.spread !== undefined) setShSpread(Number(p.spread));
    if (p.opacity !== undefined) { setShOp(Number(p.opacity)); setGlassOp(Number(p.opacity)); }
    if (p.color) setShCol(String(p.color));
    if (p.tint) setGlassTint(String(p.tint));
    if (p.shape) setClipShape(String(p.shape));
    setCopied('');
  }, [tool.id, spec]);

  if (!spec) return null;

  const copy = async (txt: string, key = 'main') => {
    await navigator.clipboard.writeText(txt);
    setCopied(key);
    setTimeout(() => setCopied(''), 1500);
  };

  const CodeBox = ({ css, label = 'Generated CSS' }: { css: string; label?: string }) => (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-semibold uppercase tracking-wider">{label}</span>
        <button type="button" onClick={() => copy(css)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer">
          {copied === 'main' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied === 'main' ? 'Copied!' : 'Copy CSS'}
        </button>
      </div>
      <pre className="p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto">{css}</pre>
    </div>
  );

  // === COLOR CONVERTER ===
  if (spec.mode === 'color-converter') {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    const formats = [
      ['HEX', hex.toUpperCase()],
      ['RGB', `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`],
      ['RGBA', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`],
      ['HSL', `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`],
      ['HSV / HSB', `hsv(${hsv.h}°, ${hsv.s}%, ${hsv.v}%)`],
      ['CMYK', `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`],
    ];
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="w-16 h-16 rounded-xl cursor-pointer border-0 bg-transparent" />
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">Pick or enter HEX color</label>
            <input type="text" value={hex} onChange={(e) => setHex(e.target.value)} className="block px-3 py-2 rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
          </div>
          <div className="flex-1 min-w-44 h-16 rounded-xl border border-black/10 shadow-inner" style={{ background: hex }} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {formats.map(([label, val]) => (
            <button key={label} type="button" onClick={() => copy(val, label)} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-500 transition-colors cursor-pointer">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold">{label}</span>
                <span className="text-indigo-600">{copied === label ? 'Copied!' : 'Copy'}</span>
              </div>
              <div className="font-mono text-sm font-semibold truncate">{val}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // === WCAG CONTRAST CHECKER ===
  if (spec.mode === 'contrast-checker') {
    const ratio = contrastRatio(fgHex, bgHex);
    const aaNorm = ratio >= 4.5, aaaNorm = ratio >= 7.0, aaLarge = ratio >= 3.0;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <input type="color" value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="w-12 h-12 rounded-lg cursor-pointer" />
            <div><div className="text-xs text-slate-500">Text / Foreground</div><input value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="font-mono text-sm font-bold bg-transparent focus:outline-none" /></div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="w-12 h-12 rounded-lg cursor-pointer" />
            <div><div className="text-xs text-slate-500">Background</div><input value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="font-mono text-sm font-bold bg-transparent focus:outline-none" /></div>
          </div>
        </div>
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-2" style={{ backgroundColor: bgHex, color: fgHex }}>
          <div className="text-3xl font-extrabold">{ratio.toFixed(2)} : 1 Contrast Ratio</div>
          <p className="text-base">Sample body text — The quick brown fox jumps over the lazy dog.</p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[['WCAG AA Normal (≥4.5)', aaNorm], ['WCAG AAA Normal (≥7.0)', aaaNorm], ['WCAG AA Large (≥3.0)', aaLarge]].map(([lbl, pass]) => (
            <div key={String(lbl)} className={`p-3.5 rounded-xl border font-semibold text-sm text-center ${pass ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'}`}>
              {String(lbl)} — {pass ? 'PASS ✓' : 'FAIL ✗'}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // === PALETTES, TAILWIND, MIXER, BLINDNESS ===
  if (spec.mode === 'palette-generator' || spec.mode === 'tailwind-matcher' || spec.mode === 'color-mixer' || spec.mode === 'color-blindness') {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    let swatches: Array<{ label: string; hex: string }> = [];

    if (spec.mode === 'tailwind-matcher') {
      swatches = [...TAILWIND_TOKENS]
        .map(([name, tHex]) => {
          const t = hexToRgb(tHex);
          const dist = Math.hypot(rgb.r - t.r, rgb.g - t.g, rgb.b - t.b);
          return { label: `${name} (${tHex})`, hex: tHex, dist };
        })
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 6);
    } else if (spec.mode === 'color-mixer') {
      const rgb2 = hexToRgb(hex2);
      swatches = Array.from({ length: 7 }, (_, i) => {
        const t = i / 6;
        const h = rgbToHex(rgb.r + (rgb2.r - rgb.r) * t, rgb.g + (rgb2.g - rgb.g) * t, rgb.b + (rgb2.b - rgb.b) * t);
        return { label: `${Math.round(t * 100)}%`, hex: h };
      });
    } else if (spec.mode === 'color-blindness') {
      const sim = (m: number[]) =>
        rgbToHex(rgb.r * m[0] + rgb.g * m[1] + rgb.b * m[2], rgb.r * m[3] + rgb.g * m[4] + rgb.b * m[5], rgb.r * m[6] + rgb.g * m[7] + rgb.b * m[8]);
      swatches = [
        { label: 'Original Vision', hex },
        { label: 'Protanopia (No Red)', hex: sim([0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758]) },
        { label: 'Deuteranopia (No Green)', hex: sim([0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7]) },
        { label: 'Tritanopia (No Blue)', hex: sim([0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525]) },
        { label: 'Achromatopsia (Mono)', hex: rgbToHex(0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b, 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b, 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) },
      ];
    } else if (preset.harmony === 'shades') {
      const levels = [96, 90, 80, 70, 60, 50, 40, 30, 22, 14, 8];
      const names = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
      swatches = levels.map((l, i) => ({ label: `Shade ${names[i]}`, hex: hslToHex(hsl.h, hsl.s, l) }));
    } else {
      const h = hsl.h, s = hsl.s, l = hsl.l;
      const harm = String(preset.harmony ?? 'all');
      if (harm === 'complementary') swatches = [{ label: 'Base', hex }, { label: 'Complement (+180°)', hex: hslToHex(h + 180, s, l) }];
      else if (harm === 'analogous') swatches = [-30, 0, 30].map((d) => ({ label: `${d >= 0 ? '+' : ''}${d}°`, hex: hslToHex(h + d, s, l) }));
      else if (harm === 'triadic') swatches = [0, 120, 240].map((d) => ({ label: `+${d}°`, hex: hslToHex(h + d, s, l) }));
      else if (harm === 'tetradic') swatches = [0, 90, 180, 270].map((d) => ({ label: `+${d}°`, hex: hslToHex(h + d, s, l) }));
      else swatches = [
        { label: 'Base', hex },
        { label: 'Analogous -30°', hex: hslToHex(h - 30, s, l) },
        { label: 'Analogous +30°', hex: hslToHex(h + 30, s, l) },
        { label: 'Triadic +120°', hex: hslToHex(h + 120, s, l) },
        { label: 'Complement +180°', hex: hslToHex(h + 180, s, l) },
        { label: 'Triadic +240°', hex: hslToHex(h + 240, s, l) },
      ];
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-4 items-center p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <label className="flex items-center gap-2 text-sm font-medium">Base Color: <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="w-10 h-9 rounded cursor-pointer" /></label>
          {spec.mode === 'color-mixer' && (
            <label className="flex items-center gap-2 text-sm font-medium">Mix With: <input type="color" value={hex2} onChange={(e) => setHex2(e.target.value)} className="w-10 h-9 rounded cursor-pointer" /></label>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {swatches.map((sw, idx) => (
            <button key={`${sw.label}-${idx}`} type="button" onClick={() => copy(sw.hex, sw.label)} className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-left hover:scale-[1.02] transition-transform cursor-pointer">
              <div className="h-24 w-full" style={{ background: sw.hex }} />
              <div className="p-2.5">
                <div className="text-[11px] text-slate-500 truncate">{sw.label}</div>
                <div className="font-mono text-xs font-bold">{copied === sw.label ? 'Copied!' : sw.hex.toUpperCase()}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // === CSS GENERATORS ===
  let previewStyle: React.CSSProperties = {};
  let cssOut = '';
  let controls: React.ReactNode = null;

  if (spec.mode === 'css-gradient') {
    const bg =
      gradKind === 'radial'
        ? `radial-gradient(circle, ${hex}, ${hex2})`
        : gradKind === 'conic'
          ? `conic-gradient(from ${angle}deg, ${hex}, ${hex2}, ${hex})`
          : `linear-gradient(${angle}deg, ${hex}, ${hex2})`;
    previewStyle = { background: bg };
    cssOut = `background: ${bg};`;
    controls = (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <label className="text-xs font-medium flex flex-col gap-1">Type<select value={gradKind} onChange={(e) => setGradKind(e.target.value)} className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"><option value="linear">Linear</option><option value="radial">Radial</option><option value="conic">Conic</option></select></label>
        <label className="text-xs font-medium flex flex-col gap-1">Color 1<input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="w-full h-9 rounded" /></label>
        <label className="text-xs font-medium flex flex-col gap-1">Color 2<input type="color" value={hex2} onChange={(e) => setHex2(e.target.value)} className="w-full h-9 rounded" /></label>
        <label className="text-xs font-medium flex flex-col gap-1">Angle ({angle}°)<input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></label>
      </div>
    );
  } else if (spec.mode === 'css-shadow') {
    const rgb = hexToRgb(shCol);
    const val = `${shInset ? 'inset ' : ''}${shX}px ${shY}px ${shBlur}px ${shSpread}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(shOp / 100).toFixed(2)})`;
    previewStyle = { boxShadow: val };
    cssOut = `box-shadow: ${val};`;
    controls = (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
        <label>Offset X ({shX}px)<input type="range" min={-50} max={50} value={shX} onChange={(e) => setShX(Number(e.target.value))} className="w-full" /></label>
        <label>Offset Y ({shY}px)<input type="range" min={-50} max={50} value={shY} onChange={(e) => setShY(Number(e.target.value))} className="w-full" /></label>
        <label>Blur ({shBlur}px)<input type="range" min={0} max={80} value={shBlur} onChange={(e) => setShBlur(Number(e.target.value))} className="w-full" /></label>
        <label>Spread ({shSpread}px)<input type="range" min={-30} max={40} value={shSpread} onChange={(e) => setShSpread(Number(e.target.value))} className="w-full" /></label>
        <label>Opacity ({shOp}%)<input type="range" min={5} max={100} value={shOp} onChange={(e) => setShOp(Number(e.target.value))} className="w-full" /></label>
        <div className="flex items-center gap-3"><input type="color" value={shCol} onChange={(e) => setShCol(e.target.value)} className="w-9 h-8" /><label className="flex items-center gap-1.5"><input type="checkbox" checked={shInset} onChange={(e) => setShInset(e.target.checked)} />Inset</label></div>
      </div>
    );
  } else if (spec.mode === 'css-text-shadow') {
    const rgb = hexToRgb(shCol);
    const val = `${shX}px ${shY}px ${shBlur}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(shOp / 100).toFixed(2)})`;
    cssOut = `text-shadow: ${val};`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50">
          <label>X ({shX}px)<input type="range" min={-20} max={20} value={shX} onChange={(e) => setShX(Number(e.target.value))} className="w-full" /></label>
          <label>Y ({shY}px)<input type="range" min={-20} max={20} value={shY} onChange={(e) => setShY(Number(e.target.value))} className="w-full" /></label>
          <label>Blur ({shBlur}px)<input type="range" min={0} max={40} value={shBlur} onChange={(e) => setShBlur(Number(e.target.value))} className="w-full" /></label>
          <label>Color<input type="color" value={shCol} onChange={(e) => setShCol(e.target.value)} className="w-full h-8" /></label>
        </div>
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-4xl font-extrabold" style={{ textShadow: val }}>
          OmniForge Typography
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  } else if (spec.mode === 'css-glass') {
    const rgb = hexToRgb(glassTint);
    const bgRgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(glassOp / 100).toFixed(2)})`;
    cssOut = `background: ${bgRgba};\nbackdrop-filter: blur(${glassBlur}px);\n-webkit-backdrop-filter: blur(${glassBlur}px);\nborder: 1px solid rgba(255, 255, 255, 0.25);\nborder-radius: 16px;`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3 text-xs p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50">
          <label>Blur ({glassBlur}px)<input type="range" min={0} max={40} value={glassBlur} onChange={(e) => setGlassBlur(Number(e.target.value))} className="w-full" /></label>
          <label>Opacity ({glassOp}%)<input type="range" min={5} max={85} value={glassOp} onChange={(e) => setGlassOp(Number(e.target.value))} className="w-full" /></label>
          <label>Glass Tint<input type="color" value={glassTint} onChange={(e) => setGlassTint(e.target.value)} className="w-full h-8" /></label>
        </div>
        <div className="p-12 rounded-2xl bg-gradient-to-br from-indigo-600 via-fuchsia-500 to-amber-400 flex items-center justify-center">
          <div className="p-8 rounded-2xl text-white font-bold text-lg shadow-xl border border-white/25" style={{ background: bgRgba, backdropFilter: `blur(${glassBlur}px)` }}>
            Frosted Glassmorphism Card
          </div>
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  } else if (spec.mode === 'css-neumorphism') {
    cssOut = `border-radius: 24px;\nbackground: #e2e8f0;\nbox-shadow: 10px 10px 24px #bec8d4, -10px -10px 24px #ffffff;`;
    return (
      <div className="space-y-4">
        <div className="p-14 rounded-2xl bg-[#e2e8f0] flex items-center justify-center">
          <div className="w-44 h-44 rounded-3xl flex items-center justify-center font-bold text-slate-700" style={{ background: '#e2e8f0', boxShadow: '10px 10px 24px #bec8d4, -10px -10px 24px #ffffff' }}>
            Soft UI
          </div>
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  } else if (spec.mode === 'css-border-radius') {
    const val = `${br[0]}% ${br[1]}% ${br[2]}% ${br[3]}% / ${br[4]}% ${br[5]}% ${br[6]}% ${br[7]}%`;
    previewStyle = { borderRadius: val, background: 'linear-gradient(135deg,#6366f1,#ec4899)' };
    cssOut = `border-radius: ${val};`;
    controls = (
      <div className="grid grid-cols-4 gap-2 text-xs">
        {br.map((v, i) => (
          <label key={i}>Corner {i + 1} ({v}%)<input type="range" min={0} max={100} value={v} onChange={(e) => setBr((prev) => prev.map((x, idx) => (idx === i ? Number(e.target.value) : x)))} className="w-full" /></label>
        ))}
      </div>
    );
  } else if (spec.mode === 'css-flexbox') {
    cssOut = `display: flex;\nflex-direction: ${flexDir};\njustify-content: ${flexJustify};\nalign-items: ${flexAlign};\ngap: ${flexGap}px;`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50">
          <label>Direction<select value={flexDir} onChange={(e) => setFlexDir(e.target.value)} className="w-full mt-1 px-2 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"><option value="row">row</option><option value="column">column</option></select></label>
          <label>Justify<select value={flexJustify} onChange={(e) => setFlexJustify(e.target.value)} className="w-full mt-1 px-2 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"><option value="flex-start">flex-start</option><option value="center">center</option><option value="space-between">space-between</option><option value="space-around">space-around</option></select></label>
          <label>Align<select value={flexAlign} onChange={(e) => setFlexAlign(e.target.value)} className="w-full mt-1 px-2 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"><option value="stretch">stretch</option><option value="flex-start">flex-start</option><option value="center">center</option><option value="flex-end">flex-end</option></select></label>
          <label>Gap ({flexGap}px)<input type="range" min={0} max={40} value={flexGap} onChange={(e) => setFlexGap(Number(e.target.value))} className="w-full mt-2" /></label>
        </div>
        <div className="p-6 h-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" style={{ display: 'flex', flexDirection: flexDir as 'row' | 'column', justifyContent: flexJustify, alignItems: flexAlign, gap: `${flexGap}px` }}>
          {[1, 2, 3].map((n) => <div key={n} className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold">Item {n}</div>)}
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  } else if (spec.mode === 'css-grid') {
    cssOut = `display: grid;\ngrid-template-columns: repeat(${gridCols}, minmax(0, 1fr));\ngap: ${gridGap}px;`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-xs p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50">
          <label>Columns ({gridCols})<input type="range" min={1} max={6} value={gridCols} onChange={(e) => setGridCols(Number(e.target.value))} className="w-full" /></label>
          <label>Gap ({gridGap}px)<input type="range" min={0} max={40} value={gridGap} onChange={(e) => setGridGap(Number(e.target.value))} className="w-full" /></label>
        </div>
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" style={{ display: 'grid', gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`, gap: `${gridGap}px` }}>
          {[1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="py-5 rounded-xl bg-indigo-600/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-300 font-bold text-center">Cell {n}</div>)}
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  } else if (spec.mode === 'css-transform') {
    const val = `rotate(${rot}deg) scale(${scale}) skewX(${skew}deg)`;
    previewStyle = { transform: val, background: 'linear-gradient(135deg,#6366f1,#06b6d4)' };
    cssOut = `transform: ${val};`;
    controls = (
      <div className="grid grid-cols-3 gap-3 text-xs">
        <label>Rotate ({rot}°)<input type="range" min={-180} max={180} value={rot} onChange={(e) => setRot(Number(e.target.value))} className="w-full" /></label>
        <label>Scale ({scale})<input type="range" min={0.4} max={1.6} step={0.05} value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full" /></label>
        <label>Skew ({skew}°)<input type="range" min={-45} max={45} value={skew} onChange={(e) => setSkew(Number(e.target.value))} className="w-full" /></label>
      </div>
    );
  } else if (spec.mode === 'css-filter') {
    const val = `blur(${fBlur}px) brightness(${fBright}%) saturate(${fSat}%) hue-rotate(${fHue}deg)`;
    previewStyle = { filter: val, background: 'linear-gradient(135deg,#f43f5e,#f59e0b,#10b981)' };
    cssOut = `filter: ${val};`;
    controls = (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <label>Blur ({fBlur}px)<input type="range" min={0} max={16} value={fBlur} onChange={(e) => setFBlur(Number(e.target.value))} className="w-full" /></label>
        <label>Brightness ({fBright}%)<input type="range" min={30} max={200} value={fBright} onChange={(e) => setFBright(Number(e.target.value))} className="w-full" /></label>
        <label>Saturate ({fSat}%)<input type="range" min={0} max={250} value={fSat} onChange={(e) => setFSat(Number(e.target.value))} className="w-full" /></label>
        <label>Hue ({fHue}°)<input type="range" min={0} max={360} value={fHue} onChange={(e) => setFHue(Number(e.target.value))} className="w-full" /></label>
      </div>
    );
  } else if (spec.mode === 'css-clip-path') {
    const SHAPES: Record<string, string> = {
      hexagon: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
      diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
      star: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
      chevron: 'polygon(75% 0%, 100% 50%, 75% 100%, 0% 100%, 25% 50%, 0% 0%)',
      triangle: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    };
    const cp = SHAPES[clipShape] ?? SHAPES.hexagon;
    previewStyle = { clipPath: cp, background: 'linear-gradient(135deg,#8b5cf6,#ec4899)' };
    cssOut = `clip-path: ${cp};`;
    controls = (
      <div className="flex flex-wrap gap-2">
        {Object.keys(SHAPES).map((s) => (
          <button key={s} type="button" onClick={() => setClipShape(s)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${clipShape === s ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'}`}>{s}</button>
        ))}
      </div>
    );
  } else if (spec.mode === 'css-triangle') {
    const b = `${triSize}px solid transparent`;
    const solid = `${triSize}px solid ${hex}`;
    const styleMap: Record<string, React.CSSProperties> = {
      up: { borderLeft: b, borderRight: b, borderBottom: solid },
      down: { borderLeft: b, borderRight: b, borderTop: solid },
      left: { borderTop: b, borderBottom: b, borderRight: solid },
      right: { borderTop: b, borderBottom: b, borderLeft: solid },
    };
    cssOut = `width: 0;\nheight: 0;\n${Object.entries(styleMap[triDir]).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}: ${v};`).join('\n')}`;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-4 items-center p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-xs">
          <select value={triDir} onChange={(e) => setTriDir(e.target.value)} className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"><option value="up">Up</option><option value="down">Down</option><option value="left">Left</option><option value="right">Right</option></select>
          <label>Size ({triSize}px)<input type="range" min={20} max={120} value={triSize} onChange={(e) => setTriSize(Number(e.target.value))} className="ml-2" /></label>
          <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} />
        </div>
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-center">
          <div style={{ width: 0, height: 0, ...styleMap[triDir] }} />
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  } else if (spec.mode === 'css-scrollbar') {
    cssOut = `::-webkit-scrollbar {\n  width: 10px;\n}\n::-webkit-scrollbar-track {\n  background: #f1f5f9;\n}\n::-webkit-scrollbar-thumb {\n  background: ${hex};\n  border-radius: 9999px;\n}`;
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50 flex items-center gap-3 text-xs">
          <span>Thumb Color:</span><input type="color" value={hex} onChange={(e) => setHex(e.target.value)} />
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  } else if (spec.mode === 'css-clamp') {
    const slope = ((maxPx - minPx) / Math.max(1, maxVw - minVw)) * 100;
    const yInt = (minPx - (slope / 100) * minVw) / 16;
    const clamp = `clamp(${(minPx / 16).toFixed(3)}rem, ${yInt.toFixed(3)}rem + ${slope.toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
    cssOut = `font-size: ${clamp};`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50">
          <label>Min Font (px)<input type="number" value={minPx} onChange={(e) => setMinPx(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" /></label>
          <label>Max Font (px)<input type="number" value={maxPx} onChange={(e) => setMaxPx(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" /></label>
          <label>Min Viewport (px)<input type="number" value={minVw} onChange={(e) => setMinVw(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" /></label>
          <label>Max Viewport (px)<input type="number" value={maxVw} onChange={(e) => setMaxVw(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" /></label>
        </div>
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold" style={{ fontSize: clamp }}>
          Fluid Responsive Heading
        </div>
        <CodeBox css={cssOut} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {controls && <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50">{controls}</div>}
      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
        <div className="w-44 h-44 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700" style={previewStyle} />
      </div>
      <CodeBox css={cssOut} />
    </div>
  );
};
