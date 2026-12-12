import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Pin } from 'lucide-react';
import type {
  LanguageId,
  SymbolCategory,
  SymbolEntry,
  WorkspaceSection,
} from '../types/glyph';
import {
  analyzeGlyph,
  buildA11ySnippet,
  buildCssSnippet,
  buildGitCommitCommand,
} from '../utils/unicode';
import { CodeBlock } from './CodeBlock';
import { SymbolCatalog } from './SymbolCatalog';

interface WorkbenchViewProps {
  symbols: SymbolEntry[];
  activeSymbol: SymbolEntry;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  category: SymbolCategory;
  onCategoryChange: (cat: SymbolCategory) => void;
  pinnedIds: string[];
  recentSymbols: SymbolEntry[];
  selectedLang: LanguageId;
  onSelectLang: (lang: LanguageId) => void;
  onSelectSymbol: (symbol: SymbolEntry) => void;
  onTogglePin: (id: string) => void;
  onCopy: (text: string, label: string) => void;
  onNavigate: (section: WorkspaceSection) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const LANGUAGE_TABS: { id: LanguageId; label: string }[] = [
  { id: 'css', label: 'CSS' },
  { id: 'rust', label: 'Rust' },
  { id: 'go', label: 'Go' },
  { id: 'csharp', label: 'C#' },
  { id: 'javascript', label: 'JS / TS' },
  { id: 'python', label: 'Python' },
  { id: 'html', label: 'HTML' },
];

export const WorkbenchView: React.FC<WorkbenchViewProps> = ({
  symbols,
  activeSymbol,
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  pinnedIds,
  recentSymbols,
  selectedLang,
  onSelectLang,
  onSelectSymbol,
  onTogglePin,
  onCopy,
  onNavigate,
  searchInputRef,
}) => {
  const [cssPseudo, setCssPseudo] = useState<'before' | 'after'>('before');
  const [a11yMode, setA11yMode] = useState<'meaningful' | 'decorative'>('meaningful');
  const [quickCopiedKey, setQuickCopiedKey] = useState<string | null>(null);

  const analysis = useMemo(() => analyzeGlyph(activeSymbol.glyph), [activeSymbol.glyph]);
  const isPinned = pinnedIds.includes(activeSymbol.id);

  const cssCode = useMemo(
    () =>
      buildCssSnippet(analysis, {
        selector: activeSymbol.cssClassSuggestion,
        pseudo: cssPseudo,
        marginPx: 8,
      }),
    [analysis, activeSymbol.cssClassSuggestion, cssPseudo],
  );

  const a11yCode = useMemo(
    () =>
      buildA11ySnippet(activeSymbol.glyph, {
        mode: a11yMode,
        ariaLabel: activeSymbol.defaultA11yLabel,
        adjacentText: activeSymbol.defaultA11yContext,
        format: 'html',
      }),
    [activeSymbol, a11yMode],
  );

  const gitCmd = useMemo(
    () =>
      buildGitCommitCommand(
        activeSymbol.glyph,
        activeSymbol.shortcode,
        activeSymbol.gitmojiMeaning || activeSymbol.defaultA11yContext,
        '',
        false,
      ),
    [activeSymbol],
  );

  const handleQuickCopy = (key: string, value: string, label: string) => {
    onCopy(value, label);
    setQuickCopiedKey(key);
    window.setTimeout(() => setQuickCopiedKey(null), 1400);
  };

  const guidePresets = useMemo(
    () =>
      symbols.filter((s) =>
        ['unicorn', 'check-mark', 'warning', 'sparkles', 'bug', 'recycle'].includes(s.id),
      ),
    [symbols],
  );

  const renderPrimarySnippet = () => {
    switch (selectedLang) {
      case 'css':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#0D131F] border border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setCssPseudo('before')}
                  className={`px-3 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                    cssPseudo === 'before'
                      ? 'bg-slate-800 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ::before
                </button>
                <button
                  type="button"
                  onClick={() => setCssPseudo('after')}
                  className={`px-3 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                    cssPseudo === 'after'
                      ? 'bg-slate-800 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ::after
                </button>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('code')}
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
              >
                <span>Open full CSS & language matrix</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <CodeBlock
              code={cssCode}
              languageLabel="CSS"
              subtitle="Hex escaped without U+ prefix"
              onCopy={onCopy}
            />
          </div>
        );
      case 'rust':
        return (
          <CodeBlock
            code={analysis.rustSnippet}
            languageLabel="Rust"
            subtitle="Unicode scalar escape \\u{...}"
            onCopy={onCopy}
          />
        );
      case 'go':
        return (
          <CodeBlock
            code={analysis.goSnippet}
            languageLabel="Go"
            subtitle={
              analysis.codePoints.some((c) => c.codePoint > 0xffff)
                ? '8-digit zero-padded \\U hex escape'
                : '4-digit \\u BMP hex escape'
            }
            onCopy={onCopy}
          />
        );
      case 'csharp':
        return (
          <CodeBlock
            code={analysis.csharpSnippet}
            languageLabel="C#"
            subtitle="UTF-32 \\U or BMP \\u string literal"
            onCopy={onCopy}
          />
        );
      case 'javascript':
        return (
          <div className="space-y-2.5">
            <CodeBlock
              code={analysis.jsSnippet}
              languageLabel="JavaScript / TypeScript"
              subtitle="ES6 Unicode code point escape"
              onCopy={onCopy}
            />
            {analysis.jsSurrogateEscape && (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0D131F] border border-slate-800/80 rounded-lg text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-slate-400 whitespace-nowrap">UTF-16 surrogate pair</span>
                  <span className="text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  <code className="font-mono text-amber-300 truncate">
                    {analysis.jsSurrogateEscape}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickCopy('surrogate', analysis.jsSurrogateEscape!, 'UTF-16 surrogate')
                  }
                  className="text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {quickCopiedKey === 'surrogate' ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
          </div>
        );
      case 'python':
        return (
          <CodeBlock
            code={analysis.pythonSnippet}
            languageLabel="Python"
            subtitle="Python 3 Unicode string literal"
            onCopy={onCopy}
          />
        );
      case 'html':
        return (
          <CodeBlock
            code={`${analysis.htmlSnippet}\n<!-- Decimal: ${analysis.htmlDecEntity} -->`}
            languageLabel="HTML Entity"
            subtitle="Hexadecimal and decimal numeric references"
            onCopy={onCopy}
          />
        );
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 min-h-[calc(100vh-56px)]">
      {/* Left Pane: Symbol Catalog & Custom Paste Inspector */}
      <section
        aria-label="Symbol catalog"
        className="xl:col-span-5 border-b xl:border-b-0 xl:border-r border-slate-800/80 bg-[#0E1420]/60 flex flex-col xl:max-h-[calc(100vh-56px)]"
      >
        <SymbolCatalog
          symbols={symbols}
          activeSymbol={activeSymbol}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          category={category}
          onCategoryChange={onCategoryChange}
          pinnedIds={pinnedIds}
          recentSymbols={recentSymbols}
          onSelectSymbol={onSelectSymbol}
          onTogglePin={onTogglePin}
          searchInputRef={searchInputRef}
        />
      </section>

      {/* Right Pane: Live Multi-Language Snippet Inspector */}
      <section
        aria-label="Live snippet generator"
        className="xl:col-span-7 p-6 lg:p-8 space-y-8 overflow-y-auto xl:max-h-[calc(100vh-56px)]"
      >
        {/* Guide Quick Presets */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium whitespace-nowrap">Guide presets</span>
          <span className="text-slate-700" aria-hidden="true">
            /
          </span>
          {guidePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectSymbol(preset)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                activeSymbol.id === preset.id
                  ? 'bg-sky-400/15 text-sky-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <span aria-hidden="true">{preset.glyph}</span>
              <span>{preset.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Active Symbol Inspector Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-6 border-b border-slate-800/80">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-16 h-16 rounded-xl bg-[#111827] border border-slate-800 flex items-center justify-center text-4xl shrink-0 select-all">
              {activeSymbol.glyph}
            </div>
            <div className="min-w-0 space-y-1.5">
              <h1 className="text-2xl font-semibold text-white tracking-tight truncate">
                {activeSymbol.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                <span className="font-mono tabular-nums text-sky-300">
                  {analysis.uPlusDisplay}
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-slate-300">{activeSymbol.shortcode}</span>
                {activeSymbol.gitmojiMeaning && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-400">{activeSymbol.gitmojiMeaning}</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-500">
                <span>Decimal: {analysis.codePoints.map((c) => c.decimal).join(', ')}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {analysis.codePoints.length}{' '}
                  {analysis.codePoints.length === 1 ? 'code point' : 'code points'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!activeSymbol.id.startsWith('custom-') && (
              <button
                type="button"
                onClick={() => onTogglePin(activeSymbol.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isPinned
                    ? 'bg-sky-400/15 border-sky-400/40 text-sky-300'
                    : 'bg-[#111827] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isPinned ? 'Pinned' : 'Pin'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleQuickCopy('glyph', activeSymbol.glyph, 'Glyph')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-sky-400 text-slate-950 rounded-lg hover:bg-sky-300 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              {quickCopiedKey === 'glyph' ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied glyph</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy glyph</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* One-Click Raw Escape Matrix */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">Quick Copy Tokens</h2>
            <span className="text-xs text-slate-500">Click any value to copy</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { key: 'uplus', label: 'Unicode', value: analysis.uPlusDisplay },
              { key: 'css', label: 'CSS Hex', value: analysis.cssEscape },
              { key: 'html', label: 'HTML Hex', value: analysis.htmlHexEntity },
              { key: 'shortcode', label: 'Shortcode', value: activeSymbol.shortcode },
            ].map((token) => (
              <button
                key={token.key}
                type="button"
                onClick={() => handleQuickCopy(token.key, token.value, token.label)}
                className="group text-left p-3 rounded-lg bg-[#111827] border border-slate-800/80 hover:border-slate-700 hover:bg-[#161F30] transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] text-slate-500">{token.label}</span>
                  <span
                    className={`text-[11px] font-medium transition-colors ${
                      quickCopiedKey === token.key
                        ? 'text-emerald-400'
                        : 'text-slate-600 group-hover:text-slate-300'
                    }`}
                  >
                    {quickCopiedKey === token.key ? 'Copied' : 'Copy'}
                  </span>
                </div>
                <p className="font-mono tabular-nums text-xs text-amber-300 truncate">
                  {token.value}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Multi-Language Live Code Generator */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-200">
              Live Code Generator
            </h2>
            <div
              className="flex items-center gap-1 p-1 bg-[#111827] border border-slate-800/90 rounded-lg overflow-x-auto"
              role="tablist"
              aria-label="Programming language"
            >
              {LANGUAGE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedLang === tab.id}
                  onClick={() => onSelectLang(tab.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    selectedLang === tab.id
                      ? 'bg-slate-800 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {renderPrimarySnippet()}
        </div>

        {/* Split Workflow Cards: Accessibility & Git Commit */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-800/80">
          {/* Quick A11y Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-200">Accessibility (A11y)</h2>
              <button
                type="button"
                onClick={() => onNavigate('accessibility')}
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 whitespace-nowrap"
              >
                <span>Customize</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setA11yMode('meaningful')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  a11yMode === 'meaningful'
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Meaningful
              </button>
              <button
                type="button"
                onClick={() => setA11yMode('decorative')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  a11yMode === 'decorative'
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Decorative
              </button>
            </div>
            <CodeBlock
              code={a11yCode}
              languageLabel="HTML"
              subtitle={
                a11yMode === 'meaningful' ? 'role="img" + aria-label' : 'aria-hidden="true"'
              }
              onCopy={onCopy}
              compact
            />
          </div>

          {/* Quick Git Commit Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-200">Git & Commits</h2>
              <button
                type="button"
                onClick={() => onNavigate('gitmoji')}
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 whitespace-nowrap"
              >
                <span>Open composer</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ready-to-paste Gitmoji commit prefix for{' '}
              <span className="font-mono text-slate-200">{activeSymbol.shortcode}</span>.
            </p>
            <CodeBlock
              code={gitCmd}
              languageLabel="Shell"
              subtitle="Gitmoji commit command"
              onCopy={onCopy}
              compact
            />
          </div>
        </div>
      </section>
    </div>
  );
};
