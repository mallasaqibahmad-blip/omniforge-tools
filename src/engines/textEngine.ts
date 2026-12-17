import type { ToolDefinition, ToolParamDef } from '../types/tool';

export interface TextToolSpec {
  id: string;
  name: string;
  description: string;
  subcategory: string;
  tags: string[];
  popular?: boolean;
  mode?: 'single' | 'dual' | 'generator';
  sampleInput?: string;
  sampleInput2?: string;
  params?: ToolParamDef[];
  run: (input: string, params: Record<string, string | number | boolean>, input2?: string) => string;
}

const DEFAULT_SAMPLE = `Hello World! Welcome to OmniForge 1000+ Tools.
Visit https://omniforge.dev or contact hello@omniforge.dev for info.
Line two has   extra   spaces and numbers like 42 and 100.
Line two has   extra   spaces and numbers like 42 and 100.
The quick brown fox jumps over the lazy dog.`;

// Helper: split identifier into words
function splitWords(str: string): string[] {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_\-./\\]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function mapLines(str: string, fn: (line: string) => string): string {
  return str.split(/\r?\n/).map(fn).join('\n');
}

// Unicode character mapping builder
function mapChars(str: string, map: Record<string, string>): string {
  return Array.from(str)
    .map((ch) => map[ch] ?? ch)
    .join('');
}

function buildAlphaMap(upperStart: number, lowerStart: number, digitStart?: number): Record<string, string> {
  const m: Record<string, string> = {};
  for (let i = 0; i < 26; i++) {
    m[String.fromCharCode(65 + i)] = String.fromCodePoint(upperStart + i);
    m[String.fromCharCode(97 + i)] = String.fromCodePoint(lowerStart + i);
  }
  if (digitStart !== undefined) {
    for (let i = 0; i < 10; i++) {
      m[String.fromCharCode(48 + i)] = String.fromCodePoint(digitStart + i);
    }
  }
  return m;
}

const BOLD_MAP = buildAlphaMap(0x1d400, 0x1d41a, 0x1d7ce);
const ITALIC_MAP: Record<string, string> = {
  ...buildAlphaMap(0x1d434, 0x1d44e),
  h: '\u210e',
};
const BOLD_ITALIC_MAP = buildAlphaMap(0x1d468, 0x1d482);
const MONO_MAP = buildAlphaMap(0x1d670, 0x1d68a, 0x1d7f6);
const DOUBLE_STRUCK_MAP: Record<string, string> = {
  ...buildAlphaMap(0x1d538, 0x1d552, 0x1d7d8),
  C: 'ℂ',
  H: 'ℍ',
  N: 'ℕ',
  P: 'ℙ',
  Q: 'ℚ',
  R: 'ℝ',
  Z: 'ℤ',
};
const SCRIPT_MAP: Record<string, string> = {
  ...buildAlphaMap(0x1d49c, 0x1d4b6),
  B: 'ℬ',
  E: 'ℰ',
  F: 'ℱ',
  H: 'ℋ',
  I: 'ℐ',
  L: 'ℒ',
  M: 'ℳ',
  R: 'ℛ',
  e: 'ℯ',
  g: 'ℊ',
  o: 'ℴ',
};
const BUBBLE_MAP: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (let i = 0; i < 26; i++) {
    m[String.fromCharCode(65 + i)] = String.fromCodePoint(0x24b6 + i);
    m[String.fromCharCode(97 + i)] = String.fromCodePoint(0x24d0 + i);
  }
  m['0'] = '⓪';
  for (let i = 1; i <= 9; i++) m[String(i)] = String.fromCodePoint(0x2460 + i - 1);
  return m;
})();

const SMALL_CAPS_MAP: Record<string, string> = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ғ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
  j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
  s: 's', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ',
};

const UPSIDE_DOWN_MAP: Record<string, string> = {
  a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ',
  j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ',
  s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
  A: '∀', B: '𐐒', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: 'פ', H: 'H', I: 'I',
  J: 'ſ', K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ᴚ',
  S: 'S', T: '┴', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
  '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ', '8': '8', '9': '6', '0': '0',
  '.': '˙', ',': "'", '?': '¿', '!': '¡', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{',
};

const MORSE_CODE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '-': '-....-',
};
const MORSE_REV: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_CODE).map(([k, v]) => [v, k])
);

const NATO_MAP: Record<string, string> = {
  A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot',
  G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima',
  M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
  S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray',
  Y: 'Yankee', Z: 'Zulu', '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three',
  '4': 'Four', '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Nine',
};

const LOREM_SENTENCES = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  'Curabitur pretium tincidunt lacus, nulla gravida orci a odio.',
  'Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.',
  'Integer in mauris eu nibh euismod gravida.',
  'Phasellus fermentum in, dolor, pellentesque facilisis.',
  'Maecenas malesuada elit lectus felis, malesuada ultricies.',
];

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[n];
}

function caesarShift(str: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return str.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

export const TEXT_TOOL_SPECS: TextToolSpec[] = [
  // === CASE & NAMING CONVENTIONS ===
  {
    id: 'uppercase-converter',
    name: 'UPPERCASE Converter',
    description: 'Convert all letters in your text to UPPERCASE.',
    subcategory: 'Case & Naming',
    tags: ['case', 'upper', 'caps', 'all caps'],
    popular: true,
    run: (s) => s.toUpperCase(),
  },
  {
    id: 'lowercase-converter',
    name: 'lowercase Converter',
    description: 'Convert all letters in your text to lowercase.',
    subcategory: 'Case & Naming',
    tags: ['case', 'lower', 'small'],
    popular: true,
    run: (s) => s.toLowerCase(),
  },
  {
    id: 'title-case-converter',
    name: 'Title Case Converter',
    description: 'Capitalize major words using English title casing rules.',
    subcategory: 'Case & Naming',
    tags: ['title', 'headline', 'capitalize'],
    popular: true,
    run: (s) => {
      const minor = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet']);
      return s.replace(/\b([A-Za-z0-9']+)\b/g, (word, _, offset) => {
        const lower = word.toLowerCase();
        if (offset > 0 && minor.has(lower)) return lower;
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      });
    },
  },
  {
    id: 'sentence-case-converter',
    name: 'Sentence case Converter',
    description: 'Capitalize the first letter of each sentence automatically.',
    subcategory: 'Case & Naming',
    tags: ['sentence', 'grammar', 'capitalize'],
    run: (s) =>
      s.toLowerCase().replace(/(^\s*[a-z])|([.!?]\s+[a-z])|(\n\s*[a-z])/g, (m) => m.toUpperCase()),
  },
  {
    id: 'capitalize-words',
    name: 'Capitalize Every Word',
    description: 'Capitalize the first letter of every word in the text.',
    subcategory: 'Case & Naming',
    tags: ['capitalize', 'words', 'proper case'],
    run: (s) => s.replace(/\b\w/g, (c) => c.toUpperCase()),
  },
  {
    id: 'camel-case-converter',
    name: 'camelCase Converter',
    description: 'Convert strings or multi-line identifiers to camelCase.',
    subcategory: 'Case & Naming',
    tags: ['camelCase', 'javascript', 'variable'],
    popular: true,
    sampleInput: 'user profile settings\nmax_retry_count\nget-api-token',
    run: (s) =>
      mapLines(s, (line) => {
        const w = splitWords(line);
        return w
          .map((x, i) => (i === 0 ? x.toLowerCase() : x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()))
          .join('');
      }),
  },
  {
    id: 'pascal-case-converter',
    name: 'PascalCase Converter',
    description: 'Convert strings to PascalCase for classes and React components.',
    subcategory: 'Case & Naming',
    tags: ['PascalCase', 'class', 'component'],
    sampleInput: 'user profile card\nfetch_user_data',
    run: (s) =>
      mapLines(s, (line) =>
        splitWords(line)
          .map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase())
          .join('')
      ),
  },
  {
    id: 'snake-case-converter',
    name: 'snake_case Converter',
    description: 'Convert text or identifiers to Python/SQL snake_case.',
    subcategory: 'Case & Naming',
    tags: ['snake_case', 'python', 'sql'],
    sampleInput: 'userProfileSettings\nFirst Name\nHTTPRequestID',
    run: (s) => mapLines(s, (line) => splitWords(line).map((x) => x.toLowerCase()).join('_')),
  },
  {
    id: 'screaming-snake-case',
    name: 'CONSTANT_CASE Converter',
    description: 'Convert identifiers to SCREAMING_SNAKE_CASE constants.',
    subcategory: 'Case & Naming',
    tags: ['constant', 'env', 'macro'],
    sampleInput: 'api base url\nmaxTimeoutMs',
    run: (s) => mapLines(s, (line) => splitWords(line).map((x) => x.toUpperCase()).join('_')),
  },
  {
    id: 'kebab-case-converter',
    name: 'kebab-case Converter',
    description: 'Convert phrases or identifiers into URL/CSS kebab-case.',
    subcategory: 'Case & Naming',
    tags: ['kebab-case', 'css', 'slug'],
    sampleInput: 'Primary Action Button\nnavBarHeight',
    run: (s) => mapLines(s, (line) => splitWords(line).map((x) => x.toLowerCase()).join('-')),
  },
  {
    id: 'train-case-converter',
    name: 'Train-Case Converter',
    description: 'Convert text to HTTP Header style Train-Case.',
    subcategory: 'Case & Naming',
    tags: ['header', 'http', 'train-case'],
    sampleInput: 'content type\nx requested with',
    run: (s) =>
      mapLines(s, (line) =>
        splitWords(line)
          .map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase())
          .join('-')
      ),
  },
  {
    id: 'dot-case-converter',
    name: 'dot.case Converter',
    description: 'Convert text into dot.separated.notation.',
    subcategory: 'Case & Naming',
    tags: ['dot.case', 'config', 'property'],
    sampleInput: 'server database host\nappThemeMode',
    run: (s) => mapLines(s, (line) => splitWords(line).map((x) => x.toLowerCase()).join('.')),
  },
  {
    id: 'path-case-converter',
    name: 'path/case Converter',
    description: 'Convert words into slash-delimited path/case.',
    subcategory: 'Case & Naming',
    tags: ['path', 'route', 'folder'],
    sampleInput: 'api v1 users profile',
    run: (s) => mapLines(s, (line) => splitWords(line).map((x) => x.toLowerCase()).join('/')),
  },
  {
    id: 'alternating-case',
    name: 'aLtErNaTiNg CaSe Generator',
    description: 'Alternate uppercase and lowercase letters character by character.',
    subcategory: 'Case & Naming',
    tags: ['sponge', 'mocking', 'alternating'],
    run: (s) => {
      let upper = false;
      return Array.from(s)
        .map((ch) => {
          if (/[a-zA-Z]/.test(ch)) {
            upper = !upper;
            return upper ? ch.toLowerCase() : ch.toUpperCase();
          }
          return ch;
        })
        .join('');
    },
  },
  {
    id: 'inverse-case',
    name: 'iNVERSE cASE Toggle',
    description: 'Flip uppercase letters to lowercase and lowercase to uppercase.',
    subcategory: 'Case & Naming',
    tags: ['toggle', 'invert', 'swap case'],
    run: (s) =>
      Array.from(s)
        .map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
        .join(''),
  },
  {
    id: 'slugify-text',
    name: 'URL Slug Generator',
    description: 'Turn any title or string into a clean SEO-friendly URL slug.',
    subcategory: 'Case & Naming',
    tags: ['slug', 'seo', 'url', 'permalink'],
    popular: true,
    sampleInput: '10 Best Free Online Tools in 2026! (Updated & Fast)',
    run: (s) =>
      mapLines(s, (line) =>
        line
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      ),
  },

  // === WHITESPACE & LINE OPERATIONS ===
  {
    id: 'trim-lines',
    name: 'Trim Line Whitespace',
    description: 'Remove leading and trailing spaces/tabs from every line.',
    subcategory: 'Line & Whitespace',
    tags: ['trim', 'whitespace', 'clean'],
    run: (s) => mapLines(s, (l) => l.trim()),
  },
  {
    id: 'collapse-spaces',
    name: 'Collapse Multiple Spaces',
    description: 'Replace consecutive spaces/tabs with a single space.',
    subcategory: 'Line & Whitespace',
    tags: ['spaces', 'collapse', 'clean'],
    run: (s) => mapLines(s, (l) => l.replace(/[ \t]+/g, ' ').trim()),
  },
  {
    id: 'remove-all-spaces',
    name: 'Remove All Spaces',
    description: 'Strip every space and tab character from your text.',
    subcategory: 'Line & Whitespace',
    tags: ['spaces', 'strip', 'compact'],
    run: (s) => s.replace(/[ \t]+/g, ''),
  },
  {
    id: 'remove-empty-lines',
    name: 'Remove Empty Lines',
    description: 'Delete all blank or whitespace-only lines from text.',
    subcategory: 'Line & Whitespace',
    tags: ['blank', 'lines', 'clean'],
    popular: true,
    run: (s) =>
      s
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .join('\n'),
  },
  {
    id: 'remove-duplicate-lines',
    name: 'Remove Duplicate Lines',
    description: 'Deduplicate lines while preserving original order (optional case-insensitive).',
    subcategory: 'Line & Whitespace',
    tags: ['dedupe', 'unique', 'lines'],
    popular: true,
    params: [
      { key: 'caseSensitive', label: 'Case Sensitive', type: 'boolean', defaultValue: true },
      { key: 'trimBefore', label: 'Trim Before Compare', type: 'boolean', defaultValue: false },
    ],
    run: (s, p) => {
      const seen = new Set<string>();
      const out: string[] = [];
      for (const line of s.split(/\r?\n/)) {
        let key = p.trimBefore ? line.trim() : line;
        if (!p.caseSensitive) key = key.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          out.push(line);
        }
      }
      return out.join('\n');
    },
  },
  {
    id: 'find-duplicate-lines',
    name: 'Find Duplicate Lines',
    description: 'Show only lines that appear more than once with their occurrence count.',
    subcategory: 'Line & Whitespace',
    tags: ['duplicates', 'frequency', 'lines'],
    run: (s) => {
      const counts = new Map<string, number>();
      for (const l of s.split(/\r?\n/)) {
        if (l.trim()) counts.set(l, (counts.get(l) ?? 0) + 1);
      }
      const dupes = [...counts.entries()].filter(([, c]) => c > 1);
      return dupes.length ? dupes.map(([l, c]) => `${c}×  ${l}`).join('\n') : 'No duplicate lines found.';
    },
  },
  {
    id: 'sort-lines-az',
    name: 'Sort Lines A → Z',
    description: 'Alphabetically sort lines in ascending order.',
    subcategory: 'Line & Whitespace',
    tags: ['sort', 'alphabetical', 'asc'],
    popular: true,
    run: (s) => s.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join('\n'),
  },
  {
    id: 'sort-lines-za',
    name: 'Sort Lines Z → A',
    description: 'Alphabetically sort lines in descending order.',
    subcategory: 'Line & Whitespace',
    tags: ['sort', 'reverse', 'desc'],
    run: (s) => s.split(/\r?\n/).sort((a, b) => b.localeCompare(a)).join('\n'),
  },
  {
    id: 'sort-lines-length-asc',
    name: 'Sort Lines by Length (Shortest First)',
    description: 'Order lines from shortest character count to longest.',
    subcategory: 'Line & Whitespace',
    tags: ['sort', 'length', 'short'],
    run: (s) => s.split(/\r?\n/).sort((a, b) => a.length - b.length).join('\n'),
  },
  {
    id: 'sort-lines-length-desc',
    name: 'Sort Lines by Length (Longest First)',
    description: 'Order lines from longest character count to shortest.',
    subcategory: 'Line & Whitespace',
    tags: ['sort', 'length', 'long'],
    run: (s) => s.split(/\r?\n/).sort((a, b) => b.length - a.length).join('\n'),
  },
  {
    id: 'sort-lines-numeric',
    name: 'Sort Lines Numerically',
    description: 'Sort lines by leading numeric value instead of lexicographical order.',
    subcategory: 'Line & Whitespace',
    tags: ['sort', 'numbers', 'numeric'],
    sampleInput: '100 items\n2 apples\n25 bananas\n5 oranges',
    params: [{ key: 'desc', label: 'Descending', type: 'boolean', defaultValue: false }],
    run: (s, p) =>
      s
        .split(/\r?\n/)
        .sort((a, b) => {
          const na = parseFloat(a) || 0;
          const nb = parseFloat(b) || 0;
          return p.desc ? nb - na : na - nb;
        })
        .join('\n'),
  },
  {
    id: 'reverse-lines',
    name: 'Reverse Line Order',
    description: 'Flip the order of all lines from bottom to top.',
    subcategory: 'Line & Whitespace',
    tags: ['reverse', 'flip', 'lines'],
    run: (s) => s.split(/\r?\n/).reverse().join('\n'),
  },
  {
    id: 'shuffle-lines',
    name: 'Shuffle / Randomize Lines',
    description: 'Randomly reorder all lines using Fisher-Yates shuffle.',
    subcategory: 'Line & Whitespace',
    tags: ['shuffle', 'random', 'lines'],
    run: (s) => {
      const arr = s.split(/\r?\n/);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.join('\n');
    },
  },
  {
    id: 'add-line-numbers',
    name: 'Add Line Numbers',
    description: 'Prefix every line with customizable sequential line numbers.',
    subcategory: 'Line & Whitespace',
    tags: ['number', 'lines', 'index'],
    params: [
      { key: 'start', label: 'Start At', type: 'number', defaultValue: 1 },
      { key: 'sep', label: 'Separator', type: 'text', defaultValue: '. ' },
    ],
    run: (s, p) => {
      const start = Number(p.start) || 1;
      const sep = String(p.sep ?? '. ');
      return s
        .split(/\r?\n/)
        .map((l, idx) => `${start + idx}${sep}${l}`)
        .join('\n');
    },
  },
  {
    id: 'remove-line-numbers',
    name: 'Strip Line Numbers',
    description: 'Remove leading numbers like "1.", "01:", or "[1]" from each line.',
    subcategory: 'Line & Whitespace',
    tags: ['strip', 'numbers', 'clean'],
    sampleInput: '1. First item\n2. Second item\n3) Third item',
    run: (s) => mapLines(s, (l) => l.replace(/^\s*\[?\d+[.):\]]?\s+/, '')),
  },
  {
    id: 'prefix-suffix-lines',
    name: 'Add Prefix & Suffix to Lines',
    description: 'Prepend a prefix and/or append a suffix to every line.',
    subcategory: 'Line & Whitespace',
    tags: ['prefix', 'suffix', 'wrap'],
    params: [
      { key: 'prefix', label: 'Prefix', type: 'text', defaultValue: '- "' },
      { key: 'suffix', label: 'Suffix', type: 'text', defaultValue: '",' },
    ],
    run: (s, p) => mapLines(s, (l) => `${String(p.prefix ?? '')}${l}${String(p.suffix ?? '')}`),
  },
  {
    id: 'wrap-text-width',
    name: 'Word Wrap Text at Width',
    description: 'Wrap long paragraphs cleanly at a fixed column width.',
    subcategory: 'Line & Whitespace',
    tags: ['wrap', 'columns', 'width'],
    params: [{ key: 'width', label: 'Max Width (chars)', type: 'number', defaultValue: 60, min: 10, max: 200 }],
    run: (s, p) => {
      const w = Math.max(10, Number(p.width) || 60);
      return mapLines(s, (line) => {
        if (line.length <= w) return line;
        const words = line.split(/\s+/);
        const lines: string[] = [];
        let cur = '';
        for (const word of words) {
          if ((cur + ' ' + word).trim().length > w && cur) {
            lines.push(cur);
            cur = word;
          } else {
            cur = cur ? cur + ' ' + word : word;
          }
        }
        if (cur) lines.push(cur);
        return lines.join('\n');
      });
    },
  },
  {
    id: 'join-lines-paragraph',
    name: 'Unwrap / Join Lines',
    description: 'Join multiple lines into a single paragraph or custom separator.',
    subcategory: 'Line & Whitespace',
    tags: ['join', 'unwrap', 'merge'],
    params: [{ key: 'sep', label: 'Separator', type: 'text', defaultValue: ' ' }],
    run: (s, p) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(String(p.sep ?? ' ')),
  },
  {
    id: 'tabs-to-spaces',
    name: 'Tabs to Spaces',
    description: 'Replace tab characters with 2, 4, or N spaces.',
    subcategory: 'Line & Whitespace',
    tags: ['tabs', 'spaces', 'indent'],
    params: [{ key: 'size', label: 'Spaces per Tab', type: 'number', defaultValue: 2, min: 1, max: 16 }],
    run: (s, p) => s.replace(/\t/g, ' '.repeat(Math.max(1, Number(p.size) || 2))),
  },
  {
    id: 'spaces-to-tabs',
    name: 'Spaces to Tabs',
    description: 'Convert leading indentation spaces into tab characters.',
    subcategory: 'Line & Whitespace',
    tags: ['spaces', 'tabs', 'indent'],
    params: [{ key: 'size', label: 'Spaces per Tab', type: 'number', defaultValue: 2, min: 1, max: 16 }],
    run: (s, p) => {
      const n = Math.max(1, Number(p.size) || 2);
      const re = new RegExp(` {${n}}`, 'g');
      return mapLines(s, (l) => {
        const match = l.match(/^ +/);
        if (!match) return l;
        return match[0].replace(re, '\t') + l.slice(match[0].length);
      });
    },
  },
  {
    id: 'filter-lines-containing',
    name: 'Filter Lines (Keep / Exclude)',
    description: 'Keep only lines matching a keyword/regex, or exclude matching lines.',
    subcategory: 'Line & Whitespace',
    tags: ['filter', 'grep', 'lines'],
    params: [
      { key: 'query', label: 'Keyword or Pattern', type: 'text', defaultValue: 'OmniForge' },
      { key: 'exclude', label: 'Exclude Matches', type: 'boolean', defaultValue: false },
      { key: 'caseSensitive', label: 'Case Sensitive', type: 'boolean', defaultValue: false },
    ],
    run: (s, p) => {
      const q = String(p.query ?? '');
      if (!q) return s;
      const needle = p.caseSensitive ? q : q.toLowerCase();
      return s
        .split(/\r?\n/)
        .filter((l) => {
          const hay = p.caseSensitive ? l : l.toLowerCase();
          const has = hay.includes(needle);
          return p.exclude ? !has : has;
        })
        .join('\n');
    },
  },
  {
    id: 'pad-lines',
    name: 'Pad Lines to Equal Length',
    description: 'Pad every line on the left or right to reach a uniform width.',
    subcategory: 'Line & Whitespace',
    tags: ['pad', 'align', 'fixed width'],
    params: [
      { key: 'length', label: 'Target Length', type: 'number', defaultValue: 40, min: 1, max: 500 },
      { key: 'char', label: 'Pad Char', type: 'text', defaultValue: ' ' },
      { key: 'side', label: 'Side', type: 'select', defaultValue: 'end', options: [{ label: 'Right (padEnd)', value: 'end' }, { label: 'Left (padStart)', value: 'start' }] },
    ],
    run: (s, p) => {
      const len = Math.max(1, Number(p.length) || 40);
      const ch = String(p.char || ' ').charAt(0) || ' ';
      return mapLines(s, (l) => (p.side === 'start' ? l.padStart(len, ch) : l.padEnd(len, ch)));
    },
  },

  // === EXTRACTION & CLEANING ===
  {
    id: 'extract-emails',
    name: 'Email Address Extractor',
    description: 'Extract all unique email addresses from messy text or logs.',
    subcategory: 'Extract & Clean',
    tags: ['email', 'extract', 'scrape'],
    popular: true,
    run: (s) => {
      const m = s.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
      return [...new Set(m)].join('\n') || 'No emails found.';
    },
  },
  {
    id: 'extract-urls',
    name: 'URL & Link Extractor',
    description: 'Extract all HTTP/HTTPS URLs from text, HTML, or markdown.',
    subcategory: 'Extract & Clean',
    tags: ['url', 'link', 'http', 'extract'],
    popular: true,
    run: (s) => {
      const m = s.match(/https?:\/\/[^\s"'<>()]+/g) ?? [];
      return [...new Set(m)].join('\n') || 'No URLs found.';
    },
  },
  {
    id: 'extract-ipv4',
    name: 'IPv4 Address Extractor',
    description: 'Pull all valid IPv4 addresses out of server logs or text.',
    subcategory: 'Extract & Clean',
    tags: ['ip', 'ipv4', 'logs', 'extract'],
    sampleInput: 'Conn from 192.168.1.10 -> 10.0.0.1 failed, retry 8.8.8.8 (invalid 999.1.1.1)',
    run: (s) => {
      const m = s.match(/\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g) ?? [];
      return [...new Set(m)].join('\n') || 'No IPv4 addresses found.';
    },
  },
  {
    id: 'extract-hashtags',
    name: 'Hashtag Extractor',
    description: 'Extract all #hashtags from social captions or notes.',
    subcategory: 'Extract & Clean',
    tags: ['hashtag', 'social', 'extract'],
    sampleInput: 'Launching #OmniForge today! #webdev #productivity #1000tools',
    run: (s) => {
      const m = s.match(/#[a-zA-Z0-9_]+/g) ?? [];
      return [...new Set(m)].join('\n') || 'No hashtags found.';
    },
  },
  {
    id: 'extract-mentions',
    name: '@Mention Extractor',
    description: 'Extract all @username mentions from text.',
    subcategory: 'Extract & Clean',
    tags: ['mention', 'username', 'extract'],
    sampleInput: 'Shoutout to @alex_dev and @sarah_ui for reviewing!',
    run: (s) => {
      const m = s.match(/@[a-zA-Z0-9_.-]+/g) ?? [];
      return [...new Set(m)].join('\n') || 'No @mentions found.';
    },
  },
  {
    id: 'extract-numbers',
    name: 'Number Extractor',
    description: 'Extract all integers and decimal numbers from text.',
    subcategory: 'Extract & Clean',
    tags: ['numbers', 'digits', 'extract'],
    run: (s) => {
      const m = s.match(/-?\d+(?:\.\d+)?/g) ?? [];
      return m.join('\n') || 'No numbers found.';
    },
  },
  {
    id: 'extract-phone-numbers',
    name: 'Phone Number Extractor',
    description: 'Find phone-like number patterns in documents.',
    subcategory: 'Extract & Clean',
    tags: ['phone', 'tel', 'extract'],
    sampleInput: 'Call +1 (555) 234-5678 or 555-867-5309 for support.',
    run: (s) => {
      const m = s.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g) ?? [];
      return [...new Set(m.map((x) => x.trim()))].join('\n') || 'No phone numbers found.';
    },
  },
  {
    id: 'extract-dates',
    name: 'Date Pattern Extractor',
    description: 'Extract ISO (YYYY-MM-DD) and slash (MM/DD/YYYY) dates.',
    subcategory: 'Extract & Clean',
    tags: ['date', 'extract', 'iso'],
    sampleInput: 'Released 2026-12-17, updated 12/20/2026, next milestone 2027-01-15.',
    run: (s) => {
      const m = s.match(/\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/g) ?? [];
      return [...new Set(m)].join('\n') || 'No dates found.';
    },
  },
  {
    id: 'strip-html-tags',
    name: 'Strip HTML Tags',
    description: 'Remove all HTML/XML markup tags and keep clean plain text.',
    subcategory: 'Extract & Clean',
    tags: ['html', 'strip', 'plain text'],
    popular: true,
    sampleInput: '<div class="card"><h1>Hello <b>World</b></h1><p>Clean &amp; fast!</p></div>',
    run: (s) =>
      s
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/[ \t]{2,}/g, ' ')
        .trim(),
  },
  {
    id: 'strip-markdown',
    name: 'Strip Markdown Formatting',
    description: 'Convert Markdown text into clean unformatted plain text.',
    subcategory: 'Extract & Clean',
    tags: ['markdown', 'strip', 'plain'],
    sampleInput: '# Heading\n**Bold** and *italic* with a [link](https://example.com) and `code`.',
    run: (s) =>
      s
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/(`{1,3})([^`]+)\1/g, '$2')
        .replace(/(\*\*|__)(.*?)\1/g, '$2')
        .replace(/(\*|_)(.*?)\1/g, '$2')
        .replace(/^>\s?/gm, '')
        .replace(/^[-*+]\s+/gm, ''),
  },
  {
    id: 'strip-punctuation',
    name: 'Remove Punctuation',
    description: 'Strip all punctuation marks while keeping letters, digits, and spaces.',
    subcategory: 'Extract & Clean',
    tags: ['punctuation', 'clean', 'nlp'],
    run: (s) => s.replace(/[^\p{L}\p{N}\s]/gu, ''),
  },
  {
    id: 'strip-diacritics',
    name: 'Remove Accents & Diacritics',
    description: 'Normalize accented characters (é, ü, ñ, ç) into plain ASCII letters.',
    subcategory: 'Extract & Clean',
    tags: ['accents', 'diacritics', 'normalize', 'ascii'],
    sampleInput: 'Café résumé naïve jalapeño Zürich François',
    run: (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
  },
  {
    id: 'strip-non-ascii',
    name: 'Remove Non-ASCII Characters',
    description: 'Strip emojis, smart symbols, and non-ASCII Unicode bytes.',
    subcategory: 'Extract & Clean',
    tags: ['ascii', 'clean', 'emoji'],
    run: (s) => s.replace(/[^\x00-\x7F]/g, ''),
  },
  {
    id: 'keep-only-letters',
    name: 'Keep Only Letters',
    description: 'Remove numbers, punctuation, and symbols; keep only A-Z letters.',
    subcategory: 'Extract & Clean',
    tags: ['letters', 'alpha', 'filter'],
    run: (s) => s.replace(/[^a-zA-Z\s]/g, ''),
  },
  {
    id: 'keep-only-digits',
    name: 'Keep Only Digits',
    description: 'Strip everything except numeric digits 0-9.',
    subcategory: 'Extract & Clean',
    tags: ['digits', 'numbers', 'filter'],
    run: (s) => s.replace(/\D+/g, ''),
  },
  {
    id: 'escape-regex-chars',
    name: 'Escape Regex Special Characters',
    description: 'Escape characters like .*+?^${}()|[]\\ for literal regex matching.',
    subcategory: 'Extract & Clean',
    tags: ['regex', 'escape', 'literal'],
    sampleInput: 'https://example.com/path?a=1&b=[test]',
    run: (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  },
  {
    id: 'smart-to-straight-quotes',
    name: 'Smart Quotes to Straight Quotes',
    description: 'Convert curly typographic quotes and em-dashes to plain ASCII.',
    subcategory: 'Extract & Clean',
    tags: ['quotes', 'curly', 'straight'],
    sampleInput: '“Hello,” she said — ‘it’s working!’',
    run: (s) =>
      s
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/\u2014/g, '--')
        .replace(/\u2013/g, '-')
        .replace(/\u2026/g, '...'),
  },
  {
    id: 'straight-to-smart-quotes',
    name: 'Straight Quotes to Smart Quotes',
    description: 'Convert plain straight quotes into curly typographic quotes.',
    subcategory: 'Extract & Clean',
    tags: ['typography', 'quotes', 'curly'],
    sampleInput: '"Hello," she said -- \'it\'s working!\'',
    run: (s) =>
      s
        .replace(/(^|[-\u2014\s(\["])'/g, '$1\u2018')
        .replace(/'/g, '\u2019')
        .replace(/(^|[-\u2014\s(\[])"/g, '$1\u201c')
        .replace(/"/g, '\u201d')
        .replace(/--/g, '\u2014'),
  },
  {
    id: 'redact-keywords',
    name: 'Word / PII Redactor & Censor',
    description: 'Mask specified sensitive words or patterns with asterisks or [REDACTED].',
    subcategory: 'Extract & Clean',
    tags: ['redact', 'censor', 'mask', 'privacy'],
    params: [
      { key: 'words', label: 'Comma-separated words', type: 'text', defaultValue: 'hello,42,omniforge' },
      { key: 'mask', label: 'Replacement', type: 'text', defaultValue: '[REDACTED]' },
    ],
    run: (s, p) => {
      const list = String(p.words ?? '')
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean);
      if (!list.length) return s;
      const re = new RegExp(`\\b(${list.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
      return s.replace(re, String(p.mask || '[REDACTED]'));
    },
  },
  {
    id: 'invisible-char-inspector',
    name: 'Zero-Width & Invisible Character Cleaner',
    description: 'Detect and strip hidden zero-width spaces, BOM, and non-breaking spaces.',
    subcategory: 'Extract & Clean',
    tags: ['zero-width', 'invisible', 'unicode', 'bom'],
    run: (s) => {
      const found = (s.match(/[\u200B-\u200D\uFEFF\u00A0\u2060]/g) ?? []).length;
      const cleaned = s.replace(/[\u200B-\u200D\uFEFF\u2060]/g, '').replace(/\u00A0/g, ' ');
      return `Detected & removed/normalized ${found} invisible characters.\n\n--- Cleaned Text ---\n${cleaned}`;
    },
  },

  // === COUNTING & ANALYSIS ===
  {
    id: 'word-character-counter',
    name: 'Word, Character & Byte Counter',
    description: 'Detailed metrics: words, characters, sentences, paragraphs, lines & UTF-8 bytes.',
    subcategory: 'Analysis & Metrics',
    tags: ['word count', 'characters', 'bytes', 'stats'],
    popular: true,
    run: (s) => {
      const words = s.trim() ? s.trim().split(/\s+/).length : 0;
      const chars = s.length;
      const charsNoSpace = s.replace(/\s/g, '').length;
      const lines = s ? s.split(/\r?\n/).length : 0;
      const sentences = s.split(/[.!?]+/).filter((x) => x.trim()).length;
      const paragraphs = s.split(/\n\s*\n/).filter((x) => x.trim()).length;
      const bytes = new TextEncoder().encode(s).length;
      const readMin = Math.max(1, Math.ceil(words / 225));
      const speakMin = Math.max(1, Math.ceil(words / 130));
      return [
        `Words:                ${words}`,
        `Characters (all):     ${chars}`,
        `Characters (no space):${charsNoSpace}`,
        `Lines:                ${lines}`,
        `Sentences:            ${sentences}`,
        `Paragraphs:           ${paragraphs}`,
        `UTF-8 Byte Size:      ${bytes} bytes`,
        `Est. Reading Time:    ~${readMin} min (225 wpm)`,
        `Est. Speaking Time:   ~${speakMin} min (130 wpm)`,
      ].join('\n');
    },
  },
  {
    id: 'readability-flesch',
    name: 'Flesch-Kincaid Readability Analyzer',
    description: 'Compute Flesch Reading Ease score, grade level, and average syllables/word.',
    subcategory: 'Analysis & Metrics',
    tags: ['readability', 'flesch', 'seo', 'grade level'],
    popular: true,
    run: (s) => {
      const wordsArr = s.match(/[a-zA-Z]+/g) ?? [];
      const sentences = Math.max(1, s.split(/[.!?]+/).filter((x) => x.trim()).length);
      const wordCount = Math.max(1, wordsArr.length);
      const syllables = wordsArr.reduce((acc, w) => acc + countSyllables(w), 0);
      const ease = 206.835 - 1.015 * (wordCount / sentences) - 84.6 * (syllables / wordCount);
      const grade = 0.39 * (wordCount / sentences) + 11.8 * (syllables / wordCount) - 15.59;
      let level = 'College / Academic';
      if (ease >= 90) level = 'Very Easy (5th grade)';
      else if (ease >= 80) level = 'Easy (6th grade)';
      else if (ease >= 70) level = 'Fairly Easy (7th grade)';
      else if (ease >= 60) level = 'Standard / Plain English (8th-9th grade)';
      else if (ease >= 50) level = 'Fairly Difficult (10th-12th grade)';
      else if (ease >= 30) level = 'Difficult (College)';
      return [
        `Flesch Reading Ease:   ${ease.toFixed(1)} / 100`,
        `Difficulty Level:      ${level}`,
        `Flesch-Kincaid Grade:  ${Math.max(0, grade).toFixed(1)}`,
        `Total Words:           ${wordsArr.length}`,
        `Total Sentences:       ${sentences}`,
        `Total Syllables:       ${syllables}`,
        `Avg Words / Sentence:  ${(wordCount / sentences).toFixed(1)}`,
        `Avg Syllables / Word:  ${(syllables / wordCount).toFixed(2)}`,
      ].join('\n');
    },
  },
  {
    id: 'word-frequency-counter',
    name: 'Word Frequency & Keyword Density',
    description: 'Rank the most frequent words and their percentage share in your text.',
    subcategory: 'Analysis & Metrics',
    tags: ['frequency', 'density', 'keywords', 'seo'],
    popular: true,
    params: [{ key: 'ignoreStop', label: 'Ignore Common Stop Words', type: 'boolean', defaultValue: false }],
    run: (s, p) => {
      const stop = new Set(['the', 'and', 'to', 'of', 'a', 'in', 'is', 'it', 'for', 'on', 'with', 'as', 'at', 'by', 'or', 'an']);
      const words = (s.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter((w) => !p.ignoreStop || !stop.has(w));
      if (!words.length) return 'No words found.';
      const map = new Map<string, number>();
      for (const w of words) map.set(w, (map.get(w) ?? 0) + 1);
      const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
      return sorted
        .map(([w, c], i) => `${String(i + 1).padStart(2, ' ')}. ${w.padEnd(20, ' ')} ${String(c).padStart(4, ' ')} (${((c / words.length) * 100).toFixed(1)}%)`)
        .join('\n');
    },
  },
  {
    id: 'ngram-frequency',
    name: 'N-Gram Phrase Frequency (2-gram / 3-gram)',
    description: 'Discover recurring 2-word or 3-word phrases inside an article or transcript.',
    subcategory: 'Analysis & Metrics',
    tags: ['ngram', 'phrases', 'seo', 'nlp'],
    params: [{ key: 'n', label: 'N-Gram Size', type: 'select', defaultValue: '2', options: [{ label: '2-grams (Bigrams)', value: '2' }, { label: '3-grams (Trigrams)', value: '3' }] }],
    run: (s, p) => {
      const n = Number(p.n) || 2;
      const words = s.toLowerCase().match(/[a-z0-9']+/g) ?? [];
      const map = new Map<string, number>();
      for (let i = 0; i <= words.length - n; i++) {
        const gram = words.slice(i, i + n).join(' ');
        map.set(gram, (map.get(gram) ?? 0) + 1);
      }
      const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);
      return sorted.length ? sorted.map(([g, c]) => `${String(c).padStart(3, ' ')}×  ${g}`).join('\n') : 'Not enough words.';
    },
  },
  {
    id: 'char-frequency-histogram',
    name: 'Character Frequency Histogram',
    description: 'Count occurrences of every letter/character with a visual bar chart.',
    subcategory: 'Analysis & Metrics',
    tags: ['histogram', 'characters', 'frequency'],
    run: (s) => {
      const map = new Map<string, number>();
      for (const ch of s) {
        if (ch === '\n' || ch === '\r') continue;
        map.set(ch, (map.get(ch) ?? 0) + 1);
      }
      const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
      const max = sorted[0]?.[1] || 1;
      return sorted
        .slice(0, 40)
        .map(([ch, c]) => {
          const label = ch === ' ' ? '[space]' : ch;
          const bar = '█'.repeat(Math.max(1, Math.round((c / max) * 20)));
          return `${label.padEnd(8)} ${String(c).padStart(4)}  ${bar}`;
        })
        .join('\n');
    },
  },
  {
    id: 'palindrome-checker',
    name: 'Palindrome Checker',
    description: 'Check whether a word, phrase, or each line reads the same backwards.',
    subcategory: 'Analysis & Metrics',
    tags: ['palindrome', 'check', 'word'],
    sampleInput: 'A man, a plan, a canal: Panama!\nracecar\nhello world',
    run: (s) =>
      mapLines(s, (line) => {
        const clean = line.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!clean) return '(empty)';
        const rev = clean.split('').reverse().join('');
        return `${clean === rev ? '✓ PALINDROME' : '✗ NOT PALINDROME'} — "${line}"`;
      }),
  },
  {
    id: 'anagram-checker',
    name: 'Anagram & Similarity Checker',
    description: 'Compare two strings for anagrams, Levenshtein edit distance, and Jaccard similarity.',
    subcategory: 'Analysis & Metrics',
    tags: ['anagram', 'levenshtein', 'similarity', 'compare'],
    mode: 'dual',
    sampleInput: 'listen',
    sampleInput2: 'silent',
    run: (a, _, b = '') => {
      const normA = a.toLowerCase().replace(/[^a-z0-9]/g, '').split('').sort().join('');
      const normB = b.toLowerCase().replace(/[^a-z0-9]/g, '').split('').sort().join('');
      const isAnagram = normA.length > 0 && normA === normB;
      const dist = levenshtein(a, b);
      const maxLen = Math.max(a.length, b.length, 1);
      const charSim = ((1 - dist / maxLen) * 100).toFixed(1);
      const wordsA = new Set(a.toLowerCase().match(/\w+/g) ?? []);
      const wordsB = new Set(b.toLowerCase().match(/\w+/g) ?? []);
      const inter = [...wordsA].filter((w) => wordsB.has(w)).length;
      const union = new Set([...wordsA, ...wordsB]).size || 1;
      return [
        `Exact Anagram (alphanumeric): ${isAnagram ? 'YES ✓' : 'NO ✗'}`,
        `Levenshtein Edit Distance:    ${dist}`,
        `Character Similarity:         ${charSim}%`,
        `Word Jaccard Similarity:      ${((inter / union) * 100).toFixed(1)}%`,
      ].join('\n');
    },
  },
  {
    id: 'text-diff-comparator',
    name: 'Line-by-Line Text Diff Comparator',
    description: 'Compare two text blocks side-by-side and highlight added/removed/changed lines.',
    subcategory: 'Analysis & Metrics',
    tags: ['diff', 'compare', 'merge'],
    mode: 'dual',
    popular: true,
    sampleInput: 'apple\nbanana\ncherry\ndate',
    sampleInput2: 'apple\nblueberry\ncherry\nelderberry',
    run: (a, _, b = '') => {
      const linesA = a.split(/\r?\n/);
      const linesB = b.split(/\r?\n/);
      const max = Math.max(linesA.length, linesB.length);
      const out: string[] = [];
      let diffs = 0;
      for (let i = 0; i < max; i++) {
        const la = linesA[i];
        const lb = linesB[i];
        if (la === lb) {
          out.push(`  [L${i + 1}] ${la ?? ''}`);
        } else {
          diffs++;
          if (la !== undefined) out.push(`- [L${i + 1}] ${la}`);
          if (lb !== undefined) out.push(`+ [L${i + 1}] ${lb}`);
        }
      }
      return `Summary: ${diffs} differing line(s)\n\n${out.join('\n')}`;
    },
  },
  {
    id: 'regex-tester',
    name: 'Interactive Regex Tester & Matcher',
    description: 'Test regular expressions with flags and inspect all matches & capture groups.',
    subcategory: 'Analysis & Metrics',
    tags: ['regex', 'regexp', 'pattern', 'match'],
    popular: true,
    params: [
      { key: 'pattern', label: 'Regex Pattern', type: 'text', defaultValue: '([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})' },
      { key: 'flags', label: 'Flags', type: 'text', defaultValue: 'g' },
    ],
    run: (s, p) => {
      try {
        const flags = String(p.flags ?? 'g').includes('g') ? String(p.flags ?? 'g') : String(p.flags ?? '') + 'g';
        const re = new RegExp(String(p.pattern ?? ''), flags);
        const matches = [...s.matchAll(re)];
        if (!matches.length) return '0 matches found.';
        return (
          `Found ${matches.length} match(es):\n\n` +
          matches
            .map((m, idx) => {
              const groups = m.slice(1).map((g, gi) => `  Group ${gi + 1}: ${g}`).join('\n');
              return `#${idx + 1} [index ${m.index}]: "${m[0]}"${groups ? '\n' + groups : ''}`;
            })
            .join('\n\n')
        );
      } catch (e) {
        return `Regex Error: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'find-and-replace',
    name: 'Find & Replace (Plain or Regex)',
    description: 'Search and replace text globally with optional regex and case-sensitivity.',
    subcategory: 'Analysis & Metrics',
    tags: ['find', 'replace', 'substitute'],
    params: [
      { key: 'find', label: 'Find', type: 'text', defaultValue: 'OmniForge' },
      { key: 'replace', label: 'Replace With', type: 'text', defaultValue: 'SuperKit' },
      { key: 'useRegex', label: 'Use Regex', type: 'boolean', defaultValue: false },
      { key: 'ignoreCase', label: 'Case Insensitive', type: 'boolean', defaultValue: false },
    ],
    run: (s, p) => {
      const find = String(p.find ?? '');
      if (!find) return s;
      const flags = p.ignoreCase ? 'gi' : 'g';
      try {
        const pattern = p.useRegex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return s.replace(new RegExp(pattern, flags), String(p.replace ?? ''));
      } catch (e) {
        return `Error: ${(e as Error).message}`;
      }
    },
  },

  // === CIPHERS, ENCODINGS & UNICODE ===
  {
    id: 'rot13-cipher',
    name: 'ROT13 Encoder / Decoder',
    description: 'Apply the classic ROT13 letter substitution cipher (self-inverting).',
    subcategory: 'Ciphers & Unicode',
    tags: ['rot13', 'cipher', 'encode'],
    run: (s) => caesarShift(s, 13),
  },
  {
    id: 'rot47-cipher',
    name: 'ROT47 ASCII Cipher',
    description: 'Rotate all printable ASCII characters (33–126) by 47 positions.',
    subcategory: 'Ciphers & Unicode',
    tags: ['rot47', 'cipher', 'ascii'],
    run: (s) =>
      Array.from(s)
        .map((c) => {
          const code = c.charCodeAt(0);
          return code >= 33 && code <= 126 ? String.fromCharCode(33 + ((code - 33 + 47) % 94)) : c;
        })
        .join(''),
  },
  {
    id: 'caesar-cipher',
    name: 'Caesar Cipher (Custom Shift)',
    description: 'Encrypt or decrypt text with any shift between -25 and +25.',
    subcategory: 'Ciphers & Unicode',
    tags: ['caesar', 'cipher', 'shift'],
    params: [{ key: 'shift', label: 'Shift Amount', type: 'number', defaultValue: 3, min: -25, max: 25 }],
    run: (s, p) => caesarShift(s, Number(p.shift) || 3),
  },
  {
    id: 'atbash-cipher',
    name: 'Atbash Mirror Cipher',
    description: 'Substitute A↔Z, B↔Y, C↔X across the alphabet.',
    subcategory: 'Ciphers & Unicode',
    tags: ['atbash', 'cipher', 'mirror'],
    run: (s) =>
      s.replace(/[a-zA-Z]/g, (c) => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(base + (25 - (c.charCodeAt(0) - base)));
      }),
  },
  {
    id: 'morse-code-encoder',
    name: 'Text to Morse Code Encoder',
    description: 'Translate plain text into international Morse code dots and dashes.',
    subcategory: 'Ciphers & Unicode',
    tags: ['morse', 'dots', 'dashes'],
    popular: true,
    sampleInput: 'SOS HELLO WORLD 2026',
    run: (s) =>
      s
        .toUpperCase()
        .split(/\s+/)
        .map((word) =>
          Array.from(word)
            .map((ch) => MORSE_CODE[ch] ?? '')
            .filter(Boolean)
            .join(' ')
        )
        .join(' / '),
  },
  {
    id: 'morse-code-decoder',
    name: 'Morse Code to Text Decoder',
    description: 'Decode dots/dashes (with "/" between words) back into readable text.',
    subcategory: 'Ciphers & Unicode',
    tags: ['morse', 'decode', 'telegraph'],
    sampleInput: '... --- ... / .... . .-.. .-.. ---',
    run: (s) =>
      s
        .trim()
        .split(/\s*\/\s*/)
        .map((word) =>
          word
            .trim()
            .split(/\s+/)
            .map((code) => MORSE_REV[code] ?? '?')
            .join('')
        )
        .join(' '),
  },
  {
    id: 'nato-phonetic-converter',
    name: 'NATO Phonetic Alphabet Converter',
    description: 'Spell out strings clearly using Alfa, Bravo, Charlie phonetic words.',
    subcategory: 'Ciphers & Unicode',
    tags: ['nato', 'phonetic', 'radio'],
    sampleInput: 'OMNI-42',
    run: (s) =>
      Array.from(s.toUpperCase())
        .map((ch) => (ch === ' ' ? '(space)' : NATO_MAP[ch] ?? ch))
        .join(' '),
  },
  {
    id: 'pig-latin-converter',
    name: 'Pig Latin Translator',
    description: 'Convert English words into playful Pig Latin.',
    subcategory: 'Ciphers & Unicode',
    tags: ['pig latin', 'fun', 'translate'],
    run: (s) =>
      s.replace(/\b([a-zA-Z]+)\b/g, (word) => {
        if (/^[aeiou]/i.test(word)) return word + 'way';
        const m = word.match(/^([^aeiouAEIOU]+)(.*)$/);
        return m ? m[2] + m[1] + 'ay' : word;
      }),
  },
  {
    id: 'reverse-text',
    name: 'Reverse Text (Character by Character)',
    description: 'Flip the entire text string backwards.',
    subcategory: 'Ciphers & Unicode',
    tags: ['reverse', 'backwards', 'mirror'],
    run: (s) => Array.from(s).reverse().join(''),
  },
  {
    id: 'reverse-words',
    name: 'Reverse Word Order',
    description: 'Reverse the order of words on each line while keeping letters intact.',
    subcategory: 'Ciphers & Unicode',
    tags: ['reverse', 'words'],
    run: (s) => mapLines(s, (l) => l.trim().split(/\s+/).reverse().join(' ')),
  },
  {
    id: 'upside-down-text',
    name: 'Upside Down / Flipped Text Generator',
    description: 'Flip text upside down using Unicode inverted characters.',
    subcategory: 'Ciphers & Unicode',
    tags: ['upside down', 'flip', 'unicode'],
    run: (s) => Array.from(s).reverse().map((c) => UPSIDE_DOWN_MAP[c] ?? c).join(''),
  },
  {
    id: 'zalgo-glitch-text',
    name: 'Zalgo / Glitch Text Generator',
    description: 'Add spooky combining diacritical marks for glitchy Zalgo text.',
    subcategory: 'Ciphers & Unicode',
    tags: ['zalgo', 'glitch', 'cursed'],
    params: [{ key: 'intensity', label: 'Glitch Intensity', type: 'range', defaultValue: 3, min: 1, max: 8 }],
    run: (s, p) => {
      const n = Number(p.intensity) || 3;
      const up = ['\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0306', '\u0310'];
      const down = ['\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u031e', '\u031f'];
      return Array.from(s)
        .map((ch) => {
          if (/\s/.test(ch)) return ch;
          let res = ch;
          for (let i = 0; i < n; i++) {
            res += up[Math.floor(Math.random() * up.length)];
            res += down[Math.floor(Math.random() * down.length)];
          }
          return res;
        })
        .join('');
    },
  },
  {
    id: 'unicode-bold',
    name: 'Unicode Bold Text Generator',
    description: 'Generate copy-pasteable 𝐁𝐨𝐥𝐝 text for social media bios & posts.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'bold', 'social'],
    run: (s) => mapChars(s, BOLD_MAP),
  },
  {
    id: 'unicode-italic',
    name: 'Unicode Italic Text Generator',
    description: 'Generate copy-pasteable 𝐼𝑡𝑎𝑙𝑖𝑐 Unicode text.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'italic', 'social'],
    run: (s) => mapChars(s, ITALIC_MAP),
  },
  {
    id: 'unicode-bold-italic',
    name: 'Unicode Bold Italic Generator',
    description: 'Generate 𝑩𝒐𝒍𝒅 𝑰𝒕𝒂𝒍𝒊𝒄 Unicode stylized text.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'bold', 'italic'],
    run: (s) => mapChars(s, BOLD_ITALIC_MAP),
  },
  {
    id: 'unicode-monospace',
    name: 'Unicode Monospace Text Generator',
    description: 'Convert text into 𝚖𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎 Unicode characters.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'monospace', 'code'],
    run: (s) => mapChars(s, MONO_MAP),
  },
  {
    id: 'unicode-script',
    name: 'Unicode Script / Cursive Generator',
    description: 'Turn plain text into 𝒞𝓊𝓇𝓈𝒾𝓋ℯ mathematical script letters.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'cursive', 'script'],
    run: (s) => mapChars(s, SCRIPT_MAP),
  },
  {
    id: 'unicode-double-struck',
    name: 'Unicode Double-Struck (Blackboard) Text',
    description: 'Transform text into 𝔻𝕠𝕦𝕓𝕝𝕖-𝕊𝕥𝕣𝕦𝕔𝕜 blackboard characters.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'blackboard', 'math'],
    run: (s) => mapChars(s, DOUBLE_STRUCK_MAP),
  },
  {
    id: 'unicode-bubble',
    name: 'Unicode Bubble / Circled Text',
    description: 'Wrap every letter and digit in Ⓑⓤⓑⓑⓛⓔ circles.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'bubble', 'circled'],
    run: (s) => mapChars(s, BUBBLE_MAP),
  },
  {
    id: 'unicode-small-caps',
    name: 'Unicode Small Caps Generator',
    description: 'Convert lowercase letters into ꜱᴍᴀʟʟ ᴄᴀᴘꜱ typography.',
    subcategory: 'Ciphers & Unicode',
    tags: ['unicode', 'small caps', 'typography'],
    run: (s) => mapChars(s, SMALL_CAPS_MAP),
  },
  {
    id: 'unicode-strikethrough',
    name: 'Unicode Strikethrough Generator',
    description: 'Add a combining s̶t̶r̶i̶k̶e̶t̶h̶r̶o̶u̶g̶h̶ line across text.',
    subcategory: 'Ciphers & Unicode',
    tags: ['strikethrough', 'unicode', 'cross out'],
    run: (s) => Array.from(s).map((c) => (c === '\n' ? c : c + '\u0336')).join(''),
  },
  {
    id: 'unicode-underline',
    name: 'Unicode Underline Generator',
    description: 'Add combining u̲n̲d̲e̲r̲l̲i̲n̲e̲ marks to plain text.',
    subcategory: 'Ciphers & Unicode',
    tags: ['underline', 'unicode'],
    run: (s) => Array.from(s).map((c) => (c === '\n' ? c : c + '\u0332')).join(''),
  },
  {
    id: 'fullwidth-vaporwave',
    name: 'Fullwidth Vaporwave Aesthetic Text',
    description: 'Convert ASCII text into Ｆｕｌｌｗｉｄｔｈ　ａｅｓｔｈｅｔｉｃ characters.',
    subcategory: 'Ciphers & Unicode',
    tags: ['vaporwave', 'fullwidth', 'aesthetic'],
    run: (s) =>
      Array.from(s)
        .map((c) => {
          const code = c.charCodeAt(0);
          if (c === ' ') return '\u3000';
          if (code >= 33 && code <= 126) return String.fromCharCode(code + 0xfee0);
          return c;
        })
        .join(''),
  },

  // === LIST, MARKUP & GENERATORS ===
  {
    id: 'comma-to-newlines',
    name: 'Comma List to Newlines',
    description: 'Split comma-separated items onto individual trimmed lines.',
    subcategory: 'List & Markup',
    tags: ['csv', 'comma', 'split', 'lines'],
    sampleInput: 'React, TypeScript, Tailwind, Vite, Node.js',
    run: (s) => s.split(',').map((x) => x.trim()).filter(Boolean).join('\n'),
  },
  {
    id: 'newlines-to-comma',
    name: 'Newlines to Comma-Separated List',
    description: 'Join multi-line items into a clean comma-separated string.',
    subcategory: 'List & Markup',
    tags: ['comma', 'join', 'list'],
    sampleInput: 'React\nTypeScript\nTailwind\nVite',
    params: [{ key: 'quote', label: 'Wrap in Quotes', type: 'select', defaultValue: 'none', options: [{ label: 'None', value: 'none' }, { label: "Single (')", value: "'" }, { label: 'Double (")', value: '"' }] }],
    run: (s, p) => {
      const q = p.quote === 'none' ? '' : String(p.quote ?? '');
      return s
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => `${q}${x}${q}`)
        .join(', ');
    },
  },
  {
    id: 'lines-to-sql-in',
    name: 'Lines to SQL IN (...) Clause',
    description: 'Convert a list of IDs or strings into a ready-to-paste SQL IN clause.',
    subcategory: 'List & Markup',
    tags: ['sql', 'in', 'database', 'query'],
    sampleInput: 'usr_101\nusr_102\nusr_103',
    params: [{ key: 'numeric', label: 'Treat as Numbers (No Quotes)', type: 'boolean', defaultValue: false }],
    run: (s, p) => {
      const items = s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      const formatted = items.map((x) => (p.numeric ? x : `'${x.replace(/'/g, "''")}'`));
      return `IN (${formatted.join(', ')})`;
    },
  },
  {
    id: 'lines-to-json-array',
    name: 'Lines to JSON String Array',
    description: 'Turn a newline-delimited list into a formatted JSON array.',
    subcategory: 'List & Markup',
    tags: ['json', 'array', 'lines'],
    sampleInput: 'alpha\nbeta\ngamma',
    run: (s) => JSON.stringify(s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean), null, 2),
  },
  {
    id: 'json-array-to-lines',
    name: 'JSON Array to Newlines',
    description: 'Extract items from a JSON array into one item per line.',
    subcategory: 'List & Markup',
    tags: ['json', 'lines', 'extract'],
    sampleInput: '["alpha", "beta", "gamma"]',
    run: (s) => {
      try {
        const parsed = JSON.parse(s);
        if (!Array.isArray(parsed)) return 'Input must be a JSON array.';
        return parsed.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join('\n');
      } catch (e) {
        return `Invalid JSON: ${(e as Error).message}`;
      }
    },
  },
  {
    id: 'lines-to-html-ul',
    name: 'Lines to HTML <ul> List',
    description: 'Convert plain text lines into an HTML unordered list.',
    subcategory: 'List & Markup',
    tags: ['html', 'ul', 'list'],
    sampleInput: 'Fast\nFree\nPrivate',
    run: (s) => `<ul>\n${s.split(/\r?\n/).filter((x) => x.trim()).map((x) => `  <li>${x.trim()}</li>`).join('\n')}\n</ul>`,
  },
  {
    id: 'lines-to-html-ol',
    name: 'Lines to HTML <ol> List',
    description: 'Convert plain text lines into an HTML ordered list.',
    subcategory: 'List & Markup',
    tags: ['html', 'ol', 'list'],
    sampleInput: 'Step one\nStep two\nStep three',
    run: (s) => `<ol>\n${s.split(/\r?\n/).filter((x) => x.trim()).map((x) => `  <li>${x.trim()}</li>`).join('\n')}\n</ol>`,
  },
  {
    id: 'lines-to-md-checklist',
    name: 'Lines to Markdown Checklist',
    description: 'Turn plain lines into GitHub-flavored Markdown `- [ ]` tasks.',
    subcategory: 'List & Markup',
    tags: ['markdown', 'todo', 'checklist'],
    sampleInput: 'Design UI\nBuild engines\nRun tests',
    run: (s) => s.split(/\r?\n/).filter((x) => x.trim()).map((x) => `- [ ] ${x.trim()}`).join('\n'),
  },
  {
    id: 'csv-to-markdown-table',
    name: 'CSV / TSV to Markdown Table',
    description: 'Format comma- or tab-separated rows into an aligned Markdown table.',
    subcategory: 'List & Markup',
    tags: ['markdown', 'table', 'csv'],
    popular: true,
    sampleInput: 'Tool,Category,Speed\nJSON Formatter,Dev,Instant\nImage Resize,Image,Fast',
    run: (s) => {
      const rows = s
        .trim()
        .split(/\r?\n/)
        .map((r) => r.split(r.includes('\t') ? '\t' : ',').map((c) => c.trim()));
      if (!rows.length) return '';
      const cols = Math.max(...rows.map((r) => r.length));
      const widths = Array.from({ length: cols }, (_, ci) => Math.max(3, ...rows.map((r) => (r[ci] ?? '').length)));
      const formatRow = (r: string[]) =>
        `| ${widths.map((w, ci) => (r[ci] ?? '').padEnd(w)).join(' | ')} |`;
      const divider = `| ${widths.map((w) => '-'.repeat(w)).join(' | ')} |`;
      return [formatRow(rows[0]), divider, ...rows.slice(1).map(formatRow)].join('\n');
    },
  },
  {
    id: 'ascii-box-banner',
    name: 'ASCII Comment Box / Banner Generator',
    description: 'Wrap text in a neat ASCII box for code comments and READMEs.',
    subcategory: 'List & Markup',
    tags: ['ascii', 'banner', 'box', 'comment'],
    sampleInput: 'OMNIFORGE\n1,000+ Free Tools',
    params: [
      { key: 'style', label: 'Border Style', type: 'select', defaultValue: 'double', options: [{ label: 'Double (╔═╗)', value: 'double' }, { label: 'Single (┌─┐)', value: 'single' }, { label: 'Hash (###)', value: 'hash' }] },
    ],
    run: (s, p) => {
      const lines = s.split(/\r?\n/);
      const maxLen = Math.max(...lines.map((l) => l.length), 1);
      if (p.style === 'hash') {
        const bar = '#'.repeat(maxLen + 6);
        return [bar, ...lines.map((l) => `#  ${l.padEnd(maxLen)}  #`), bar].join('\n');
      }
      const [tl, h, tr, v, bl, br] = p.style === 'single' ? ['┌', '─', '┐', '│', '└', '┘'] : ['╔', '═', '╗', '║', '╚', '╝'];
      const top = `${tl}${h.repeat(maxLen + 4)}${tr}`;
      const bot = `${bl}${h.repeat(maxLen + 4)}${br}`;
      return [top, ...lines.map((l) => `${v}  ${l.padEnd(maxLen)}  ${v}`), bot].join('\n');
    },
  },
  {
    id: 'lorem-ipsum-generator',
    name: 'Lorem Ipsum Placeholder Generator',
    description: 'Generate classic Lorem Ipsum paragraphs or sentences for mockups.',
    subcategory: 'List & Markup',
    tags: ['lorem', 'placeholder', 'dummy text'],
    mode: 'generator',
    popular: true,
    params: [
      { key: 'count', label: 'Paragraphs', type: 'number', defaultValue: 3, min: 1, max: 20 },
      { key: 'sentencesPerPara', label: 'Sentences / Paragraph', type: 'number', defaultValue: 4, min: 1, max: 10 },
    ],
    run: (_, p) => {
      const paras = Math.min(20, Math.max(1, Number(p.count) || 3));
      const per = Math.min(10, Math.max(1, Number(p.sentencesPerPara) || 4));
      const out: string[] = [];
      let idx = 0;
      for (let i = 0; i < paras; i++) {
        const chunk: string[] = [];
        for (let j = 0; j < per; j++) {
          chunk.push(LOREM_SENTENCES[idx % LOREM_SENTENCES.length]);
          idx++;
        }
        out.push(chunk.join(' '));
      }
      return out.join('\n\n');
    },
  },
  {
    id: 'truncate-lines',
    name: 'Truncate Text / Lines with Ellipsis',
    description: 'Clip each line or whole text to a maximum character limit.',
    subcategory: 'List & Markup',
    tags: ['truncate', 'ellipsis', 'clip'],
    params: [
      { key: 'maxLen', label: 'Max Length', type: 'number', defaultValue: 50, min: 5, max: 1000 },
      { key: 'perLine', label: 'Apply Per Line', type: 'boolean', defaultValue: true },
    ],
    run: (s, p) => {
      const max = Math.max(4, Number(p.maxLen) || 50);
      const clip = (str: string) => (str.length > max ? str.slice(0, max - 1).trimEnd() + '…' : str);
      return p.perLine ? mapLines(s, clip) : clip(s);
    },
  },
  {
    id: 'split-text-delimiter',
    name: 'Split Text by Custom Delimiter',
    description: 'Split text wherever a delimiter appears and output one token per line.',
    subcategory: 'List & Markup',
    tags: ['split', 'delimiter', 'tokenize'],
    params: [{ key: 'delim', label: 'Delimiter', type: 'text', defaultValue: '|' }],
    sampleInput: 'name|email|role|created_at',
    run: (s, p) => s.split(String(p.delim ?? '|')).join('\n'),
  },
  {
    id: 'random-line-picker',
    name: 'Random Line / Name Picker',
    description: 'Pick N random items from a newline-separated list (great for raffles!).',
    subcategory: 'List & Markup',
    tags: ['random', 'picker', 'raffle', 'wheel'],
    sampleInput: 'Alice\nBob\nCharlie\nDiana\nEvan\nFiona',
    params: [{ key: 'count', label: 'How Many to Pick', type: 'number', defaultValue: 1, min: 1, max: 50 }],
    run: (s, p) => {
      const items = s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      if (!items.length) return 'Add at least one item.';
      const n = Math.min(items.length, Math.max(1, Number(p.count) || 1));
      const copy = [...items];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, n).join('\n');
    },
  },
];

// Generate additional parameterized text & extraction variants cleanly to expand coverage
const CASE_VARIATIONS: Array<{ id: string; name: string; desc: string; fn: (s: string) => string }> = [
  { id: 'upper-snake-to-camel', name: 'UPPER_SNAKE to camelCase', desc: 'Convert CONSTANT_NAMES into JavaScript camelCase.', fn: (s) => mapLines(s, (l) => splitWords(l).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase())).join('')) },
  { id: 'camel-to-snake', name: 'camelCase to snake_case', desc: 'Convert camelCase identifiers into snake_case.', fn: (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase() },
  { id: 'snake-to-camel', name: 'snake_case to camelCase', desc: 'Convert snake_case identifiers into camelCase.', fn: (s) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()) },
  { id: 'camel-to-kebab', name: 'camelCase to kebab-case', desc: 'Convert camelCase props into CSS/HTML kebab-case.', fn: (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase() },
  { id: 'kebab-to-camel', name: 'kebab-case to camelCase', desc: 'Convert CSS/HTML kebab-case into JS camelCase.', fn: (s) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()) },
  { id: 'kebab-to-snake', name: 'kebab-case to snake_case', desc: 'Convert hyphenated strings into underscore_separated strings.', fn: (s) => s.replace(/-/g, '_') },
  { id: 'snake-to-kebab', name: 'snake_case to kebab-case', desc: 'Convert underscored strings into hyphenated-strings.', fn: (s) => s.replace(/_/g, '-') },
  { id: 'space-to-underscore', name: 'Spaces to Underscores', desc: 'Replace spaces with underscores for filenames.', fn: (s) => s.replace(/ /g, '_') },
  { id: 'underscore-to-space', name: 'Underscores to Spaces', desc: 'Replace underscores with readable spaces.', fn: (s) => s.replace(/_/g, ' ') },
  { id: 'hyphen-to-space', name: 'Hyphens to Spaces', desc: 'Turn hyphenated slugs back into readable phrases.', fn: (s) => s.replace(/-/g, ' ') },
];

for (const cv of CASE_VARIATIONS) {
  TEXT_TOOL_SPECS.push({
    id: cv.id,
    name: cv.name,
    description: cv.desc,
    subcategory: 'Case & Naming',
    tags: ['case', 'identifier', 'convert'],
    sampleInput: 'background_color\nfont-size\nuserProfileName\nAPI_SECRET_KEY',
    run: cv.fn,
  });
}

// Add 15 Caesar Shift direct presets (ROT1 .. ROT25 highlights) + line/list utilities
for (const shift of [1, 2, 3, 5, 7, 10, 15, 19, 21, 25]) {
  TEXT_TOOL_SPECS.push({
    id: `caesar-shift-${shift}`,
    name: `Caesar Cipher ROT${shift}`,
    description: `Encode text using a fixed Caesar alphabet rotation of +${shift} letters.`,
    subcategory: 'Ciphers & Unicode',
    tags: ['caesar', `rot${shift}`, 'cipher'],
    run: (s) => caesarShift(s, shift),
  });
}

// Additional practical text utilities
const EXTRA_TEXT: TextToolSpec[] = [
  {
    id: 'remove-digits',
    name: 'Remove All Digits (0-9)',
    description: 'Strip all numeric digits while preserving text and punctuation.',
    subcategory: 'Extract & Clean',
    tags: ['digits', 'remove', 'clean'],
    run: (s) => s.replace(/[0-9]/g, ''),
  },
  {
    id: 'remove-urls',
    name: 'Remove All URLs from Text',
    description: 'Strip http/https links from copied articles or tweets.',
    subcategory: 'Extract & Clean',
    tags: ['url', 'remove', 'clean'],
    run: (s) => s.replace(/https?:\/\/[^\s]+/g, '').replace(/ {2,}/g, ' ').trim(),
  },
  {
    id: 'remove-emails',
    name: 'Remove All Emails from Text',
    description: 'Anonymize text by stripping email addresses.',
    subcategory: 'Extract & Clean',
    tags: ['email', 'remove', 'privacy'],
    run: (s) => s.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email]'),
  },
  {
    id: 'double-space-to-single',
    name: 'Normalize Line Breaks (LF)',
    description: 'Convert Windows CRLF and classic Mac CR line endings to Unix LF.',
    subcategory: 'Line & Whitespace',
    tags: ['crlf', 'lf', 'newlines'],
    run: (s) => s.replace(/\r\n/g, '\n').replace(/\r/g, '\n'),
  },
  {
    id: 'collapse-blank-lines',
    name: 'Collapse Multiple Blank Lines',
    description: 'Reduce 2+ consecutive blank lines into a single blank line.',
    subcategory: 'Line & Whitespace',
    tags: ['blank lines', 'collapse'],
    run: (s) => s.replace(/(\r?\n\s*){3,}/g, '\n\n'),
  },
  {
    id: 'first-n-lines',
    name: 'Keep First N Lines (Head)',
    description: 'Extract the top N lines from a large block of text.',
    subcategory: 'Line & Whitespace',
    tags: ['head', 'first', 'slice'],
    params: [{ key: 'n', label: 'Lines to Keep', type: 'number', defaultValue: 3, min: 1, max: 1000 }],
    run: (s, p) => s.split(/\r?\n/).slice(0, Math.max(1, Number(p.n) || 3)).join('\n'),
  },
  {
    id: 'last-n-lines',
    name: 'Keep Last N Lines (Tail)',
    description: 'Extract the bottom N lines from logs or text.',
    subcategory: 'Line & Whitespace',
    tags: ['tail', 'last', 'logs'],
    params: [{ key: 'n', label: 'Lines to Keep', type: 'number', defaultValue: 3, min: 1, max: 1000 }],
    run: (s, p) => s.split(/\r?\n/).slice(-Math.max(1, Number(p.n) || 3)).join('\n'),
  },
  {
    id: 'longest-line-finder',
    name: 'Longest & Shortest Line Finder',
    description: 'Find the longest and shortest lines with their exact lengths and line numbers.',
    subcategory: 'Analysis & Metrics',
    tags: ['longest', 'shortest', 'lines'],
    run: (s) => {
      const lines = s.split(/\r?\n/);
      let maxI = 0;
      let minI = 0;
      lines.forEach((l, i) => {
        if (l.length > lines[maxI].length) maxI = i;
        if (l.length < lines[minI].length) minI = i;
      });
      return `Total lines: ${lines.length}\n\nLongest (Line ${maxI + 1}, ${lines[maxI].length} chars):\n${lines[maxI]}\n\nShortest (Line ${minI + 1}, ${lines[minI].length} chars):\n${lines[minI]}`;
    },
  },
  {
    id: 'word-length-distribution',
    name: 'Word Length Distribution',
    description: 'Analyze how many 1-letter, 2-letter, ..., 10+-letter words appear in your text.',
    subcategory: 'Analysis & Metrics',
    tags: ['word length', 'histogram', 'nlp'],
    run: (s) => {
      const words = s.match(/[a-zA-Z0-9]+/g) ?? [];
      if (!words.length) return 'No words found.';
      const buckets = new Map<number, number>();
      for (const w of words) buckets.set(w.length, (buckets.get(w.length) ?? 0) + 1);
      return [...buckets.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([len, cnt]) => `${String(len).padStart(2)} chars: ${String(cnt).padStart(4)}  ${'■'.repeat(Math.min(30, cnt))}`)
        .join('\n');
    },
  },
  {
    id: 'text-to-bullet-list',
    name: 'Lines to Bullet List (•)',
    description: 'Turn plain lines into clean bulleted points.',
    subcategory: 'List & Markup',
    tags: ['bullets', 'list', 'format'],
    run: (s) => s.split(/\r?\n/).filter((l) => l.trim()).map((l) => `• ${l.trim()}`).join('\n'),
  },
  {
    id: 'text-to-blockquote',
    name: 'Add Markdown Blockquote (>)',
    description: 'Prefix every line with `> ` for email replies or Markdown quotes.',
    subcategory: 'List & Markup',
    tags: ['quote', 'markdown', 'email'],
    run: (s) => mapLines(s, (l) => `> ${l}`),
  },
  {
    id: 'strip-blockquote',
    name: 'Remove Quote Prefixes (>)',
    description: 'Clean forwarded email `> ` or `>> ` prefixes from text.',
    subcategory: 'List & Whitespace',
    tags: ['email', 'unquote', 'clean'],
    run: (s) => mapLines(s, (l) => l.replace(/^(?:>\s?)+/, '')),
  },
  {
    id: 'duplicate-text-n-times',
    name: 'Text Repeater (Repeat N Times)',
    description: 'Repeat any text or line N times with optional separator.',
    subcategory: 'List & Markup',
    tags: ['repeat', 'multiply', 'duplicate'],
    params: [
      { key: 'times', label: 'Repeat Count', type: 'number', defaultValue: 5, min: 1, max: 500 },
      { key: 'sep', label: 'Separator', type: 'text', defaultValue: '\\n' },
    ],
    sampleInput: 'OmniForge Rocks!',
    run: (s, p) => {
      const n = Math.min(500, Math.max(1, Number(p.times) || 5));
      const sep = String(p.sep ?? '\\n').replace(/\\n/g, '\n');
      return Array(n).fill(s).join(sep);
    },
  },
  {
    id: 'vowel-consonant-counter',
    name: 'Vowel & Consonant Counter',
    description: 'Count vowels, consonants, digits, and whitespace characters.',
    subcategory: 'Analysis & Metrics',
    tags: ['vowels', 'consonants', 'count'],
    run: (s) => {
      const vowels = (s.match(/[aeiouAEIOU]/g) ?? []).length;
      const consonants = (s.match(/[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/g) ?? []).length;
      const digits = (s.match(/\d/g) ?? []).length;
      const spaces = (s.match(/\s/g) ?? []).length;
      return `Vowels:      ${vowels}\nConsonants:  ${consonants}\nDigits:      ${digits}\nWhitespace:  ${spaces}`;
    },
  },
];

TEXT_TOOL_SPECS.push(...EXTRA_TEXT);

export const TEXT_TOOL_MAP: Record<string, TextToolSpec> = Object.fromEntries(
  TEXT_TOOL_SPECS.map((t) => [t.id, t])
);

export const TEXT_TOOLS: ToolDefinition[] = TEXT_TOOL_SPECS.map((t) => ({
  id: t.id,
  name: t.name,
  description: t.description,
  category: 'text-writing',
  subcategory: t.subcategory,
  engine: 'text',
  tags: t.tags,
  popular: t.popular,
  config: {
    mode: t.mode ?? 'single',
    sampleInput: t.sampleInput ?? DEFAULT_SAMPLE,
    sampleInput2: t.sampleInput2 ?? '',
  },
}));
