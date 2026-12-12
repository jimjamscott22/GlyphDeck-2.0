import type { CodePointDetail, SymbolEntry, UnicodeAnalysis } from '../types/glyph';

/**
 * Extracts Unicode scalar code points from any glyph or multi-codepoint emoji sequence.
 */
export function extractCodePoints(glyph: string): CodePointDetail[] {
  const chars = Array.from(glyph.trim());
  const details: CodePointDetail[] = [];

  for (const ch of chars) {
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    const rawHex = cp.toString(16).toUpperCase();
    const paddedHex = rawHex.length < 4 ? rawHex.padStart(4, '0') : rawHex;
    details.push({
      codePoint: cp,
      hex: paddedHex,
      uPlus: `U+${paddedHex}`,
      decimal: cp,
    });
  }

  return details;
}

/**
 * Converts a scalar code point to UTF-16 surrogate pair escape for legacy JS/JSON environments.
 */
function toUtf16SurrogateEscape(cp: number): string {
  if (cp <= 0xffff) {
    return `\\u${cp.toString(16).toUpperCase().padStart(4, '0')}`;
  }
  const offset = cp - 0x10000;
  const high = 0xd800 + (offset >> 10);
  const low = 0xdc00 + (offset & 0x3ff);
  return `\\u${high.toString(16).toUpperCase()}\\u${low.toString(16).toUpperCase()}`;
}

/**
 * Computes exact multi-language escapes and ready-to-copy snippets for any glyph.
 */
export function analyzeGlyph(glyph: string): UnicodeAnalysis {
  const safeGlyph = glyph.trim() || '🦄';
  const codePoints = extractCodePoints(safeGlyph);

  const uPlusDisplay = codePoints.map((c) => c.uPlus).join(' ');

  // CSS: backslash + hex without U+ prefix (e.g. \2705 or \1F984)
  const cssEscape = codePoints
    .map((c) => `\\${c.codePoint.toString(16).toUpperCase().padStart(4, '0')}`)
    .join('');

  // Rust: \u{HEX} (no unnecessary leading zeros beyond natural hex length)
  const rustEscape = codePoints
    .map((c) => `\\u{${c.codePoint.toString(16).toUpperCase()}}`)
    .join('');

  // Go: \U0001F984 (8-digit hex for > U+FFFF, or 8-digit / 4-digit \u for BMP)
  const goEscape = codePoints
    .map((c) =>
      c.codePoint > 0xffff
        ? `\\U${c.codePoint.toString(16).toUpperCase().padStart(8, '0')}`
        : `\\u${c.codePoint.toString(16).toUpperCase().padStart(4, '0')}`,
    )
    .join('');

  // C#: \U0001F984 (8-digit hex for supplementary plane, \uXXXX for BMP)
  const csharpEscape = codePoints
    .map((c) =>
      c.codePoint > 0xffff
        ? `\\U${c.codePoint.toString(16).toUpperCase().padStart(8, '0')}`
        : `\\u${c.codePoint.toString(16).toUpperCase().padStart(4, '0')}`,
    )
    .join('');

  // JS/TS: ES6 Unicode code point escape \u{1F984}
  const jsEscape = codePoints
    .map((c) => `\\u{${c.codePoint.toString(16).toUpperCase()}}`)
    .join('');

  const hasSupplementary = codePoints.some((c) => c.codePoint > 0xffff);
  const jsSurrogateEscape = hasSupplementary
    ? codePoints.map((c) => toUtf16SurrogateEscape(c.codePoint)).join('')
    : null;

  // Python: \U0001F984 (8-digit) or \uXXXX (4-digit)
  const pythonEscape = codePoints
    .map((c) =>
      c.codePoint > 0xffff
        ? `\\U${c.codePoint.toString(16).toUpperCase().padStart(8, '0')}`
        : `\\u${c.codePoint.toString(16).toUpperCase().padStart(4, '0')}`,
    )
    .join('');

  const htmlHexEntity = codePoints
    .map((c) => `&#x${c.codePoint.toString(16).toUpperCase()};`)
    .join('');

  const htmlDecEntity = codePoints.map((c) => `&#${c.decimal};`).join('');

  const goCommentSuffix = hasSupplementary ? ' (Uses 8-digit hex)' : '';

  return {
    glyph: safeGlyph,
    codePoints,
    uPlusDisplay,
    cssEscape,
    rustEscape,
    goEscape,
    csharpEscape,
    jsEscape,
    jsSurrogateEscape,
    pythonEscape,
    htmlHexEntity,
    htmlDecEntity,
    rustSnippet: `println!("${rustEscape}"); // ${safeGlyph}`,
    goSnippet: `fmt.Println("${goEscape}") // ${safeGlyph}${goCommentSuffix}`,
    csharpSnippet: `Console.WriteLine("${csharpEscape}"); // ${safeGlyph}`,
    jsSnippet: `console.log("${jsEscape}"); // ${safeGlyph}`,
    pythonSnippet: `print("${pythonEscape}")  # ${safeGlyph}`,
    htmlSnippet: `<span>${htmlHexEntity}</span> <!-- ${safeGlyph} -->`,
  };
}

export interface CssSnippetOptions {
  selector: string;
  pseudo: 'before' | 'after';
  marginPx: number;
}

export function buildCssSnippet(
  analysis: UnicodeAnalysis,
  options: CssSnippetOptions,
): string {
  const cleanSelector = options.selector.trim() || '.status-item';
  const normalizedSelector =
    cleanSelector.startsWith('.') || cleanSelector.startsWith('#')
      ? cleanSelector
      : `.${cleanSelector}`;
  const marginProp = options.pseudo === 'before' ? 'margin-right' : 'margin-left';

  return `/* Content must be escaped with a backslash */
${normalizedSelector}::${options.pseudo} {
  content: "${analysis.cssEscape}"; /* ${analysis.glyph} */
  ${marginProp}: ${options.marginPx}px;
}`;
}

export interface A11ySnippetOptions {
  mode: 'meaningful' | 'decorative';
  ariaLabel: string;
  adjacentText: string;
  format: 'html' | 'jsx';
}

export function buildA11ySnippet(
  glyph: string,
  options: A11ySnippetOptions,
): string {
  const label = options.ariaLabel.trim() || 'Status icon';
  const text = options.adjacentText.trim();

  if (options.mode === 'decorative') {
    const span = `<span aria-hidden="true">${glyph}</span>`;
    return text ? `${span} ${text}` : span;
  }

  const span = `<span role="img" aria-label="${label.replace(/"/g, '&quot;')}">${glyph}</span>`;
  return text ? `${span} ${text}` : span;
}

export function buildScreenReaderAnnouncement(
  options: A11ySnippetOptions,
): string {
  const label = options.ariaLabel.trim() || 'Status icon';
  const text = options.adjacentText.trim();

  if (options.mode === 'decorative') {
    return text
      ? `"${text}" (symbol ignored by screen reader)`
      : '(silent — decorative symbol ignored by screen reader)';
  }

  return text ? `"${label}, image. ${text}"` : `"${label}, image"`;
}

export function buildGitCommitCommand(
  glyph: string,
  shortcode: string,
  message: string,
  scope: string,
  useShortcode: boolean,
): string {
  const prefix = useShortcode ? shortcode : glyph;
  const cleanScope = scope.trim();
  const cleanMsg = message.trim() || 'describe your change';
  const scopedText = cleanScope ? `(${cleanScope}) ${cleanMsg}` : cleanMsg;
  const escaped = scopedText.replace(/"/g, '\\"');
  return `git commit -m "${prefix} ${escaped}"`;
}

/**
 * Creates a synthetic SymbolEntry when a developer pastes any arbitrary Unicode glyph.
 */
export function createCustomSymbolEntry(rawInput: string): SymbolEntry {
  const trimmed = rawInput.trim();
  // Take the first grapheme cluster if Intl.Segmenter is available, otherwise first 2 code points
  let glyph = trimmed;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
    const segments = Array.from(segmenter.segment(trimmed));
    if (segments.length > 0) {
      glyph = segments[0].segment;
    }
  } else {
    glyph = Array.from(trimmed).slice(0, 2).join('');
  }

  const analysis = analyzeGlyph(glyph);
  return {
    id: `custom-${analysis.uPlusDisplay.replace(/\s+/g, '-')}`,
    glyph,
    name: `Custom Symbol (${analysis.uPlusDisplay})`,
    shortcode: ':custom:',
    category: 'code',
    keywords: ['custom', 'pasted', analysis.uPlusDisplay.toLowerCase()],
    defaultA11yLabel: 'Custom symbol',
    defaultA11yContext: 'Custom status message',
    cssClassSuggestion: '.custom-symbol',
  };
}

/**
 * Detects whether a search input contains a non-ASCII Unicode symbol / emoji
 * suitable for immediate live inspection.
 */
export function containsInspectableSymbol(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  // Contains any character outside standard printable ASCII (0x20 - 0x7E)
  return Array.from(trimmed).some((ch) => (ch.codePointAt(0) ?? 0) > 0x7e);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
