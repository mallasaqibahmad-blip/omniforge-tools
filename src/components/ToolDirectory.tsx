import React, { useEffect, useMemo, useState } from 'react';
import { Star, ArrowUpRight, Sparkles, Shield, Zap } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { ALL_TOOLS, CATEGORY_COUNTS, POPULAR_TOOLS } from '../registry/toolRegistry';
import type { CategoryId, ToolDefinition } from '../types/tool';
import type { NavFilter } from './Sidebar';
import { CategoryIcon } from './CategoryIcon';

interface ToolDirectoryProps {
  tools: ToolDefinition[];
  activeFilter: NavFilter;
  searchQuery: string;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  onSelectTool: (tool: ToolDefinition) => void;
  onSelectFilter: (f: NavFilter) => void;
}

const PAGE_SIZE = 48;

export const ToolDirectory: React.FC<ToolDirectoryProps> = ({
  tools,
  activeFilter,
  searchQuery,
  favorites,
  onToggleFavorite,
  onSelectTool,
  onSelectFilter,
}) => {
  const [subFilter, setSubFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'az' | 'za'>('popular');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setSubFilter('all');
    setVisibleCount(PAGE_SIZE);
  }, [activeFilter, searchQuery]);

  const subcategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tools) counts.set(t.subcategory, (counts.get(t.subcategory) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [tools]);

  const filteredTools = useMemo(() => {
    const base = subFilter === 'all' ? tools : tools.filter((t) => t.subcategory === subFilter);
    const copy = [...base];
    if (sortBy === 'az') copy.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === 'za') copy.sort((a, b) => b.name.localeCompare(a.name));
    else if (!searchQuery.trim()) {
      copy.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
    }
    return copy;
  }, [tools, subFilter, sortBy, searchQuery]);

  const visibleTools = filteredTools.slice(0, visibleCount);
  const activeCatMeta =
    activeFilter !== 'all' && activeFilter !== 'popular' && activeFilter !== 'favorites' && activeFilter !== 'recent'
      ? CATEGORY_MAP[activeFilter as CategoryId]
      : null;

  const heading = activeCatMeta
    ? activeCatMeta.name
    : activeFilter === 'popular'
      ? 'Popular Flagship Tools'
      : activeFilter === 'favorites'
        ? 'Your Favorite Tools'
        : activeFilter === 'recent'
          ? 'Recently Used Tools'
          : searchQuery.trim()
            ? `Search Results for "${searchQuery}"`
            : 'All Free Browser Tools';

  return (
    <div className="space-y-6">
      {/* Hero Banner on Home */}
      {activeFilter === 'all' && !searchQuery.trim() && (
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              {ALL_TOOLS.length.toLocaleString()} Working Client-Side Tools · 100% Free
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Every Image, Text, Code, CSS & Converter Tool in One Hub
            </h1>
            <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
              No signups, no uploads to external servers, and zero usage limits. Everything runs instantaneously inside your browser.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium text-indigo-100">
              <span className="inline-flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Zero-Server Privacy</span>
              <span className="inline-flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Instant Results</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {POPULAR_TOOLS.slice(0, 6).map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => onSelectTool(pt)}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer"
                >
                  {pt.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Spotlight Grid on Home */}
      {activeFilter === 'all' && !searchQuery.trim() && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Browse by Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectFilter(cat.id)}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div className={`p-2 rounded-xl border ${cat.bgTint}`}>
                    <CategoryIcon name={cat.icon} className={`w-4 h-4 ${cat.accent}`} />
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-400">
                    {CATEGORY_COUNTS[cat.id] ?? 0}
                  </span>
                </div>
                <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {cat.shortName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                  {cat.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Section Header + Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">{heading}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {visibleTools.length.toLocaleString()} of {filteredTools.length.toLocaleString()} tool(s)
          </p>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'popular' | 'az' | 'za')}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
        >
          <option value="popular">Sort: Popular First</option>
          <option value="az">Sort: A → Z</option>
          <option value="za">Sort: Z → A</option>
        </select>
      </div>

      {/* Subcategory Filter Chips */}
      {subcategories.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => { setSubFilter('all'); setVisibleCount(PAGE_SIZE); }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              subFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
            }`}
          >
            All ({tools.length})
          </button>
          {subcategories.slice(0, 22).map(([sub, cnt]) => (
            <button
              key={sub}
              type="button"
              onClick={() => { setSubFilter(sub); setVisibleCount(PAGE_SIZE); }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                subFilter === sub
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              {sub} ({cnt})
            </button>
          ))}
        </div>
      )}

      {/* Tools Grid */}
      {filteredTools.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <div className="text-base font-bold text-slate-800 dark:text-slate-200">No tools found</div>
          <p className="text-sm text-slate-500">
            {activeFilter === 'favorites'
              ? 'Star any tool to pin it to your Favorites list.'
              : activeFilter === 'recent'
                ? 'Open any tool and it will appear here automatically.'
                : 'Try adjusting your search keywords or clearing filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {visibleTools.map((tool) => {
            const cat = CATEGORY_MAP[tool.category];
            const isFav = favorites.has(tool.id);
            return (
              <div
                key={tool.id}
                onClick={() => onSelectTool(tool)}
                className="group relative p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`p-2 rounded-xl border ${cat.bgTint}`}>
                      <CategoryIcon name={cat.icon} className={`w-4 h-4 ${cat.accent}`} />
                    </div>
                    <div className="flex items-center gap-1">
                      {tool.popular && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          Popular
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(tool.id);
                        }}
                        title={isFav ? 'Remove favorite' : 'Add to favorites'}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isFav
                            ? 'text-amber-500'
                            : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-snug">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400">
                  <span className="truncate">{tool.subcategory}</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    Open <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {visibleCount < filteredTools.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-xs cursor-pointer"
          >
            Show More Tools ({(filteredTools.length - visibleCount).toLocaleString()} remaining)
          </button>
        </div>
      )}
    </div>
  );
};
