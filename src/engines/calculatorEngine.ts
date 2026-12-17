import type { ToolDefinition } from '../types/tool';
import type { CalcToolSpec } from './calculatorTypes';
import { MATH_SCIENCE_SPECS } from './calcMathScience';
import { FINANCE_HEALTH_DATE_SPECS } from './calcFinanceHealthDate';

const num = (v: string | number, fallback = 0) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : fallback;
};

const fmt = (n: number, d = 4) =>
  Number.isFinite(n) ? Number(n.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d }) : 'N/A';

const EXTRA_CALCULATORS: CalcToolSpec[] = [
  {
    id: 'matrix-2x2-calculator',
    name: '2×2 Matrix Determinant, Trace & Inverse',
    description: 'Compute determinant, trace, eigenvalues sum/product & inverse of a 2×2 matrix.',
    category: 'math-science',
    subcategory: 'Linear Algebra',
    tags: ['matrix', 'determinant', 'inverse', 'linear algebra'],
    inputs: [
      { key: 'a', label: 'a (row 1, col 1)', type: 'number', defaultValue: 4 },
      { key: 'b', label: 'b (row 1, col 2)', type: 'number', defaultValue: 7 },
      { key: 'c', label: 'c (row 2, col 1)', type: 'number', defaultValue: 2 },
      { key: 'd', label: 'd (row 2, col 2)', type: 'number', defaultValue: 6 },
    ],
    compute: (v) => {
      const a = num(v.a), b = num(v.b), c = num(v.c), d = num(v.d);
      const det = a * d - b * c;
      const trace = a + d;
      const inv =
        det === 0
          ? 'Singular (no inverse)'
          : `[ ${fmt(d / det, 3)} , ${fmt(-b / det, 3)} ] / [ ${fmt(-c / det, 3)} , ${fmt(a / det, 3)} ]`;
      return {
        metrics: [
          { label: 'Determinant (ad - bc)', value: fmt(det), highlight: true },
          { label: 'Trace (a + d)', value: fmt(trace) },
          { label: 'Inverse Matrix A⁻¹', value: inv, highlight: true },
        ],
      };
    },
  },
  {
    id: 'vector-3d-calculator',
    name: '3D Vector Dot Product, Cross Product & Magnitude',
    description: 'Calculate magnitude, unit vectors, dot product, angle & cross product A × B.',
    category: 'math-science',
    subcategory: 'Linear Algebra',
    tags: ['vector', 'dot product', 'cross product', '3d'],
    inputs: [
      { key: 'ax', label: 'Ax', type: 'number', defaultValue: 1 },
      { key: 'ay', label: 'Ay', type: 'number', defaultValue: 2 },
      { key: 'az', label: 'Az', type: 'number', defaultValue: 3 },
      { key: 'bx', label: 'Bx', type: 'number', defaultValue: 4 },
      { key: 'by', label: 'By', type: 'number', defaultValue: -5 },
      { key: 'bz', label: 'Bz', type: 'number', defaultValue: 6 },
    ],
    compute: (v) => {
      const ax = num(v.ax), ay = num(v.ay), az = num(v.az);
      const bx = num(v.bx), by = num(v.by), bz = num(v.bz);
      const dot = ax * bx + ay * by + az * bz;
      const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
      const magA = Math.hypot(ax, ay, az), magB = Math.hypot(bx, by, bz);
      const cosT = magA && magB ? Math.max(-1, Math.min(1, dot / (magA * magB))) : 1;
      const angle = (Math.acos(cosT) * 180) / Math.PI;
      return {
        metrics: [
          { label: 'Dot Product (A · B)', value: fmt(dot), highlight: true },
          { label: 'Cross Product (A × B)', value: `(${fmt(cx)}, ${fmt(cy)}, ${fmt(cz)})`, highlight: true },
          { label: 'Angle Between Vectors', value: `${fmt(angle, 2)}°` },
          { label: 'Magnitudes |A| , |B|', value: `${fmt(magA, 3)} , ${fmt(magB, 3)}` },
        ],
      };
    },
  },
  {
    id: 'modulo-remainder-calculator',
    name: 'Modulo & Euclidean Division Calculator',
    description: 'Compute quotient, remainder, and positive Euclidean modulo a mod n.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['modulo', 'remainder', 'division'],
    inputs: [
      { key: 'a', label: 'Dividend (a)', type: 'number', defaultValue: 137 },
      { key: 'n', label: 'Divisor (n)', type: 'number', defaultValue: 12 },
    ],
    compute: (v) => {
      const a = num(v.a), n = num(v.n, 1);
      if (n === 0) return { metrics: [{ label: 'Error', value: 'Divisor cannot be 0' }] };
      const rem = ((a % n) + Math.abs(n)) % Math.abs(n);
      return {
        metrics: [
          { label: `${a} mod ${n}`, value: fmt(rem), highlight: true },
          { label: 'Integer Quotient', value: String(Math.trunc(a / n)) },
        ],
      };
    },
  },
  {
    id: 'scientific-notation-converter',
    name: 'Scientific Notation Converter',
    description: 'Convert standard numbers to normalized scientific & engineering notation.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['scientific notation', 'exponent', 'e-notation'],
    inputs: [{ key: 'val', label: 'Number (e.g. 299792458 or 0.00045)', type: 'text', defaultValue: '299792458' }],
    compute: (v) => {
      const n = Number(v.val);
      if (!Number.isFinite(n)) return { metrics: [{ label: 'Error', value: 'Enter a valid number' }] };
      return {
        metrics: [
          { label: 'Scientific (E-notation)', value: n.toExponential(4), highlight: true },
          { label: 'Standard Decimal', value: n.toLocaleString(undefined, { maximumFractionDigits: 12 }) },
        ],
      };
    },
  },
  {
    id: 'bitwise-calculator',
    name: 'Bitwise Logic Calculator (AND / OR / XOR / Shifts)',
    description: 'Perform 32-bit bitwise operations with binary & hex breakdown.',
    category: 'math-science',
    subcategory: 'Computing & Display',
    tags: ['bitwise', 'and', 'or', 'xor', 'binary'],
    inputs: [
      { key: 'a', label: 'Integer A', type: 'number', defaultValue: 42 },
      { key: 'b', label: 'Integer B', type: 'number', defaultValue: 15 },
    ],
    compute: (v) => {
      const a = Math.trunc(num(v.a)), b = Math.trunc(num(v.b));
      const fmtBin = (x: number) => `${x} (0b${(x >>> 0).toString(2).padStart(8, '0')} | 0x${(x >>> 0).toString(16).toUpperCase()})`;
      return {
        metrics: [
          { label: 'A AND B (a & b)', value: fmtBin(a & b), highlight: true },
          { label: 'A OR B (a | b)', value: fmtBin(a | b) },
          { label: 'A XOR B (a ^ b)', value: fmtBin(a ^ b), highlight: true },
          { label: 'NOT A (~a)', value: fmtBin(~a) },
          { label: 'Left Shift (a << 1)', value: fmtBin(a << 1) },
          { label: 'Right Shift (a >> 1)', value: fmtBin(a >> 1) },
        ],
      };
    },
  },
  {
    id: 'dice-rng-simulator',
    name: 'Random Number & RPG Dice Roller (d4–d100)',
    description: 'Generate random integers in any range or roll tabletop RPG dice.',
    category: 'math-science',
    subcategory: 'Statistics & Probability',
    tags: ['random', 'dice', 'rng', 'd20'],
    inputs: [
      { key: 'min', label: 'Min Value', type: 'number', defaultValue: 1 },
      { key: 'max', label: 'Max Value (e.g. 20 for d20)', type: 'number', defaultValue: 20 },
      { key: 'count', label: 'Rolls / Numbers', type: 'number', defaultValue: 5, min: 1, max: 50 },
    ],
    compute: (v) => {
      const lo = Math.ceil(num(v.min, 1)), hi = Math.floor(num(v.max, 20));
      const cnt = Math.min(50, Math.max(1, Math.floor(num(v.count, 5))));
      const span = Math.max(1, hi - lo + 1);
      const rolls = Array.from({ length: cnt }, () => lo + Math.floor(Math.random() * span));
      return {
        metrics: [
          { label: 'Results', value: rolls.join(', '), highlight: true },
          { label: 'Sum / Average', value: `${rolls.reduce((a, b) => a + b, 0)} / ${fmt(rolls.reduce((a, b) => a + b, 0) / cnt, 2)}` },
        ],
      };
    },
  },
  {
    id: 'ideal-body-weight',
    name: 'Ideal Body Weight Estimator (Devine & Robinson)',
    description: 'Estimate healthy target weight range based on height and sex.',
    category: 'health-everyday',
    subcategory: 'Body & Fitness',
    tags: ['ideal weight', 'devine', 'health'],
    inputs: [
      { key: 'sex', label: 'Sex', type: 'select', defaultValue: 'm', options: [{ label: 'Male', value: 'm' }, { label: 'Female', value: 'f' }] },
      { key: 'cm', label: 'Height (cm)', type: 'number', defaultValue: 175 },
    ],
    compute: (v) => {
      const inchesOver5Ft = Math.max(0, num(v.cm) / 2.54 - 60);
      const devine = (v.sex === 'm' ? 50 : 45.5) + 2.3 * inchesOver5Ft;
      const robinson = (v.sex === 'm' ? 52 : 49) + (v.sex === 'm' ? 1.9 : 1.7) * inchesOver5Ft;
      return {
        metrics: [
          { label: 'Devine Formula', value: `${fmt(devine, 1)} kg (${fmt(devine * 2.20462, 1)} lb)`, highlight: true },
          { label: 'Robinson Formula', value: `${fmt(robinson, 1)} kg (${fmt(robinson * 2.20462, 1)} lb)` },
        ],
      };
    },
  },
  {
    id: 'caffeine-halflife',
    name: 'Caffeine Half-Life & Bedtime Estimator',
    description: 'See how much caffeine stays in your system hour-by-hour (avg 5h half-life).',
    category: 'health-everyday',
    subcategory: 'Everyday Wellness',
    tags: ['caffeine', 'coffee', 'sleep', 'half life'],
    inputs: [
      { key: 'mg', label: 'Caffeine Consumed (mg, e.g. 95mg/coffee)', type: 'number', defaultValue: 180 },
      { key: 'hours', label: 'Hours Until Bedtime', type: 'number', defaultValue: 8 },
    ],
    compute: (v) => {
      const mg = num(v.mg), hrs = num(v.hours);
      const rem = mg * Math.pow(0.5, hrs / 5);
      return {
        metrics: [
          { label: `Remaining after ${hrs}h`, value: `${fmt(rem, 1)} mg`, highlight: true },
          { label: 'Sleep Impact', value: rem > 50 ? 'High (>50mg may disrupt deep sleep)' : 'Low (<50mg)', highlight: true },
        ],
      };
    },
  },
  {
    id: 'shoe-size-converter',
    name: 'International Shoe Size Converter (US / UK / EU / CM)',
    description: 'Convert men’s and women’s shoe sizes across US, UK, EU, and foot length (cm).',
    category: 'health-everyday',
    subcategory: 'Home & Reference',
    tags: ['shoe size', 'us', 'eu', 'uk'],
    inputs: [
      { key: 'cm', label: 'Foot Length (cm)', type: 'number', defaultValue: 26.5, min: 20, max: 33, step: 0.5 },
    ],
    compute: (v) => {
      const cm = num(v.cm);
      const eu = Math.round((cm + 1.5) * 1.5);
      const usM = fmt((cm - 22) / 0.846 + 4, 1);
      const usW = fmt((cm - 22) / 0.846 + 5.5, 1);
      const uk = fmt((cm - 22) / 0.846 + 3, 1);
      return {
        metrics: [
          { label: 'EU Size', value: `EU ${eu}`, highlight: true },
          { label: 'US Men / Unisex', value: `US ${usM}`, highlight: true },
          { label: 'US Women', value: `US ${usW}` },
          { label: 'UK Size', value: `UK ${uk}` },
        ],
      };
    },
  },
  {
    id: 'iso-week-leap-year',
    name: 'ISO Week Number, Day of Year & Leap Year Checker',
    description: 'Find the ISO 8601 week number, day of year (1–366), and leap year status for any date.',
    category: 'date-time',
    subcategory: 'Date Math',
    tags: ['iso week', 'leap year', 'calendar', 'day of year'],
    inputs: [{ key: 'date', label: 'Select Date', type: 'date', defaultValue: '2026-12-17' }],
    compute: (v) => {
      const d = new Date(String(v.date) + 'T00:00:00');
      if (Number.isNaN(d.getTime())) return { metrics: [{ label: 'Error', value: 'Invalid date' }] };
      const yr = d.getFullYear();
      const leap = (yr % 4 === 0 && yr % 100 !== 0) || yr % 400 === 0;
      const start = new Date(yr, 0, 1);
      const doy = Math.floor((d.getTime() - start.getTime()) / 86400000) + 1;
      const tmp = new Date(Date.UTC(yr, d.getMonth(), d.getDate()));
      tmp.setUTCDate(tmp.getUTCDate() + 4 - (tmp.getUTCDay() || 7));
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const isoWeek = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
      return {
        metrics: [
          { label: 'ISO Week Number', value: `Week ${isoWeek}`, highlight: true },
          { label: 'Day of Year', value: `Day ${doy} / ${leap ? 366 : 365}`, highlight: true },
          { label: `${yr} Leap Year?`, value: leap ? 'YES (366 days)' : 'NO (365 days)' },
          { label: 'Quarter', value: `Q${Math.floor(d.getMonth() / 3) + 1}` },
        ],
      };
    },
  },
  {
    id: 'moon-phase-calculator',
    name: 'Moon Phase & Illumination Estimator',
    description: 'Estimate lunar phase name, age in days, and illumination % for any date.',
    category: 'date-time',
    subcategory: 'Date Math',
    tags: ['moon', 'lunar', 'phase', 'astronomy'],
    inputs: [{ key: 'date', label: 'Date', type: 'date', defaultValue: '2026-12-17' }],
    compute: (v) => {
      const d = new Date(String(v.date) + 'T12:00:00Z');
      if (Number.isNaN(d.getTime())) return { metrics: [{ label: 'Error', value: 'Invalid date' }] };
      const synodic = 29.53058867;
      const refNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
      const age = (((d.getTime() - refNewMoon) / 86400000) % synodic + synodic) % synodic;
      const illum = ((1 - Math.cos((2 * Math.PI * age) / synodic)) / 2) * 100;
      let phase = 'New Moon 🌑';
      if (age < 1.84) phase = 'New Moon 🌑';
      else if (age < 5.53) phase = 'Waxing Crescent 🌒';
      else if (age < 9.22) phase = 'First Quarter 🌓';
      else if (age < 12.91) phase = 'Waxing Gibbous 🌔';
      else if (age < 16.61) phase = 'Full Moon 🌕';
      else if (age < 20.30) phase = 'Waning Gibbous 🌖';
      else if (age < 23.99) phase = 'Last Quarter 🌗';
      else if (age < 27.68) phase = 'Waning Crescent 🌘';
      return {
        metrics: [
          { label: 'Lunar Phase', value: phase, highlight: true },
          { label: 'Illumination', value: `${fmt(illum, 1)}%`, highlight: true },
          { label: 'Lunar Age', value: `${fmt(age, 1)} days (of 29.53d)` },
        ],
      };
    },
  },
  {
    id: 'concrete-volume-estimator',
    name: 'Concrete Slab Volume & Bag Estimator',
    description: 'Calculate cubic yards/meters and 80-lb concrete bags needed for slabs.',
    category: 'health-everyday',
    subcategory: 'Home & Reference',
    tags: ['concrete', 'construction', 'diy', 'slab'],
    inputs: [
      { key: 'len', label: 'Length (ft)', type: 'number', defaultValue: 12 },
      { key: 'wid', label: 'Width (ft)', type: 'number', defaultValue: 10 },
      { key: 'thick', label: 'Thickness (inches)', type: 'number', defaultValue: 4 },
    ],
    compute: (v) => {
      const cuFt = num(v.len) * num(v.wid) * (num(v.thick) / 12);
      const cuYd = cuFt / 27;
      const bags80 = Math.ceil(cuFt / 0.6); // 80lb bag = ~0.6 cu ft
      return {
        metrics: [
          { label: 'Cubic Yards', value: `${fmt(cuYd, 2)} yd³`, highlight: true },
          { label: '80-lb Premix Bags', value: `${bags80} bags`, highlight: true },
          { label: 'Cubic Meters', value: `${fmt(cuFt * 0.0283168, 2)} m³` },
        ],
      };
    },
  },
  {
    id: 'ac-btu-sizing',
    name: 'Room Air Conditioner BTU Sizing Calculator',
    description: 'Estimate recommended cooling capacity (BTU/hr & Tons) for a room.',
    category: 'health-everyday',
    subcategory: 'Home & Reference',
    tags: ['ac', 'btu', 'hvac', 'cooling'],
    inputs: [
      { key: 'sqft', label: 'Room Area (sq ft)', type: 'number', defaultValue: 350 },
      { key: 'sun', label: 'Sunlight Exposure', type: 'select', defaultValue: '1', options: [{ label: 'Shaded (0.9×)', value: '0.9' }, { label: 'Normal (1.0×)', value: '1' }, { label: 'Sunny / Kitchen (1.15×)', value: '1.15' }] },
    ],
    compute: (v) => {
      const btu = num(v.sqft) * 20 * num(v.sun, 1);
      return {
        metrics: [
          { label: 'Recommended Cooling', value: `${Math.round(btu).toLocaleString()} BTU/hr`, highlight: true },
          { label: 'AC Tonnage', value: `${fmt(btu / 12000, 2)} Tons` },
        ],
      };
    },
  },
];

export const CALCULATOR_SPECS: CalcToolSpec[] = [
  ...MATH_SCIENCE_SPECS,
  ...FINANCE_HEALTH_DATE_SPECS,
  ...EXTRA_CALCULATORS,
];

export const CALCULATOR_MAP: Record<string, CalcToolSpec> = Object.fromEntries(
  CALCULATOR_SPECS.map((t) => [t.id, t])
);

export const CALCULATOR_TOOLS: ToolDefinition[] = CALCULATOR_SPECS.map((t) => ({
  id: t.id,
  name: t.name,
  description: t.description,
  category: t.category,
  subcategory: t.subcategory,
  engine: 'calculator',
  tags: t.tags,
  popular: t.popular,
  config: { liveMode: t.liveMode ?? null },
}));
