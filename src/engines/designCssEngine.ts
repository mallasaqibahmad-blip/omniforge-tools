import type { ToolDefinition } from '../types/tool';

export type DesignCssMode =
  | 'color-converter'
  | 'contrast-checker'
  | 'palette-generator'
  | 'color-mixer'
  | 'color-blindness'
  | 'tailwind-matcher'
  | 'css-gradient'
  | 'css-shadow'
  | 'css-text-shadow'
  | 'css-border-radius'
  | 'css-glass'
  | 'css-neumorphism'
  | 'css-flexbox'
  | 'css-grid'
  | 'css-transform'
  | 'css-filter'
  | 'css-clip-path'
  | 'css-triangle'
  | 'css-scrollbar'
  | 'css-clamp';

export interface DesignCssSpec {
  id: string;
  name: string;
  description: string;
  subcategory: string;
  tags: string[];
  popular?: boolean;
  mode: DesignCssMode;
  preset?: Record<string, string | number | boolean>;
}

// === Color Math Helpers ===
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16) || 0;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (x: number) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100, ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0, g = 0, b = 0;
  const hn = ((h % 360) + 360) % 360;
  if (hn < 60) { r = c; g = x; }
  else if (hn < 120) { r = x; g = c; }
  else if (hn < 180) { g = c; b = x; }
  else if (hn < 240) { g = x; b = c; }
  else if (hn < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function rgbToCmyk(r: number, g: number, b: number): { c: number; m: number; y: number; k: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

export function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(max * 100) };
}

export function relativeLuminance(r: number, g: number, b: number): number {
  const ch = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function contrastRatio(hex1: string, hex2: string): number {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const l1 = relativeLuminance(c1.r, c1.g, c1.b);
  const l2 = relativeLuminance(c2.r, c2.g, c2.b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export const DESIGN_CSS_SPECS: DesignCssSpec[] = [
  // === COLOR CONVERTERS & ANALYSIS ===
  { id: 'color-converter-all', name: 'Universal Color Converter (HEX / RGB / HSL / HSV / CMYK)', description: 'Convert any color live across HEX, RGB, RGBA, HSL, HSV, CMYK & CSS formats.', subcategory: 'Color Converters', tags: ['color', 'hex', 'rgb', 'hsl', 'cmyk'], popular: true, mode: 'color-converter' },
  { id: 'hex-to-rgb', name: 'HEX to RGB Color Converter', description: 'Convert CSS HEX color codes (#6366f1) to RGB values.', subcategory: 'Color Converters', tags: ['hex', 'rgb', 'color'], mode: 'color-converter', preset: { focus: 'rgb' } },
  { id: 'rgb-to-hex', name: 'RGB to HEX Color Converter', description: 'Convert Red, Green, Blue (0-255) values into HEX code.', subcategory: 'Color Converters', tags: ['rgb', 'hex', 'color'], mode: 'color-converter', preset: { focus: 'hex' } },
  { id: 'hex-to-hsl', name: 'HEX to HSL Color Converter', description: 'Convert HEX codes into CSS `hsl(h, s%, l%)` values.', subcategory: 'Color Converters', tags: ['hex', 'hsl', 'color'], mode: 'color-converter', preset: { focus: 'hsl' } },
  { id: 'hsl-to-hex', name: 'HSL to HEX Color Converter', description: 'Convert Hue, Saturation, Lightness values into HEX.', subcategory: 'Color Converters', tags: ['hsl', 'hex', 'color'], mode: 'color-converter', preset: { focus: 'hex' } },
  { id: 'hex-to-cmyk', name: 'HEX / RGB to CMYK Print Converter', description: 'Convert digital screen colors into CMYK ink percentages for print.', subcategory: 'Color Converters', tags: ['cmyk', 'print', 'hex'], mode: 'color-converter', preset: { focus: 'cmyk' } },
  { id: 'rgb-to-hsv', name: 'RGB / HEX to HSV (HSB) Converter', description: 'Convert RGB colors to Hue, Saturation, Brightness (HSV).', subcategory: 'Color Converters', tags: ['hsv', 'hsb', 'color'], mode: 'color-converter', preset: { focus: 'hsv' } },
  { id: 'wcag-contrast-checker', name: 'WCAG Color Contrast Checker (AA / AAA)', description: 'Test foreground & background color pairs for WCAG 2.1 accessibility compliance.', subcategory: 'Color Accessibility', tags: ['wcag', 'contrast', 'accessibility', 'a11y'], popular: true, mode: 'contrast-checker' },
  { id: 'color-blindness-simulator', name: 'Color Blindness Palette Simulator', description: 'Preview how any color appears under Protanopia, Deuteranopia, Tritanopia & Achromatopsia.', subcategory: 'Color Accessibility', tags: ['colorblind', 'a11y', 'simulation'], mode: 'color-blindness' },
  { id: 'tailwind-color-matcher', name: 'HEX to Nearest Tailwind CSS Color', description: 'Find the closest built-in Tailwind CSS color token (e.g. `indigo-500`) for any HEX.', subcategory: 'Color Converters', tags: ['tailwind', 'hex', 'shade'], popular: true, mode: 'tailwind-matcher' },

  // === PALETTE & COLOR MIXERS ===
  { id: 'color-palette-generator', name: 'Color Harmony Palette Generator', description: 'Generate Complementary, Analogous, Triadic, Tetradic & Monochromatic palettes.', subcategory: 'Color Palettes', tags: ['palette', 'harmony', 'scheme'], popular: true, mode: 'palette-generator', preset: { harmony: 'all' } },
  { id: 'complementary-colors', name: 'Complementary Color Finder', description: 'Find the exact opposite 180° complementary color pair.', subcategory: 'Color Palettes', tags: ['complementary', 'palette'], mode: 'palette-generator', preset: { harmony: 'complementary' } },
  { id: 'analogous-colors', name: 'Analogous Color Scheme Generator', description: 'Generate harmonious adjacent ±30° analogous colors.', subcategory: 'Color Palettes', tags: ['analogous', 'palette'], mode: 'palette-generator', preset: { harmony: 'analogous' } },
  { id: 'triadic-colors', name: 'Triadic Color Scheme Generator', description: 'Create vibrant 120°-spaced triadic color palettes.', subcategory: 'Color Palettes', tags: ['triadic', 'palette'], mode: 'palette-generator', preset: { harmony: 'triadic' } },
  { id: 'tetradic-colors', name: 'Tetradic / Square Color Scheme', description: 'Generate 4 balanced 90°-spaced square harmony colors.', subcategory: 'Color Palettes', tags: ['tetradic', 'palette'], mode: 'palette-generator', preset: { harmony: 'tetradic' } },
  { id: 'color-shades-tints', name: 'Color Shades & Tints Scale (50–950)', description: 'Generate a full 11-step UI shade scale from a single brand color.', subcategory: 'Color Palettes', tags: ['shades', 'tints', 'design system'], popular: true, mode: 'palette-generator', preset: { harmony: 'shades' } },
  { id: 'color-mixer-blender', name: 'Color Mixer & Gradient Step Blender', description: 'Blend two HEX colors in adjustable steps (0%–100%).', subcategory: 'Color Palettes', tags: ['mix', 'blend', 'interpolate'], mode: 'color-mixer' },

  // === CSS GENERATORS ===
  { id: 'css-linear-gradient', name: 'CSS Linear Gradient Generator', description: 'Design multi-stop linear gradients visually and copy CSS.', subcategory: 'CSS Generators', tags: ['css', 'gradient', 'linear'], popular: true, mode: 'css-gradient', preset: { kind: 'linear' } },
  { id: 'css-radial-gradient', name: 'CSS Radial Gradient Generator', description: 'Design radial spotlight gradients with live preview and CSS output.', subcategory: 'CSS Generators', tags: ['css', 'gradient', 'radial'], mode: 'css-gradient', preset: { kind: 'radial' } },
  { id: 'css-conic-gradient', name: 'CSS Conic Gradient Generator', description: 'Create pie-chart / color-wheel conic CSS gradients.', subcategory: 'CSS Generators', tags: ['css', 'gradient', 'conic'], mode: 'css-gradient', preset: { kind: 'conic' } },
  { id: 'css-box-shadow', name: 'CSS Box Shadow Generator', description: 'Tune X/Y offset, blur, spread, color & inset shadows interactively.', subcategory: 'CSS Generators', tags: ['css', 'box-shadow', 'elevation'], popular: true, mode: 'css-shadow' },
  { id: 'css-text-shadow', name: 'CSS Text Shadow Generator', description: 'Design crisp or glowing CSS `text-shadow` effects visually.', subcategory: 'CSS Generators', tags: ['css', 'text-shadow', 'glow'], mode: 'css-text-shadow' },
  { id: 'css-border-radius-blob', name: 'CSS 8-Point Fancy Border Radius Generator', description: 'Sculpt organic squircle & blob CSS `border-radius` shapes.', subcategory: 'CSS Generators', tags: ['css', 'border-radius', 'blob'], mode: 'css-border-radius' },
  { id: 'css-glassmorphism', name: 'CSS Glassmorphism Generator', description: 'Build frosted-glass `backdrop-filter: blur()` UI cards with live preview.', subcategory: 'CSS Generators', tags: ['css', 'glassmorphism', 'blur', 'backdrop'], popular: true, mode: 'css-glass' },
  { id: 'css-neumorphism', name: 'CSS Neumorphism (Soft UI) Generator', description: 'Create extruded & inset soft-UI shadow styles.', subcategory: 'CSS Generators', tags: ['css', 'neumorphism', 'soft ui'], mode: 'css-neumorphism' },
  { id: 'css-flexbox-playground', name: 'CSS Flexbox Layout Generator', description: 'Visually configure flex-direction, justify-content, align-items & gap.', subcategory: 'CSS Layout', tags: ['css', 'flexbox', 'layout'], popular: true, mode: 'css-flexbox' },
  { id: 'css-grid-generator', name: 'CSS Grid Layout Generator', description: 'Configure responsive CSS Grid columns, rows & gaps with instant CSS.', subcategory: 'CSS Layout', tags: ['css', 'grid', 'layout'], mode: 'css-grid' },
  { id: 'css-transform-generator', name: 'CSS 2D/3D Transform Generator', description: 'Preview rotate, scale, skew & translate transforms and copy CSS.', subcategory: 'CSS Generators', tags: ['css', 'transform', 'rotate', 'scale'], mode: 'css-transform' },
  { id: 'css-filter-generator', name: 'CSS Filter Playground', description: 'Combine CSS blur, brightness, contrast, grayscale, sepia & hue-rotate.', subcategory: 'CSS Generators', tags: ['css', 'filter', 'effects'], mode: 'css-filter' },
  { id: 'css-clip-path', name: 'CSS Clip-Path Polygon Generator', description: 'Generate CSS `clip-path` shapes (triangle, diamond, hexagon, star, chevron).', subcategory: 'CSS Generators', tags: ['css', 'clip-path', 'polygon'], mode: 'css-clip-path' },
  { id: 'css-triangle-generator', name: 'CSS Border Triangle Generator', description: 'Create pure CSS border-hack triangles pointing in any direction.', subcategory: 'CSS Generators', tags: ['css', 'triangle', 'arrow'], mode: 'css-triangle' },
  { id: 'css-scrollbar-styler', name: 'Custom CSS Scrollbar Generator', description: 'Style `::-webkit-scrollbar` width, track, and thumb colors.', subcategory: 'CSS Generators', tags: ['css', 'scrollbar', 'webkit'], mode: 'css-scrollbar' },
  { id: 'css-clamp-calculator', name: 'CSS clamp() Fluid Typography Calculator', description: 'Compute responsive `clamp(min, preferred, max)` CSS font-size formulas.', subcategory: 'CSS Layout', tags: ['css', 'clamp', 'typography', 'responsive'], popular: true, mode: 'css-clamp' },
];

// Add 35 curated CSS & Color presets (Tailwind shadows, glass themes, gradient presets, clip shapes)
const CSS_PRESETS: Array<{ id: string; name: string; desc: string; mode: DesignCssMode; preset: Record<string, string | number | boolean> }> = [
  { id: 'gradient-sunset', name: 'Sunset Glow Gradient Preset', desc: 'Warm coral-to-amber CSS linear gradient ready to copy.', mode: 'css-gradient', preset: { kind: 'linear', c1: '#f43f5e', c2: '#f59e0b', angle: 135 } },
  { id: 'gradient-ocean', name: 'Ocean Breeze Gradient Preset', desc: 'Deep cyan-to-indigo CSS gradient preset.', mode: 'css-gradient', preset: { kind: 'linear', c1: '#06b6d4', c2: '#3b82f6', angle: 120 } },
  { id: 'gradient-aurora', name: 'Northern Aurora Gradient Preset', desc: 'Emerald-to-violet luminous CSS gradient.', mode: 'css-gradient', preset: { kind: 'linear', c1: '#10b981', c2: '#8b5cf6', angle: 135 } },
  { id: 'gradient-midnight', name: 'Midnight Dark SaaS Gradient', desc: 'Slate-to-indigo dark mode hero gradient.', mode: 'css-gradient', preset: { kind: 'linear', c1: '#0f172a', c2: '#312e81', angle: 160 } },
  { id: 'gradient-peach', name: 'Warm Peach Cream Gradient', desc: 'Soft pastel rose-to-amber UI card gradient.', mode: 'css-gradient', preset: { kind: 'linear', c1: '#fda4af', c2: '#fde68a', angle: 90 } },
  { id: 'shadow-soft-card', name: 'Soft SaaS Card Shadow Preset', desc: 'Subtle elevated SaaS card box-shadow CSS.', mode: 'css-shadow', preset: { x: 0, y: 12, blur: 32, spread: -4, opacity: 12 } },
  { id: 'shadow-neon-glow', name: 'Electric Neon Glow Shadow', desc: 'Vibrant glowing box-shadow for dark mode CTAs.', mode: 'css-shadow', preset: { x: 0, y: 0, blur: 28, spread: 2, opacity: 65, color: '#6366f1' } },
  { id: 'shadow-brutalist', name: 'Neo-Brutalist Hard Offset Shadow', desc: 'Zero-blur crisp 6px offset neo-brutalist CSS shadow.', mode: 'css-shadow', preset: { x: 6, y: 6, blur: 0, spread: 0, opacity: 100, color: '#0f172a' } },
  { id: 'glass-frost-light', name: 'Light Frosted Glass Preset', desc: 'Crisp translucent white frosted glass card CSS.', mode: 'css-glass', preset: { blur: 16, opacity: 25, tint: '#ffffff' } },
  { id: 'glass-obsidian-dark', name: 'Dark Obsidian Glass Preset', desc: 'Sleek dark smoked glassmorphism card CSS.', mode: 'css-glass', preset: { blur: 20, opacity: 45, tint: '#0f172a' } },
  { id: 'clip-hexagon', name: 'CSS Hexagon Clip-Path Generator', desc: 'Generate responsive CSS hexagon clip-path polygon.', mode: 'css-clip-path', preset: { shape: 'hexagon' } },
  { id: 'clip-star', name: 'CSS 5-Point Star Clip-Path', desc: 'Generate responsive CSS 5-point star clip-path polygon.', mode: 'css-clip-path', preset: { shape: 'star' } },
  { id: 'clip-chevron', name: 'CSS Chevron Arrow Clip-Path', desc: 'Generate CSS right-pointing chevron banner clip-path.', mode: 'css-clip-path', preset: { shape: 'chevron' } },
  { id: 'clip-diamond', name: 'CSS Diamond Clip-Path', desc: 'Generate centered CSS diamond clip-path polygon.', mode: 'css-clip-path', preset: { shape: 'diamond' } },
];

for (const cp of CSS_PRESETS) {
  DESIGN_CSS_SPECS.push({
    id: cp.id,
    name: cp.name,
    description: cp.desc,
    subcategory: 'CSS Presets',
    tags: ['css', 'preset', cp.mode],
    mode: cp.mode,
    preset: cp.preset,
  });
}

export const DESIGN_CSS_MAP: Record<string, DesignCssSpec> = Object.fromEntries(
  DESIGN_CSS_SPECS.map((t) => [t.id, t])
);

export const DESIGN_CSS_TOOLS: ToolDefinition[] = DESIGN_CSS_SPECS.map((t) => ({
  id: t.id,
  name: t.name,
  description: t.description,
  category: 'color-css',
  subcategory: t.subcategory,
  engine: 'design-css',
  tags: t.tags,
  popular: t.popular,
  config: { mode: t.mode, preset: t.preset ?? {} },
}));
