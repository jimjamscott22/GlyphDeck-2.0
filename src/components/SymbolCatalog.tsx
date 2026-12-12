import React, { useMemo } from 'react';
import { Pin, Search, Sparkles, X } from 'lucide-react';
import type { SymbolCategory, SymbolEntry } from '../types/glyph';
import {
  analyzeGlyph,
  containsInspectableSymbol,
  createCustomSymbolEntry,
} from '../utils/unicode';

interface SymbolCatalogProps {
  symbols: SymbolEntry[];
  activeSymbol: SymbolEntry;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  category: SymbolCategory;
  onCategoryChange: (cat: SymbolCategory) => void;
  pinnedIds: string[];
  recentSymbols: SymbolEntry[];
  onSelectSymbol: (symbol: SymbolEntry) => void;
  onTogglePin: (id: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const CATEGORIES: { id: SymbolCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'gitmoji', label: 'Gitmoji' },
  { id: 'status', label: 'Status' },
  { id: 'code', label: 'Code' },
  { id: 'ui', label: 'UI & Keys' },
  { id: 'docs', label: 'Docs' },
  { id: 'pinned', label: 'Pinned' },
];

export const SymbolCatalog: React.FC<SymbolCatalogProps> = ({
  symbols,
  activeSymbol,
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  pinnedIds,
  recentSymbols,
  onSelectSymbol,
  onTogglePin,
  searchInputRef,
}) => {
  const customCandidate = useMemo(() => {
    if (!containsInspectableSymbol(searchQuery)) return null;
    return createCustomSymbolEntry(searchQuery);
  }, [searchQuery]);

  const filteredSymbols = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return symbols.filter((item) => {
      if (category === 'pinned' && !pinnedIds.includes(item.id)) {
        return false;
      }
      if (category !== 'all' && category !== 'pinned' && item.category !== category) {
        return false;
      }
      if (!q) return true;

      const analysis = analyzeGlyph(item.glyph);
      return (
        item.glyph.includes(searchQuery.trim()) ||
        item.name.toLowerCase().includes(q) ||
        item.shortcode.toLowerCase().includes(q) ||
        analysis.uPlusDisplay.toLowerCase().includes(q) ||
        (item.gitmojiMeaning?.toLowerCase().includes(q) ?? false) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [symbols, searchQuery, category, pinnedIds]);

  const handleInspectCustom = () => {
    if (customCandidate) {
      onSelectSymbol(customCandidate);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Search & Custom Paste Input */}
      <div className="p-4 border-b border-slate-800/80 space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, hex, :code: or paste any emoji..."
            aria-label="Search symbols or paste any Unicode character to inspect"
            className="w-full pl-10 pr-16 py-2.5 text-sm bg-[#0D131F] border border-slate-800 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-colors"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="p-1 text-slate-400 hover:text-slate-100 rounded transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-mono text-slate-500 bg-slate-900 border border-slate-800 rounded">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Live Custom Glyph Inspector Banner */}
        {customCandidate && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-sky-500/10 border border-sky-400/30 rounded-lg">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl leading-none shrink-0" role="img" aria-label="Pasted symbol">
                {customCandidate.glyph}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-sky-200 truncate">
                  Inspect pasted Unicode character
                </p>
                <p className="text-[11px] font-mono tabular-nums text-slate-400 truncate">
                  {analyzeGlyph(customCandidate.glyph).uPlusDisplay}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleInspectCustom}
              className="px-3 py-1.5 text-xs font-medium bg-sky-400 text-slate-950 rounded-md hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              Inspect
            </button>
          </div>
        )}

        {/* Segmented Category Filter Controls */}
        <div
          className="flex items-center gap-1 overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="Symbol categories"
        >
          {CATEGORIES.map((cat) => {
            const isActive = category === cat.id;
            const count =
              cat.id === 'pinned' ? pinnedIds.length : undefined;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isActive
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {cat.label}
                {count !== undefined && count > 0 && (
                  <span className="ml-1.5 font-mono tabular-nums text-[11px] text-slate-400">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Copies Strip */}
      {recentSymbols.length > 0 && !searchQuery && category === 'all' && (
        <div className="px-4 py-2.5 border-b border-slate-800/70 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap shrink-0">
            Recent
          </span>
          <span className="text-slate-700" aria-hidden="true">
            /
          </span>
          <div className="flex items-center gap-1">
            {recentSymbols.slice(0, 8).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSymbol(item)}
                title={`${item.name} (${item.shortcode})`}
                aria-label={`Select recent symbol ${item.name}`}
                className={`w-8 h-8 flex items-center justify-center text-base rounded-md transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  activeSymbol.id === item.id
                    ? 'bg-sky-400/15 ring-1 ring-sky-400/50'
                    : 'hover:bg-slate-800/80'
                }`}
              >
                {item.glyph}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Result Count Meta */}
      <div className="px-4 py-2 flex items-center justify-between text-xs text-slate-500 border-b border-slate-800/50">
        <span className="font-mono tabular-nums">
          {filteredSymbols.length} {filteredSymbols.length === 1 ? 'symbol' : 'symbols'}
        </span>
        <span>Click any glyph to update snippets</span>
      </div>

      {/* Symbol Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredSymbols.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-3">
            <Sparkles className="w-6 h-6 text-slate-600 mx-auto" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-300">
                {category === 'pinned'
                  ? 'No pinned symbols yet'
                  : 'No curated symbols match your search'}
              </p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {category === 'pinned'
                  ? 'Pin your most-used glyphs for instant access across sessions.'
                  : 'Paste any emoji or Unicode symbol into the search box above to inspect its live escapes.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('all');
              }}
              className="px-3.5 py-2 text-xs font-medium bg-slate-800 text-slate-200 rounded-md hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3 gap-1.5">
            {filteredSymbols.map((item) => {
              const isSelected = activeSymbol.id === item.id;
              const isPinned = pinnedIds.includes(item.id);
              const uPlus = analyzeGlyph(item.glyph).codePoints[0]?.uPlus ?? '';

              return (
                <div
                  key={item.id}
                  className={`group relative flex items-center gap-2.5 p-2.5 rounded-lg border transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#161F30] border-sky-400/60'
                      : 'bg-[#111827]/60 border-slate-800/70 hover:bg-[#161F30]/80 hover:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSymbol(item)}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                  >
                    <span
                      className="text-2xl leading-none w-8 h-8 flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      {item.glyph}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-medium truncate ${
                          isSelected ? 'text-white' : 'text-slate-200'
                        }`}
                      >
                        {item.name}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500 truncate">
                        {uPlus}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onTogglePin(item.id)}
                    aria-label={isPinned ? `Unpin ${item.name}` : `Pin ${item.name}`}
                    title={isPinned ? 'Unpin symbol' : 'Pin symbol'}
                    className={`p-1.5 rounded transition-opacity shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isPinned
                        ? 'text-sky-400 opacity-100'
                        : 'text-slate-600 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-slate-300'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
