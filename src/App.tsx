import { useEffect, useMemo, useState } from 'react';
import { Menu, Search, Sun, Moon, Wrench, X } from 'lucide-react';
import { ALL_TOOLS, POPULAR_TOOLS, TOOL_BY_ID, searchTools } from './registry/toolRegistry';
import { CATEGORIES } from './data/categories';
import type { CategoryId, ToolDefinition } from './types/tool';
import { Sidebar, type NavFilter } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';
import { ToolDirectory } from './components/ToolDirectory';
import { ToolRunner } from './components/ToolRunner';

function loadSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function loadList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('omniforge_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
  });

  const [activeFilter, setActiveFilter] = useState<NavFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(() => loadSet('omniforge_favs'));
  const [recents, setRecents] = useState<string[]>(() => loadList('omniforge_recents'));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('omniforge_theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Sync URL hash -> state
  useEffect(() => {
    const applyHash = () => {
      const h = window.location.hash;
      if (h.startsWith('#/tool/')) {
        const id = h.slice(7);
        const found = TOOL_BY_ID[id];
        if (found) {
          setActiveTool(found);
          return;
        }
      }
      if (h.startsWith('#/category/')) {
        const cat = h.slice(11) as CategoryId;
        if (CATEGORIES.some((c) => c.id === cat)) {
          setActiveTool(null);
          setActiveFilter(cat);
          return;
        }
      }
      setActiveTool(null);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openTool = (tool: ToolDefinition) => {
    setActiveTool(tool);
    window.location.hash = `#/tool/${tool.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setRecents((prev) => {
      const next = [tool.id, ...prev.filter((id) => id !== tool.id)].slice(0, 30);
      localStorage.setItem('omniforge_recents', JSON.stringify(next));
      return next;
    });
  };

  const selectFilter = (f: NavFilter) => {
    setActiveTool(null);
    setActiveFilter(f);
    window.location.hash = f === 'all' ? '#/' : `#/category/${f}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem('omniforge_favs', JSON.stringify([...next]));
      return next;
    });
  };

  const baseTools = useMemo(() => {
    if (activeFilter === 'popular') return POPULAR_TOOLS;
    if (activeFilter === 'favorites') return ALL_TOOLS.filter((t) => favorites.has(t.id));
    if (activeFilter === 'recent') return recents.map((id) => TOOL_BY_ID[id]).filter(Boolean);
    if (activeFilter === 'all') return ALL_TOOLS;
    return ALL_TOOLS.filter((t) => t.category === activeFilter);
  }, [activeFilter, favorites, recents]);

  const displayedTools = useMemo(
    () => searchTools(baseTools, searchQuery),
    [baseTools, searchQuery]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Open categories"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => { setSearchQuery(''); selectFilter('all'); }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 flex items-center justify-center text-white shadow-sm">
              <Wrench className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="font-extrabold text-base tracking-tight leading-none flex items-center gap-2">
                OmniForge
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  {ALL_TOOLS.length.toLocaleString()}+ Tools
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Free Browser Utility Hub
              </div>
            </div>
          </button>
        </div>

        {/* Instant Search */}
        <div className="flex-1 max-w-xl relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeTool) {
                setActiveTool(null);
                window.location.hash = '#/';
              }
            }}
            placeholder={`Search ${ALL_TOOLS.length.toLocaleString()} tools...`}
            className="w-full pl-10 pr-20 py-2 rounded-xl text-sm bg-slate-100 dark:bg-slate-900 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-1 absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md text-[11px] font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 cursor-pointer hover:text-indigo-500"
            >
              ⌘K
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDark((d) => !d)}
          title="Toggle light/dark mode"
          className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
        >
          {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex">
        <Sidebar
          activeFilter={activeFilter}
          onSelectFilter={selectFilter}
          favoritesCount={favorites.size}
          recentsCount={recents.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {activeTool ? (
            <ToolRunner
              tool={activeTool}
              isFavorite={favorites.has(activeTool.id)}
              onToggleFavorite={toggleFavorite}
              onBack={() => { setActiveTool(null); window.location.hash = '#/'; }}
              onSelectCategory={(cat) => selectFilter(cat)}
              onSelectTool={openTool}
            />
          ) : (
            <ToolDirectory
              tools={displayedTools}
              activeFilter={activeFilter}
              searchQuery={searchQuery}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onSelectTool={openTool}
              onSelectFilter={selectFilter}
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectTool={openTool}
      />
    </div>
  );
}

export default App;
