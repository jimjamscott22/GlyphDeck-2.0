import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, Terminal } from 'lucide-react';
import type { SymbolEntry } from '../types/glyph';
import { buildGitCommitCommand } from '../utils/unicode';
import { CodeBlock } from './CodeBlock';

interface GitmojiViewProps {
  symbols: SymbolEntry[];
  activeSymbol: SymbolEntry;
  onSelectSymbol: (symbol: SymbolEntry) => void;
  onCopy: (text: string, label: string) => void;
}

export const GitmojiView: React.FC<GitmojiViewProps> = ({
  symbols,
  activeSymbol,
  onSelectSymbol,
  onCopy,
}) => {
  const gitmojis = useMemo(
    () => symbols.filter((s) => Boolean(s.gitmojiMeaning)),
    [symbols],
  );

  const coreGuideGitmojis = useMemo(
    () => gitmojis.filter((s) => ['sparkles', 'bug', 'memo', 'recycle'].includes(s.id)),
    [gitmojis],
  );

  const currentGitmoji = useMemo(() => {
    if (activeSymbol.gitmojiMeaning) return activeSymbol;
    return coreGuideGitmojis[0] ?? gitmojis[0];
  }, [activeSymbol, coreGuideGitmojis, gitmojis]);

  const [scope, setScope] = useState('');
  const [commitMessage, setCommitMessage] = useState(
    currentGitmoji?.gitmojiMeaning?.toLowerCase() ?? 'add cross-platform shortcut guide',
  );
  const [useShortcode, setUseShortcode] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredGitmojis = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return gitmojis;
    return gitmojis.filter(
      (g) =>
        g.glyph.includes(filterText.trim()) ||
        g.shortcode.toLowerCase().includes(q) ||
        (g.gitmojiMeaning?.toLowerCase().includes(q) ?? false) ||
        g.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [gitmojis, filterText]);

  const commitCommand = useMemo(
    () =>
      buildGitCommitCommand(
        currentGitmoji.glyph,
        currentGitmoji.shortcode,
        commitMessage,
        scope,
        useShortcode,
      ),
    [currentGitmoji, commitMessage, scope, useShortcode],
  );

  const handleChooseGitmoji = (entry: SymbolEntry) => {
    onSelectSymbol(entry);
    if (entry.gitmojiMeaning) {
      setCommitMessage(entry.gitmojiMeaning);
    }
  };

  const handleInlineCopy = (id: string, value: string, label: string) => {
    onCopy(value, label);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1400);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-8 space-y-10">
      {/* Page Header */}
      <div className="space-y-1.5 pb-6 border-b border-slate-800/80">
        <h1 className="text-2xl font-semibold text-white tracking-tight">
          Git & Commits (Gitmoji)
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Using emojis in git commits helps categorize repository history visually. Pick a Gitmoji,
          compose your commit line, and copy the raw emoji, colon shortcode, or complete command.
        </p>
      </div>

      {/* Live Commit Composer */}
      <section aria-labelledby="composer-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 id="composer-heading" className="text-base font-semibold text-slate-100">
            01. Commit Line Composer
          </h2>
          <div className="flex items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setUseShortcode(false)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                !useShortcode
                  ? 'bg-slate-800 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Unicode ({currentGitmoji.glyph})
            </button>
            <button
              type="button"
              onClick={() => setUseShortcode(true)}
              className={`px-3 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                useShortcode
                  ? 'bg-slate-800 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {currentGitmoji.shortcode}
            </button>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800/90 rounded-lg p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3 space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">Active prefix</span>
              <div className="flex items-center gap-2.5 px-3 py-2 bg-[#0B0F17] border border-slate-800 rounded-md">
                <span className="text-xl leading-none" aria-hidden="true">
                  {currentGitmoji.glyph}
                </span>
                <span className="font-mono text-xs text-amber-300 truncate">
                  {currentGitmoji.shortcode}
                </span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="git-scope" className="block text-xs font-medium text-slate-400">
                Scope (optional)
              </label>
              <input
                id="git-scope"
                type="text"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                placeholder="e.g. auth, ui, api"
                className="w-full px-3 py-2 text-sm font-mono bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-sky-400/70"
              />
            </div>

            <div className="md:col-span-6 space-y-1.5">
              <label htmlFor="git-message" className="block text-xs font-medium text-slate-400">
                Commit summary
              </label>
              <input
                id="git-message"
                type="text"
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder="Describe what changed..."
                className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-sky-400/70"
              />
            </div>
          </div>

          <CodeBlock
            code={commitCommand}
            languageLabel="Git CLI"
            subtitle={currentGitmoji.gitmojiMeaning}
            onCopy={onCopy}
          />
        </div>
      </section>

      {/* Core Guide Essentials */}
      <section aria-labelledby="core-gitmoji-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="core-gitmoji-heading" className="text-base font-semibold text-slate-100">
            02. Essential Four from the Guide
          </h2>
          <span className="text-xs text-slate-500">Click any item to load into composer</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {coreGuideGitmojis.map((item) => {
            const isSelected = currentGitmoji.id === item.id;
            return (
              <div
                key={item.id}
                className={`p-4 rounded-lg border transition-colors ${
                  isSelected
                    ? 'bg-[#161F30] border-sky-400/60'
                    : 'bg-[#111827] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => handleChooseGitmoji(item)}
                    className="text-3xl leading-none focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                    aria-label={`Use ${item.gitmojiMeaning} in composer`}
                  >
                    {item.glyph}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleInlineCopy(`core-${item.id}`, item.glyph, item.gitmojiMeaning || item.name)
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700 rounded transition-colors whitespace-nowrap"
                  >
                    {copiedId === `core-${item.id}` ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleChooseGitmoji(item)}
                  className="text-left w-full space-y-1 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                >
                  <p className="text-sm font-semibold text-white">{item.gitmojiMeaning}</p>
                  <p className="text-xs font-mono text-amber-300">{item.shortcode}</p>
                </button>
              </div>
            );
          })}
        </div>

        {/* VS Code Pro Tip */}
        <div className="flex items-start gap-3.5 p-4 bg-[#111827]/80 border border-slate-800/90 rounded-lg">
          <Terminal className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <span className="font-semibold text-white">VS Code Pro Tip:</span> If you use VS Code,
            install the <span className="font-mono text-sky-300">&quot;Gitmoji&quot;</span>{' '}
            extension to search and insert these directly into your Source Control commit messages.
          </div>
        </div>
      </section>

      {/* Full Searchable Gitmoji Directory Table */}
      <section aria-labelledby="gitmoji-directory-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 id="gitmoji-directory-heading" className="text-base font-semibold text-slate-100">
              03. Full Developer Gitmoji Reference
            </h2>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {filteredGitmojis.length} entries
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter gitmojis..."
              aria-label="Filter Gitmoji directory"
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#111827] border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70"
            />
          </div>
        </div>

        <div className="border border-slate-800/90 rounded-lg overflow-hidden bg-[#0D131F]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#111827] text-xs font-medium text-slate-400">
                  <th className="py-2.5 px-4 w-16">Glyph</th>
                  <th className="py-2.5 px-4">Shortcode</th>
                  <th className="py-2.5 px-4">Commit Purpose</th>
                  <th className="py-2.5 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {filteredGitmojis.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-xs text-slate-500">
                      No Gitmojis match &quot;{filterText}&quot;.{' '}
                      <button
                        type="button"
                        onClick={() => setFilterText('')}
                        className="text-sky-400 hover:text-sky-300 underline ml-1"
                      >
                        Clear filter
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredGitmojis.map((item) => {
                    const isSelected = currentGitmoji.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-sky-400/10' : 'hover:bg-[#111827]/90'
                        }`}
                      >
                        <td className="py-2.5 px-4 text-xl leading-none">{item.glyph}</td>
                        <td className="py-2.5 px-4 font-mono text-xs text-amber-300 whitespace-nowrap">
                          {item.shortcode}
                        </td>
                        <td className="py-2.5 px-4 text-slate-200 text-xs sm:text-sm">
                          {item.gitmojiMeaning}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleChooseGitmoji(item)}
                              className="px-2.5 py-1 text-xs font-medium text-sky-300 hover:text-sky-200 hover:bg-sky-400/10 rounded transition-colors whitespace-nowrap"
                            >
                              Compose
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleInlineCopy(`emoji-${item.id}`, item.glyph, 'Gitmoji')
                              }
                              className="px-2.5 py-1 text-xs text-slate-300 bg-slate-800/80 hover:bg-slate-700 rounded transition-colors whitespace-nowrap"
                            >
                              {copiedId === `emoji-${item.id}` ? 'Copied' : 'Emoji'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleInlineCopy(`code-${item.id}`, item.shortcode, 'Shortcode')
                              }
                              className="px-2.5 py-1 text-xs font-mono text-slate-300 bg-slate-800/80 hover:bg-slate-700 rounded transition-colors whitespace-nowrap"
                            >
                              {copiedId === `code-${item.id}` ? 'Copied' : ':code:'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
