import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Keyboard } from 'lucide-react';
import { OS_SHORTCUTS, USEFUL_RESOURCES } from '../data/symbols';
import type { SymbolEntry } from '../types/glyph';
import {
  analyzeGlyph,
  containsInspectableSymbol,
  createCustomSymbolEntry,
} from '../utils/unicode';

interface ShortcutsResourcesViewProps {
  activeSymbol: SymbolEntry;
  onInspectCustom: (entry: SymbolEntry) => void;
}

type OsFilter = 'all' | 'windows' | 'macos' | 'linux';

export const ShortcutsResourcesView: React.FC<ShortcutsResourcesViewProps> = ({
  activeSymbol,
  onInspectCustom,
}) => {
  const [osFilter, setOsFilter] = useState<OsFilter>('all');
  const [scratchpad, setScratchpad] = useState('');

  const analysis = useMemo(() => analyzeGlyph(activeSymbol.glyph), [activeSymbol.glyph]);
  const firstHex = analysis.codePoints[0]?.hex ?? '1F984';

  const visibleShortcuts = useMemo(() => {
    if (osFilter === 'all') return OS_SHORTCUTS;
    return OS_SHORTCUTS.filter((s) => s.id === osFilter);
  }, [osFilter]);

  const canInspectScratchpad = containsInspectableSymbol(scratchpad);

  const handleInspectScratchpad = () => {
    if (!canInspectScratchpad) return;
    onInspectCustom(createCustomSymbolEntry(scratchpad));
  };

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-8 space-y-12">
      {/* Section 2.1: Windows & macOS Input */}
      <section aria-labelledby="os-shortcuts-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div className="space-y-1.5">
            <h1 id="os-shortcuts-heading" className="text-2xl font-semibold text-white tracking-tight">
              Windows & macOS Input Shortcuts
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Trigger native operating-system emoji and Unicode character pickers from any IDE,
              terminal, or browser input field.
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-lg w-fit"
            role="tablist"
            aria-label="Filter operating system"
          >
            {(
              [
                { id: 'all', label: 'All OS' },
                { id: 'windows', label: 'Windows' },
                { id: 'macos', label: 'macOS' },
                { id: 'linux', label: 'Linux' },
              ] as { id: OsFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={osFilter === tab.id}
                onClick={() => setOsFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  osFilter === tab.id
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {visibleShortcuts.map((os) => (
            <div
              key={os.id}
              className="bg-[#111827] border border-slate-800/90 rounded-lg p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">{os.platform}</h2>
                    <p className="text-xs text-slate-400">{os.toolName}</p>
                  </div>
                  <span className="text-2xl leading-none" aria-hidden="true">
                    {os.glyph}
                  </span>
                </div>

                <div className="space-y-3">
                  {os.combos.map((combo, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-[#0B0F17] border border-slate-800/90 rounded-md space-y-2"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        {combo.keys.map((keyLabel, kIdx) => (
                          <React.Fragment key={keyLabel}>
                            <kbd className="px-2.5 py-1 text-xs font-mono font-semibold text-slate-100 bg-[#161F30] border border-slate-700 border-b-2 rounded shadow-xs whitespace-nowrap">
                              {keyLabel}
                            </kbd>
                            {kIdx < combo.keys.length - 1 && (
                              <span className="text-xs font-mono text-slate-500">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                      <p className="text-xs text-slate-400">{combo.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed pt-3 border-t border-slate-800/70">
                {os.details}
              </p>
            </div>
          ))}
        </div>

        {/* Interactive Shortcut Test Scratchpad */}
        <div className="bg-[#111827]/70 border border-slate-800/90 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Keyboard className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <span>Try your OS picker right here</span>
          </div>
          <p className="text-xs text-slate-400">
            Focus the input below, press <kbd className="text-slate-200 font-mono">Win + .</kbd> or{' '}
            <kbd className="text-slate-200 font-mono">Cmd + Ctrl + Space</kbd> to insert any symbol,
            then open it directly in the Workbench to generate CSS, Rust, Go, C#, JS, and Python
            escapes.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={scratchpad}
              onChange={(e) => setScratchpad(e.target.value)}
              placeholder="Click here and press Win + . or Cmd + Ctrl + Space..."
              aria-label="Test OS emoji picker scratchpad"
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70"
            />
            <button
              type="button"
              onClick={handleInspectScratchpad}
              disabled={!canInspectScratchpad}
              className="px-4 py-2.5 text-xs font-medium bg-sky-400 text-slate-950 rounded-md hover:bg-sky-300 transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Inspect in Workbench
            </button>
          </div>
        </div>
      </section>

      {/* Section 14: Useful Resources */}
      <section
        aria-labelledby="resources-heading"
        className="space-y-5 pt-4 border-t border-slate-800/80"
      >
        <div className="space-y-1">
          <h2 id="resources-heading" className="text-lg font-semibold text-slate-100">
            Useful External Resources
          </h2>
          <p className="text-sm text-slate-400">
            Authoritative lookup databases for cross-platform rendering checks, code charts, and
            legacy system compatibility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {USEFUL_RESOURCES.map((res) => (
            <div
              key={res.id}
              className="bg-[#111827] border border-slate-800/90 rounded-lg p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white">{res.title}</h3>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                </div>
                <p className="text-xs font-mono text-slate-500 truncate">{res.url}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{res.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-800/70 text-xs">
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
                >
                  <span>Visit site</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                {res.lookupUrlBuilder && res.lookupLabel && (
                  <>
                    <span className="text-slate-700" aria-hidden="true">
                      ·
                    </span>
                    <a
                      href={res.lookupUrlBuilder(activeSymbol.glyph, firstHex)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors whitespace-nowrap"
                    >
                      <span>
                        {res.lookupLabel} ({activeSymbol.glyph})
                      </span>
                    </a>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
