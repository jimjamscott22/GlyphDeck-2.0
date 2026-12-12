import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Accessibility,
  Check,
  Code2,
  Copy,
  GitCommitHorizontal,
  Keyboard,
  LayoutGrid,
  Menu,
  Pin,
  X,
} from 'lucide-react';
import { AccessibilityView } from './components/AccessibilityView';
import { CodeMatrixView } from './components/CodeMatrixView';
import { GitmojiView } from './components/GitmojiView';
import { ShortcutsResourcesView } from './components/ShortcutsResourcesView';
import { WorkbenchView } from './components/WorkbenchView';
import { CURATED_SYMBOLS } from './data/symbols';
import type {
  LanguageId,
  SymbolCategory,
  SymbolEntry,
  WorkspaceSection,
} from './types/glyph';
import { analyzeGlyph, copyToClipboard } from './utils/unicode';

const STORAGE_KEYS = {
  pinned: 'glyphdeck_pinned_ids_v1',
  recent: 'glyphdeck_recent_symbols_v1',
  lang: 'glyphdeck_selected_lang_v1',
};

const NAV_ITEMS: {
  id: WorkspaceSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'workbench', label: 'Workbench', icon: LayoutGrid },
  { id: 'code', label: 'CSS & Languages', icon: Code2 },
  { id: 'gitmoji', label: 'Git & Commits', icon: GitCommitHorizontal },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  { id: 'shortcuts', label: 'Shortcuts & Links', icon: Keyboard },
];

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('workbench');
  const [activeSymbol, setActiveSymbol] = useState<SymbolEntry>(CURATED_SYMBOLS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<SymbolCategory>('all');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    loadJsonStorage<string[]>(STORAGE_KEYS.pinned, ['check-mark', 'unicorn', 'sparkles', 'warning']),
  );

  const [recentSymbols, setRecentSymbols] = useState<SymbolEntry[]>(() =>
    loadJsonStorage<SymbolEntry[]>(STORAGE_KEYS.recent, []),
  );

  const [selectedLang, setSelectedLang] = useState<LanguageId>(() =>
    loadJsonStorage<LanguageId>(STORAGE_KEYS.lang, 'css'),
  );

  const [headerCopied, setHeaderCopied] = useState(false);
  const [toast, setToast] = useState<{ label: string; preview: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Sync preferences to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.pinned, JSON.stringify(pinnedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [pinnedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentSymbols));
    } catch {
      // Ignore storage quota errors
    }
  }, [recentSymbols]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(selectedLang));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedLang]);

  // Global keyboard shortcuts: '/' focuses search, 'Escape' closes drawer or clears search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === '/' && !isEditable && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setActiveSection('workbench');
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if (e.key === 'Escape') {
        if (mobileNavOpen) {
          setMobileNavOpen(false);
        } else if (document.activeElement === searchInputRef.current) {
          setSearchQuery('');
          searchInputRef.current?.blur();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  const recordRecent = useCallback((symbol: SymbolEntry) => {
    setRecentSymbols((prev) => {
      const deduped = prev.filter((item) => item.id !== symbol.id);
      return [symbol, ...deduped].slice(0, 10);
    });
  }, []);

  const handleSelectSymbol = useCallback(
    (symbol: SymbolEntry) => {
      setActiveSymbol(symbol);
      recordRecent(symbol);
    },
    [recordRecent],
  );

  const handleTogglePin = useCallback((id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev],
    );
  }, []);

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      const ok = await copyToClipboard(text);
      if (!ok) return;
      recordRecent(activeSymbol);

      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      const trimmed = text.replace(/\s+/g, ' ').trim();
      const preview = trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed;
      setToast({ label, preview });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2000);
    },
    [activeSymbol, recordRecent],
  );

  const handleHeaderCopyGlyph = () => {
    handleCopy(activeSymbol.glyph, activeSymbol.name);
    setHeaderCopied(true);
    window.setTimeout(() => setHeaderCopied(false), 1400);
  };

  const handleInspectCustomFromShortcuts = (entry: SymbolEntry) => {
    handleSelectSymbol(entry);
    setActiveSection('workbench');
  };

  const activeAnalysis = useMemo(
    () => analyzeGlyph(activeSymbol.glyph),
    [activeSymbol.glyph],
  );

  const pinnedSymbols = useMemo(
    () =>
      pinnedIds
        .map((id) => CURATED_SYMBOLS.find((s) => s.id === id))
        .filter((s): s is SymbolEntry => Boolean(s)),
    [pinnedIds],
  );

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'Workbench';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0D131F] border-r border-slate-800/80">
      {/* Brand Header */}
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveSection('workbench');
            setMobileNavOpen(false);
          }}
          className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
        >
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            className="w-6 h-6 shrink-0"
          />
          <span>GlyphDeck</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Primary Workspace Navigation */}
      <nav aria-label="Primary sections" className="p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setMobileNavOpen(false);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isActive
                  ? 'bg-[#161F30] text-sky-300'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Pinned Favorites Quick Access */}
      <div className="px-4 pt-4 pb-3 border-t border-slate-800/70 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
            <Pin className="w-3 h-3 text-slate-500" aria-hidden="true" />
            <span>Pinned</span>
          </span>
          <span className="text-[11px] font-mono tabular-nums text-slate-500">
            {pinnedSymbols.length}
          </span>
        </div>

        {pinnedSymbols.length === 0 ? (
          <p className="text-xs text-slate-500 leading-relaxed">
            Pin frequent symbols from the catalog for one-click access.
          </p>
        ) : (
          <div className="space-y-1">
            {pinnedSymbols.map((sym) => {
              const isSelected = activeSymbol.id === sym.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => {
                    handleSelectSymbol(sym);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSelected
                      ? 'bg-sky-400/15 text-white'
                      : 'text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base leading-none shrink-0" aria-hidden="true">
                      {sym.glyph}
                    </span>
                    <span className="text-xs truncate">{sym.name}</span>
                  </div>
                  <span className="text-[10px] font-mono tabular-nums text-slate-500 shrink-0">
                    {analyzeGlyph(sym.glyph).codePoints[0]?.hex}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Always-Handy OS Shortcut Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-[#0B0F17]/60 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-400">OS Pickers</span>
          <button
            type="button"
            onClick={() => {
              setActiveSection('shortcuts');
              setMobileNavOpen(false);
            }}
            className="text-sky-400 hover:text-sky-300 transition-colors"
          >
            All
          </button>
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Windows</span>
            <kbd className="font-mono text-slate-200 bg-[#161F30] border border-slate-800 px-1.5 py-0.5 rounded">
              Win + .
            </kbd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">macOS</span>
            <kbd className="font-mono text-slate-200 bg-[#161F30] border border-slate-800 px-1.5 py-0.5 rounded">
              Cmd+Ctrl+Space
            </kbd>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar: 3-Zone Contract */}
        <header className="sticky top-0 z-30 h-14 px-4 lg:px-6 bg-[#0B0F17]/95 backdrop-blur-sm border-b border-slate-800/80 flex items-center justify-between gap-6">
          {/* Zone 1: Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 text-slate-400 hover:text-white rounded-md focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 text-sm whitespace-nowrap min-w-0">
              <span className="font-semibold text-slate-400 lg:hidden">GlyphDeck</span>
              <span className="text-slate-600 lg:hidden" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-100 truncate">{activeNavLabel}</span>
            </div>
          </div>

          {/* Zone 2: Active Symbol Unboxed Metadata Readout */}
          <button
            type="button"
            onClick={() => setActiveSection('workbench')}
            className="hidden md:flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 rounded px-2 py-1"
            title="Active symbol — click to open Workbench"
          >
            <span className="text-base leading-none" aria-hidden="true">
              {activeSymbol.glyph}
            </span>
            <span className="text-slate-200 font-medium max-w-[160px] truncate">
              {activeSymbol.name}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-sky-300">
              {activeAnalysis.uPlusDisplay}
            </span>
          </button>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleHeaderCopyGlyph}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-sky-400 text-slate-950 rounded-lg hover:bg-sky-300 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              {headerCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied {activeSymbol.glyph}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy {activeSymbol.glyph}</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 min-w-0">
          {activeSection === 'workbench' && (
            <WorkbenchView
              symbols={CURATED_SYMBOLS}
              activeSymbol={activeSymbol}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              category={category}
              onCategoryChange={setCategory}
              pinnedIds={pinnedIds}
              recentSymbols={recentSymbols}
              selectedLang={selectedLang}
              onSelectLang={setSelectedLang}
              onSelectSymbol={handleSelectSymbol}
              onTogglePin={handleTogglePin}
              onCopy={handleCopy}
              onNavigate={setActiveSection}
              searchInputRef={searchInputRef}
            />
          )}

          {activeSection === 'code' && (
            <CodeMatrixView
              activeSymbol={activeSymbol}
              symbols={CURATED_SYMBOLS}
              onSelectSymbol={handleSelectSymbol}
              onCopy={handleCopy}
            />
          )}

          {activeSection === 'gitmoji' && (
            <GitmojiView
              symbols={CURATED_SYMBOLS}
              activeSymbol={activeSymbol}
              onSelectSymbol={handleSelectSymbol}
              onCopy={handleCopy}
            />
          )}

          {activeSection === 'accessibility' && (
            <AccessibilityView
              activeSymbol={activeSymbol}
              symbols={CURATED_SYMBOLS}
              onSelectSymbol={handleSelectSymbol}
              onCopy={handleCopy}
            />
          )}

          {activeSection === 'shortcuts' && (
            <ShortcutsResourcesView
              activeSymbol={activeSymbol}
              onInspectCustom={handleInspectCustomFromShortcuts}
            />
          )}
        </main>
      </div>

      {/* Non-Intrusive Clipboard Copy Confirmation Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 right-5 z-50 transition-all duration-150 pointer-events-none ${
          toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        {toast && (
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-[#161F30] border border-slate-700/90 rounded-lg shadow-lg text-xs">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="font-medium text-white whitespace-nowrap">
              Copied {toast.label}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <code className="font-mono text-slate-300 max-w-[220px] truncate">
              {toast.preview}
            </code>
          </div>
        )}
      </div>
    </div>
  );
}
