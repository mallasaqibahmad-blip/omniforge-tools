import type { CategoryId, ToolDefinition } from '../types/tool';
import { TEXT_TOOLS } from '../engines/textEngine';
import { DEV_CRYPTO_TOOLS } from '../engines/devCryptoEngine';
import { IMAGE_TOOLS } from '../engines/imageEngine';
import { DESIGN_CSS_TOOLS } from '../engines/designCssEngine';
import { UNIT_TOOLS } from '../engines/unitEngine';
import { CALCULATOR_TOOLS } from '../engines/calculatorEngine';

const RAW_TOOLS: ToolDefinition[] = [
  ...IMAGE_TOOLS,
  ...TEXT_TOOLS,
  ...DEV_CRYPTO_TOOLS,
  ...DESIGN_CSS_TOOLS,
  ...CALCULATOR_TOOLS,
  ...UNIT_TOOLS,
];

// Deduplicate defensively by id while preserving order
const seen = new Set<string>();
export const ALL_TOOLS: ToolDefinition[] = RAW_TOOLS.filter((t) => {
  if (seen.has(t.id)) return false;
  seen.add(t.id);
  return true;
});

export const TOOL_BY_ID: Record<string, ToolDefinition> = Object.fromEntries(
  ALL_TOOLS.map((t) => [t.id, t])
);

export const CATEGORY_COUNTS: Record<CategoryId, number> = ALL_TOOLS.reduce(
  (acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1;
    return acc;
  },
  {} as Record<CategoryId, number>
);

export const POPULAR_TOOLS: ToolDefinition[] = ALL_TOOLS.filter((t) => t.popular);

export function getRelatedTools(tool: ToolDefinition, limit = 6): ToolDefinition[] {
  const sameSub = ALL_TOOLS.filter((t) => t.id !== tool.id && t.category === tool.category && t.subcategory === tool.subcategory);
  const sameCat = ALL_TOOLS.filter((t) => t.id !== tool.id && t.category === tool.category && t.subcategory !== tool.subcategory);
  return [...sameSub, ...sameCat].slice(0, limit);
}

export function searchTools(
  tools: ToolDefinition[],
  query: string
): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return tools;
  const terms = q.split(/\s+/).filter(Boolean);
  const scored: Array<{ tool: ToolDefinition; score: number }> = [];

  for (const tool of tools) {
    const nameL = tool.name.toLowerCase();
    const descL = tool.description.toLowerCase();
    const subL = tool.subcategory.toLowerCase();
    const tagsL = tool.tags.join(' ').toLowerCase();
    const idL = tool.id.toLowerCase();

    let matchAll = true;
    let score = tool.popular ? 5 : 0;

    for (const term of terms) {
      if (nameL.includes(term)) score += nameL.startsWith(term) ? 25 : 15;
      else if (tagsL.includes(term)) score += 10;
      else if (idL.includes(term)) score += 8;
      else if (subL.includes(term)) score += 6;
      else if (descL.includes(term)) score += 4;
      else {
        matchAll = false;
        break;
      }
    }
    if (matchAll) scored.push({ tool, score });
  }

  scored.sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));
  return scored.map((s) => s.tool);
}
