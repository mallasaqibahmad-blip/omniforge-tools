import type { CalcToolSpec } from './calculatorTypes';

const num = (v: string | number, fallback = 0) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : fallback;
};

const fmt = (n: number, d = 4) => {
  if (!Number.isFinite(n)) return 'Undefined';
  return Number(n.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d });
};

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

function primeFactors(n: number): number[] {
  let x = Math.abs(Math.floor(n));
  const f: number[] = [];
  if (x < 2) return f;
  while (x % 2 === 0) { f.push(2); x /= 2; }
  for (let i = 3; i * i <= x; i += 2) {
    while (x % i === 0) { f.push(i); x /= i; }
  }
  if (x > 1) f.push(x);
  return f;
}

function factorial(n: number): number {
  if (n < 0 || n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= Math.floor(n); i++) r *= i;
  return r;
}

// Atomic weights for Chemical Molar Mass Calculator
const ATOMIC_MASS: Record<string, number> = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999,
  F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06,
  Cl: 35.45, Ar: 39.948, K: 39.098, Ca: 40.078, Ti: 47.867, Cr: 51.996, Mn: 54.938, Fe: 55.845,
  Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.87, I: 126.9, Ba: 137.33,
  Pt: 195.08, Au: 196.97, Hg: 200.59, Pb: 207.2, U: 238.03,
};

function parseFormulaMass(formula: string): { mass: number; breakdown: Array<[string, number, number]> } | null {
  const clean = formula.trim();
  if (!clean) return null;
  const counts: Record<string, number> = {};
  const stack: Array<Record<string, number>> = [counts];
  const re = /([A-Z][a-z]?|\(|\)|(\d+))/g;
  let idx = 0;
  while (idx < clean.length) {
    re.lastIndex = idx;
    const m = re.exec(clean);
    if (!m || m.index !== idx) return null;
    const tok = m[0];
    idx = re.lastIndex;
    if (tok === '(') {
      stack.push({});
    } else if (tok === ')') {
      if (stack.length < 2) return null;
      const top = stack.pop()!;
      re.lastIndex = idx;
      const numM = /^\d+/.exec(clean.slice(idx));
      const mult = numM ? parseInt(numM[0], 10) : 1;
      if (numM) idx += numM[0].length;
      const parent = stack[stack.length - 1];
      for (const [el, c] of Object.entries(top)) parent[el] = (parent[el] ?? 0) + c * mult;
    } else if (/^[A-Z]/.test(tok)) {
      if (!(tok in ATOMIC_MASS)) return null;
      const numM = /^\d+/.exec(clean.slice(idx));
      const mult = numM ? parseInt(numM[0], 10) : 1;
      if (numM) idx += numM[0].length;
      const cur = stack[stack.length - 1];
      cur[tok] = (cur[tok] ?? 0) + mult;
    } else {
      return null;
    }
  }
  if (stack.length !== 1) return null;
  let total = 0;
  const breakdown: Array<[string, number, number]> = [];
  for (const [el, count] of Object.entries(counts)) {
    const sub = ATOMIC_MASS[el] * count;
    total += sub;
    breakdown.push([el, count, sub]);
  }
  return { mass: total, breakdown };
}

export const MATH_SCIENCE_SPECS: CalcToolSpec[] = [
  // === ALGEBRA & ARITHMETIC ===
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator (All Modes)',
    description: 'Compute X% of Y, what % X is of Y, and percentage change.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['percentage', 'percent', 'math'],
    popular: true,
    inputs: [
      { key: 'x', label: 'Value X / Rate (%)', type: 'number', defaultValue: 20 },
      { key: 'y', label: 'Value Y / Base', type: 'number', defaultValue: 250 },
    ],
    compute: (v) => {
      const x = num(v.x), y = num(v.y);
      return {
        metrics: [
          { label: `${x}% of ${y}`, value: fmt((x / 100) * y), highlight: true },
          { label: `${x} is what % of ${y}?`, value: y === 0 ? '∞' : `${fmt((x / y) * 100, 2)}%` },
          { label: `% Change (${x} → ${y})`, value: x === 0 ? '∞' : `${fmt(((y - x) / Math.abs(x)) * 100, 2)}%` },
          { label: `${y} + ${x}%`, value: fmt(y * (1 + x / 100)) },
          { label: `${y} - ${x}%`, value: fmt(y * (1 - x / 100)) },
        ],
      };
    },
  },
  {
    id: 'percentage-change-calculator',
    name: 'Percentage Increase / Decrease Calculator',
    description: 'Find exact percentage and absolute change from Old Value to New Value.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['percent change', 'growth', 'difference'],
    inputs: [
      { key: 'oldVal', label: 'Initial Value', type: 'number', defaultValue: 120 },
      { key: 'newVal', label: 'New Value', type: 'number', defaultValue: 156 },
    ],
    compute: (v) => {
      const a = num(v.oldVal), b = num(v.newVal);
      const diff = b - a;
      const pct = a === 0 ? Infinity : (diff / Math.abs(a)) * 100;
      return {
        metrics: [
          { label: 'Percentage Change', value: `${pct >= 0 ? '+' : ''}${fmt(pct, 2)}%`, highlight: true },
          { label: 'Absolute Difference', value: `${diff >= 0 ? '+' : ''}${fmt(diff)}` },
          { label: 'Multiplier Ratio', value: a === 0 ? '∞' : `${fmt(b / a, 4)}×` },
        ],
        formula: '((New - Old) / |Old|) × 100%',
      };
    },
  },
  {
    id: 'quadratic-solver',
    name: 'Quadratic Equation Solver (ax² + bx + c = 0)',
    description: 'Solve any quadratic equation for real or complex roots and vertex.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['quadratic', 'roots', 'algebra', 'parabola'],
    popular: true,
    inputs: [
      { key: 'a', label: 'a (x² coeff)', type: 'number', defaultValue: 1 },
      { key: 'b', label: 'b (x coeff)', type: 'number', defaultValue: -5 },
      { key: 'c', label: 'c (constant)', type: 'number', defaultValue: 6 },
    ],
    compute: (v) => {
      const a = num(v.a, 1), b = num(v.b), c = num(v.c);
      if (a === 0) {
        return { metrics: [{ label: 'Linear Root (-c/b)', value: b === 0 ? 'No solution' : fmt(-c / b), highlight: true }] };
      }
      const disc = b * b - 4 * a * c;
      const vx = -b / (2 * a);
      const vy = a * vx * vx + b * vx + c;
      let r1 = '', r2 = '';
      if (disc >= 0) {
        r1 = fmt((-b + Math.sqrt(disc)) / (2 * a));
        r2 = fmt((-b - Math.sqrt(disc)) / (2 * a));
      } else {
        const real = fmt(-b / (2 * a));
        const imag = fmt(Math.sqrt(-disc) / (2 * a));
        r1 = `${real} + ${imag}i`;
        r2 = `${real} - ${imag}i`;
      }
      return {
        metrics: [
          { label: 'Root x₁', value: r1, highlight: true },
          { label: 'Root x₂', value: r2, highlight: true },
          { label: 'Discriminant (Δ)', value: fmt(disc) },
          { label: 'Vertex (h, k)', value: `(${fmt(vx)}, ${fmt(vy)})` },
        ],
        formula: 'x = (-b ± √(b² - 4ac)) / 2a',
      };
    },
  },
  {
    id: 'linear-system-2x2',
    name: '2×2 Linear Equation System Solver',
    description: 'Solve a₁x + b₁y = c₁ and a₂x + b₂y = c₂ using Cramer’s Rule.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['linear', 'system', 'cramer', 'algebra'],
    inputs: [
      { key: 'a1', label: 'a₁', type: 'number', defaultValue: 2 },
      { key: 'b1', label: 'b₁', type: 'number', defaultValue: 3 },
      { key: 'c1', label: 'c₁', type: 'number', defaultValue: 13 },
      { key: 'a2', label: 'a₂', type: 'number', defaultValue: 4 },
      { key: 'b2', label: 'b₂', type: 'number', defaultValue: -1 },
      { key: 'c2', label: 'c₂', type: 'number', defaultValue: 5 },
    ],
    compute: (v) => {
      const a1 = num(v.a1), b1 = num(v.b1), c1 = num(v.c1);
      const a2 = num(v.a2), b2 = num(v.b2), c2 = num(v.c2);
      const det = a1 * b2 - a2 * b1;
      if (det === 0) return { metrics: [{ label: 'Status', value: 'Parallel or Coincident (det = 0)', highlight: true }] };
      const x = (c1 * b2 - c2 * b1) / det;
      const y = (a1 * c2 - a2 * c1) / det;
      return {
        metrics: [
          { label: 'x', value: fmt(x), highlight: true },
          { label: 'y', value: fmt(y), highlight: true },
          { label: 'Determinant', value: fmt(det) },
        ],
      };
    },
  },
  {
    id: 'rule-of-three',
    name: 'Ratio & Rule of Three Solver (A:B = C:X)',
    description: 'Solve proportions directly: if A gives B, then C gives X.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['ratio', 'proportion', 'rule of three'],
    inputs: [
      { key: 'a', label: 'A', type: 'number', defaultValue: 3 },
      { key: 'b', label: 'B', type: 'number', defaultValue: 12 },
      { key: 'c', label: 'C', type: 'number', defaultValue: 5 },
    ],
    compute: (v) => {
      const a = num(v.a), b = num(v.b), c = num(v.c);
      const d = gcd(a, b) || 1;
      return {
        metrics: [
          { label: 'Solved X', value: a === 0 ? 'Undefined' : fmt((b * c) / a), highlight: true },
          { label: 'Simplified Ratio A:B', value: `${a / d} : ${b / d}` },
        ],
        formula: 'X = (B × C) / A',
      };
    },
  },
  {
    id: 'slope-distance-2d',
    name: '2D Slope, Distance & Midpoint Calculator',
    description: 'Find slope m, line equation y = mx + b, distance & midpoint between two points.',
    category: 'math-science',
    subcategory: 'Geometry 2D',
    tags: ['slope', 'distance', 'midpoint', 'line'],
    inputs: [
      { key: 'x1', label: 'x₁', type: 'number', defaultValue: 1 },
      { key: 'y1', label: 'y₁', type: 'number', defaultValue: 2 },
      { key: 'x2', label: 'x₂', type: 'number', defaultValue: 5 },
      { key: 'y2', label: 'y₂', type: 'number', defaultValue: 10 },
    ],
    compute: (v) => {
      const x1 = num(v.x1), y1 = num(v.y1), x2 = num(v.x2), y2 = num(v.y2);
      const dx = x2 - x1, dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      const slope = dx === 0 ? Infinity : dy / dx;
      const intercept = y1 - slope * x1;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      return {
        metrics: [
          { label: 'Euclidean Distance', value: fmt(dist), highlight: true },
          { label: 'Slope (m)', value: dx === 0 ? 'Vertical (∞)' : fmt(slope), highlight: true },
          { label: 'Line Equation', value: dx === 0 ? `x = ${x1}` : `y = ${fmt(slope, 2)}x + ${fmt(intercept, 2)}` },
          { label: 'Midpoint', value: `(${fmt((x1 + x2) / 2)}, ${fmt((y1 + y2) / 2)})` },
          { label: 'Angle', value: `${fmt(angle, 2)}°` },
        ],
      };
    },
  },
  {
    id: 'statistics-calculator',
    name: 'Mean, Median, Mode & StdDev Calculator',
    description: 'Analyze comma/space-separated numbers for descriptive statistics.',
    category: 'math-science',
    subcategory: 'Statistics & Probability',
    tags: ['mean', 'median', 'mode', 'stddev', 'variance'],
    popular: true,
    inputs: [{ key: 'data', label: 'Dataset (comma or space separated)', type: 'text', defaultValue: '12, 15, 18, 22, 22, 25, 30, 34' }],
    compute: (v) => {
      const nums = String(v.data).split(/[\s,;]+/).map(Number).filter((x) => Number.isFinite(x));
      if (!nums.length) return { metrics: [{ label: 'Error', value: 'Enter valid numbers' }] };
      const sorted = [...nums].sort((a, b) => a - b);
      const n = sorted.length;
      const sum = sorted.reduce((a, b) => a + b, 0);
      const mean = sum / n;
      const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      const freq = new Map<number, number>();
      sorted.forEach((x) => freq.set(x, (freq.get(x) ?? 0) + 1));
      const maxF = Math.max(...freq.values());
      const modes = [...freq.entries()].filter(([, c]) => c === maxF).map(([k]) => k);
      const popVar = sorted.reduce((a, x) => a + (x - mean) ** 2, 0) / n;
      const sampVar = n > 1 ? sorted.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1) : 0;
      return {
        metrics: [
          { label: 'Mean (Average)', value: fmt(mean), highlight: true },
          { label: 'Median', value: fmt(median), highlight: true },
          { label: 'Mode', value: maxF === 1 ? 'None (all unique)' : modes.join(', ') },
          { label: 'Std Dev (Sample s)', value: fmt(Math.sqrt(sampVar)) },
          { label: 'Std Dev (Pop σ)', value: fmt(Math.sqrt(popVar)) },
          { label: 'Min / Max / Range', value: `${sorted[0]} / ${sorted[n - 1]} / ${fmt(sorted[n - 1] - sorted[0])}` },
          { label: 'Count / Sum', value: `${n} items / ${fmt(sum)}` },
        ],
      };
    },
  },
  {
    id: 'npr-ncr-calculator',
    name: 'Permutations (nPr) & Combinations (nCr)',
    description: 'Compute nPr, nCr, and factorials for probability & combinatorics.',
    category: 'math-science',
    subcategory: 'Statistics & Probability',
    tags: ['permutation', 'combination', 'factorial', 'ncr', 'npr'],
    inputs: [
      { key: 'n', label: 'Total Items (n)', type: 'number', defaultValue: 10, min: 0, max: 170 },
      { key: 'r', label: 'Chosen Items (r)', type: 'number', defaultValue: 3, min: 0, max: 170 },
    ],
    compute: (v) => {
      const n = Math.floor(num(v.n)), r = Math.floor(num(v.r));
      if (r > n || n < 0 || r < 0) return { metrics: [{ label: 'Error', value: 'Require 0 ≤ r ≤ n' }] };
      const npr = factorial(n) / factorial(n - r);
      const ncr = npr / factorial(r);
      return {
        metrics: [
          { label: `Combinations C(${n}, ${r})`, value: fmt(ncr, 0), highlight: true },
          { label: `Permutations P(${n}, ${r})`, value: fmt(npr, 0), highlight: true },
          { label: `${n}! (Factorial)`, value: fmt(factorial(n), 0) },
        ],
      };
    },
  },
  {
    id: 'prime-factorizer',
    name: 'Prime Checker & Prime Factorization',
    description: 'Test primality, factor any integer into primes, and find next/previous primes.',
    category: 'math-science',
    subcategory: 'Number Theory',
    tags: ['prime', 'factors', 'number theory'],
    popular: true,
    inputs: [{ key: 'n', label: 'Integer', type: 'number', defaultValue: 360, min: 1, max: 1000000000 }],
    compute: (v) => {
      const n = Math.max(1, Math.floor(num(v.n)));
      const prime = isPrime(n);
      const factors = primeFactors(n);
      let nextP = n + 1;
      while (!isPrime(nextP) && nextP < n + 10000) nextP++;
      return {
        metrics: [
          { label: 'Is Prime?', value: prime ? 'YES — Prime Number' : 'NO — Composite', highlight: true },
          { label: 'Prime Factorization', value: factors.length ? factors.join(' × ') : 'N/A', highlight: true },
          { label: 'Distinct Prime Factors', value: String(new Set(factors).size) },
          { label: 'Next Prime > n', value: String(nextP) },
        ],
      };
    },
  },
  {
    id: 'gcd-lcm-calculator',
    name: 'GCD & LCM Calculator',
    description: 'Calculate Greatest Common Divisor (HCF) and Least Common Multiple.',
    category: 'math-science',
    subcategory: 'Number Theory',
    tags: ['gcd', 'lcm', 'hcf', 'divisors'],
    inputs: [
      { key: 'a', label: 'First Integer', type: 'number', defaultValue: 48 },
      { key: 'b', label: 'Second Integer', type: 'number', defaultValue: 180 },
    ],
    compute: (v) => {
      const a = Math.abs(Math.round(num(v.a))), b = Math.abs(Math.round(num(v.b)));
      const g = gcd(a, b);
      const l = g === 0 ? 0 : (a * b) / g;
      return {
        metrics: [
          { label: 'GCD / HCF', value: String(g), highlight: true },
          { label: 'LCM', value: String(l), highlight: true },
          { label: 'Simplified Fraction a/b', value: g ? `${a / g} / ${b / g}` : 'N/A' },
        ],
      };
    },
  },
  {
    id: 'decimal-to-fraction',
    name: 'Decimal to Simplified Fraction',
    description: 'Convert any decimal number (e.g. 0.375 or 2.75) into an exact fraction.',
    category: 'math-science',
    subcategory: 'Number Theory',
    tags: ['fraction', 'decimal', 'simplify'],
    inputs: [{ key: 'dec', label: 'Decimal Number', type: 'number', defaultValue: 0.375, step: 'any' }],
    compute: (v) => {
      const x = num(v.dec);
      const sign = x < 0 ? '-' : '';
      const absX = Math.abs(x);
      let bestN = 1, bestD = 1, bestErr = Infinity;
      for (let d = 1; d <= 10000; d++) {
        const n = Math.round(absX * d);
        const err = Math.abs(absX - n / d);
        if (err < bestErr) { bestErr = err; bestN = n; bestD = d; }
        if (err < 1e-10) break;
      }
      const g = gcd(bestN, bestD) || 1;
      const sn = bestN / g, sd = bestD / g;
      const whole = Math.floor(sn / sd), rem = sn % sd;
      return {
        metrics: [
          { label: 'Improper Fraction', value: `${sign}${sn} / ${sd}`, highlight: true },
          { label: 'Mixed Number', value: whole > 0 && rem > 0 ? `${sign}${whole} ${rem}/${sd}` : `${sign}${sn}/${sd}` },
          { label: 'Approximation Error', value: bestErr.toExponential(2) },
        ],
      };
    },
  },
  {
    id: 'logarithm-calculator',
    name: 'Logarithm & Exponent Calculator (logₙ, ln, eˣ)',
    description: 'Compute log₁₀, natural log (ln), log₂, custom base log, and powers.',
    category: 'math-science',
    subcategory: 'Arithmetic & Algebra',
    tags: ['log', 'ln', 'exponent', 'power'],
    inputs: [
      { key: 'x', label: 'Value (x)', type: 'number', defaultValue: 64 },
      { key: 'base', label: 'Custom Base (b)', type: 'number', defaultValue: 2 },
    ],
    compute: (v) => {
      const x = num(v.x), b = num(v.base, 2);
      return {
        metrics: [
          { label: `log_${b}(${x})`, value: x > 0 && b > 0 && b !== 1 ? fmt(Math.log(x) / Math.log(b)) : 'Undefined', highlight: true },
          { label: `log₁₀(${x})`, value: x > 0 ? fmt(Math.log10(x)) : 'Undefined' },
          { label: `ln(${x})`, value: x > 0 ? fmt(Math.log(x)) : 'Undefined' },
          { label: `log₂(${x})`, value: x > 0 ? fmt(Math.log2(x)) : 'Undefined' },
          { label: `${b}^${x}`, value: fmt(Math.pow(b, x)) },
        ],
      };
    },
  },
  {
    id: 'fibonacci-sequence',
    name: 'Fibonacci Sequence Generator',
    description: 'Compute the Nth Fibonacci number and Golden Ratio convergence.',
    category: 'math-science',
    subcategory: 'Number Theory',
    tags: ['fibonacci', 'sequence', 'golden ratio'],
    inputs: [{ key: 'n', label: 'Count N (1-75)', type: 'number', defaultValue: 15, min: 1, max: 75 }],
    compute: (v) => {
      const n = Math.min(75, Math.max(1, Math.floor(num(v.n, 15))));
      const seq: number[] = [];
      let a = 0, b = 1;
      for (let i = 0; i < n; i++) { seq.push(a); [a, b] = [b, a + b]; }
      return {
        metrics: [
          { label: `F(${n - 1})`, value: seq[n - 1].toLocaleString(), highlight: true },
          { label: 'Sequence', value: seq.slice(0, 15).join(', ') + (n > 15 ? '…' : '') },
        ],
        table: { headers: ['Index', 'Value'], rows: seq.map((val, i) => [String(i), val.toLocaleString()]) },
      };
    },
  },

  // === GEOMETRY 2D & 3D ===
  {
    id: 'pythagorean-calculator',
    name: 'Pythagorean Theorem & Right Triangle Solver',
    description: 'Calculate hypotenuse c, area, perimeter, and acute angles from legs a & b.',
    category: 'math-science',
    subcategory: 'Geometry 2D',
    tags: ['pythagoras', 'triangle', 'hypotenuse'],
    popular: true,
    inputs: [
      { key: 'a', label: 'Leg a', type: 'number', defaultValue: 3 },
      { key: 'b', label: 'Leg b', type: 'number', defaultValue: 4 },
    ],
    compute: (v) => {
      const a = Math.abs(num(v.a)), b = Math.abs(num(v.b));
      const c = Math.hypot(a, b);
      const angA = (Math.atan2(a, b) * 180) / Math.PI;
      return {
        metrics: [
          { label: 'Hypotenuse (c)', value: fmt(c), highlight: true },
          { label: 'Area (½ab)', value: fmt(0.5 * a * b) },
          { label: 'Perimeter', value: fmt(a + b + c) },
          { label: 'Angles (α, β)', value: `${fmt(angA, 2)}° / ${fmt(90 - angA, 2)}°` },
        ],
        formula: 'c = √(a² + b²)',
      };
    },
  },
  {
    id: 'circle-calculator',
    name: 'Circle Area, Circumference & Arc Calculator',
    description: 'Compute diameter, circumference, area & sector area from radius.',
    category: 'math-science',
    subcategory: 'Geometry 2D',
    tags: ['circle', 'radius', 'area', 'circumference'],
    inputs: [
      { key: 'r', label: 'Radius (r)', type: 'number', defaultValue: 10, min: 0 },
      { key: 'angle', label: 'Sector Angle (°)', type: 'number', defaultValue: 90, min: 0, max: 360 },
    ],
    compute: (v) => {
      const r = Math.max(0, num(v.r)), ang = num(v.angle, 90);
      return {
        metrics: [
          { label: 'Area (πr²)', value: fmt(Math.PI * r * r), highlight: true },
          { label: 'Circumference (2πr)', value: fmt(2 * Math.PI * r), highlight: true },
          { label: 'Diameter (2r)', value: fmt(2 * r) },
          { label: `Sector Area (${ang}°)`, value: fmt((ang / 360) * Math.PI * r * r) },
          { label: `Arc Length (${ang}°)`, value: fmt((ang / 360) * 2 * Math.PI * r) },
        ],
      };
    },
  },
  {
    id: 'triangle-heron-calculator',
    name: 'Triangle Area & Angles (3 Sides — Heron’s Formula)',
    description: 'Compute area, perimeter & all 3 interior angles from side lengths a, b, c.',
    category: 'math-science',
    subcategory: 'Geometry 2D',
    tags: ['triangle', 'heron', 'angles', 'area'],
    inputs: [
      { key: 'a', label: 'Side a', type: 'number', defaultValue: 5 },
      { key: 'b', label: 'Side b', type: 'number', defaultValue: 6 },
      { key: 'c', label: 'Side c', type: 'number', defaultValue: 7 },
    ],
    compute: (v) => {
      const a = num(v.a), b = num(v.b), c = num(v.c);
      if (a + b <= c || a + c <= b || b + c <= a) return { metrics: [{ label: 'Invalid', value: 'Violates triangle inequality!' }] };
      const s = (a + b + c) / 2;
      const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      const deg = (rad: number) => (rad * 180) / Math.PI;
      const A = deg(Math.acos((b * b + c * c - a * a) / (2 * b * c)));
      const B = deg(Math.acos((a * a + c * c - b * b) / (2 * a * c)));
      const C = 180 - A - B;
      return {
        metrics: [
          { label: 'Area', value: fmt(area), highlight: true },
          { label: 'Perimeter', value: fmt(a + b + c) },
          { label: 'Angles (A, B, C)', value: `${fmt(A, 1)}°, ${fmt(B, 1)}°, ${fmt(C, 1)}°` },
        ],
      };
    },
  },
  {
    id: 'sphere-calculator',
    name: 'Sphere Volume & Surface Area Calculator',
    description: 'Compute volume, surface area, and great-circle circumference of a sphere.',
    category: 'math-science',
    subcategory: 'Geometry 3D',
    tags: ['sphere', 'volume', 'surface area', '3d'],
    inputs: [{ key: 'r', label: 'Radius (r)', type: 'number', defaultValue: 5, min: 0 }],
    compute: (v) => {
      const r = Math.max(0, num(v.r));
      return {
        metrics: [
          { label: 'Volume (4/3 πr³)', value: fmt((4 / 3) * Math.PI * r ** 3), highlight: true },
          { label: 'Surface Area (4πr²)', value: fmt(4 * Math.PI * r ** 2), highlight: true },
          { label: 'Diameter', value: fmt(2 * r) },
        ],
      };
    },
  },
  {
    id: 'cylinder-calculator',
    name: 'Cylinder Volume & Surface Area Calculator',
    description: 'Calculate cylinder volume, lateral area, and total surface area.',
    category: 'math-science',
    subcategory: 'Geometry 3D',
    tags: ['cylinder', 'volume', 'tank', '3d'],
    inputs: [
      { key: 'r', label: 'Radius (r)', type: 'number', defaultValue: 4, min: 0 },
      { key: 'h', label: 'Height (h)', type: 'number', defaultValue: 10, min: 0 },
    ],
    compute: (v) => {
      const r = Math.max(0, num(v.r)), h = Math.max(0, num(v.h));
      return {
        metrics: [
          { label: 'Volume (πr²h)', value: fmt(Math.PI * r * r * h), highlight: true },
          { label: 'Total Surface Area', value: fmt(2 * Math.PI * r * (r + h)) },
          { label: 'Lateral Area (2πrh)', value: fmt(2 * Math.PI * r * h) },
        ],
      };
    },
  },
  {
    id: 'cone-calculator',
    name: 'Cone Volume & Slant Height Calculator',
    description: 'Calculate right circular cone volume, slant height & surface area.',
    category: 'math-science',
    subcategory: 'Geometry 3D',
    tags: ['cone', 'volume', '3d'],
    inputs: [
      { key: 'r', label: 'Base Radius (r)', type: 'number', defaultValue: 3, min: 0 },
      { key: 'h', label: 'Height (h)', type: 'number', defaultValue: 7, min: 0 },
    ],
    compute: (v) => {
      const r = Math.max(0, num(v.r)), h = Math.max(0, num(v.h));
      const slant = Math.hypot(r, h);
      return {
        metrics: [
          { label: 'Volume (⅓πr²h)', value: fmt((Math.PI * r * r * h) / 3), highlight: true },
          { label: 'Surface Area', value: fmt(Math.PI * r * (r + slant)) },
          { label: 'Slant Height (l)', value: fmt(slant) },
        ],
      };
    },
  },
  {
    id: 'rectangular-prism-calculator',
    name: 'Box / Cuboid Volume & Diagonal Calculator',
    description: 'Find volume, surface area, and 3D space diagonal of any box.',
    category: 'math-science',
    subcategory: 'Geometry 3D',
    tags: ['box', 'cuboid', 'volume', '3d'],
    inputs: [
      { key: 'l', label: 'Length', type: 'number', defaultValue: 10 },
      { key: 'w', label: 'Width', type: 'number', defaultValue: 5 },
      { key: 'h', label: 'Height', type: 'number', defaultValue: 4 },
    ],
    compute: (v) => {
      const l = num(v.l), w = num(v.w), h = num(v.h);
      return {
        metrics: [
          { label: 'Volume (l × w × h)', value: fmt(l * w * h), highlight: true },
          { label: 'Surface Area', value: fmt(2 * (l * w + l * h + w * h)) },
          { label: '3D Space Diagonal', value: fmt(Math.hypot(l, w, h)) },
        ],
      };
    },
  },

  // === PHYSICS, CHEMISTRY & ELECTRONICS ===
  {
    id: 'ohms-law-calculator',
    name: 'Ohm’s Law & Electrical Power Calculator',
    description: 'Compute Voltage (V), Current (I), Resistance (R), and Power (W) from any pair.',
    category: 'math-science',
    subcategory: 'Electronics & Physics',
    tags: ['ohms law', 'voltage', 'current', 'resistor', 'power'],
    popular: true,
    inputs: [
      { key: 'v', label: 'Voltage (V)', type: 'number', defaultValue: 12 },
      { key: 'r', label: 'Resistance (Ω)', type: 'number', defaultValue: 470 },
    ],
    compute: (val) => {
      const V = num(val.v), R = num(val.r, 1);
      const I = R === 0 ? Infinity : V / R;
      const P = V * I;
      return {
        metrics: [
          { label: 'Current (I = V/R)', value: `${fmt(I, 5)} A (${fmt(I * 1000, 2)} mA)`, highlight: true },
          { label: 'Power (P = V×I)', value: `${fmt(P, 4)} W (${fmt(P * 1000, 2)} mW)`, highlight: true },
          { label: 'Conductance (G)', value: `${fmt(R === 0 ? 0 : 1 / R, 5)} S` },
        ],
        formula: 'V = I × R   |   P = V × I = I²R = V²/R',
      };
    },
  },
  {
    id: 'resistor-color-code',
    name: '4-Band Resistor Color Code Decoder',
    description: 'Decode 4-band axial resistor color bands into resistance (Ω / kΩ / MΩ) & tolerance.',
    category: 'math-science',
    subcategory: 'Electronics & Physics',
    tags: ['resistor', 'color code', 'electronics', 'ohm'],
    popular: true,
    inputs: [
      { key: 'b1', label: 'Band 1 (1st Digit)', type: 'select', defaultValue: '1', options: [['Brown (1)', '1'], ['Red (2)', '2'], ['Orange (3)', '3'], ['Yellow (4)', '4'], ['Green (5)', '5'], ['Blue (6)', '6'], ['Violet (7)', '7'], ['Grey (8)', '8'], ['White (9)', '9']].map(([l, v]) => ({ label: l, value: v })) },
      { key: 'b2', label: 'Band 2 (2nd Digit)', type: 'select', defaultValue: '0', options: [['Black (0)', '0'], ['Brown (1)', '1'], ['Red (2)', '2'], ['Orange (3)', '3'], ['Yellow (4)', '4'], ['Green (5)', '5'], ['Blue (6)', '6'], ['Violet (7)', '7'], ['Grey (8)', '8'], ['White (9)', '9']].map(([l, v]) => ({ label: l, value: v })) },
      { key: 'mult', label: 'Band 3 (Multiplier)', type: 'select', defaultValue: '100', options: [['Black (×1Ω)', '1'], ['Brown (×10Ω)', '10'], ['Red (×100Ω)', '100'], ['Orange (×1kΩ)', '1000'], ['Yellow (×10kΩ)', '10000'], ['Green (×100kΩ)', '100000'], ['Blue (×1MΩ)', '1000000'], ['Gold (×0.1Ω)', '0.1'], ['Silver (×0.01Ω)', '0.01']].map(([l, v]) => ({ label: l, value: v })) },
      { key: 'tol', label: 'Band 4 (Tolerance)', type: 'select', defaultValue: '±5%', options: [['Gold (±5%)', '±5%'], ['Silver (±10%)', '±10%'], ['Brown (±1%)', '±1%'], ['Red (±2%)', '±2%']].map(([l, v]) => ({ label: l, value: v })) },
    ],
    compute: (v) => {
      const ohms = (Number(v.b1) * 10 + Number(v.b2)) * Number(v.mult);
      let nice = `${fmt(ohms, 2)} Ω`;
      if (ohms >= 1e6) nice = `${fmt(ohms / 1e6, 2)} MΩ`;
      else if (ohms >= 1e3) nice = `${fmt(ohms / 1e3, 2)} kΩ`;
      return {
        metrics: [
          { label: 'Resistance', value: `${nice} ${v.tol}`, highlight: true },
          { label: 'Exact Ohms', value: `${ohms.toLocaleString()} Ω` },
        ],
      };
    },
  },
  {
    id: 'series-parallel-resistors',
    name: 'Series & Parallel Resistors Calculator',
    description: 'Compute equivalent resistance for any list of resistors in series or parallel.',
    category: 'math-science',
    subcategory: 'Electronics & Physics',
    tags: ['resistor', 'series', 'parallel', 'circuit'],
    inputs: [{ key: 'list', label: 'Resistor Values in Ω (comma separated)', type: 'text', defaultValue: '100, 220, 470, 1000' }],
    compute: (v) => {
      const rs = String(v.list).split(/[\s,;]+/).map(Number).filter((x) => x > 0);
      if (!rs.length) return { metrics: [{ label: 'Error', value: 'Enter positive ohm values' }] };
      const series = rs.reduce((a, b) => a + b, 0);
      const parallel = 1 / rs.reduce((a, b) => a + 1 / b, 0);
      return {
        metrics: [
          { label: 'Series Equivalent (R₁+R₂+...)', value: `${fmt(series, 2)} Ω`, highlight: true },
          { label: 'Parallel Equivalent', value: `${fmt(parallel, 3)} Ω`, highlight: true },
        ],
      };
    },
  },
  {
    id: 'led-resistor-calculator',
    name: 'LED Current-Limiting Resistor Calculator',
    description: 'Find the exact series resistor needed to safely power an LED.',
    category: 'math-science',
    subcategory: 'Electronics & Physics',
    tags: ['led', 'resistor', 'arduino', 'electronics'],
    inputs: [
      { key: 'vs', label: 'Supply Voltage (V)', type: 'number', defaultValue: 5 },
      { key: 'vf', label: 'LED Forward Voltage (V)', type: 'number', defaultValue: 2.0 },
      { key: 'ma', label: 'LED Current (mA)', type: 'number', defaultValue: 20 },
    ],
    compute: (v) => {
      const vs = num(v.vs), vf = num(v.vf), i = num(v.ma) / 1000;
      if (vs <= vf || i <= 0) return { metrics: [{ label: 'Error', value: 'Supply voltage must exceed LED Vf' }] };
      const r = (vs - vf) / i;
      const p = (vs - vf) * i;
      return {
        metrics: [
          { label: 'Required Resistor', value: `${fmt(r, 1)} Ω`, highlight: true },
          { label: 'Power Dissipated', value: `${fmt(p * 1000, 1)} mW` },
        ],
        formula: 'R = (Vs - Vf) / I',
      };
    },
  },
  {
    id: 'molar-mass-calculator',
    name: 'Chemical Molar Mass Calculator',
    description: 'Calculate molecular weight (g/mol) from formulas like H2O, H2SO4, C6H12O6, Ca(OH)2.',
    category: 'math-science',
    subcategory: 'Chemistry',
    tags: ['chemistry', 'molar mass', 'molecular weight', 'formula'],
    popular: true,
    inputs: [{ key: 'formula', label: 'Chemical Formula', type: 'text', defaultValue: 'C6H12O6' }],
    compute: (v) => {
      const res = parseFormulaMass(String(v.formula));
      if (!res) return { metrics: [{ label: 'Parse Error', value: 'Use valid element symbols e.g. H2SO4, Ca(OH)2' }] };
      return {
        metrics: [
          { label: 'Molar Mass', value: `${fmt(res.mass, 3)} g/mol`, highlight: true },
          { label: 'Element Count', value: String(res.breakdown.reduce((a, b) => a + b[1], 0)) },
        ],
        table: {
          headers: ['Element', 'Atoms', 'Mass (g/mol)', '% Share'],
          rows: res.breakdown.map(([el, cnt, sub]) => [el, String(cnt), fmt(sub, 3), `${fmt((sub / res.mass) * 100, 2)}%`]),
        },
      };
    },
  },
  {
    id: 'molarity-dilution-calculator',
    name: 'Molarity Dilution Calculator (C₁V₁ = C₂V₂)',
    description: 'Calculate the stock solution volume V₁ needed to prepare a target concentration.',
    category: 'math-science',
    subcategory: 'Chemistry',
    tags: ['chemistry', 'dilution', 'molarity', 'c1v1'],
    inputs: [
      { key: 'c1', label: 'Stock Conc. C₁ (M)', type: 'number', defaultValue: 5 },
      { key: 'c2', label: 'Target Conc. C₂ (M)', type: 'number', defaultValue: 0.5 },
      { key: 'v2', label: 'Final Volume V₂ (mL)', type: 'number', defaultValue: 250 },
    ],
    compute: (v) => {
      const c1 = num(v.c1), c2 = num(v.c2), v2 = num(v.v2);
      const v1 = c1 === 0 ? 0 : (c2 * v2) / c1;
      return {
        metrics: [
          { label: 'Stock Volume Needed (V₁)', value: `${fmt(v1, 2)} mL`, highlight: true },
          { label: 'Solvent (Water) to Add', value: `${fmt(Math.max(0, v2 - v1), 2)} mL` },
        ],
        formula: 'V₁ = (C₂ × V₂) / C₁',
      };
    },
  },
  {
    id: 'ph-poh-calculator',
    name: 'pH, pOH & [H⁺] Concentration Calculator',
    description: 'Convert between pH, pOH, [H⁺], and [OH⁻] at 25°C.',
    category: 'math-science',
    subcategory: 'Chemistry',
    tags: ['ph', 'poh', 'acid', 'base', 'chemistry'],
    inputs: [{ key: 'ph', label: 'pH Value (0–14)', type: 'number', defaultValue: 3.5, min: 0, max: 14, step: 0.1 }],
    compute: (v) => {
      const ph = num(v.ph);
      const poh = 14 - ph;
      const h = Math.pow(10, -ph);
      const oh = Math.pow(10, -poh);
      const nature = ph < 6.99 ? 'Acidic' : ph > 7.01 ? 'Basic / Alkaline' : 'Neutral';
      return {
        metrics: [
          { label: 'Nature', value: nature, highlight: true },
          { label: 'pOH (14 - pH)', value: fmt(poh, 2), highlight: true },
          { label: '[H⁺] (mol/L)', value: h.toExponential(3) },
          { label: '[OH⁻] (mol/L)', value: oh.toExponential(3) },
        ],
      };
    },
  },
  {
    id: 'ideal-gas-law',
    name: 'Ideal Gas Law Calculator (PV = nRT)',
    description: 'Solve for Pressure (atm) given moles n, temperature (K), and volume (L).',
    category: 'math-science',
    subcategory: 'Chemistry',
    tags: ['ideal gas', 'pv=nrt', 'chemistry', 'physics'],
    inputs: [
      { key: 'n', label: 'Moles (n)', type: 'number', defaultValue: 2 },
      { key: 't', label: 'Temperature (K)', type: 'number', defaultValue: 298.15 },
      { key: 'vol', label: 'Volume (L)', type: 'number', defaultValue: 24.5 },
    ],
    compute: (v) => {
      const R = 0.082057366;
      const p = (num(v.n) * R * num(v.t)) / Math.max(1e-9, num(v.vol));
      return {
        metrics: [
          { label: 'Pressure (P)', value: `${fmt(p, 4)} atm`, highlight: true },
          { label: 'Pressure (kPa)', value: `${fmt(p * 101.325, 2)} kPa` },
        ],
        formula: 'P = nRT / V (R = 0.08206 L·atm/(mol·K))',
      };
    },
  },
  {
    id: 'kinetic-energy-calculator',
    name: 'Kinetic & Potential Energy Calculator',
    description: 'Calculate kinetic energy (½mv²) and gravitational potential energy (mgh).',
    category: 'math-science',
    subcategory: 'Physics',
    tags: ['kinetic', 'potential', 'energy', 'physics'],
    inputs: [
      { key: 'm', label: 'Mass (kg)', type: 'number', defaultValue: 10 },
      { key: 'vel', label: 'Velocity (m/s)', type: 'number', defaultValue: 15 },
      { key: 'h', label: 'Height (m)', type: 'number', defaultValue: 20 },
    ],
    compute: (v) => {
      const m = num(v.m), vel = num(v.vel), h = num(v.h);
      const ke = 0.5 * m * vel * vel;
      const pe = m * 9.80665 * h;
      return {
        metrics: [
          { label: 'Kinetic Energy (½mv²)', value: `${fmt(ke, 2)} J`, highlight: true },
          { label: 'Potential Energy (mgh)', value: `${fmt(pe, 2)} J`, highlight: true },
          { label: 'Momentum (mv)', value: `${fmt(m * vel, 2)} kg·m/s` },
        ],
      };
    },
  },
  {
    id: 'projectile-motion',
    name: 'Projectile Motion Range & Flight Time',
    description: 'Calculate max height, range & flight time for a launched projectile.',
    category: 'math-science',
    subcategory: 'Physics',
    tags: ['projectile', 'kinematics', 'trajectory', 'physics'],
    inputs: [
      { key: 'v0', label: 'Launch Speed (m/s)', type: 'number', defaultValue: 30 },
      { key: 'angle', label: 'Launch Angle (°)', type: 'number', defaultValue: 45, min: 0, max: 90 },
    ],
    compute: (v) => {
      const g = 9.80665;
      const v0 = num(v.v0), rad = (num(v.angle) * Math.PI) / 180;
      const vx = v0 * Math.cos(rad), vy = v0 * Math.sin(rad);
      const tFlight = (2 * vy) / g;
      const maxH = (vy * vy) / (2 * g);
      const range = vx * tFlight;
      return {
        metrics: [
          { label: 'Horizontal Range', value: `${fmt(range, 2)} m`, highlight: true },
          { label: 'Maximum Height', value: `${fmt(maxH, 2)} m`, highlight: true },
          { label: 'Time of Flight', value: `${fmt(tFlight, 2)} s` },
        ],
      };
    },
  },
  {
    id: 'screen-ppi-calculator',
    name: 'Screen PPI & Pixel Density Calculator',
    description: 'Compute display PPI, dot pitch & total megapixels from resolution and inches.',
    category: 'math-science',
    subcategory: 'Computing & Display',
    tags: ['ppi', 'dpi', 'screen', 'monitor', 'aspect ratio'],
    popular: true,
    inputs: [
      { key: 'w', label: 'Width (px)', type: 'number', defaultValue: 2560 },
      { key: 'h', label: 'Height (px)', type: 'number', defaultValue: 1440 },
      { key: 'diag', label: 'Diagonal Size (inches)', type: 'number', defaultValue: 27 },
    ],
    compute: (v) => {
      const w = num(v.w), h = num(v.h), d = Math.max(0.1, num(v.diag));
      const ppi = Math.hypot(w, h) / d;
      const g = gcd(w, h) || 1;
      return {
        metrics: [
          { label: 'Pixel Density', value: `${fmt(ppi, 1)} PPI`, highlight: true },
          { label: 'Aspect Ratio', value: `${w / g}:${h / g}`, highlight: true },
          { label: 'Total Pixels', value: `${fmt((w * h) / 1e6, 2)} MP` },
          { label: 'Dot Pitch', value: `${fmt(25.4 / ppi, 4)} mm` },
        ],
      };
    },
  },
  {
    id: 'download-time-estimator',
    name: 'File Download / Transfer Time Estimator',
    description: 'Estimate how long a file transfer will take at a given Mbps/Gbps speed.',
    category: 'math-science',
    subcategory: 'Computing & Display',
    tags: ['download', 'bandwidth', 'transfer', 'speed'],
    inputs: [
      { key: 'sizeGb', label: 'File Size (GB)', type: 'number', defaultValue: 25 },
      { key: 'mbps', label: 'Connection Speed (Mbps)', type: 'number', defaultValue: 150 },
    ],
    compute: (v) => {
      const bits = num(v.sizeGb) * 8e9;
      const bps = Math.max(1, num(v.mbps) * 1e6);
      const sec = bits / bps;
      const hrs = Math.floor(sec / 3600);
      const mins = Math.floor((sec % 3600) / 60);
      const remS = Math.round(sec % 60);
      return {
        metrics: [
          { label: 'Estimated Time', value: `${hrs}h ${mins}m ${remS}s`, highlight: true },
          { label: 'Effective Throughput', value: `${fmt(num(v.mbps) / 8, 2)} MB/s` },
        ],
      };
    },
  },
  {
    id: 'raid-capacity-calculator',
    name: 'Storage RAID Capacity Calculator (RAID 0/1/5/6/10)',
    description: 'Calculate usable disk capacity and fault tolerance across RAID levels.',
    category: 'math-science',
    subcategory: 'Computing & Display',
    tags: ['raid', 'storage', 'nas', 'server'],
    inputs: [
      { key: 'drives', label: 'Number of Drives', type: 'number', defaultValue: 4, min: 2, max: 64 },
      { key: 'tb', label: 'Size per Drive (TB)', type: 'number', defaultValue: 8, min: 0.1 },
    ],
    compute: (v) => {
      const n = Math.max(2, Math.floor(num(v.drives))), tb = num(v.tb);
      return {
        metrics: [
          { label: 'RAID 0 (Stripe)', value: `${fmt(n * tb, 1)} TB (0 fault tolerance)` },
          { label: 'RAID 1 (Mirror)', value: `${fmt(tb, 1)} TB (${n - 1} drive fault)` },
          { label: 'RAID 5 (Single Parity)', value: n >= 3 ? `${fmt((n - 1) * tb, 1)} TB (1 drive fault)` : 'Need 3+ drives', highlight: true },
          { label: 'RAID 6 (Dual Parity)', value: n >= 4 ? `${fmt((n - 2) * tb, 1)} TB (2 drive faults)` : 'Need 4+ drives' },
          { label: 'RAID 10 (Stripe+Mirror)', value: n >= 4 && n % 2 === 0 ? `${fmt((n / 2) * tb, 1)} TB` : 'Need even ≥ 4 drives', highlight: true },
        ],
      };
    },
  },
];

// Generate extra quick math & physics formula calculators cleanly
const EXTRA_MATH: CalcToolSpec[] = [
  {
    id: 'half-life-decay',
    name: 'Radioactive Half-Life Decay Calculator',
    description: 'Compute remaining quantity N(t) after elapsed time t given half-life T½.',
    category: 'math-science',
    subcategory: 'Physics',
    tags: ['half life', 'decay', 'nuclear', 'physics'],
    inputs: [
      { key: 'n0', label: 'Initial Amount (N₀)', type: 'number', defaultValue: 100 },
      { key: 'half', label: 'Half-Life (T½)', type: 'number', defaultValue: 5.27 },
      { key: 't', label: 'Elapsed Time (t)', type: 'number', defaultValue: 10.54 },
    ],
    compute: (v) => {
      const n0 = num(v.n0), half = Math.max(1e-9, num(v.half)), t = num(v.t);
      const rem = n0 * Math.pow(0.5, t / half);
      return {
        metrics: [
          { label: 'Remaining Amount N(t)', value: fmt(rem, 4), highlight: true },
          { label: 'Percent Remaining', value: `${fmt((rem / Math.max(1e-9, n0)) * 100, 2)}%` },
          { label: 'Number of Half-Lives', value: fmt(t / half, 2) },
        ],
      };
    },
  },
  {
    id: 'wavelength-frequency',
    name: 'EM Wavelength ↔ Frequency Calculator',
    description: 'Convert electromagnetic frequency (Hz/MHz/GHz) into wavelength (λ = c / f).',
    category: 'math-science',
    subcategory: 'Physics',
    tags: ['wavelength', 'frequency', 'rf', 'light'],
    inputs: [{ key: 'mhz', label: 'Frequency (MHz)', type: 'number', defaultValue: 2400 }],
    compute: (v) => {
      const c = 299792458;
      const hz = Math.max(1, num(v.mhz) * 1e6);
      const lambda = c / hz;
      return {
        metrics: [
          { label: 'Wavelength (λ)', value: `${fmt(lambda, 4)} m (${fmt(lambda * 100, 2)} cm)`, highlight: true },
          { label: 'Half-Wave Dipole', value: `${fmt((lambda / 2) * 100, 2)} cm` },
          { label: 'Quarter-Wave Whip', value: `${fmt((lambda / 4) * 100, 2)} cm` },
        ],
      };
    },
  },
  {
    id: 'decibel-ratio-calculator',
    name: 'Decibel (dB) Power & Voltage Ratio',
    description: 'Convert linear gain ratios into decibels (10·log₁₀ for power, 20·log₁₀ for amplitude).',
    category: 'math-science',
    subcategory: 'Electronics & Physics',
    tags: ['decibel', 'db', 'audio', 'gain'],
    inputs: [{ key: 'ratio', label: 'Linear Ratio (Out / In)', type: 'number', defaultValue: 2 }],
    compute: (v) => {
      const r = Math.max(1e-12, num(v.ratio));
      return {
        metrics: [
          { label: 'Power Gain (10·log₁₀)', value: `${fmt(10 * Math.log10(r), 2)} dB`, highlight: true },
          { label: 'Amplitude Gain (20·log₁₀)', value: `${fmt(20 * Math.log10(r), 2)} dB`, highlight: true },
        ],
      };
    },
  },
  {
    id: 'rc-time-constant',
    name: 'RC Filter Cutoff & Time Constant (τ = R·C)',
    description: 'Calculate RC time constant τ and -3dB low-pass/high-pass cutoff frequency.',
    category: 'math-science',
    subcategory: 'Electronics & Physics',
    tags: ['rc', 'capacitor', 'cutoff', 'filter'],
    inputs: [
      { key: 'r', label: 'Resistance (kΩ)', type: 'number', defaultValue: 10 },
      { key: 'c', label: 'Capacitance (μF)', type: 'number', defaultValue: 1 },
    ],
    compute: (v) => {
      const R = num(v.r) * 1e3, C = num(v.c) * 1e-6;
      const tau = R * C;
      const fc = 1 / (2 * Math.PI * Math.max(1e-12, tau));
      return {
        metrics: [
          { label: 'Time Constant (τ = RC)', value: `${fmt(tau * 1000, 3)} ms`, highlight: true },
          { label: '-3dB Cutoff Freq (fc)', value: `${fmt(fc, 2)} Hz`, highlight: true },
          { label: '99% Charge Time (5τ)', value: `${fmt(tau * 5 * 1000, 2)} ms` },
        ],
      };
    },
  },
  {
    id: 'regular-polygon-calculator',
    name: 'Regular Polygon Area & Angles (N Sides)',
    description: 'Compute interior/exterior angles, apothem, perimeter & area for any N-gon.',
    category: 'math-science',
    subcategory: 'Geometry 2D',
    tags: ['polygon', 'hexagon', 'octagon', 'geometry'],
    inputs: [
      { key: 'n', label: 'Number of Sides (N ≥ 3)', type: 'number', defaultValue: 6, min: 3, max: 100 },
      { key: 's', label: 'Side Length (s)', type: 'number', defaultValue: 10, min: 0 },
    ],
    compute: (v) => {
      const n = Math.max(3, Math.floor(num(v.n))), s = Math.max(0, num(v.s));
      const area = (n * s * s) / (4 * Math.tan(Math.PI / n));
      const interior = ((n - 2) * 180) / n;
      return {
        metrics: [
          { label: 'Area', value: fmt(area), highlight: true },
          { label: 'Perimeter', value: fmt(n * s) },
          { label: 'Interior Angle', value: `${fmt(interior, 2)}°` },
          { label: 'Exterior Angle', value: `${fmt(360 / n, 2)}°` },
        ],
      };
    },
  },
  {
    id: 'z-score-calculator',
    name: 'Z-Score & Standard Deviation Distance',
    description: 'Compute Z-score (x - μ) / σ and approximate cumulative normal percentile.',
    category: 'math-science',
    subcategory: 'Statistics & Probability',
    tags: ['z-score', 'normal', 'percentile', 'statistics'],
    inputs: [
      { key: 'x', label: 'Observed Value (x)', type: 'number', defaultValue: 115 },
      { key: 'mean', label: 'Mean (μ)', type: 'number', defaultValue: 100 },
      { key: 'sd', label: 'Std Dev (σ)', type: 'number', defaultValue: 15 },
    ],
    compute: (v) => {
      const z = (num(v.x) - num(v.mean)) / Math.max(1e-9, num(v.sd));
      // Abramowitz & Stegun normal CDF approximation
      const t = 1 / (1 + 0.2316419 * Math.abs(z));
      const d = 0.3989423 * Math.exp((-z * z) / 2);
      const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
      const cdf = z >= 0 ? 1 - p : p;
      return {
        metrics: [
          { label: 'Z-Score', value: fmt(z, 3), highlight: true },
          { label: 'Percentile P(Z ≤ z)', value: `${fmt(cdf * 100, 2)}%`, highlight: true },
        ],
      };
    },
  },
];

MATH_SCIENCE_SPECS.push(...EXTRA_MATH);
