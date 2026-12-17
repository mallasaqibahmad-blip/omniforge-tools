import type { ToolDefinition } from '../types/tool';

export interface UnitDef {
  id: string;
  name: string;
  symbol: string;
  /** Factor to convert 1 unit -> base unit (for linear domains) */
  toBaseFactor?: number;
  toBase?: (v: number) => number;
  fromBase?: (v: number) => number;
}

export interface UnitDomain {
  id: string;
  name: string;
  subcategory: string;
  popular?: boolean;
  defaultFrom: string;
  defaultTo: string;
  defaultValue: number;
  units: UnitDef[];
}

export const UNIT_DOMAINS: UnitDomain[] = [
  {
    id: 'length',
    name: 'Length & Distance Converter',
    subcategory: 'Length',
    popular: true,
    defaultFrom: 'km',
    defaultTo: 'mi',
    defaultValue: 10,
    units: [
      { id: 'mm', name: 'Millimeters', symbol: 'mm', toBaseFactor: 0.001 },
      { id: 'cm', name: 'Centimeters', symbol: 'cm', toBaseFactor: 0.01 },
      { id: 'm', name: 'Meters', symbol: 'm', toBaseFactor: 1 },
      { id: 'km', name: 'Kilometers', symbol: 'km', toBaseFactor: 1000 },
      { id: 'in', name: 'Inches', symbol: 'in', toBaseFactor: 0.0254 },
      { id: 'ft', name: 'Feet', symbol: 'ft', toBaseFactor: 0.3048 },
      { id: 'yd', name: 'Yards', symbol: 'yd', toBaseFactor: 0.9144 },
      { id: 'mi', name: 'Miles', symbol: 'mi', toBaseFactor: 1609.344 },
      { id: 'nmi', name: 'Nautical Miles', symbol: 'nmi', toBaseFactor: 1852 },
      { id: 'um', name: 'Micrometers', symbol: 'μm', toBaseFactor: 1e-6 },
    ],
  },
  {
    id: 'weight',
    name: 'Weight & Mass Converter',
    subcategory: 'Weight & Mass',
    popular: true,
    defaultFrom: 'kg',
    defaultTo: 'lb',
    defaultValue: 70,
    units: [
      { id: 'mg', name: 'Milligrams', symbol: 'mg', toBaseFactor: 1e-6 },
      { id: 'g', name: 'Grams', symbol: 'g', toBaseFactor: 0.001 },
      { id: 'kg', name: 'Kilograms', symbol: 'kg', toBaseFactor: 1 },
      { id: 't', name: 'Metric Tonnes', symbol: 't', toBaseFactor: 1000 },
      { id: 'oz', name: 'Ounces', symbol: 'oz', toBaseFactor: 0.028349523125 },
      { id: 'lb', name: 'Pounds', symbol: 'lb', toBaseFactor: 0.45359237 },
      { id: 'st', name: 'Stones', symbol: 'st', toBaseFactor: 6.35029318 },
      { id: 'us_ton', name: 'US Short Tons', symbol: 'ton', toBaseFactor: 907.18474 },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature Converter (°C / °F / K / °R)',
    subcategory: 'Temperature',
    popular: true,
    defaultFrom: 'c',
    defaultTo: 'f',
    defaultValue: 25,
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', name: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', name: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
      { id: 'r', name: 'Rankine', symbol: '°R', toBase: (v) => ((v - 491.67) * 5) / 9, fromBase: (v) => ((v + 273.15) * 9) / 5 },
    ],
  },
  {
    id: 'area',
    name: 'Area Converter',
    subcategory: 'Area',
    defaultFrom: 'm2',
    defaultTo: 'ft2',
    defaultValue: 100,
    units: [
      { id: 'mm2', name: 'Square Millimeters', symbol: 'mm²', toBaseFactor: 1e-6 },
      { id: 'cm2', name: 'Square Centimeters', symbol: 'cm²', toBaseFactor: 1e-4 },
      { id: 'm2', name: 'Square Meters', symbol: 'm²', toBaseFactor: 1 },
      { id: 'km2', name: 'Square Kilometers', symbol: 'km²', toBaseFactor: 1e6 },
      { id: 'ha', name: 'Hectares', symbol: 'ha', toBaseFactor: 10000 },
      { id: 'in2', name: 'Square Inches', symbol: 'in²', toBaseFactor: 0.00064516 },
      { id: 'ft2', name: 'Square Feet', symbol: 'ft²', toBaseFactor: 0.09290304 },
      { id: 'yd2', name: 'Square Yards', symbol: 'yd²', toBaseFactor: 0.83612736 },
      { id: 'ac', name: 'Acres', symbol: 'ac', toBaseFactor: 4046.8564224 },
      { id: 'mi2', name: 'Square Miles', symbol: 'mi²', toBaseFactor: 2589988.110336 },
    ],
  },
  {
    id: 'volume',
    name: 'Volume & Cooking Capacity Converter',
    subcategory: 'Volume',
    defaultFrom: 'l',
    defaultTo: 'gal',
    defaultValue: 5,
    units: [
      { id: 'ml', name: 'Milliliters', symbol: 'mL', toBaseFactor: 0.001 },
      { id: 'l', name: 'Liters', symbol: 'L', toBaseFactor: 1 },
      { id: 'm3', name: 'Cubic Meters', symbol: 'm³', toBaseFactor: 1000 },
      { id: 'tsp', name: 'Teaspoons (US)', symbol: 'tsp', toBaseFactor: 0.00492892159375 },
      { id: 'tbsp', name: 'Tablespoons (US)', symbol: 'tbsp', toBaseFactor: 0.01478676478125 },
      { id: 'fl_oz', name: 'Fluid Ounces (US)', symbol: 'fl oz', toBaseFactor: 0.0295735295625 },
      { id: 'cup', name: 'Cups (US)', symbol: 'cup', toBaseFactor: 0.2365882365 },
      { id: 'pt', name: 'Pints (US)', symbol: 'pt', toBaseFactor: 0.473176473 },
      { id: 'qt', name: 'Quarts (US)', symbol: 'qt', toBaseFactor: 0.946352946 },
      { id: 'gal', name: 'Gallons (US)', symbol: 'gal', toBaseFactor: 3.785411784 },
    ],
  },
  {
    id: 'speed',
    name: 'Speed & Velocity Converter',
    subcategory: 'Speed',
    defaultFrom: 'kmh',
    defaultTo: 'mph',
    defaultValue: 100,
    units: [
      { id: 'mps', name: 'Meters per Second', symbol: 'm/s', toBaseFactor: 1 },
      { id: 'kmh', name: 'Kilometers per Hour', symbol: 'km/h', toBaseFactor: 1 / 3.6 },
      { id: 'mph', name: 'Miles per Hour', symbol: 'mph', toBaseFactor: 0.44704 },
      { id: 'knot', name: 'Knots', symbol: 'kn', toBaseFactor: 0.51444444444 },
      { id: 'fps', name: 'Feet per Second', symbol: 'ft/s', toBaseFactor: 0.3048 },
      { id: 'mach', name: 'Mach (ISA Sea Level)', symbol: 'Mach', toBaseFactor: 340.29 },
    ],
  },
  {
    id: 'time',
    name: 'Time Duration Converter',
    subcategory: 'Time',
    defaultFrom: 'hr',
    defaultTo: 's',
    defaultValue: 24,
    units: [
      { id: 'ns', name: 'Nanoseconds', symbol: 'ns', toBaseFactor: 1e-9 },
      { id: 'us', name: 'Microseconds', symbol: 'μs', toBaseFactor: 1e-6 },
      { id: 'ms', name: 'Milliseconds', symbol: 'ms', toBaseFactor: 0.001 },
      { id: 's', name: 'Seconds', symbol: 's', toBaseFactor: 1 },
      { id: 'min', name: 'Minutes', symbol: 'min', toBaseFactor: 60 },
      { id: 'hr', name: 'Hours', symbol: 'hr', toBaseFactor: 3600 },
      { id: 'day', name: 'Days', symbol: 'd', toBaseFactor: 86400 },
      { id: 'wk', name: 'Weeks', symbol: 'wk', toBaseFactor: 604800 },
      { id: 'yr', name: 'Years (365d)', symbol: 'yr', toBaseFactor: 31536000 },
    ],
  },
  {
    id: 'digital-storage',
    name: 'Digital Storage Converter (Bits, Bytes, SI & IEC)',
    subcategory: 'Digital Storage',
    popular: true,
    defaultFrom: 'gb',
    defaultTo: 'mib',
    defaultValue: 16,
    units: [
      { id: 'bit', name: 'Bits', symbol: 'bit', toBaseFactor: 0.125 },
      { id: 'b', name: 'Bytes', symbol: 'B', toBaseFactor: 1 },
      { id: 'kb', name: 'Kilobytes (SI)', symbol: 'KB', toBaseFactor: 1e3 },
      { id: 'mb', name: 'Megabytes (SI)', symbol: 'MB', toBaseFactor: 1e6 },
      { id: 'gb', name: 'Gigabytes (SI)', symbol: 'GB', toBaseFactor: 1e9 },
      { id: 'tb', name: 'Terabytes (SI)', symbol: 'TB', toBaseFactor: 1e12 },
      { id: 'kib', name: 'Kibibytes (IEC)', symbol: 'KiB', toBaseFactor: 1024 },
      { id: 'mib', name: 'Mebibytes (IEC)', symbol: 'MiB', toBaseFactor: 1024 ** 2 },
      { id: 'gib', name: 'Gibibytes (IEC)', symbol: 'GiB', toBaseFactor: 1024 ** 3 },
      { id: 'tib', name: 'Tebibytes (IEC)', symbol: 'TiB', toBaseFactor: 1024 ** 4 },
    ],
  },
  {
    id: 'data-rate',
    name: 'Network Speed & Bandwidth Converter',
    subcategory: 'Data Transfer',
    defaultFrom: 'mbps',
    defaultTo: 'mb_s',
    defaultValue: 100,
    units: [
      { id: 'bps', name: 'Bits per Second', symbol: 'bps', toBaseFactor: 1 },
      { id: 'kbps', name: 'Kilobits per Second', symbol: 'Kbps', toBaseFactor: 1e3 },
      { id: 'mbps', name: 'Megabits per Second', symbol: 'Mbps', toBaseFactor: 1e6 },
      { id: 'gbps', name: 'Gigabits per Second', symbol: 'Gbps', toBaseFactor: 1e9 },
      { id: 'b_s', name: 'Bytes per Second', symbol: 'B/s', toBaseFactor: 8 },
      { id: 'kb_s', name: 'Kilobytes per Second', symbol: 'KB/s', toBaseFactor: 8e3 },
      { id: 'mb_s', name: 'Megabytes per Second', symbol: 'MB/s', toBaseFactor: 8e6 },
      { id: 'gb_s', name: 'Gigabytes per Second', symbol: 'GB/s', toBaseFactor: 8e9 },
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure Converter',
    subcategory: 'Pressure',
    defaultFrom: 'psi',
    defaultTo: 'bar',
    defaultValue: 32,
    units: [
      { id: 'pa', name: 'Pascals', symbol: 'Pa', toBaseFactor: 1 },
      { id: 'kpa', name: 'Kilopascals', symbol: 'kPa', toBaseFactor: 1000 },
      { id: 'mpa', name: 'Megapascals', symbol: 'MPa', toBaseFactor: 1e6 },
      { id: 'bar', name: 'Bar', symbol: 'bar', toBaseFactor: 1e5 },
      { id: 'psi', name: 'Pounds per Sq Inch', symbol: 'psi', toBaseFactor: 6894.757293168 },
      { id: 'atm', name: 'Atmospheres', symbol: 'atm', toBaseFactor: 101325 },
      { id: 'torr', name: 'Torr / mmHg', symbol: 'mmHg', toBaseFactor: 133.322368421 },
    ],
  },
  {
    id: 'energy',
    name: 'Energy & Calories Converter',
    subcategory: 'Energy',
    defaultFrom: 'kcal',
    defaultTo: 'kj',
    defaultValue: 500,
    units: [
      { id: 'j', name: 'Joules', symbol: 'J', toBaseFactor: 1 },
      { id: 'kj', name: 'Kilojoules', symbol: 'kJ', toBaseFactor: 1000 },
      { id: 'mj', name: 'Megajoules', symbol: 'MJ', toBaseFactor: 1e6 },
      { id: 'cal', name: 'Calories (th)', symbol: 'cal', toBaseFactor: 4.184 },
      { id: 'kcal', name: 'Kilocalories (Food Cal)', symbol: 'kcal', toBaseFactor: 4184 },
      { id: 'wh', name: 'Watt-hours', symbol: 'Wh', toBaseFactor: 3600 },
      { id: 'kwh', name: 'Kilowatt-hours', symbol: 'kWh', toBaseFactor: 3.6e6 },
      { id: 'btu', name: 'British Thermal Units', symbol: 'BTU', toBaseFactor: 1055.05585262 },
    ],
  },
  {
    id: 'power',
    name: 'Power Converter (Watts & Horsepower)',
    subcategory: 'Power',
    defaultFrom: 'kw',
    defaultTo: 'hp',
    defaultValue: 150,
    units: [
      { id: 'w', name: 'Watts', symbol: 'W', toBaseFactor: 1 },
      { id: 'kw', name: 'Kilowatts', symbol: 'kW', toBaseFactor: 1000 },
      { id: 'mw', name: 'Megawatts', symbol: 'MW', toBaseFactor: 1e6 },
      { id: 'hp', name: 'Mechanical Horsepower', symbol: 'hp', toBaseFactor: 745.69987158 },
      { id: 'btuh', name: 'BTU per Hour', symbol: 'BTU/h', toBaseFactor: 0.29307107 },
    ],
  },
  {
    id: 'angle',
    name: 'Angle & Rotation Converter',
    subcategory: 'Angle',
    defaultFrom: 'deg',
    defaultTo: 'rad',
    defaultValue: 180,
    units: [
      { id: 'deg', name: 'Degrees', symbol: '°', toBaseFactor: 1 },
      { id: 'rad', name: 'Radians', symbol: 'rad', toBaseFactor: 180 / Math.PI },
      { id: 'grad', name: 'Gradians', symbol: 'grad', toBaseFactor: 0.9 },
      { id: 'arcmin', name: 'Arcminutes', symbol: '′', toBaseFactor: 1 / 60 },
      { id: 'arcsec', name: 'Arcseconds', symbol: '″', toBaseFactor: 1 / 3600 },
      { id: 'turn', name: 'Turns / Revolutions', symbol: 'turn', toBaseFactor: 360 },
    ],
  },
  {
    id: 'frequency',
    name: 'Frequency & RPM Converter',
    subcategory: 'Frequency',
    defaultFrom: 'hz',
    defaultTo: 'rpm',
    defaultValue: 60,
    units: [
      { id: 'hz', name: 'Hertz', symbol: 'Hz', toBaseFactor: 1 },
      { id: 'khz', name: 'Kilohertz', symbol: 'kHz', toBaseFactor: 1e3 },
      { id: 'mhz', name: 'Megahertz', symbol: 'MHz', toBaseFactor: 1e6 },
      { id: 'ghz', name: 'Gigahertz', symbol: 'GHz', toBaseFactor: 1e9 },
      { id: 'rpm', name: 'Revolutions per Min', symbol: 'RPM', toBaseFactor: 1 / 60 },
    ],
  },
  {
    id: 'fuel-economy',
    name: 'Fuel Economy Converter (MPG / L/100km)',
    subcategory: 'Fuel Economy',
    defaultFrom: 'mpg_us',
    defaultTo: 'l100km',
    defaultValue: 30,
    units: [
      { id: 'kml', name: 'Kilometers per Liter', symbol: 'km/L', toBase: (v) => v, fromBase: (v) => v },
      { id: 'l100km', name: 'Liters per 100 km', symbol: 'L/100km', toBase: (v) => (v === 0 ? 0 : 100 / v), fromBase: (v) => (v === 0 ? 0 : 100 / v) },
      { id: 'mpg_us', name: 'Miles per Gallon (US)', symbol: 'MPG US', toBase: (v) => v * 0.425143707, fromBase: (v) => v / 0.425143707 },
      { id: 'mpg_uk', name: 'Miles per Gallon (UK)', symbol: 'MPG UK', toBase: (v) => v * 0.35400619, fromBase: (v) => v / 0.35400619 },
    ],
  },
  {
    id: 'force',
    name: 'Force Converter (Newtons & Pounds-force)',
    subcategory: 'Force',
    defaultFrom: 'n',
    defaultTo: 'lbf',
    defaultValue: 100,
    units: [
      { id: 'n', name: 'Newtons', symbol: 'N', toBaseFactor: 1 },
      { id: 'kn', name: 'Kilonewtons', symbol: 'kN', toBaseFactor: 1000 },
      { id: 'lbf', name: 'Pounds-Force', symbol: 'lbf', toBaseFactor: 4.448221615 },
      { id: 'kgf', name: 'Kilograms-Force', symbol: 'kgf', toBaseFactor: 9.80665 },
      { id: 'dyn', name: 'Dynes', symbol: 'dyn', toBaseFactor: 1e-5 },
    ],
  },
  {
    id: 'typography',
    name: 'CSS & Typography Unit Converter (px / rem / pt)',
    subcategory: 'CSS & Print Units',
    defaultFrom: 'px',
    defaultTo: 'rem',
    defaultValue: 24,
    units: [
      { id: 'px', name: 'Pixels (at 16px root)', symbol: 'px', toBaseFactor: 1 },
      { id: 'rem', name: 'Root EMs (16px base)', symbol: 'rem', toBaseFactor: 16 },
      { id: 'em', name: 'EMs (16px base)', symbol: 'em', toBaseFactor: 16 },
      { id: 'pt', name: 'Points (1/72 in)', symbol: 'pt', toBaseFactor: 96 / 72 },
      { id: 'pc', name: 'Picas (12 pt)', symbol: 'pc', toBaseFactor: 16 },
      { id: 'in_css', name: 'Inches (96 DPI)', symbol: 'in', toBaseFactor: 96 },
      { id: 'cm_css', name: 'Centimeters (96 DPI)', symbol: 'cm', toBaseFactor: 96 / 2.54 },
    ],
  },
];

export const UNIT_DOMAIN_MAP: Record<string, UnitDomain> = Object.fromEntries(
  UNIT_DOMAINS.map((d) => [d.id, d])
);

export function convertUnitValue(domain: UnitDomain, value: number, fromId: string, toId: string): number {
  const from = domain.units.find((u) => u.id === fromId);
  const to = domain.units.find((u) => u.id === toId);
  if (!from || !to || !Number.isFinite(value)) return NaN;
  const base = from.toBase ? from.toBase(value) : value * (from.toBaseFactor ?? 1);
  return to.fromBase ? to.fromBase(base) : base / (to.toBaseFactor ?? 1);
}

// === Number Base & Roman Numeral Converter ===
export interface BaseDef {
  id: string;
  name: string;
  symbol: string;
  radix?: number;
}

export const NUMBER_BASES: BaseDef[] = [
  { id: 'bin', name: 'Binary (Base 2)', symbol: 'BIN', radix: 2 },
  { id: 'oct', name: 'Octal (Base 8)', symbol: 'OCT', radix: 8 },
  { id: 'dec', name: 'Decimal (Base 10)', symbol: 'DEC', radix: 10 },
  { id: 'hex', name: 'Hexadecimal (Base 16)', symbol: 'HEX', radix: 16 },
  { id: 'base32', name: 'Base 32', symbol: 'B32', radix: 32 },
  { id: 'base36', name: 'Base 36', symbol: 'B36', radix: 36 },
  { id: 'roman', name: 'Roman Numerals', symbol: 'ROMAN' },
];

export function toRoman(num: number): string {
  if (!Number.isInteger(num) || num <= 0 || num >= 4000) return 'Range 1–3999';
  const vals: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let n = num;
  let out = '';
  for (const [v, sym] of vals) {
    while (n >= v) { out += sym; n -= v; }
  }
  return out;
}

export function fromRoman(str: string): number {
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const s = str.trim().toUpperCase();
  if (!/^[IVXLCDM]+$/.test(s)) return NaN;
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = map[s[i]];
    const next = map[s[i + 1]] ?? 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}

export function convertNumberBase(raw: string, fromId: string, toId: string): string {
  const clean = raw.trim();
  if (!clean) return '';
  let decVal: number;
  if (fromId === 'roman') {
    decVal = fromRoman(clean);
  } else {
    const b = NUMBER_BASES.find((x) => x.id === fromId);
    if (!b?.radix) return 'Invalid base';
    const parsed = parseInt(clean.replace(/^0[bxo]/i, ''), b.radix);
    decVal = Number.isNaN(parsed) ? NaN : parsed;
  }
  if (Number.isNaN(decVal)) return 'Invalid input for selected base';
  if (toId === 'roman') return toRoman(decVal);
  const target = NUMBER_BASES.find((x) => x.id === toId);
  if (!target?.radix) return 'Invalid target';
  return decVal.toString(target.radix).toUpperCase();
}

// === Build ToolDefinitions: Hubs + All Directed Pairs ===
const POPULAR_PAIR_IDS = new Set([
  'km-to-mi', 'mi-to-km', 'cm-to-in', 'in-to-cm', 'm-to-ft', 'ft-to-m',
  'kg-to-lb', 'lb-to-kg', 'g-to-oz', 'oz-to-g',
  'c-to-f', 'f-to-c', 'c-to-k',
  'l-to-gal', 'gal-to-l', 'kmh-to-mph', 'mph-to-kmh',
  'gb-to-mb', 'gb-to-gib', 'mbps-to-mb_s', 'psi-to-bar', 'kcal-to-kj',
  'kw-to-hp', 'deg-to-rad', 'rad-to-deg', 'px-to-rem', 'rem-to-px',
  'dec-to-hex', 'hex-to-dec', 'dec-to-bin', 'bin-to-dec', 'dec-to-roman',
]);

export const UNIT_TOOLS: ToolDefinition[] = [];

// 1. All-in-One Domain Hubs
for (const domain of UNIT_DOMAINS) {
  UNIT_TOOLS.push({
    id: `unit-hub-${domain.id}`,
    name: domain.name,
    description: `Convert across all ${domain.units.length} ${domain.subcategory.toLowerCase()} units simultaneously with live table.`,
    category: 'unit-converters',
    subcategory: `${domain.subcategory} (All-in-One)`,
    engine: 'unit',
    tags: ['converter', domain.id, ...domain.units.map((u) => u.symbol.toLowerCase())],
    popular: domain.popular,
    config: {
      kind: 'domain',
      domainId: domain.id,
      fromId: domain.defaultFrom,
      toId: domain.defaultTo,
      defaultValue: domain.defaultValue,
    },
  });

  // 2. Every directed unit pair (A -> B)
  for (const from of domain.units) {
    for (const to of domain.units) {
      if (from.id === to.id) continue;
      const slug = `${from.id}-to-${to.id}`;
      UNIT_TOOLS.push({
        id: slug,
        name: `${from.name} to ${to.name} (${from.symbol} → ${to.symbol})`,
        description: `Instant ${from.name} (${from.symbol}) to ${to.name} (${to.symbol}) converter with swap & reference table.`,
        category: 'unit-converters',
        subcategory: domain.subcategory,
        engine: 'unit',
        tags: [from.name.toLowerCase(), to.name.toLowerCase(), from.symbol.toLowerCase(), to.symbol.toLowerCase(), domain.subcategory.toLowerCase()],
        popular: POPULAR_PAIR_IDS.has(slug),
        config: {
          kind: 'domain',
          domainId: domain.id,
          fromId: from.id,
          toId: to.id,
          defaultValue: 1,
        },
      });
    }
  }
}

// 3. Number Base Hub + All Directed Base Pairs
UNIT_TOOLS.push({
  id: 'number-base-hub',
  name: 'Universal Number Base & Roman Numeral Converter',
  description: 'Convert simultaneously between Binary, Octal, Decimal, Hex, Base32, Base36 & Roman Numerals.',
  category: 'unit-converters',
  subcategory: 'Number Bases',
  engine: 'unit',
  tags: ['binary', 'hex', 'decimal', 'octal', 'roman', 'radix'],
  popular: true,
  config: { kind: 'base', fromId: 'dec', toId: 'hex', defaultValue: '255' },
});

for (const from of NUMBER_BASES) {
  for (const to of NUMBER_BASES) {
    if (from.id === to.id) continue;
    const slug = `${from.id}-to-${to.id}`;
    UNIT_TOOLS.push({
      id: slug,
      name: `${from.name} to ${to.name}`,
      description: `Convert ${from.name} numbers directly to ${to.name}.`,
      category: 'unit-converters',
      subcategory: 'Number Bases',
      engine: 'unit',
      tags: [from.id, to.id, from.name.toLowerCase(), to.name.toLowerCase(), 'base', 'radix'],
      popular: POPULAR_PAIR_IDS.has(slug),
      config: {
        kind: 'base',
        fromId: from.id,
        toId: to.id,
        defaultValue: from.id === 'roman' ? 'MMXXVI' : from.id === 'bin' ? '101010' : from.id === 'hex' ? 'FF' : '42',
      },
    });
  }
}
