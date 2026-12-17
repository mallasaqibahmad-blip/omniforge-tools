import type { CategoryId, ToolDefinition, ToolParamDef } from '../types/tool';

export interface DevCryptoToolSpec {
  id: string;
  name: string;
  description: string;
  category: Extract<CategoryId, 'dev-code' | 'security-crypto'>;
  subcategory: string;
  tags: string[];
  popular?: boolean;
  mode?: 'single' | 'dual' | 'generator';
  sampleInput?: string;
  sampleInput2?: string;
  params?: ToolParamDef[];
  run: (input: string, params: Record<string, string | number | boolean>, input2?: string) => Promise<string> | string;
}

// === Pure-JS MD5 (RFC 1321) ===
function md5(str: string): string {
  const bytes = new TextEncoder().encode(str);
  const len = bytes.length;
  const bitLen = len * 8;
  const padLen = ((56 - ((len + 1) % 64)) + 64) % 64;
  const buf = new Uint8Array(len + 1 + padLen + 8);
  buf.set(bytes);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(buf.length - 8, bitLen >>> 0, true);
  dv.setUint32(buf.length - 4, Math.floor(bitLen / 0x100000000), true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0);

  for (let off = 0; off < buf.length; off += 64) {
    const M = Array.from({ length: 16 }, (_, j) => dv.getUint32(off + j * 4, true));
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F = 0, g = 0;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + ((F << S[i]) | (F >>> (32 - S[i])))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  return [a0, b0, c0, d0]
    .map((n) => {
      const h = n.toString(16).padStart(8, '0');
      return h.slice(6, 8) + h.slice(4, 6) + h.slice(2, 4) + h.slice(0, 2);
    })
    .join('');
}

// === WebCrypto Helpers ===
async function webHash(algo: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512', text: string, fmt: 'hex' | 'base64' = 'hex'): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algo, data);
  const bytes = new Uint8Array(digest);
  if (fmt === 'base64') {
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmacSign(algo: 'SHA-256' | 'SHA-512', message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: algo }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

function crc32(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc ^= b;
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

function adler32(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let a = 1, b = 0;
  for (const byte of bytes) {
    a = (a + byte) % 65521;
    b = (b + a) % 65521;
  }
  return (((b << 16) | a) >>> 0).toString(16).padStart(8, '0');
}

function fnv1a(str: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

// === JSON / CSV / YAML / XML Helpers ===
const SAMPLE_JSON = `{
  "service": "OmniForge",
  "version": 2.4,
  "active": true,
  "tags": ["tools", "free", "fast"],
  "owner": {
    "name": "Alex Rivera",
    "role": "admin"
  }
}`;

const SAMPLE_CSV = `id,name,role,score
1,Alice,Engineer,95
2,Bob,Designer,88
3,Charlie,PM,92`;

function parseCsvRows(csv: string, delim = ','): string[][] {
  const rows: string[][] = [];
  let cur = '';
  let row: string[] = [];
  let inQuotes = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    if (inQuotes) {
      if (ch === '"' && csv[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === delim) { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && csv[i + 1] === '\n') i++;
        row.push(cur);
        if (row.some((c) => c !== '')) rows.push(row);
        row = [];
        cur = '';
      } else cur += ch;
    }
  }
  row.push(cur);
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function jsonToYaml(val: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (val === null) return 'null';
  if (typeof val === 'boolean' || typeof val === 'number') return String(val);
  if (typeof val === 'string') {
    return /[:#\-\n"']|^\s|\s$/.test(val) || val === '' ? JSON.stringify(val) : val;
  }
  if (Array.isArray(val)) {
    if (!val.length) return '[]';
    return val
      .map((item) => {
        if (typeof item === 'object' && item !== null) {
          const nested = jsonToYaml(item, indent + 1);
          return `${pad}- ${nested.trimStart()}`;
        }
        return `${pad}- ${jsonToYaml(item, 0)}`;
      })
      .join('\n');
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (!entries.length) return '{}';
  return entries
    .map(([k, v]) => {
      if (typeof v === 'object' && v !== null && (!Array.isArray(v) || v.length > 0) && (Array.isArray(v) || Object.keys(v).length > 0)) {
        return `${pad}${k}:\n${jsonToYaml(v, indent + 1)}`;
      }
      return `${pad}${k}: ${jsonToYaml(v, 0)}`;
    })
    .join('\n');
}

function simpleYamlToJson(yaml: string): unknown {
  const lines = yaml.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
  const root: Record<string, unknown> = {};
  const stack: Array<{ indent: number; obj: Record<string, unknown> | unknown[] }> = [{ indent: -1, obj: root }];

  const parseScalar = (raw: string): unknown => {
    const s = raw.trim();
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (s === 'null' || s === '~') return null;
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
    if (s.startsWith('[') && s.endsWith(']')) {
      return s.slice(1, -1).split(',').map((x) => parseScalar(x)).filter((x) => x !== '');
    }
    return s;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const indent = line.search(/\S/);
    const trimmed = line.trim();
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const top = stack[stack.length - 1].obj;

    if (trimmed.startsWith('- ')) {
      const val = trimmed.slice(2).trim();
      if (Array.isArray(top)) top.push(parseScalar(val));
      continue;
    }
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 1).trim();
    if (rest === '' && i + 1 < lines.length) {
      const nextTrim = lines[i + 1].trim();
      const child: Record<string, unknown> | unknown[] = nextTrim.startsWith('- ') ? [] : {};
      if (!Array.isArray(top)) top[key] = child;
      stack.push({ indent, obj: child });
    } else if (!Array.isArray(top)) {
      top[key] = parseScalar(rest);
    }
  }
  return root;
}

function jsonToXml(val: unknown, tag = 'root', indent = 0): string {
  const pad = '  '.repeat(indent);
  if (val === null || val === undefined) return `${pad}<${tag} />`;
  if (typeof val !== 'object') {
    const esc = String(val).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `${pad}<${tag}>${esc}</${tag}>`;
  }
  if (Array.isArray(val)) {
    return val.map((item) => jsonToXml(item, 'item', indent)).join('\n');
  }
  const inner = Object.entries(val as Record<string, unknown>)
    .map(([k, v]) => jsonToXml(v, k.replace(/[^a-zA-Z0-9_-]/g, '_'), indent + 1))
    .join('\n');
  return `${pad}<${tag}>\n${inner}\n${pad}</${tag}>`;
}

function sortJsonKeys(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortJsonKeys);
  if (val && typeof val === 'object') {
    return Object.keys(val as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = sortJsonKeys((val as Record<string, unknown>)[k]);
        return acc;
      }, {});
  }
  return val;
}

function flattenJson(obj: Record<string, unknown>, prefix = '', res: Record<string, unknown> = {}): Record<string, unknown> {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flattenJson(v as Record<string, unknown>, key, res);
    else res[key] = v;
  }
  return res;
}

function toPascal(s: string): string {
  return s.replace(/(^|[^a-zA-Z0-9])([a-zA-Z0-9])/g, (_, __, c: string) => c.toUpperCase());
}

function jsonToTs(val: unknown, name = 'Root'): string {
  const defs: string[] = [];
  const infer = (v: unknown, typeName: string): string => {
    if (v === null) return 'null';
    if (Array.isArray(v)) return v.length ? `${infer(v[0], typeName + 'Item')}[]` : 'unknown[]';
    if (typeof v === 'object') {
      const iName = toPascal(typeName);
      const fields = Object.entries(v as Record<string, unknown>)
        .map(([k, fv]) => `  ${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)}: ${infer(fv, k)};`)
        .join('\n');
      defs.push(`export interface ${iName} {\n${fields}\n}`);
      return iName;
    }
    return typeof v;
  };
  infer(val, name);
  return defs.reverse().join('\n\n');
}

function randomHex(len: number): string {
  const arr = new Uint8Array(Math.ceil(len / 2));
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, len);
}

function luhnValid(num: string): boolean {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 2) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export const DEV_CRYPTO_SPECS: DevCryptoToolSpec[] = [
  // === JSON & DATA TOOLS ===
  {
    id: 'json-formatter',
    name: 'JSON Formatter & Validator',
    description: 'Prettify, indent, and validate JSON with exact error messages.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'format', 'pretty', 'validate'],
    popular: true,
    sampleInput: '{"service":"OmniForge","tools":1100,"free":true,"tags":["fast","privacy"]}',
    params: [{ key: 'indent', label: 'Indent Spaces', type: 'select', defaultValue: '2', options: [{ label: '2 Spaces', value: '2' }, { label: '4 Spaces', value: '4' }, { label: 'Tab', value: 'tab' }] }],
    run: (s, p) => {
      try {
        const parsed = JSON.parse(s);
        return JSON.stringify(parsed, null, p.indent === 'tab' ? '\t' : Number(p.indent) || 2);
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-minifier',
    name: 'JSON Minifier / Compressor',
    description: 'Strip all unnecessary whitespace and newlines from JSON payloads.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'minify', 'compact'],
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        return JSON.stringify(JSON.parse(s));
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-key-sorter',
    name: 'JSON Key Sorter (A → Z)',
    description: 'Recursively sort all object keys alphabetically for deterministic diffs.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'sort', 'keys'],
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        return JSON.stringify(sortJsonKeys(JSON.parse(s)), null, 2);
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-flattener',
    name: 'JSON Object Flattener',
    description: 'Flatten nested JSON objects into dot-notation key/value pairs.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'flatten', 'dot'],
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        return JSON.stringify(flattenJson(JSON.parse(s)), null, 2);
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-unflattener',
    name: 'JSON Unflattener (Dot Keys → Nested)',
    description: 'Expand dot-notation keys back into a nested JSON object.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'unflatten', 'nested'],
    sampleInput: '{\n  "user.name": "Alex",\n  "user.address.city": "Austin",\n  "active": true\n}',
    run: (s) => {
      try {
        const flat = JSON.parse(s) as Record<string, unknown>;
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(flat)) {
          const parts = k.split('.');
          let cur = out;
          for (let i = 0; i < parts.length - 1; i++) {
            if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
            cur = cur[parts[i]] as Record<string, unknown>;
          }
          cur[parts[parts.length - 1]] = v;
        }
        return JSON.stringify(out, null, 2);
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-to-csv',
    name: 'JSON Array to CSV Converter',
    description: 'Convert an array of JSON objects into RFC-4180 CSV.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'csv', 'export'],
    popular: true,
    sampleInput: '[{"id":1,"name":"Alice","role":"Dev"},{"id":2,"name":"Bob","role":"UX"}]',
    run: (s) => {
      try {
        const arr = JSON.parse(s);
        if (!Array.isArray(arr) || !arr.length) return 'Provide a non-empty JSON array of objects.';
        const headers = [...new Set(arr.flatMap((o) => Object.keys(o)))];
        const esc = (v: unknown) => {
          const str = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
          return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
        };
        return [headers.join(','), ...arr.map((row) => headers.map((h) => esc(row[h])).join(','))].join('\n');
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'csv-to-json',
    name: 'CSV to JSON Converter',
    description: 'Parse CSV with quoted fields into a clean JSON array of objects.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['csv', 'json', 'parse'],
    popular: true,
    sampleInput: SAMPLE_CSV,
    run: (s) => {
      const rows = parseCsvRows(s);
      if (rows.length < 2) return 'Need header row + at least 1 data row.';
      const headers = rows[0];
      const out = rows.slice(1).map((r) =>
        Object.fromEntries(headers.map((h, i) => [h.trim(), /^\d+(\.\d+)?$/.test(r[i] ?? '') ? Number(r[i]) : (r[i] ?? '')]))
      );
      return JSON.stringify(out, null, 2);
    },
  },
  {
    id: 'json-to-yaml',
    name: 'JSON to YAML Converter',
    description: 'Convert JSON configuration objects into clean YAML.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'yaml', 'config'],
    popular: true,
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        return jsonToYaml(JSON.parse(s));
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'yaml-to-json',
    name: 'YAML to JSON Converter',
    description: 'Convert standard YAML key/value & list files into formatted JSON.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['yaml', 'json', 'parse'],
    sampleInput: 'service: OmniForge\nversion: 2.4\nactive: true\ntags:\n  - tools\n  - free',
    run: (s) => JSON.stringify(simpleYamlToJson(s), null, 2),
  },
  {
    id: 'json-to-xml',
    name: 'JSON to XML Converter',
    description: 'Transform JSON objects and arrays into well-formed XML.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'xml', 'soap'],
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        return `<?xml version="1.0" encoding="UTF-8"?>\n${jsonToXml(JSON.parse(s))}`;
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-to-typescript',
    name: 'JSON to TypeScript Interfaces',
    description: 'Automatically infer clean TypeScript `export interface` types from JSON.',
    category: 'dev-code',
    subcategory: 'Code Generators',
    tags: ['json', 'typescript', 'interface', 'types'],
    popular: true,
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        return jsonToTs(JSON.parse(s), 'RootResponse');
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-to-zod',
    name: 'JSON to Zod Schema Generator',
    description: 'Generate runtime TypeScript Zod validation schemas from sample JSON.',
    category: 'dev-code',
    subcategory: 'Code Generators',
    tags: ['json', 'zod', 'validation', 'schema'],
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        const gen = (v: unknown, indent = 0): string => {
          const pad = '  '.repeat(indent);
          if (v === null) return 'z.null()';
          if (typeof v === 'string') return 'z.string()';
          if (typeof v === 'number') return 'z.number()';
          if (typeof v === 'boolean') return 'z.boolean()';
          if (Array.isArray(v)) return `z.array(${v.length ? gen(v[0], indent) : 'z.unknown()'})`;
          if (typeof v === 'object') {
            const entries = Object.entries(v as Record<string, unknown>)
              .map(([k, fv]) => `${pad}  ${k}: ${gen(fv, indent + 1)},`)
              .join('\n');
            return `z.object({\n${entries}\n${pad}})`;
          }
          return 'z.unknown()';
        };
        return `import { z } from 'zod';\n\nexport const schema = ${gen(JSON.parse(s))};`;
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-to-go-struct',
    name: 'JSON to Go Struct Generator',
    description: 'Generate Go struct definitions with `json:"..."` tags from JSON.',
    category: 'dev-code',
    subcategory: 'Code Generators',
    tags: ['json', 'golang', 'go', 'struct'],
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        const obj = JSON.parse(s) as Record<string, unknown>;
        const goType = (v: unknown): string => {
          if (typeof v === 'string') return 'string';
          if (typeof v === 'boolean') return 'bool';
          if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float64';
          if (Array.isArray(v)) return v.length ? `[]${goType(v[0])}` : '[]any';
          if (v && typeof v === 'object') return 'map[string]any';
          return 'any';
        };
        const fields = Object.entries(obj)
          .map(([k, v]) => `\t${toPascal(k)} ${goType(v)} \`json:"${k}"\``)
          .join('\n');
        return `type AutoGenerated struct {\n${fields}\n}`;
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-to-python-dataclass',
    name: 'JSON to Python Dataclass',
    description: 'Convert a JSON object into a typed Python `@dataclass`.',
    category: 'dev-code',
    subcategory: 'Code Generators',
    tags: ['json', 'python', 'dataclass'],
    sampleInput: SAMPLE_JSON,
    run: (s) => {
      try {
        const obj = JSON.parse(s) as Record<string, unknown>;
        const pyType = (v: unknown): string => {
          if (typeof v === 'string') return 'str';
          if (typeof v === 'boolean') return 'bool';
          if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
          if (Array.isArray(v)) return v.length ? `list[${pyType(v[0])}]` : 'list[Any]';
          if (v && typeof v === 'object') return 'dict[str, Any]';
          return 'Any';
        };
        const fields = Object.entries(obj)
          .map(([k, v]) => `    ${k}: ${pyType(v)}`)
          .join('\n');
        return `from dataclasses import dataclass\nfrom typing import Any\n\n@dataclass\nclass Payload:\n${fields}`;
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-to-sql-table',
    name: 'JSON to SQL CREATE TABLE',
    description: 'Infer SQL column types and generate a CREATE TABLE statement from JSON.',
    category: 'dev-code',
    subcategory: 'Code Generators',
    tags: ['json', 'sql', 'schema', 'table'],
    sampleInput: '{"id":1,"name":"Alex","balance":99.5,"active":true,"created_at":"2026-12-17"}',
    params: [{ key: 'table', label: 'Table Name', type: 'text', defaultValue: 'items' }],
    run: (s, p) => {
      try {
        const parsed = JSON.parse(s);
        const obj = (Array.isArray(parsed) ? parsed[0] : parsed) as Record<string, unknown>;
        const cols = Object.entries(obj).map(([k, v]) => {
          let t = 'TEXT';
          if (typeof v === 'boolean') t = 'BOOLEAN';
          else if (typeof v === 'number') t = Number.isInteger(v) ? 'INTEGER' : 'DECIMAL(12,2)';
          return `  ${k} ${t}`;
        });
        return `CREATE TABLE ${String(p.table || 'items')} (\n${cols.join(',\n')}\n);`;
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-diff',
    name: 'JSON Deep Diff Comparator',
    description: 'Compare two JSON payloads structurally and list changed/added/removed keys.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'diff', 'compare'],
    mode: 'dual',
    sampleInput: '{"name":"OmniForge","version":1,"beta":true}',
    sampleInput2: '{"name":"OmniForge","version":2,"stable":true}',
    run: (a, _, b = '') => {
      try {
        const ja = flattenJson(JSON.parse(a));
        const jb = flattenJson(JSON.parse(b));
        const keys = [...new Set([...Object.keys(ja), ...Object.keys(jb)])].sort();
        const diffs: string[] = [];
        for (const k of keys) {
          if (!(k in ja)) diffs.push(`+ ADDED   ${k}: ${JSON.stringify(jb[k])}`);
          else if (!(k in jb)) diffs.push(`- REMOVED ${k}: ${JSON.stringify(ja[k])}`);
          else if (JSON.stringify(ja[k]) !== JSON.stringify(jb[k])) {
            diffs.push(`~ CHANGED ${k}: ${JSON.stringify(ja[k])} → ${JSON.stringify(jb[k])}`);
          }
        }
        return diffs.length ? diffs.join('\n') : 'Both JSON objects are identical!';
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'env-to-json',
    name: '.env File to JSON Converter',
    description: 'Parse KEY=VALUE environment files into JSON objects.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['env', 'dotenv', 'json', 'config'],
    sampleInput: 'PORT=3000\nNODE_ENV=production\nAPI_URL="https://api.example.com"\n# comment\nDEBUG=false',
    run: (s) => {
      const obj: Record<string, string> = {};
      for (const line of s.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq > 0) {
          const k = trimmed.slice(0, eq).trim();
          let v = trimmed.slice(eq + 1).trim();
          if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
          obj[k] = v;
        }
      }
      return JSON.stringify(obj, null, 2);
    },
  },
  {
    id: 'json-to-env',
    name: 'JSON to .env Converter',
    description: 'Flatten a JSON config into UPPER_SNAKE .env variables.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'env', 'dotenv'],
    sampleInput: '{"port":3000,"db":{"host":"localhost","name":"omniforge"}}',
    run: (s) => {
      try {
        const flat = flattenJson(JSON.parse(s));
        return Object.entries(flat)
          .map(([k, v]) => `${k.replace(/\./g, '_').toUpperCase()}=${String(v).includes(' ') ? JSON.stringify(String(v)) : String(v)}`)
          .join('\n');
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },

  // === WEB & CODE FORMATTERS ===
  {
    id: 'sql-formatter',
    name: 'SQL Query Formatter',
    description: 'Beautify SQL queries with uppercase keywords and structured line breaks.',
    category: 'dev-code',
    subcategory: 'Code Formatters',
    tags: ['sql', 'format', 'query'],
    popular: true,
    sampleInput: 'select id, name, email from users where active = 1 and role = "admin" order by created_at desc limit 20;',
    run: (s) =>
      s
        .replace(/\s+/g, ' ')
        .replace(/\b(SELECT|FROM|WHERE|AND|OR|INNER JOIN|LEFT JOIN|RIGHT JOIN|JOIN|ON|GROUP BY|ORDER BY|HAVING|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM)\b/gi, (m) => `\n${m.toUpperCase()}`)
        .trim(),
  },
  {
    id: 'sql-minifier',
    name: 'SQL Query Minifier',
    description: 'Strip SQL comments and collapse extra whitespace into a single line.',
    category: 'dev-code',
    subcategory: 'Code Formatters',
    tags: ['sql', 'minify', 'compact'],
    sampleInput: 'SELECT id,\n  name -- user name\nFROM users\nWHERE active = 1;',
    run: (s) => s.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim(),
  },
  {
    id: 'css-formatter',
    name: 'CSS Formatter / Beautifier',
    description: 'Format minified CSS stylesheets into readable indented rules.',
    category: 'dev-code',
    subcategory: 'Code Formatters',
    tags: ['css', 'format', 'beautify'],
    sampleInput: '.btn{background:#4f46e5;color:#fff;padding:8px 16px;border-radius:8px;}',
    run: (s) =>
      s
        .replace(/\s*{\s*/g, ' {\n  ')
        .replace(/;\s*/g, ';\n  ')
        .replace(/\s*}\s*/g, '\n}\n\n')
        .replace(/  \n}/g, '}')
        .trim(),
  },
  {
    id: 'css-minifier',
    name: 'CSS Minifier',
    description: 'Remove CSS comments and redundant whitespace to shrink stylesheet size.',
    category: 'dev-code',
    subcategory: 'Code Formatters',
    tags: ['css', 'minify', 'compress'],
    sampleInput: '.btn {\n  background: #4f46e5;\n  color: #ffffff;\n  /* button */\n  padding: 8px 16px;\n}',
    run: (s) =>
      s
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}:;,])\s*/g, '$1')
        .replace(/;}/g, '}')
        .trim(),
  },
  {
    id: 'html-minifier',
    name: 'HTML Minifier',
    description: 'Remove HTML comments and collapse inter-tag whitespace.',
    category: 'dev-code',
    subcategory: 'Code Formatters',
    tags: ['html', 'minify', 'compress'],
    sampleInput: '<div>\n  <!-- hero -->\n  <h1>Hello World</h1>\n  <p>Fast tool</p>\n</div>',
    run: (s) => s.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim(),
  },
  {
    id: 'xml-formatter',
    name: 'XML Pretty Formatter',
    description: 'Indent compact XML documents cleanly for easy reading.',
    category: 'dev-code',
    subcategory: 'Code Formatters',
    tags: ['xml', 'format', 'indent'],
    sampleInput: '<root><user id="1"><name>Alex</name><role>Admin</role></user></root>',
    run: (s) => {
      let pad = 0;
      return s
        .replace(/>\s*</g, '>\n<')
        .split('\n')
        .map((node) => {
          if (/^<\/\w/.test(node)) pad = Math.max(0, pad - 1);
          const line = '  '.repeat(pad) + node;
          if (/^<\w[^>]*[^/]>.*$/.test(node) && !/<\/\w+>/.test(node)) pad++;
          return line;
        })
        .join('\n');
    },
  },
  {
    id: 'html-entity-encoder',
    name: 'HTML Entity Encoder',
    description: 'Escape <, >, &, ", and \' into safe HTML entities.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['html', 'escape', 'entities'],
    sampleInput: '<script>alert("XSS & Test")</script>',
    run: (s) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;'),
  },
  {
    id: 'html-entity-decoder',
    name: 'HTML Entity Decoder',
    description: 'Unescape HTML entities back into literal characters.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['html', 'unescape', 'decode'],
    sampleInput: '&lt;div class=&quot;hero&quot;&gt;OmniForge &amp; Tools&lt;/div&gt;',
    run: (s) => {
      const el = document.createElement('textarea');
      el.innerHTML = s;
      return el.value;
    },
  },
  {
    id: 'markdown-to-html',
    name: 'Markdown to HTML Converter',
    description: 'Convert Markdown headings, lists, links, code & emphasis into clean HTML.',
    category: 'dev-code',
    subcategory: 'Code Formatters',
    tags: ['markdown', 'html', 'convert'],
    sampleInput: '# OmniForge\n\n**1,100+ free tools** in your browser:\n\n- Fast\n- Private\n- `Zero Backend`\n\nVisit [OmniForge](https://omniforge.dev).',
    run: (s) =>
      s
        .replace(/^### (.*)$/gm, '<h3>$1</h3>')
        .replace(/^## (.*)$/gm, '<h2>$1</h2>')
        .replace(/^# (.*)$/gm, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
        .replace(/^- (.*)$/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>\n${m.trim()}\n</ul>\n`)
        .replace(/\n{2,}/g, '\n'),
  },

  // === ENCODERS, DECODERS & NETWORK ===
  {
    id: 'base64-encode',
    name: 'Base64 Encoder (UTF-8 Safe)',
    description: 'Encode any text or Unicode string into Base64.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['base64', 'encode', 'utf8'],
    popular: true,
    sampleInput: 'OmniForge: 1,100+ Free Tools 🚀',
    run: (s) => {
      const bytes = new TextEncoder().encode(s);
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      return btoa(bin);
    },
  },
  {
    id: 'base64-decode',
    name: 'Base64 Decoder (UTF-8 Safe)',
    description: 'Decode Base64 strings back to readable UTF-8 text.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['base64', 'decode'],
    popular: true,
    sampleInput: 'T21uaUZvcmdlOiAxLDEwMCsgRnJlZSBUb29scyDwn5qA',
    run: (s) => {
      try {
        const bin = atob(s.trim().replace(/\s+/g, ''));
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        return new TextDecoder().decode(bytes);
      } catch {
        return 'Invalid Base64 input.';
      }
    },
  },
  {
    id: 'base64url-encode',
    name: 'Base64URL Encoder (JWT Safe)',
    description: 'Encode text into URL-safe Base64 without padding (`+` → `-`, `/` → `_`).',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['base64url', 'jwt', 'encode'],
    run: (s) => {
      const bytes = new TextEncoder().encode(s);
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },
  },
  {
    id: 'base64url-decode',
    name: 'Base64URL Decoder',
    description: 'Decode URL-safe Base64URL payloads back to UTF-8 text.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['base64url', 'decode', 'jwt'],
    sampleInput: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    run: (s) => {
      try {
        let b64 = s.trim().replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        const bin = atob(b64);
        return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
      } catch {
        return 'Invalid Base64URL input.';
      }
    },
  },
  {
    id: 'url-encode',
    name: 'URL / Percent Encoder',
    description: 'Encode special characters and query parameters using `encodeURIComponent`.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['url', 'percent', 'encode', 'uri'],
    popular: true,
    sampleInput: 'https://omniforge.dev/search?q=image tools & text=100%',
    run: (s) => encodeURIComponent(s),
  },
  {
    id: 'url-decode',
    name: 'URL / Percent Decoder',
    description: 'Decode percent-encoded URL strings back into readable text.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['url', 'decode', 'uri'],
    sampleInput: 'https%3A%2F%2Fomniforge.dev%2Fsearch%3Fq%3Dimage%20tools%20%26%20text%3D100%25',
    run: (s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return 'Malformed URI sequence.';
      }
    },
  },
  {
    id: 'url-parser',
    name: 'URL & Query String Inspector',
    description: 'Break down any URL into protocol, host, path, hash, and query parameters.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['url', 'query', 'parser', 'params'],
    popular: true,
    sampleInput: 'https://api.omniforge.dev:8443/v2/tools?category=image&free=true&limit=50#top',
    run: (s) => {
      try {
        const u = new URL(s.trim());
        const params = [...u.searchParams.entries()].map(([k, v]) => `  ${k}: ${v}`).join('\n');
        return [
          `Protocol:  ${u.protocol}`,
          `Origin:    ${u.origin}`,
          `Hostname:  ${u.hostname}`,
          `Port:      ${u.port || '(default)'}`,
          `Pathname:  ${u.pathname}`,
          `Hash:      ${u.hash || '(none)'}`,
          `Query Parameters:\n${params || '  (none)'}`,
        ].join('\n');
      } catch {
        return 'Enter a valid full URL starting with http:// or https://';
      }
    },
  },
  {
    id: 'text-to-hex',
    name: 'Text to Hexadecimal (UTF-8)',
    description: 'Convert string characters into space-separated hex bytes.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['hex', 'encode', 'bytes'],
    sampleInput: 'OmniForge',
    run: (s) => Array.from(new TextEncoder().encode(s), (b) => b.toString(16).padStart(2, '0')).join(' '),
  },
  {
    id: 'hex-to-text',
    name: 'Hexadecimal to Text',
    description: 'Convert hex byte sequences back into UTF-8 text.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['hex', 'decode', 'utf8'],
    sampleInput: '4f 6d 6e 69 46 6f 72 67 65',
    run: (s) => {
      const clean = s.replace(/[^0-9a-fA-F]/g, '');
      if (clean.length % 2 !== 0) return 'Hex string must have an even number of digits.';
      const bytes = new Uint8Array(clean.length / 2);
      for (let i = 0; i < clean.length; i += 2) bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
      return new TextDecoder().decode(bytes);
    },
  },
  {
    id: 'text-to-binary',
    name: 'Text to Binary (8-bit)',
    description: 'Convert UTF-8 bytes into 8-bit binary sequences (01001111...).',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['binary', 'bits', 'encode'],
    sampleInput: 'Hi!',
    run: (s) => Array.from(new TextEncoder().encode(s), (b) => b.toString(2).padStart(8, '0')).join(' '),
  },
  {
    id: 'binary-to-text',
    name: 'Binary (8-bit) to Text',
    description: 'Decode 8-bit binary byte strings back into readable text.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['binary', 'decode', 'ascii'],
    sampleInput: '01001000 01101001 00100001',
    run: (s) => {
      const chunks = s.trim().replace(/[^01]/g, '').match(/.{1,8}/g) ?? [];
      const bytes = new Uint8Array(chunks.map((c) => parseInt(c, 2)));
      return new TextDecoder().decode(bytes);
    },
  },
  {
    id: 'jwt-decoder',
    name: 'JWT Token Decoder & Inspector',
    description: 'Decode JSON Web Token header, payload, and expiration timestamps locally.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['jwt', 'token', 'auth', 'decode'],
    popular: true,
    sampleInput: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMTIzNCIsIm5hbWUiOiJBbGV4IFJpdmVyYSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2NTk1MDAwMCwiZXhwIjoxODAwMDAwMDAwfQ.signature_placeholder',
    run: (s) => {
      const parts = s.trim().split('.');
      if (parts.length < 2) return 'Invalid JWT format (expected header.payload.signature).';
      const decodePart = (p: string) => {
        let b64 = p.replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))));
      };
      try {
        const header = decodePart(parts[0]);
        const payload = decodePart(parts[1]) as Record<string, unknown>;
        const expNote = typeof payload.exp === 'number' ? `\nExpires: ${new Date(payload.exp * 1000).toISOString()}` : '';
        const iatNote = typeof payload.iat === 'number' ? `\nIssued:  ${new Date(payload.iat * 1000).toISOString()}` : '';
        return `=== HEADER ===\n${JSON.stringify(header, null, 2)}\n\n=== PAYLOAD ===\n${JSON.stringify(payload, null, 2)}${iatNote}${expNote}`;
      } catch (e) {
        return `Failed to decode JWT: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'cidr-subnet-calculator',
    name: 'IPv4 CIDR & Subnet Calculator',
    description: 'Compute network address, broadcast, netmask, wildcard, and usable host range.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['cidr', 'subnet', 'ipv4', 'network'],
    popular: true,
    sampleInput: '192.168.10.42/24',
    run: (s) => {
      const m = s.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/);
      if (!m) return 'Enter CIDR notation like 192.168.1.10/24';
      const octets = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      const prefix = Number(m[5]);
      if (octets.some((o) => o > 255) || prefix < 0 || prefix > 32) return 'Invalid IPv4 or prefix length.';
      const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
      const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      const net = (ipInt & mask) >>> 0;
      const bcast = (net | (~mask >>> 0)) >>> 0;
      const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
      const total = Math.pow(2, 32 - prefix);
      const usable = prefix >= 31 ? total : Math.max(0, total - 2);
      return [
        `CIDR:             ${toIp(ipInt)}/${prefix}`,
        `Network Address:  ${toIp(net)}`,
        `Broadcast:        ${toIp(bcast)}`,
        `Subnet Mask:      ${toIp(mask)}`,
        `Wildcard Mask:    ${toIp(~mask >>> 0)}`,
        `First Usable IP:  ${prefix >= 31 ? toIp(net) : toIp(net + 1)}`,
        `Last Usable IP:   ${prefix >= 31 ? toIp(bcast) : toIp(bcast - 1)}`,
        `Total Addresses:  ${total.toLocaleString()}`,
        `Usable Hosts:     ${usable.toLocaleString()}`,
      ].join('\n');
    },
  },
  {
    id: 'chmod-calculator',
    name: 'Unix Chmod Permission Calculator',
    description: 'Convert octal chmod permissions (e.g. 755) to symbolic rwxr-xr-x and vice versa.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['chmod', 'linux', 'permissions', 'unix'],
    sampleInput: '755',
    run: (s) => {
      const val = s.trim();
      if (/^[0-7]{3}$/.test(val)) {
        const names = ['Owner', 'Group', 'Public'];
        const sym = Array.from(val).map((d) => {
          const n = Number(d);
          return (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-');
        });
        return [
          `Octal:    ${val}`,
          `Symbolic: -${sym.join('')}`,
          `Command:  chmod ${val} filename`,
          ...sym.map((p, i) => `${names[i].padEnd(8)}: ${p} (${p[0] === 'r' ? 'read ' : ''}${p[1] === 'w' ? 'write ' : ''}${p[2] === 'x' ? 'exec' : ''})`),
        ].join('\n');
      }
      const clean = val.replace(/^[-d]/, '');
      if (/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(clean)) {
        const oct = [0, 3, 6]
          .map((i) => (clean[i] === 'r' ? 4 : 0) + (clean[i + 1] === 'w' ? 2 : 0) + (clean[i + 2] === 'x' ? 1 : 0))
          .join('');
        return `Octal: ${oct}\nCommand: chmod ${oct} filename`;
      }
      return 'Enter a 3-digit octal (e.g. 755) or symbolic string (e.g. rwxr-xr-x).';
    },
  },
  {
    id: 'cron-parser',
    name: 'Cron Expression Explainer',
    description: 'Translate 5-field cron schedules into plain human-readable English.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['cron', 'schedule', 'devops'],
    popular: true,
    sampleInput: '*/15 9-17 * * 1-5',
    run: (s) => {
      const parts = s.trim().split(/\s+/);
      if (parts.length !== 5) return 'Enter a standard 5-field cron expression: MIN HOUR DOM MON DOW';
      const labels = ['Minute (0-59)', 'Hour (0-23)', 'Day of Month (1-31)', 'Month (1-12)', 'Day of Week (0-6)'];
      const explain = (v: string, unit: string) => {
        if (v === '*') return `every ${unit}`;
        if (v.startsWith('*/')) return `every ${v.slice(2)} ${unit}(s)`;
        if (v.includes('-')) return `from ${unit} ${v.replace('-', ' through ')}`;
        if (v.includes(',')) return `at ${unit}s ${v}`;
        return `at ${unit} ${v}`;
      };
      return (
        parts.map((p, i) => `${labels[i].padEnd(22)}: ${p}  (${explain(p, labels[i].split(' ')[0].toLowerCase())})`).join('\n') +
        `\n\nSummary: Runs ${explain(parts[0], 'minute')}, ${explain(parts[1], 'hour')}, ${explain(parts[2], 'day')}, ${explain(parts[3], 'month')}, ${explain(parts[4], 'weekday')}.`
      );
    },
  },
  {
    id: 'http-status-lookup',
    name: 'HTTP Status Code Reference & Lookup',
    description: 'Search or inspect HTTP status codes (200, 301, 404, 429, 502, etc.).',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['http', 'status', 'api', 'rest'],
    sampleInput: '429',
    run: (s) => {
      const CODES: Record<string, string> = {
        '200': '200 OK — Request succeeded.',
        '201': '201 Created — Resource created successfully.',
        '204': '204 No Content — Succeeded with empty body.',
        '301': '301 Moved Permanently — Permanent URL redirect.',
        '302': '302 Found — Temporary redirect.',
        '304': '304 Not Modified — Cached version still valid.',
        '400': '400 Bad Request — Malformed syntax or invalid params.',
        '401': '401 Unauthorized — Authentication required.',
        '403': '403 Forbidden — Authenticated but lacks permission.',
        '404': '404 Not Found — Resource does not exist.',
        '405': '405 Method Not Allowed — HTTP method unsupported.',
        '409': '409 Conflict — State conflict (e.g. duplicate record).',
        '413': '413 Payload Too Large — Request body exceeds limit.',
        '415': '415 Unsupported Media Type — Invalid Content-Type.',
        '422': '422 Unprocessable Entity — Validation failed.',
        '429': '429 Too Many Requests — Rate limit exceeded.',
        '500': '500 Internal Server Error — Unexpected server failure.',
        '502': '502 Bad Gateway — Invalid upstream response.',
        '503': '503 Service Unavailable — Overloaded or maintenance.',
        '504': '504 Gateway Timeout — Upstream server timed out.',
      };
      const q = s.trim().toLowerCase();
      const hits = Object.entries(CODES).filter(([k, v]) => !q || k.includes(q) || v.toLowerCase().includes(q));
      return hits.length ? hits.map(([, v]) => v).join('\n') : 'No matching status code. Try 200, 404, 429, or "timeout".';
    },
  },
  {
    id: 'robots-txt-generator',
    name: 'Robots.txt Generator',
    description: 'Generate clean SEO robots.txt rules with sitemap and disallow paths.',
    category: 'dev-code',
    subcategory: 'Web & SEO',
    tags: ['seo', 'robots.txt', 'crawler'],
    mode: 'generator',
    params: [
      { key: 'allowAll', label: 'Allow All Crawlers', type: 'boolean', defaultValue: true },
      { key: 'disallow', label: 'Disallow Paths (comma)', type: 'text', defaultValue: '/admin,/api/private' },
      { key: 'sitemap', label: 'Sitemap URL', type: 'text', defaultValue: 'https://example.com/sitemap.xml' },
    ],
    run: (_, p) => {
      const paths = String(p.disallow ?? '').split(',').map((x) => x.trim()).filter(Boolean);
      const lines = ['User-agent: *'];
      if (!p.allowAll) lines.push('Disallow: /');
      else {
        lines.push('Allow: /');
        paths.forEach((d) => lines.push(`Disallow: ${d}`));
      }
      if (p.sitemap) lines.push('', `Sitemap: ${String(p.sitemap)}`);
      return lines.join('\n');
    },
  },
  {
    id: 'meta-og-tag-generator',
    name: 'SEO & OpenGraph Meta Tag Generator',
    description: 'Build ready-to-paste HTML meta, OpenGraph, and Twitter Card tags.',
    category: 'dev-code',
    subcategory: 'Web & SEO',
    tags: ['seo', 'opengraph', 'meta', 'twitter'],
    mode: 'generator',
    params: [
      { key: 'title', label: 'Page Title', type: 'text', defaultValue: 'OmniForge — 1,100+ Free Tools' },
      { key: 'desc', label: 'Description', type: 'text', defaultValue: 'Fast, private browser-based utilities for images, text, code & math.' },
      { key: 'url', label: 'Canonical URL', type: 'text', defaultValue: 'https://omniforge.dev' },
      { key: 'image', label: 'OG Image URL', type: 'text', defaultValue: 'https://omniforge.dev/og.png' },
    ],
    run: (_, p) => [
      `<title>${p.title}</title>`,
      `<meta name="description" content="${p.desc}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:url" content="${p.url}" />`,
      `<meta property="og:title" content="${p.title}" />`,
      `<meta property="og:description" content="${p.desc}" />`,
      `<meta property="og:image" content="${p.image}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${p.title}" />`,
      `<meta name="twitter:description" content="${p.desc}" />`,
    ].join('\n'),
  },

  // === SECURITY & CRYPTOGRAPHY ===
  {
    id: 'sha256-hash',
    name: 'SHA-256 Hash Generator',
    description: 'Compute cryptographic SHA-256 digests using the browser Web Crypto API.',
    category: 'security-crypto',
    subcategory: 'Hashing',
    tags: ['sha256', 'hash', 'digest', 'crypto'],
    popular: true,
    sampleInput: 'OmniForge',
    params: [{ key: 'format', label: 'Output Format', type: 'select', defaultValue: 'hex', options: [{ label: 'Hexadecimal', value: 'hex' }, { label: 'Base64', value: 'base64' }] }],
    run: (s, p) => webHash('SHA-256', s, p.format === 'base64' ? 'base64' : 'hex'),
  },
  {
    id: 'sha512-hash',
    name: 'SHA-512 Hash Generator',
    description: 'Generate 512-bit SHA-512 cryptographic digests.',
    category: 'security-crypto',
    subcategory: 'Hashing',
    tags: ['sha512', 'hash', 'crypto'],
    sampleInput: 'OmniForge',
    run: (s) => webHash('SHA-512', s, 'hex'),
  },
  {
    id: 'sha384-hash',
    name: 'SHA-384 Hash Generator',
    description: 'Generate 384-bit SHA-384 cryptographic digests.',
    category: 'security-crypto',
    subcategory: 'Hashing',
    tags: ['sha384', 'hash', 'crypto'],
    sampleInput: 'OmniForge',
    run: (s) => webHash('SHA-384', s, 'hex'),
  },
  {
    id: 'sha1-hash',
    name: 'SHA-1 Hash Generator',
    description: 'Compute legacy 160-bit SHA-1 checksums for compatibility verification.',
    category: 'security-crypto',
    subcategory: 'Hashing',
    tags: ['sha1', 'hash', 'checksum'],
    sampleInput: 'OmniForge',
    run: (s) => webHash('SHA-1', s, 'hex'),
  },
  {
    id: 'md5-hash',
    name: 'MD5 Hash Generator',
    description: 'Compute fast 128-bit MD5 checksums purely in JavaScript.',
    category: 'security-crypto',
    subcategory: 'Hashing',
    tags: ['md5', 'hash', 'checksum'],
    popular: true,
    sampleInput: 'OmniForge',
    run: (s) => md5(s),
  },
  {
    id: 'all-hashes-bundle',
    name: 'Multi-Hash Generator (MD5 + SHA1 + SHA256 + SHA512 + CRC32)',
    description: 'Compute all popular cryptographic & checksum hashes simultaneously.',
    category: 'security-crypto',
    subcategory: 'Hashing',
    tags: ['hash', 'md5', 'sha256', 'crc32', 'all'],
    popular: true,
    sampleInput: 'OmniForge',
    run: async (s) => {
      const [s1, s256, s384, s512] = await Promise.all([
        webHash('SHA-1', s),
        webHash('SHA-256', s),
        webHash('SHA-384', s),
        webHash('SHA-512', s),
      ]);
      return [
        `MD5:      ${md5(s)}`,
        `CRC32:    ${crc32(s)}`,
        `Adler-32: ${adler32(s)}`,
        `FNV-1a:   ${fnv1a(s)}`,
        `SHA-1:    ${s1}`,
        `SHA-256:  ${s256}`,
        `SHA-384:  ${s384}`,
        `SHA-512:  ${s512}`,
      ].join('\n');
    },
  },
  {
    id: 'crc32-checksum',
    name: 'CRC32 Checksum Calculator',
    description: 'Calculate IEEE 802.3 CRC32 checksum in hexadecimal.',
    category: 'security-crypto',
    subcategory: 'Hashing',
    tags: ['crc32', 'checksum', 'hash'],
    sampleInput: 'OmniForge',
    run: (s) => crc32(s),
  },
  {
    id: 'hmac-sha256',
    name: 'HMAC-SHA256 Signature Generator',
    description: 'Sign messages with a secret key using HMAC-SHA256.',
    category: 'security-crypto',
    subcategory: 'Encryption & Auth',
    tags: ['hmac', 'sha256', 'signature', 'webhook'],
    sampleInput: '{"event":"payment.succeeded","amount":4900}',
    params: [{ key: 'secret', label: 'Secret Key', type: 'text', defaultValue: 'whsec_test_secret_key' }],
    run: (s, p) => hmacSign('SHA-256', s, String(p.secret ?? '')),
  },
  {
    id: 'hmac-sha512',
    name: 'HMAC-SHA512 Signature Generator',
    description: 'Sign payloads with a secret key using HMAC-SHA512.',
    category: 'security-crypto',
    subcategory: 'Encryption & Auth',
    tags: ['hmac', 'sha512', 'signature'],
    sampleInput: 'payload-to-sign',
    params: [{ key: 'secret', label: 'Secret Key', type: 'text', defaultValue: 'my-secret' }],
    run: (s, p) => hmacSign('SHA-512', s, String(p.secret ?? '')),
  },
  {
    id: 'sri-hash-generator',
    name: 'Subresource Integrity (SRI) Hash Generator',
    description: 'Generate `integrity="sha384-..."` attributes for CDN script/link tags.',
    category: 'security-crypto',
    subcategory: 'Encryption & Auth',
    tags: ['sri', 'cdn', 'integrity', 'security'],
    sampleInput: 'console.log("Hello OmniForge");',
    run: async (s) => {
      const b64 = await webHash('SHA-384', s, 'base64');
      return `sha384-${b64}\n\n<script src="app.js" integrity="sha384-${b64}" crossorigin="anonymous"></script>`;
    },
  },
  {
    id: 'aes-gcm-encrypt',
    name: 'AES-GCM 256-bit Text Encryptor',
    description: 'Encrypt sensitive text with a passphrase using PBKDF2 + AES-256-GCM.',
    category: 'security-crypto',
    subcategory: 'Encryption & Auth',
    tags: ['aes', 'encrypt', 'gcm', 'privacy'],
    popular: true,
    sampleInput: 'Top secret message inside OmniForge!',
    params: [{ key: 'passphrase', label: 'Passphrase', type: 'text', defaultValue: 'correct-horse-battery-staple' }],
    run: async (s, p) => {
      const enc = new TextEncoder();
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const keyMat = await crypto.subtle.importKey('raw', enc.encode(String(p.passphrase || 'secret')), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMat, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(s)));
      const joined = new Uint8Array(salt.length + iv.length + ct.length);
      joined.set(salt, 0);
      joined.set(iv, 16);
      joined.set(ct, 28);
      let bin = '';
      joined.forEach((b) => (bin += String.fromCharCode(b)));
      return btoa(bin);
    },
  },
  {
    id: 'aes-gcm-decrypt',
    name: 'AES-GCM 256-bit Text Decryptor',
    description: 'Decrypt Base64 ciphertext encrypted with the AES-GCM Encryptor tool.',
    category: 'security-crypto',
    subcategory: 'Encryption & Auth',
    tags: ['aes', 'decrypt', 'gcm'],
    sampleInput: '',
    params: [{ key: 'passphrase', label: 'Passphrase', type: 'text', defaultValue: 'correct-horse-battery-staple' }],
    run: async (s, p) => {
      if (!s.trim()) return 'Paste encrypted Base64 payload from AES-GCM Encryptor.';
      try {
        const bin = atob(s.trim());
        const data = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        const salt = data.slice(0, 16);
        const iv = data.slice(16, 28);
        const ct = data.slice(28);
        const enc = new TextEncoder();
        const keyMat = await crypto.subtle.importKey('raw', enc.encode(String(p.passphrase || 'secret')), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMat, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
        return new TextDecoder().decode(pt);
      } catch {
        return 'Decryption failed: wrong passphrase or corrupted payload.';
      }
    },
  },
  {
    id: 'password-generator',
    name: 'Cryptographic Password Generator',
    description: 'Generate high-entropy random passwords with customizable character sets.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['password', 'generator', 'security', 'entropy'],
    mode: 'generator',
    popular: true,
    params: [
      { key: 'length', label: 'Length', type: 'range', defaultValue: 20, min: 8, max: 64 },
      { key: 'count', label: 'Quantity', type: 'number', defaultValue: 5, min: 1, max: 30 },
      { key: 'symbols', label: 'Include Symbols', type: 'boolean', defaultValue: true },
    ],
    run: (_, p) => {
      const len = Math.max(8, Math.min(64, Number(p.length) || 20));
      const count = Math.max(1, Math.min(30, Number(p.count) || 5));
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' + (p.symbols ? '!@#$%^&*()-_=+[]{}?' : '');
      const out: string[] = [];
      for (let c = 0; c < count; c++) {
        const arr = new Uint32Array(len);
        crypto.getRandomValues(arr);
        out.push(Array.from(arr, (n) => chars[n % chars.length]).join(''));
      }
      return out.join('\n');
    },
  },
  {
    id: 'password-strength-analyzer',
    name: 'Password Strength & Entropy Checker',
    description: 'Calculate password bit entropy and estimated brute-force crack time locally.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['password', 'strength', 'entropy'],
    sampleInput: 'Tr0ub4dor&3!OmniForge',
    run: (s) => {
      let pool = 0;
      if (/[a-z]/.test(s)) pool += 26;
      if (/[A-Z]/.test(s)) pool += 26;
      if (/\d/.test(s)) pool += 10;
      if (/[^a-zA-Z0-9]/.test(s)) pool += 32;
      const entropy = s.length * Math.log2(Math.max(1, pool));
      const guessesPerSec = 1e10; // 10 billion/s GPU rig
      const seconds = Math.pow(2, entropy) / guessesPerSec;
      let rating = 'Very Weak';
      if (entropy >= 80) rating = 'Very Strong';
      else if (entropy >= 60) rating = 'Strong';
      else if (entropy >= 45) rating = 'Moderate';
      else if (entropy >= 30) rating = 'Weak';
      const fmtTime = (sec: number) => {
        if (sec < 60) return `${sec.toFixed(1)} seconds`;
        if (sec < 3600) return `${(sec / 60).toFixed(1)} minutes`;
        if (sec < 86400) return `${(sec / 3600).toFixed(1)} hours`;
        if (sec < 31536000) return `${(sec / 86400).toFixed(1)} days`;
        const yrs = sec / 31536000;
        return yrs > 1e9 ? `${(yrs / 1e9).toFixed(1)} billion years` : `${Math.round(yrs).toLocaleString()} years`;
      };
      return [
        `Rating:          ${rating}`,
        `Length:          ${s.length} characters`,
        `Charset Pool:    ${pool} symbols`,
        `Entropy:         ${entropy.toFixed(1)} bits`,
        `Est. Crack Time: ~${fmtTime(seconds)} (at 10B guesses/sec)`,
      ].join('\n');
    },
  },
  {
    id: 'uuid-v4-generator',
    name: 'Bulk UUID v4 Generator',
    description: 'Generate cryptographically random RFC 4122 version 4 UUIDs.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['uuid', 'guid', 'id', 'generator'],
    mode: 'generator',
    popular: true,
    params: [
      { key: 'count', label: 'Count', type: 'number', defaultValue: 10, min: 1, max: 200 },
      { key: 'uppercase', label: 'Uppercase', type: 'boolean', defaultValue: false },
    ],
    run: (_, p) => {
      const n = Math.min(200, Math.max(1, Number(p.count) || 10));
      return Array.from({ length: n }, () => {
        const u = crypto.randomUUID();
        return p.uppercase ? u.toUpperCase() : u;
      }).join('\n');
    },
  },
  {
    id: 'uuid-v7-generator',
    name: 'UUID v7 (Time-Ordered) Generator',
    description: 'Generate sortable millisecond-timestamp RFC 9562 UUID v7 identifiers.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['uuidv7', 'sortable', 'database', 'id'],
    mode: 'generator',
    params: [{ key: 'count', label: 'Count', type: 'number', defaultValue: 5, min: 1, max: 100 }],
    run: (_, p) => {
      const n = Math.min(100, Math.max(1, Number(p.count) || 5));
      return Array.from({ length: n }, () => {
        const ts = Date.now().toString(16).padStart(12, '0');
        const r = new Uint8Array(10);
        crypto.getRandomValues(r);
        r[0] = (r[0] & 0x0f) | 0x70; // version 7
        r[2] = (r[2] & 0x3f) | 0x80; // variant
        const h = Array.from(r, (b) => b.toString(16).padStart(2, '0')).join('');
        return `${ts.slice(0, 8)}-${ts.slice(8, 12)}-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 20)}`;
      }).join('\n');
    },
  },
  {
    id: 'nanoid-generator',
    name: 'NanoID & API Token Generator',
    description: 'Generate compact URL-safe NanoIDs or prefixed API keys (e.g. `sk_live_...`).',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['nanoid', 'token', 'api key'],
    mode: 'generator',
    params: [
      { key: 'prefix', label: 'Prefix', type: 'text', defaultValue: 'omni_' },
      { key: 'length', label: 'Random Length', type: 'number', defaultValue: 21, min: 6, max: 64 },
      { key: 'count', label: 'Count', type: 'number', defaultValue: 5, min: 1, max: 50 },
    ],
    run: (_, p) => {
      const alpha = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';
      const len = Math.min(64, Math.max(6, Number(p.length) || 21));
      const count = Math.min(50, Math.max(1, Number(p.count) || 5));
      const prefix = String(p.prefix ?? '');
      return Array.from({ length: count }, () => {
        const arr = new Uint8Array(len);
        crypto.getRandomValues(arr);
        return prefix + Array.from(arr, (b) => alpha[b & 63]).join('');
      }).join('\n');
    },
  },
  {
    id: 'basic-auth-header',
    name: 'HTTP Basic Auth Header Builder',
    description: 'Encode username & password into an `Authorization: Basic ...` header.',
    category: 'security-crypto',
    subcategory: 'Encryption & Auth',
    tags: ['http', 'basic auth', 'header', 'api'],
    mode: 'generator',
    params: [
      { key: 'user', label: 'Username', type: 'text', defaultValue: 'api_user' },
      { key: 'pass', label: 'Password', type: 'text', defaultValue: 's3cr3t_token' },
    ],
    run: (_, p) => {
      const token = btoa(`${String(p.user ?? '')}:${String(p.pass ?? '')}`);
      return `Authorization: Basic ${token}`;
    },
  },
  {
    id: 'luhn-validator',
    name: 'Luhn Checksum Validator & Generator',
    description: 'Validate credit card / IMEI numbers with the Luhn mod-10 algorithm.',
    category: 'security-crypto',
    subcategory: 'Validators',
    tags: ['luhn', 'credit card', 'imei', 'checksum'],
    sampleInput: '4111111111111111\n4242424242424242\n1234567890123456',
    run: (s) =>
      s
        .split(/\r?\n/)
        .filter((l) => l.trim())
        .map((l) => `${luhnValid(l) ? '✓ VALID  ' : '✗ INVALID'} — ${l.trim()}`)
        .join('\n'),
  },
];

// Expand Dev & Crypto catalog cleanly with specialized converters, validators, and generators
const EXTRA_DEV_CRYPTO: DevCryptoToolSpec[] = [
  {
    id: 'json-to-tsv',
    name: 'JSON Array to TSV (Tab-Separated)',
    description: 'Export JSON arrays directly to Excel/Google Sheets tab-separated format.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'tsv', 'excel'],
    sampleInput: '[{"id":1,"name":"Alice"},{"id":2,"name":"Bob"}]',
    run: (s) => {
      try {
        const arr = JSON.parse(s);
        if (!Array.isArray(arr) || !arr.length) return 'Provide a JSON array.';
        const h = Object.keys(arr[0]);
        return [h.join('\t'), ...arr.map((r) => h.map((k) => String(r[k] ?? '')).join('\t'))].join('\n');
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'tsv-to-json',
    name: 'TSV (Excel Paste) to JSON',
    description: 'Paste rows copied from Excel or Google Sheets and convert to JSON.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['tsv', 'excel', 'json'],
    sampleInput: 'id\tname\trole\n1\tAlice\tDev\n2\tBob\tDesign',
    run: (s) => {
      const rows = parseCsvRows(s, '\t');
      if (rows.length < 2) return 'Need header + data rows.';
      const h = rows[0];
      return JSON.stringify(rows.slice(1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? '']))), null, 2);
    },
  },
  {
    id: 'csv-to-html-table',
    name: 'CSV to HTML <table> Converter',
    description: 'Turn CSV data into a clean semantic HTML table with thead/tbody.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['csv', 'html', 'table'],
    sampleInput: SAMPLE_CSV,
    run: (s) => {
      const rows = parseCsvRows(s);
      if (!rows.length) return '';
      const th = rows[0].map((c) => `      <th>${c}</th>`).join('\n');
      const body = rows.slice(1).map((r) => `    <tr>\n${r.map((c) => `      <td>${c}</td>`).join('\n')}\n    </tr>`).join('\n');
      return `<table>\n  <thead>\n    <tr>\n${th}\n    </tr>\n  </thead>\n  <tbody>\n${body}\n  </tbody>\n</table>`;
    },
  },
  {
    id: 'json-path-query',
    name: 'JSON Path Property Extractor',
    description: 'Query nested JSON paths like `owner.name` or `tags.0` instantaneously.',
    category: 'dev-code',
    subcategory: 'JSON & Data',
    tags: ['json', 'jsonpath', 'query'],
    sampleInput: SAMPLE_JSON,
    params: [{ key: 'path', label: 'Dot Path (e.g. owner.name)', type: 'text', defaultValue: 'owner.name' }],
    run: (s, p) => {
      try {
        let cur: unknown = JSON.parse(s);
        for (const seg of String(p.path ?? '').split('.').filter(Boolean)) {
          if (cur && typeof cur === 'object') cur = (cur as Record<string, unknown>)[seg];
          else { cur = undefined; break; }
        }
        return cur === undefined ? 'undefined (path not found)' : JSON.stringify(cur, null, 2);
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'json-escape-string',
    name: 'JSON String Escaper',
    description: 'Escape multiline text into a valid single-line JSON string literal.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['json', 'escape', 'string'],
    sampleInput: 'Line 1 with "quotes"\nLine 2 with\ttab',
    run: (s) => JSON.stringify(s),
  },
  {
    id: 'json-unescape-string',
    name: 'JSON String Unescaper',
    description: 'Unescape a JSON-encoded string literal back to readable text.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['json', 'unescape', 'string'],
    sampleInput: '"Line 1 with \\"quotes\\"\\nLine 2 with\\ttab"',
    run: (s) => {
      try {
        const trimmed = s.trim();
        return String(JSON.parse(trimmed.startsWith('"') ? trimmed : `"${trimmed}"`));
      } catch (e) {
        return `Error: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'unicode-escape-js',
    name: 'Unicode \\uXXXX Escaper',
    description: 'Convert non-ASCII characters into JavaScript/JSON `\\uXXXX` escape sequences.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['unicode', 'escape', 'javascript'],
    sampleInput: 'Hello Café 🚀',
    run: (s) =>
      Array.from(s)
        .map((c) => {
          const code = c.codePointAt(0)!;
          if (code < 128) return c;
          if (code <= 0xffff) return '\\u' + code.toString(16).padStart(4, '0');
          return `\\u{${code.toString(16)}}`;
        })
        .join(''),
  },
  {
    id: 'ascii-code-inspector',
    name: 'Text to ASCII / UTF-16 Code Points',
    description: 'Inspect decimal, hex, and binary character codes for every character.',
    category: 'dev-code',
    subcategory: 'Encoders & Decoders',
    tags: ['ascii', 'utf16', 'codepoint'],
    sampleInput: 'Omni!',
    run: (s) =>
      Array.from(s)
        .map((c) => {
          const cp = c.codePointAt(0)!;
          return `${JSON.stringify(c).padEnd(6)}  DEC: ${String(cp).padEnd(6)}  HEX: 0x${cp.toString(16).toUpperCase().padStart(4, '0')}  BIN: ${cp.toString(2).padStart(8, '0')}`;
        })
        .join('\n'),
  },
  {
    id: 'ipv4-converter',
    name: 'IPv4 to Binary, Hex & 32-bit Integer',
    description: 'Convert an IPv4 address into 32-bit integer, hex, and dotted binary.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['ipv4', 'binary', 'hex', 'integer'],
    sampleInput: '192.168.1.1',
    run: (s) => {
      const m = s.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
      if (!m) return 'Enter a valid IPv4 address like 192.168.1.1';
      const oct = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      if (oct.some((o) => o > 255)) return 'Octet out of range (0-255).';
      const intVal = ((oct[0] << 24) | (oct[1] << 16) | (oct[2] << 8) | oct[3]) >>> 0;
      return [
        `Dotted Decimal: ${oct.join('.')}`,
        `32-bit Integer: ${intVal}`,
        `Hexadecimal:    0x${intVal.toString(16).padStart(8, '0').toUpperCase()}`,
        `Binary (dot):   ${oct.map((o) => o.toString(2).padStart(8, '0')).join('.')}`,
      ].join('\n');
    },
  },
  {
    id: 'mac-address-formatter',
    name: 'MAC Address Formatter',
    description: 'Normalize MAC addresses into colon, hyphen, Cisco dot, or bare uppercase formats.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['mac', 'network', 'hardware'],
    sampleInput: '00:1A:2B:3C:4D:5E',
    run: (s) => {
      const hex = s.replace(/[^0-9a-fA-F]/g, '').toUpperCase();
      if (hex.length !== 12) return 'Provide a 12-hex-digit MAC address.';
      const pairs = hex.match(/.{2}/g)!;
      const quads = hex.match(/.{4}/g)!;
      return [
        `Colon (Upper):  ${pairs.join(':')}`,
        `Colon (Lower):  ${pairs.join(':').toLowerCase()}`,
        `Hyphen (Win):   ${pairs.join('-')}`,
        `Cisco Dot:      ${quads.join('.').toLowerCase()}`,
        `Bare Hex:       ${hex}`,
      ].join('\n');
    },
  },
  {
    id: 'semver-comparator',
    name: 'SemVer Version Comparator',
    description: 'Compare two Semantic Versions (e.g. 2.10.0 vs 2.9.4) and show next bumps.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['semver', 'version', 'compare'],
    mode: 'dual',
    sampleInput: '2.10.0',
    sampleInput2: '2.9.4',
    run: (a, _, b = '') => {
      const parse = (v: string) => v.trim().replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
      const va = parse(a);
      const vb = parse(b);
      let cmp = 0;
      for (let i = 0; i < 3; i++) {
        if ((va[i] ?? 0) !== (vb[i] ?? 0)) { cmp = (va[i] ?? 0) > (vb[i] ?? 0) ? 1 : -1; break; }
      }
      const rel = cmp === 0 ? 'EQUAL (==)' : cmp > 0 ? 'NEWER (>)' : 'OLDER (<)';
      return `Comparison: ${a.trim()} is ${rel} ${b.trim()}\n\nNext bumps for ${a.trim()}:\n  Patch: ${va[0]}.${va[1]}.${va[2] + 1}\n  Minor: ${va[0]}.${va[1] + 1}.0\n  Major: ${va[0] + 1}.0.0`;
    },
  },
  {
    id: 'docker-run-to-compose',
    name: 'Docker Run to docker-compose.yml',
    description: 'Convert a `docker run` CLI command into a structured docker-compose.yml snippet.',
    category: 'dev-code',
    subcategory: 'Network & DevOps',
    tags: ['docker', 'compose', 'yaml', 'devops'],
    sampleInput: 'docker run -d --name redis-cache -p 6379:6379 -e REDIS_PASSWORD=secret -v redis_data:/data redis:7-alpine',
    run: (s) => {
      const tokens = s.trim().split(/\s+/);
      let name = 'app';
      const ports: string[] = [];
      const envs: string[] = [];
      const vols: string[] = [];
      let image = 'nginx:latest';
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        if (t === '--name' && tokens[i + 1]) name = tokens[++i];
        else if ((t === '-p' || t === '--publish') && tokens[i + 1]) ports.push(tokens[++i]);
        else if ((t === '-e' || t === '--env') && tokens[i + 1]) envs.push(tokens[++i]);
        else if ((t === '-v' || t === '--volume') && tokens[i + 1]) vols.push(tokens[++i]);
        else if (!t.startsWith('-') && t !== 'docker' && t !== 'run') image = t;
      }
      const out = [`services:`, `  ${name}:`, `    image: ${image}`];
      if (ports.length) out.push(`    ports:`, ...ports.map((p) => `      - "${p}"`));
      if (envs.length) out.push(`    environment:`, ...envs.map((e) => `      - ${e}`));
      if (vols.length) out.push(`    volumes:`, ...vols.map((v) => `      - ${v}`));
      return out.join('\n');
    },
  },
  {
    id: 'ulid-generator',
    name: 'ULID Generator (Lexicographically Sortable)',
    description: 'Generate Crockford Base32 26-char ULIDs ordered by millisecond timestamp.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['ulid', 'id', 'sortable'],
    mode: 'generator',
    params: [{ key: 'count', label: 'Count', type: 'number', defaultValue: 5, min: 1, max: 50 }],
    run: (_, p) => {
      const ENCODING = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
      const n = Math.min(50, Math.max(1, Number(p.count) || 5));
      return Array.from({ length: n }, () => {
        let now = Date.now();
        let timeStr = '';
        for (let i = 0; i < 10; i++) {
          timeStr = ENCODING[now % 32] + timeStr;
          now = Math.floor(now / 32);
        }
        const rand = new Uint8Array(16);
        crypto.getRandomValues(rand);
        const randStr = Array.from(rand, (b) => ENCODING[b & 31]).join('');
        return timeStr + randStr;
      }).join('\n');
    },
  },
  {
    id: 'mongodb-objectid-generator',
    name: 'MongoDB ObjectId Generator',
    description: 'Generate 24-character hex BSON ObjectIds with embedded Unix timestamps.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['mongodb', 'objectid', 'bson', 'id'],
    mode: 'generator',
    params: [{ key: 'count', label: 'Count', type: 'number', defaultValue: 5, min: 1, max: 50 }],
    run: (_, p) => {
      const n = Math.min(50, Math.max(1, Number(p.count) || 5));
      const ts = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
      return Array.from({ length: n }, () => ts + randomHex(16)).join('\n');
    },
  },
  {
    id: 'pin-code-generator',
    name: 'Random Numeric PIN Generator',
    description: 'Generate secure random 4, 6, or 8-digit numeric PIN codes.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['pin', 'otp', 'digits'],
    mode: 'generator',
    params: [
      { key: 'digits', label: 'Digits', type: 'number', defaultValue: 6, min: 4, max: 12 },
      { key: 'count', label: 'Quantity', type: 'number', defaultValue: 10, min: 1, max: 50 },
    ],
    run: (_, p) => {
      const d = Math.min(12, Math.max(4, Number(p.digits) || 6));
      const c = Math.min(50, Math.max(1, Number(p.count) || 10));
      return Array.from({ length: c }, () => {
        const arr = new Uint32Array(d);
        crypto.getRandomValues(arr);
        return Array.from(arr, (x) => x % 10).join('');
      }).join('\n');
    },
  },
  {
    id: 'passphrase-generator',
    name: 'Diceware-Style Passphrase Generator',
    description: 'Generate memorable multi-word passphrases like `solar-velvet-orbit-maple`.',
    category: 'security-crypto',
    subcategory: 'Passwords & IDs',
    tags: ['passphrase', 'diceware', 'words', 'password'],
    mode: 'generator',
    params: [
      { key: 'words', label: 'Words', type: 'number', defaultValue: 4, min: 3, max: 10 },
      { key: 'sep', label: 'Separator', type: 'text', defaultValue: '-' },
      { key: 'count', label: 'Quantity', type: 'number', defaultValue: 5, min: 1, max: 20 },
    ],
    run: (_, p) => {
      const WORDS = ['amber', 'anchor', 'atlas', 'aurora', 'bamboo', 'beacon', 'breeze', 'canyon', 'cedar', 'cipher', 'cobalt', 'comet', 'coral', 'cosmos', 'crystal', 'delta', 'dolphin', 'ember', 'emerald', 'falcon', 'fjord', 'forest', 'galaxy', 'glacier', 'harbor', 'horizon', 'indigo', 'island', 'ivory', 'jasper', 'kestrel', 'lagoon', 'lantern', 'marble', 'meadow', 'meteor', 'nebula', 'nectar', 'nickel', 'nimbus', 'oak', 'obsidian', 'ocean', 'onyx', 'orbit', 'orchid', 'osprey', 'pebble', 'phoenix', 'pine', 'planet', 'prism', 'quartz', 'raven', 'redwood', 'ripple', 'river', 'saffron', 'sapphire', 'sequoia', 'shadow', 'silver', 'solar', 'spruce', 'starlight', 'summit', 'timber', 'topaz', 'tundra', 'velvet', 'vertex', 'violet', 'voyage', 'willow', 'zenith', 'zephyr'];
      const wCount = Math.min(10, Math.max(3, Number(p.words) || 4));
      const qty = Math.min(20, Math.max(1, Number(p.count) || 5));
      const sep = String(p.sep ?? '-');
      return Array.from({ length: qty }, () => {
        const arr = new Uint32Array(wCount);
        crypto.getRandomValues(arr);
        return Array.from(arr, (n) => WORDS[n % WORDS.length]).join(sep);
      }).join('\n');
    },
  },
  {
    id: 'mock-users-generator',
    name: 'Fake User Dataset Generator (JSON / CSV)',
    description: 'Generate realistic test user records with names, emails, roles & UUIDs.',
    category: 'dev-code',
    subcategory: 'Mock Generators',
    tags: ['mock', 'fake', 'users', 'json', 'csv'],
    mode: 'generator',
    params: [
      { key: 'count', label: 'Rows', type: 'number', defaultValue: 5, min: 1, max: 100 },
      { key: 'format', label: 'Format', type: 'select', defaultValue: 'json', options: [{ label: 'JSON', value: 'json' }, { label: 'CSV', value: 'csv' }] },
    ],
    run: (_, p) => {
      const FIRST = ['Alex', 'Maya', 'Liam', 'Sophia', 'Noah', 'Chloe', 'Ethan', 'Zara', 'Lucas', 'Aria'];
      const LAST = ['Rivera', 'Chen', 'Patel', 'Kim', 'Miller', 'Garcia', 'Silva', 'Hayes', 'Brooks', 'Ross'];
      const ROLES = ['Admin', 'Engineer', 'Designer', 'Analyst', 'Manager'];
      const n = Math.min(100, Math.max(1, Number(p.count) || 5));
      const rows = Array.from({ length: n }, (_, i) => {
        const f = FIRST[Math.floor(Math.random() * FIRST.length)];
        const l = LAST[Math.floor(Math.random() * LAST.length)];
        return {
          id: crypto.randomUUID(),
          name: `${f} ${l}`,
          email: `${f.toLowerCase()}.${l.toLowerCase()}${i + 1}@example.com`,
          role: ROLES[i % ROLES.length],
          active: i % 4 !== 0,
        };
      });
      if (p.format === 'csv') {
        const h = Object.keys(rows[0]);
        return [h.join(','), ...rows.map((r) => h.map((k) => String(r[k as keyof typeof r])).join(','))].join('\n');
      }
      return JSON.stringify(rows, null, 2);
    },
  },
  {
    id: 'isbn-validator',
    name: 'ISBN-10 & ISBN-13 Book Validator',
    description: 'Verify book ISBN-10 and ISBN-13 check digits cleanly.',
    category: 'security-crypto',
    subcategory: 'Validators',
    tags: ['isbn', 'book', 'validator', 'checksum'],
    sampleInput: '978-0-13-468599-1\n0-306-40615-2\n978-1-23456-789-0',
    run: (s) =>
      s
        .split(/\r?\n/)
        .filter((l) => l.trim())
        .map((line) => {
          const clean = line.replace(/[-\s]/g, '').toUpperCase();
          if (/^\d{9}[\dX]$/.test(clean)) {
            const sum = Array.from(clean).reduce((acc, c, i) => acc + (c === 'X' ? 10 : Number(c)) * (10 - i), 0);
            return `${sum % 11 === 0 ? '✓ VALID ISBN-10' : '✗ INVALID ISBN-10'} — ${line}`;
          }
          if (/^\d{13}$/.test(clean)) {
            const sum = Array.from(clean).reduce((acc, c, i) => acc + Number(c) * (i % 2 === 0 ? 1 : 3), 0);
            return `${sum % 10 === 0 ? '✓ VALID ISBN-13' : '✗ INVALID ISBN-13'} — ${line}`;
          }
          return `✗ UNRECOGNIZED FORMAT — ${line}`;
        })
        .join('\n'),
  },
  {
    id: 'iban-validator',
    name: 'IBAN Bank Account Validator',
    description: 'Validate International Bank Account Numbers using ISO 7064 Mod-97-10.',
    category: 'security-crypto',
    subcategory: 'Validators',
    tags: ['iban', 'bank', 'validator', 'mod97'],
    sampleInput: 'DE89 3704 0044 0532 0130 00\nGB29 NWBK 6016 1331 9268 19',
    run: (s) =>
      s
        .split(/\r?\n/)
        .filter((l) => l.trim())
        .map((line) => {
          const clean = line.replace(/\s+/g, '').toUpperCase();
          if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) return `✗ INVALID FORMAT — ${line}`;
          const rearranged = clean.slice(4) + clean.slice(0, 4);
          const expanded = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
          let rem = 0;
          for (const ch of expanded) rem = (rem * 10 + Number(ch)) % 97;
          return `${rem === 1 ? '✓ VALID IBAN  ' : '✗ INVALID IBAN'} — ${line}`;
        })
        .join('\n'),
  },
  {
    id: 'csp-header-builder',
    name: 'Content-Security-Policy (CSP) Builder',
    description: 'Construct a hardened HTTP Content-Security-Policy header.',
    category: 'security-crypto',
    subcategory: 'Encryption & Auth',
    tags: ['csp', 'security', 'headers', 'xss'],
    mode: 'generator',
    params: [
      { key: 'defaultSrc', label: "default-src", type: 'text', defaultValue: "'self'" },
      { key: 'scriptSrc', label: "script-src", type: 'text', defaultValue: "'self' https://cdn.jsdelivr.net" },
      { key: 'imgSrc', label: "img-src", type: 'text', defaultValue: "'self' data: https:" },
      { key: 'frameAncestors', label: "frame-ancestors", type: 'text', defaultValue: "'none'" },
    ],
    run: (_, p) =>
      `Content-Security-Policy: default-src ${p.defaultSrc}; script-src ${p.scriptSrc}; img-src ${p.imgSrc}; frame-ancestors ${p.frameAncestors}; object-src 'none'; base-uri 'self';`,
  },
];

DEV_CRYPTO_SPECS.push(...EXTRA_DEV_CRYPTO);

export const DEV_CRYPTO_MAP: Record<string, DevCryptoToolSpec> = Object.fromEntries(
  DEV_CRYPTO_SPECS.map((t) => [t.id, t])
);

export const DEV_CRYPTO_TOOLS: ToolDefinition[] = DEV_CRYPTO_SPECS.map((t) => ({
  id: t.id,
  name: t.name,
  description: t.description,
  category: t.category,
  subcategory: t.subcategory,
  engine: 'dev-crypto',
  tags: t.tags,
  popular: t.popular,
  config: {
    mode: t.mode ?? 'single',
    sampleInput: t.sampleInput ?? '',
    sampleInput2: t.sampleInput2 ?? '',
  },
}));
