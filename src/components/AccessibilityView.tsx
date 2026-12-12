import React, { useEffect, useMemo, useState } from 'react';
import { EyeOff, Volume2 } from 'lucide-react';
import type { SymbolEntry } from '../types/glyph';
import {
  buildA11ySnippet,
  buildScreenReaderAnnouncement,
} from '../utils/unicode';
import { CodeBlock } from './CodeBlock';

interface AccessibilityViewProps {
  activeSymbol: SymbolEntry;
  symbols: SymbolEntry[];
  onSelectSymbol: (symbol: SymbolEntry) => void;
  onCopy: (text: string, label: string) => void;
}

export const AccessibilityView: React.FC<AccessibilityViewProps> = ({
  activeSymbol,
  symbols,
  onSelectSymbol,
  onCopy,
}) => {
  const [mode, setMode] = useState<'meaningful' | 'decorative'>('meaningful');
  const [ariaLabel, setAriaLabel] = useState(activeSymbol.defaultA11yLabel);
  const [adjacentText, setAdjacentText] = useState(activeSymbol.defaultA11yContext);

  useEffect(() => {
    setAriaLabel(activeSymbol.defaultA11yLabel);
    setAdjacentText(activeSymbol.defaultA11yContext);
  }, [activeSymbol]);

  const a11yPresets = useMemo(
    () =>
      symbols.filter((s) =>
        ['warning', 'check-mark', 'rocket', 'wheelchair', 'cross-mark'].includes(s.id),
      ),
    [symbols],
  );

  const htmlOutput = useMemo(
    () =>
      buildA11ySnippet(activeSymbol.glyph, {
        mode,
        ariaLabel,
        adjacentText,
        format: 'html',
      }),
    [activeSymbol.glyph, mode, ariaLabel, adjacentText],
  );

  const screenReaderAnnouncement = useMemo(
    () =>
      buildScreenReaderAnnouncement({
        mode,
        ariaLabel,
        adjacentText,
        format: 'html',
      }),
    [mode, ariaLabel, adjacentText],
  );

  const handleLoadGuideExample = () => {
    const warn = symbols.find((s) => s.id === 'warning');
    if (warn) onSelectSymbol(warn);
    setMode('meaningful');
    setAriaLabel('Warning');
    setAdjacentText('Critical Error');
  };

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold text-white tracking-tight">
            Accessibility (A11y) Pattern Builder
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Screen readers may read literal emoji descriptions (e.g., &quot;Rocket emoji&quot;) or
            skip symbols entirely. Choose whether your glyph is decorative or meaningful to generate
            WCAG-compliant markup.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadGuideExample}
          className="px-3.5 py-2 text-xs font-medium bg-[#111827] border border-slate-800 text-slate-200 hover:border-slate-700 hover:text-white rounded-lg transition-colors whitespace-nowrap self-start md:self-auto"
        >
          Load guide example (⚠️ Warning)
        </button>
      </div>

      {/* Interactive Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Configuration Panel */}
        <div className="lg:col-span-5 bg-[#111827] border border-slate-800/90 rounded-lg p-5 space-y-5">
          {/* Quick Symbol Row */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-400">Active Symbol</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {a11yPresets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSymbol(item)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap ${
                    activeSymbol.id === item.id
                      ? 'bg-sky-400/15 border-sky-400/50 text-sky-200'
                      : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span aria-hidden="true">{item.glyph}</span>
                  <span>{item.defaultA11yLabel}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Semantic Mode Toggle */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-400">Semantic Intent</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('meaningful')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'meaningful'
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Meaningful (role=&quot;img&quot;)
              </button>
              <button
                type="button"
                onClick={() => setMode('decorative')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'decorative'
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Decorative (aria-hidden)
              </button>
            </div>
          </div>

          {/* Accessible Label Input */}
          <div className="space-y-2">
            <label
              htmlFor="a11y-aria-label"
              className="block text-xs font-medium text-slate-400"
            >
              Accessible Label (<code className="text-sky-300">aria-label</code>)
            </label>
            <input
              id="a11y-aria-label"
              type="text"
              value={ariaLabel}
              disabled={mode === 'decorative'}
              onChange={(e) => setAriaLabel(e.target.value)}
              placeholder="e.g. Warning"
              className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-sky-400/70 disabled:opacity-45 disabled:cursor-not-allowed"
            />
          </div>

          {/* Adjacent Copy Input */}
          <div className="space-y-2">
            <label
              htmlFor="a11y-adjacent-text"
              className="block text-xs font-medium text-slate-400"
            >
              Adjacent Visible Copy
            </label>
            <input
              id="a11y-adjacent-text"
              type="text"
              value={adjacentText}
              onChange={(e) => setAdjacentText(e.target.value)}
              placeholder="e.g. Critical Error"
              className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-sky-400/70"
            />
          </div>
        </div>

        {/* Live Output & Screen Reader Readout */}
        <div className="lg:col-span-7 space-y-5">
          <CodeBlock
            code={htmlOutput}
            languageLabel="Accessible HTML"
            subtitle={
              mode === 'meaningful'
                ? 'Explicit role="img" with aria-label'
                : 'Hidden from assistive technologies'
            }
            onCopy={onCopy}
          />

          {/* Live Rendered Preview + Screen Reader Simulation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#111827] border border-slate-800/90 rounded-lg space-y-2.5">
              <span className="text-xs font-medium text-slate-400">Visual UI Output</span>
              <div className="px-3.5 py-3 bg-[#0B0F17] border border-slate-800 rounded-md text-sm text-slate-100">
                <span className="mr-1.5" aria-hidden="true">
                  {activeSymbol.glyph}
                </span>
                <span>{adjacentText || '(icon only)'}</span>
              </div>
            </div>

            <div className="p-4 bg-[#111827] border border-slate-800/90 rounded-lg space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                {mode === 'decorative' ? (
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                )}
                <span>Simulated Screen Reader</span>
              </div>
              <div className="px-3.5 py-3 bg-[#0B0F17] border border-slate-800 rounded-md font-mono text-xs text-emerald-300 leading-relaxed">
                {screenReaderAnnouncement}
              </div>
            </div>
          </div>

          {/* Decision Matrix Reference */}
          <div className="border border-slate-800/90 rounded-lg overflow-hidden bg-[#0D131F]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#111827] text-slate-400">
                  <th className="py-2.5 px-4 font-medium">Use Case</th>
                  <th className="py-2.5 px-4 font-medium">Required Attributes</th>
                  <th className="py-2.5 px-4 font-medium">When to Choose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                <tr>
                  <td className="py-3 px-4 font-medium text-white">Decorative</td>
                  <td className="py-3 px-4 font-mono text-amber-300">aria-hidden=&quot;true&quot;</td>
                  <td className="py-3 px-4 text-slate-400">
                    Adjacent text already conveys the full meaning (avoids redundant speech).
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">Meaningful</td>
                  <td className="py-3 px-4 font-mono text-sky-300">
                    role=&quot;img&quot; aria-label=&quot;...&quot;
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    Symbol communicates standalone status, severity, or action not repeated in text.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
