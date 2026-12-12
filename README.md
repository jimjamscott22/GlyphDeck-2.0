<p align="center">
  <img src="public/favicon.svg" alt="GlyphDeck Icon" width="64" height="64" />
</p>

<h1 align="center">GlyphDeck</h1>

<p align="center">
  <strong>Cross-Platform Developer Unicode, CSS, Multi-Language Escape, Gitmoji &amp; Accessibility Workbench</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-38BDF8?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5+-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
</p>

<p align="center">
  <img
    src="src/assets/images/glyphdeck_workbench_screenshot_1797045223199.jpg"
    alt="GlyphDeck Dark IDE Workbench Screenshot"
    width="840"
  />
</p>

---

## Overview

**GlyphDeck** turns cross-platform Unicode, Gitmoji, and inclusive symbol best practices into a fast, keyboard-first dark IDE console. Instead of manually converting code points or looking up escape rules across languages, select any curated developer symbol—or paste any arbitrary emoji/Unicode character into the live inspector—to immediately generate syntax-highlighted, copy-ready snippets for **CSS**, **Rust**, **Go**, **C#**, **JavaScript/TypeScript**, **Python**, **HTML**, **Gitmoji**, and **WCAG-compliant ARIA markup**.

---

## Key Features

### 1. Interactive Workbench & Custom Character Inspector
- **~60 Curated Developer Symbols** organized by `Gitmoji`, `Status`, `Code`, `UI & Keys`, `Docs`, and `Pinned`.
- **Paste-to-Inspect Engine**: Paste any emoji or Unicode glyph into the search bar to dynamically compute scalar code points, decimal values, UTF-16 surrogate pairs, and multi-language escapes on the fly.
- **One-Click Copy Tokens**: Instant copy tiles for raw glyph, `U+XXXX`, CSS escaped hex, HTML hex entity, and `:shortcode:` with visual confirmation toasts.
- **Persistent Pins & History**: Pinned favorites, recent copies (last 10), and your preferred code tab automatically persist in `localStorage`.

### 2. CSS Pseudo-Element Playground & 6-Language Code Matrix
- **Interactive CSS Builder**: Customize the selector (e.g., `.success-message`), toggle `::before` / `::after`, adjust spacing (`0px–24px`), preview the live rendered element, and copy backslash-escaped hex syntax (`content: "\2705";`).
- **Multi-Language Escape Generator**: Accurate escape literals computed from scalar code points across:
  - **Rust**: `println!("\u{1F984}");`
  - **Go**: `fmt.Println("\U0001F984")` *(8-digit zero-padded `\U` for supplementary planes)*
  - **C#**: `Console.WriteLine("\U0001F984");`
  - **JavaScript / TypeScript**: `console.log("\u{1F984}");` *(plus UTF-16 surrogate pair readout)*
  - **Python**: `print("\U0001F984")`
  - **HTML**: `&#x1F984;` and decimal `&#129412;`

### 3. Git & Commits (Gitmoji) Composer
- **Essential Core & Full Directory**: Quick-select cards for the core commit types (`✨ :sparkles:`, `🐛 :bug:`, `📝 :memo:`, `♻️ :recycle:`) plus a searchable developer Gitmoji table.
- **Live Commit Line Builder**: Combine any Gitmoji, optional scope (`auth`, `ui`, `api`), and commit message; toggle between raw Unicode emoji and `:shortcode:` format; copy the complete `git commit -m "..."` command.
- **VS Code Workflow Tip**: Built-in reminder for the **Gitmoji** VS Code extension.

### 4. Accessibility (A11y) Pattern Builder
- **Decorative vs. Meaningful Modes**: Switch seamlessly between `aria-hidden="true"` (decorative glyphs paired with descriptive text) and `<span role="img" aria-label="...">` (meaningful standalone symbols).
- **Simulated Screen-Reader Output**: Preview how assistive technology announces your markup before copying it into production.

### 5. Cross-Platform OS Shortcuts & External Resources
- **OS Keycap Reference**: Native picker shortcuts for **Windows** (`Win + .` / `Win + ;`), **macOS** (`Cmd + Ctrl + Space`), and **Linux** (`Ctrl + Shift + U`).
- **Interactive Picker Scratchpad**: Test your system picker directly inside the app and send any inserted glyph straight to the Workbench.
- **External Lookups**: Direct links to **Emojipedia**, **Unicode-Table (SYMBL)**, and **Can I Emoji?**, including dynamic deep links for the currently active symbol.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `/` | Jump to Workbench and focus the symbol search / paste inspector |
| `Esc` | Clear the active search query or close the mobile navigation drawer |

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js** `v20+` (LTS recommended)
- **npm** `v10+` (bundled with Node.js)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Development Server

```bash
npm run dev
```

The application starts on **[http://localhost:3000](http://localhost:3000)** (`--port=3000 --host=0.0.0.0`).

### 3. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the local Vite development server on port `3000` |
| `npm run build` | Bundles the production build into `dist/` |
| `npm run preview` | Serves the compiled production build locally for verification |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build output artifacts (`dist/`) |

---

## Project Structure

```text
.
├── public/
│   └── favicon.svg                     # Custom GlyphDeck SVG icon & favicon
├── src/
│   ├── assets/images/                  # Visual assets (including README screenshot)
│   ├── components/
│   │   ├── AccessibilityView.tsx       # Decorative vs. Meaningful A11y builder & SR preview
│   │   ├── CodeBlock.tsx               # Syntax-highlighted code block with one-click copy
│   │   ├── CodeMatrixView.tsx          # Interactive CSS playground & 6-language escape grid
│   │   ├── GitmojiView.tsx             # Live Gitmoji commit composer & searchable table
│   │   ├── ShortcutsResourcesView.tsx  # Windows/macOS/Linux shortcuts, scratchpad & links
│   │   ├── SymbolCatalog.tsx           # Searchable symbol catalog & custom paste inspector
│   │   └── WorkbenchView.tsx           # Split-pane all-in-one developer workbench
│   ├── data/
│   │   └── symbols.ts                  # ~60 curated dev symbols, OS shortcuts & resources
│   ├── types/
│   │   └── glyph.ts                    # Domain TypeScript interfaces
│   ├── utils/
│   │   └── unicode.ts                  # Algorithmic code-point analyzer & snippet builders
│   ├── App.tsx                         # Main IDE shell, sidebar, top bar & localStorage sync
│   ├── index.css                       # Tailwind CSS v4 theme tokens & dark IDE styling
│   └── main.tsx                        # React application entry point
├── index.html                          # HTML shell, Google Fonts & favicon metadata
├── package.json                        # Scripts and dependencies
├── tsconfig.json                       # TypeScript configuration
└── vite.config.ts                      # Vite + Tailwind CSS v4 configuration
```

---

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (`Plus Jakarta Sans`, `DM Sans`, and `JetBrains Mono` tabular figures)
- **Icons**: `lucide-react` + custom SVG favicon
- **Persistence**: Client-side `localStorage` (zero backend setup required)
