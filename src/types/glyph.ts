export type WorkspaceSection =
  | 'workbench'
  | 'code'
  | 'gitmoji'
  | 'accessibility'
  | 'shortcuts';

export type SymbolCategory =
  | 'all'
  | 'gitmoji'
  | 'status'
  | 'code'
  | 'ui'
  | 'docs'
  | 'pinned';

export type LanguageId =
  | 'css'
  | 'rust'
  | 'go'
  | 'csharp'
  | 'javascript'
  | 'python'
  | 'html';

export interface SymbolEntry {
  id: string;
  glyph: string;
  name: string;
  shortcode: string;
  category: Exclude<SymbolCategory, 'all' | 'pinned'>;
  keywords: string[];
  gitmojiMeaning?: string;
  isCoreGuide?: boolean;
  defaultA11yLabel: string;
  defaultA11yContext: string;
  cssClassSuggestion: string;
}

export interface CodePointDetail {
  codePoint: number;
  hex: string;
  uPlus: string;
  decimal: number;
}

export interface UnicodeAnalysis {
  glyph: string;
  codePoints: CodePointDetail[];
  uPlusDisplay: string;
  cssEscape: string;
  rustEscape: string;
  goEscape: string;
  csharpEscape: string;
  jsEscape: string;
  jsSurrogateEscape: string | null;
  pythonEscape: string;
  htmlHexEntity: string;
  htmlDecEntity: string;
  rustSnippet: string;
  goSnippet: string;
  csharpSnippet: string;
  jsSnippet: string;
  pythonSnippet: string;
  htmlSnippet: string;
}

export interface ResourceLink {
  id: string;
  title: string;
  url: string;
  description: string;
  lookupUrlBuilder?: (glyph: string, firstHex: string) => string;
  lookupLabel?: string;
}
