import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  languageLabel: string;
  subtitle?: string;
  onCopy: (text: string, label: string) => void;
  compact?: boolean;
}

interface Token {
  type: 'comment' | 'escape' | 'string' | 'keyword' | 'tag' | 'plain';
  value: string;
}

const TOKEN_REGEX =
  /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<=^|\s)\/\/.*$|(?<=^|\s)#\s.*$|\\[uU]\{[0-9A-Fa-f]+\}|\\U[0-9A-Fa-f]{8}|\\u[0-9A-Fa-f]{4}|\\[0-9A-Fa-f]{4,6}|&#x?[0-9A-Fa-f]+;|"(?:[^"\\]|\\.)*"|\b(?:println!|fmt\.Println|Console\.WriteLine|console\.log|print|content|margin-right|margin-left|aria-hidden|aria-label|role|git|commit)\b|<\/?[a-zA-Z0-9-]+>?)/gm;

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', value: line.slice(lastIndex, match.index) });
    }
    const raw = match[0];

    if (
      raw.startsWith('/*') ||
      raw.startsWith('//') ||
      raw.startsWith('# ') ||
      raw.startsWith('<!--')
    ) {
      tokens.push({ type: 'comment', value: raw });
    } else if (raw.startsWith('"') && raw.endsWith('"')) {
      // Split inner escapes out of string literals so Unicode escapes pop in amber
      const innerParts = raw.split(
        /(\\[uU]\{[0-9A-Fa-f]+\}|\\U[0-9A-Fa-f]{8}|\\u[0-9A-Fa-f]{4}|\\[0-9A-Fa-f]{4,6})/g,
      );
      for (const part of innerParts) {
        if (!part) continue;
        if (part.startsWith('\\')) {
          tokens.push({ type: 'escape', value: part });
        } else {
          tokens.push({ type: 'string', value: part });
        }
      }
    } else if (raw.startsWith('\\') || raw.startsWith('&#')) {
      tokens.push({ type: 'escape', value: raw });
    } else if (raw.startsWith('<')) {
      tokens.push({ type: 'tag', value: raw });
    } else {
      tokens.push({ type: 'keyword', value: raw });
    }

    lastIndex = match.index + raw.length;
    if (match.index === TOKEN_REGEX.lastIndex) {
      TOKEN_REGEX.lastIndex++;
    }
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', value: line.slice(lastIndex) });
  }

  return tokens;
}

function tokenClassName(type: Token['type']): string {
  switch (type) {
    case 'comment':
      return 'text-slate-500';
    case 'escape':
      return 'text-amber-300 font-medium';
    case 'string':
      return 'text-emerald-300';
    case 'keyword':
      return 'text-violet-300';
    case 'tag':
      return 'text-sky-300';
    default:
      return 'text-slate-200';
  }
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  languageLabel,
  subtitle,
  onCopy,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy(code, languageLabel);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const lines = code.split('\n');

  return (
    <div className="border border-slate-800/90 bg-[#0D131F] rounded-lg overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-800/80 bg-[#111827]/70">
        <div className="flex items-center gap-2 text-xs min-w-0">
          <span className="font-mono font-medium text-slate-200 whitespace-nowrap shrink-0">
            {languageLabel}
          </span>
          {subtitle && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400 truncate">{subtitle}</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${languageLabel} snippet`}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
            copied
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 hover:text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre
        className={`overflow-x-auto font-mono tabular-nums text-[13px] leading-relaxed ${
          compact ? 'px-4 py-3' : 'px-4 py-3.5'
        }`}
      >
        <code>
          {lines.map((line, lineIndex) => {
            const tokens = tokenizeLine(line);
            return (
              <div key={lineIndex} className="min-h-[1.35rem]">
                {tokens.length === 0 ? (
                  '\u00A0'
                ) : (
                  tokens.map((tok, tokIndex) => (
                    <span key={tokIndex} className={tokenClassName(tok.type)}>
                      {tok.value}
                    </span>
                  ))
                )}
              </div>
            );
          })}
        </code>
      </pre>
    </div>
  );
};
