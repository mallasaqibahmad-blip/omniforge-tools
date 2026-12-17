import React, { useState } from 'react';
import { ArrowLeft, Star, Share2, Check, ChevronRight } from 'lucide-react';
import type { ToolDefinition } from '../types/tool';
import { CATEGORY_MAP } from '../data/categories';
import { getRelatedTools } from '../registry/toolRegistry';
import { CategoryIcon } from './CategoryIcon';
import { TextWorkspace } from './workspaces/TextWorkspace';
import { DevCryptoWorkspace } from './workspaces/DevCryptoWorkspace';
import { ImageWorkspace } from './workspaces/ImageWorkspace';
import { DesignCssWorkspace } from './workspaces/DesignCssWorkspace';
import { UnitWorkspace } from './workspaces/UnitWorkspace';
import { CalculatorWorkspace } from './workspaces/CalculatorWorkspace';

interface ToolRunnerProps {
  tool: ToolDefinition;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
  onSelectCategory: (catId: ToolDefinition['category']) => void;
  onSelectTool: (t: ToolDefinition) => void;
}

export const ToolRunner: React.FC<ToolRunnerProps> = ({
  tool,
  isFavorite,
  onToggleFavorite,
  onBack,
  onSelectCategory,
  onSelectTool,
}) => {
  const [shared, setShared] = useState(false);
  const cat = CATEGORY_MAP[tool.category];
  const related = getRelatedTools(tool, 6);

  const shareLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/tool/${tool.id}`;
    await navigator.clipboard.writeText(url);
    setShared(true);
    setTimeout(() => setShared(false), 1600);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> Directory
          </button>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          <button type="button" onClick={() => onSelectCategory(tool.category)} className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium cursor-pointer">
            {cat.shortName}
          </button>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          <span className="text-slate-700 dark:text-slate-200 font-medium truncate">{tool.subcategory}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-amber-400'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={shareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400 cursor-pointer"
          >
            {shared ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            {shared ? 'Link Copied!' : 'Share'}
          </button>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-2xl border shrink-0 ${cat.bgTint}`}>
          <CategoryIcon name={cat.icon} className={`w-6 h-6 ${cat.accent}`} />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {tool.name}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{tool.description}</p>
        </div>
      </div>

      <div className="pt-1">
        {tool.engine === 'text' && <TextWorkspace tool={tool} />}
        {tool.engine === 'dev-crypto' && <DevCryptoWorkspace tool={tool} />}
        {tool.engine === 'image' && <ImageWorkspace tool={tool} />}
        {tool.engine === 'design-css' && <DesignCssWorkspace tool={tool} />}
        {tool.engine === 'unit' && <UnitWorkspace tool={tool} />}
        {tool.engine === 'calculator' && <CalculatorWorkspace tool={tool} />}
      </div>

      {related.length > 0 && (
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Related {cat.shortName} Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {related.map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => onSelectTool(rt)}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-left transition-all cursor-pointer group"
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                  {rt.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">{rt.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
