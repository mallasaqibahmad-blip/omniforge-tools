import React from 'react';
import { LayoutGrid, Star, History, Flame, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { ALL_TOOLS, CATEGORY_COUNTS, POPULAR_TOOLS } from '../registry/toolRegistry';
import type { CategoryId } from '../types/tool';
import { CategoryIcon } from './CategoryIcon';

export type NavFilter = 'all' | 'popular' | 'favorites' | 'recent' | CategoryId;

interface SidebarProps {
  activeFilter: NavFilter;
  onSelectFilter: (f: NavFilter) => void;
  favoritesCount: number;
  recentsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeFilter,
  onSelectFilter,
  favoritesCount,
  recentsCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const itemCls = (active: boolean) =>
    `w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
      active
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
    }`;

  const badgeCls = (active: boolean) =>
    `text-[11px] font-mono px-1.5 py-0.5 rounded-md ${
      active
        ? 'bg-white/20 text-white'
        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
    }`;

  const content = (
    <div className="flex flex-col h-full py-4 px-3 overflow-y-auto">
      <div className="flex items-center justify-between px-2 mb-4 lg:hidden">
        <span className="font-bold text-slate-900 dark:text-white">Categories</span>
        <button type="button" onClick={onCloseMobile} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-1 mb-5">
        <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </div>
        <button type="button" onClick={() => { onSelectFilter('all'); onCloseMobile(); }} className={itemCls(activeFilter === 'all')}>
          <span className="flex items-center gap-2.5"><LayoutGrid className="w-4 h-4" /> All Tools</span>
          <span className={badgeCls(activeFilter === 'all')}>{ALL_TOOLS.length.toLocaleString()}</span>
        </button>
        <button type="button" onClick={() => { onSelectFilter('popular'); onCloseMobile(); }} className={itemCls(activeFilter === 'popular')}>
          <span className="flex items-center gap-2.5"><Flame className="w-4 h-4" /> Popular</span>
          <span className={badgeCls(activeFilter === 'popular')}>{POPULAR_TOOLS.length}</span>
        </button>
        <button type="button" onClick={() => { onSelectFilter('favorites'); onCloseMobile(); }} className={itemCls(activeFilter === 'favorites')}>
          <span className="flex items-center gap-2.5"><Star className="w-4 h-4" /> Favorites</span>
          <span className={badgeCls(activeFilter === 'favorites')}>{favoritesCount}</span>
        </button>
        <button type="button" onClick={() => { onSelectFilter('recent'); onCloseMobile(); }} className={itemCls(activeFilter === 'recent')}>
          <span className="flex items-center gap-2.5"><History className="w-4 h-4" /> Recent</span>
          <span className={badgeCls(activeFilter === 'recent')}>{recentsCount}</span>
        </button>
      </div>

      <div className="space-y-1">
        <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Tool Categories
        </div>
        {CATEGORIES.map((cat) => {
          const active = activeFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => { onSelectFilter(cat.id); onCloseMobile(); }}
              className={itemCls(active)}
            >
              <span className="flex items-center gap-2.5 truncate">
                <CategoryIcon name={cat.icon} className={`w-4 h-4 shrink-0 ${active ? 'text-white' : cat.accent}`} />
                <span className="truncate">{cat.shortName}</span>
              </span>
              <span className={badgeCls(active)}>{CATEGORY_COUNTS[cat.id] ?? 0}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/50 backdrop-blur-sm">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onCloseMobile} />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 z-10 h-full">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
