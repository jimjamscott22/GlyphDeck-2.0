import React, { useEffect, useMemo, useState } from 'react';
import type { SymbolEntry } from '../types/glyph';
import { analyzeGlyph, buildCssSnippet } from '../utils/unicode';
import { CodeBlock } from './CodeBlock';

interface CodeMatrixViewProps {
  activeSymbol: SymbolEntry;
  symbols: SymbolEntry[];
  onSelectSymbol: (symbol: SymbolEntry) => void;
  onCopy: (text: string, label: string) => void;
}

export const CodeMatrixView: React.FC<CodeMatrixViewProps> = ({
  activeSymbol,
  symbols,
  onSelectSymbol,
  onCopy,
}) => {
  const [selector, setSelector] = useState(activeSymbol.cssClassSuggestion);
  const [pseudo, setPseudo] = useState<'before' | 'after'>('before');
  const [marginPx, setMarginPx] = useState(8);
  const [previewLabel, setPreviewLabel] = useState(activeSymbol.defaultA11yContext);

  useEffect(() => {
    setSelector(activeSymbol.cssClassSuggestion);
    setPreviewLabel(activeSymbol.defaultA11yContext);
  }, [activeSymbol]);

  const analysis = useMemo(() => analyzeGlyph(activeSymbol.glyph), [activeSymbol.glyph]);

  const cssSnippet = useMemo(
    () => buildCssSnippet(analysis, { selector, pseudo, marginPx }),
    [analysis, selector, pseudo, marginPx],
  );

  const quickExamples = useMemo(
    () =>
      symbols.filter((s) =>
        ['check-mark', 'unicorn', 'warning', 'crab', 'hamster', 'arrow-right'].includes(s.id),
      ),
    [symbols],
  );

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-8 space-y-10">
      {/* Header & Quick Symbol Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold text-white tracking-tight">
            CSS Pseudo-Elements & Language Escapes
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Generate exact escaped Unicode syntax for CSS, Rust, Go, C#, JavaScript, Python, and HTML. Currently inspecting{' '}
            <span className="text-slate-100 font-medium">
              {activeSymbol.glyph} {activeSymbol.name}
            </span>{' '}
            <span className="font-mono tabular-nums text-sky-300">({analysis.uPlusDisplay})</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {quickExamples.map((sym) => (
            <button
              key={sym.id}
              type="button"
              onClick={() => onSelectSymbol(sym)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                activeSymbol.id === sym.id
                  ? 'bg-sky-400/15 border-sky-400/50 text-sky-200'
                  : 'bg-[#111827] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span aria-hidden="true">{sym.glyph}</span>
              <span>{sym.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section 4.1: CSS Usage Interactive Playground */}
      <section aria-labelledby="css-usage-heading" className="space-y-5">
        <div className="space-y-1">
          <h2 id="css-usage-heading" className="text-lg font-semibold text-slate-100">
            01. CSS Usage
          </h2>
          <p className="text-sm text-slate-400">
            Use Unicode in pseudo-elements (<code className="text-sky-300">::before</code> or{' '}
            <code className="text-sky-300">::after</code>). CSS uses the hex code without the{' '}
            <code className="text-amber-300">U+</code> prefix, escaped with a leading backslash.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls & Live Rendered Preview */}
          <div className="lg:col-span-5 bg-[#111827] border border-slate-800/90 rounded-lg p-5 space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="css-selector-input"
                className="block text-xs font-medium text-slate-400"
              >
                CSS Selector
              </label>
              <input
                id="css-selector-input"
                type="text"
                value={selector}
                onChange={(e) => setSelector(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 focus:outline-none focus:border-sky-400/70"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="block text-xs font-medium text-slate-400">Pseudo-element</span>
                <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
                  <button
                    type="button"
                    onClick={() => setPseudo('before')}
                    className={`flex-1 py-1.5 text-xs font-mono rounded transition-colors ${
                      pseudo === 'before'
                        ? 'bg-slate-800 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ::before
                  </button>
                  <button
                    type="button"
                    onClick={() => setPseudo('after')}
                    className={`flex-1 py-1.5 text-xs font-mono rounded transition-colors ${
                      pseudo === 'after'
                        ? 'bg-slate-800 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ::after
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="css-spacing-range" className="font-medium text-slate-400">
                    Spacing
                  </label>
                  <span className="font-mono tabular-nums text-sky-300">{marginPx}px</span>
                </div>
                <input
                  id="css-spacing-range"
                  type="range"
                  min={0}
                  max={24}
                  step={2}
                  value={marginPx}
                  onChange={(e) => setMarginPx(Number(e.target.value))}
                  className="w-full accent-sky-400 mt-2 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="css-preview-text"
                className="block text-xs font-medium text-slate-400"
              >
                Sample Element Text
              </label>
              <input
                id="css-preview-text"
                type="text"
                value={previewLabel}
                onChange={(e) => setPreviewLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 focus:outline-none focus:border-sky-400/70"
              />
            </div>

            {/* Live Visual Preview */}
            <div className="pt-4 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Live rendered preview</span>
                <span className="font-mono">{selector}</span>
              </div>
              <div className="px-4 py-3.5 bg-[#0B0F17] border border-slate-800 rounded-md text-sm text-slate-100 flex items-center">
                {pseudo === 'before' && (
                  <span
                    aria-hidden="true"
                    style={{ marginRight: `${marginPx}px` }}
                    className="inline-block"
                  >
                    {activeSymbol.glyph}
                  </span>
                )}
                <span>{previewLabel || 'Deployment completed'}</span>
                {pseudo === 'after' && (
                  <span
                    aria-hidden="true"
                    style={{ marginLeft: `${marginPx}px` }}
                    className="inline-block"
                  >
                    {activeSymbol.glyph}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Generated CSS Block */}
          <div className="lg:col-span-7 space-y-4">
            <CodeBlock
              code={cssSnippet}
              languageLabel="CSS"
              subtitle={`Escaped hex: ${analysis.cssEscape}`}
              onCopy={onCopy}
            />
            <div className="px-4 py-3 bg-[#111827]/70 border border-slate-800/80 rounded-lg text-xs text-slate-400 leading-relaxed">
              <span className="text-slate-200 font-medium">Syntax note:</span> Strip the{' '}
              <code className="text-amber-300">U+</code> prefix from{' '}
              <code className="text-sky-300">{analysis.uPlusDisplay}</code> and prefix each hex
              segment with a backslash (<code className="text-amber-300">{analysis.cssEscape}</code>
              ).
            </div>
          </div>
        </div>
      </section>

      {/* Section 5.1: Multi-Language Code Matrix */}
      <section
        aria-labelledby="code-matrix-heading"
        className="space-y-5 pt-6 border-t border-slate-800/80"
      >
        <div className="space-y-1">
          <h2 id="code-matrix-heading" className="text-lg font-semibold text-slate-100">
            02. Multi-Language Code Examples
          </h2>
          <p className="text-sm text-slate-400">
            Ready-to-paste escape literals across systems, backend, and web languages. Notice how Go,
            C#, and Python require 8-digit zero-padded <code className="text-amber-300">\U</code>{' '}
            escapes for supplementary-plane symbols above <code className="text-slate-300">U+FFFF</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CodeBlock
            code={analysis.rustSnippet}
            languageLabel="Rust"
            subtitle="Braced scalar \\u{HEX}"
            onCopy={onCopy}
          />
          <CodeBlock
            code={analysis.goSnippet}
            languageLabel="Go"
            subtitle="8-digit \\U hex for > U+FFFF"
            onCopy={onCopy}
          />
          <CodeBlock
            code={analysis.csharpSnippet}
            languageLabel="C#"
            subtitle="UTF-32 \\U or 4-digit \\u"
            onCopy={onCopy}
          />
          <CodeBlock
            code={analysis.jsSnippet}
            languageLabel="JavaScript / TypeScript"
            subtitle={
              analysis.jsSurrogateEscape
                ? `Surrogate: ${analysis.jsSurrogateEscape}`
                : 'ES6 code point escape'
            }
            onCopy={onCopy}
          />
          <CodeBlock
            code={analysis.pythonSnippet}
            languageLabel="Python"
            subtitle="Python 3 Unicode literal"
            onCopy={onCopy}
          />
          <CodeBlock
            code={`${analysis.htmlSnippet}\n<!-- Decimal: ${analysis.htmlDecEntity} -->`}
            languageLabel="HTML"
            subtitle="Numeric character reference"
            onCopy={onCopy}
          />
        </div>
      </section>
    </div>
  );
};
