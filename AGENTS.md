# Prototype Starter Guide (`AGENTS.md`)

This repository is a static, zero-build-step starter for a **single** interactive design prototype. Cloudflare Workers Assets (`wrangler.jsonc`) serve the repo root as-is, and `watch.js` serves the same files locally with live reload. The homepage is `index.html` at `/`.

## Default UI Template & Component Library (`components/interface/`)

When building or restyling the prototype, **look in `components/interface/` first** and reuse the shared Icon Factory workbench UI rather than inventing one-off controls or styles:

- **`styles/color.css`** — Semantic color tokens (light theme default + `[data-theme="dark"]` and `prefers-color-scheme`). `html`/`body` use opaque `--background-canvas` (`#f6f6f6` / `#1d1d1d`) so iOS 26 Safari bars match the page; keep `theme-color` in sync for iOS 15–18.
- **`styles/typography.css`** — Font family variables (`--font-sans` defaults to `Manrope`; override `--font-sans` in the prototype's own CSS if a different typeface is requested), size/metric tokens (`--body-sm/md/lg-size`, `--label-xs/sm/md/lg-size`), and the responsive typography scale (`.display`, `h1`–`h6` / `.h1`–`.h6`, `.body-sm`/`.body-md`/`.body-lg`, `.label-xs`/`.label-sm`/`.label-md`/`.label-lg`).
- **`components/interface/components.css`** — Default stylesheet that `@import`s `color.css` and `typography.css`, includes global base/reset rules (`user-select: none` on page, `user-select: text` on inputs/textareas, scrollbar styling, motion tokens), and defines the full workbench layout shell and interface component styles:
  - **Layout**: `.app-shell` (mobile stacked, desktop side-by-side `p: 8px`, `gap: 8px`, `height: 100dvh`), `.stage-area`, `.stage-card` (`border-radius: 20px`), `.stage-toolbar-wrap` / `.stage-toolbar` (floating `16px` pill), `.toolbar-divider`, `.export-popover` / `.popover-item`, `.sidebar` (`border-radius: 20px`, `max-width: 316px` / `360px`), `.panel-tabs` / `.panel-tab` / `.panel-tab-count` / `.panel-tab-indicator`, `.sidebar-body`, `.tab-pane`.
  - **Grids**: `.if-grid-1`, `.if-grid-2`, `.if-grid-3` (`gap: 6px`).
  - **Buttons**: `.if-btn` + `.if-btn-primary` | `.if-btn-secondary` | `.if-btn-plain` | `.if-btn-danger`, `.if-btn-sm`, `.if-btn-full`, `.is-active`, and `.if-btn-double` (split primary action + chevron menu).
  - **Text**: `.if-text-input-wrap` / `.if-text-input` for a compact labeled text field.
- **`components/interface/components.js`** — Exposes `window.IF` with vanilla JS factories matching the Icon Factory redesign:
  - `IF.initTabs(tabsContainer, panesMap, initialTab)` — Sliding bottom-pill tab bar.
  - `IF.initSection(sectionEl, defaultOpen)` / `IF.createSection({ title, badge, defaultOpen, showTitle })` — Collapsible `SectionContainer` (`grid-template-rows` accordion).
  - `IF.createInput({ title, value, min, max, step, onInput, onChange })` — Compact `22px` numeric `<input>` inside a `<label>` with brand focus ring, select-on-focus, Enter/blur commit, Escape revert.
  - `IF.createSlider({ title, value, min, max, step, format, onInput, onChange })` — Fill-track slider with `grab`/`grabbing` cursor, rubber-band stretch past edges, keyboard arrows, and double-click inline numeric editing.
  - `IF.createSelect({ title, checked, optionA, optionB, onChange })` — Animated sliding `Off` / `On` pill switch.
  - `IF.createDropdown({ title, value, options, onChange })` — Portaled listbox (`document.body`, `position: fixed`) with viewport-aware upward/downward flip, `resize`/`scroll` tracking, and top/bottom scroll-fade masks.
  - `IF.createSwap({ title, value, onInput, onChange })` — Editable hex color readout + color picker swatch.
  - `IF.ICONS` — Standard `14×14` stroke SVG icons (`grid`, `crosshair`, `frame`, `copy`, `download`, `check`, `plus`, `close`, `reset`, `shuffle`, `chevronUp`, `chevronDown`, `undo`, `redo`).
- **`index.html`** — The live starter workbench. It already wires the stage preview, floating toolbar, export popover, toast, and a three-tab sidebar.
- **`app.js`** — Starter behavior: live preview state, undo/redo history, layout switching, presets, layers, copy/export, and toast feedback.
- **`style.css`** — Prototype-only styles layered on top of the shared kit, including the preview artboard, segmented buttons, preset cards, layer rows, and toast.
- **`components/interface/template.html`** — Copy of the starter skeleton. Its stylesheet and script paths are relative to `components/interface/`; the root `index.html` is the file to edit.

### Reference Implementation

Start from the root `index.html`, `app.js`, and `style.css`. Keep shared tokens, layout, and controls in `components/interface/`, and put prototype-specific markup, canvas code, and CSS in the root files.

The starter is a compact reference for patterns used by earlier workbench tools:

- **Toolbar**: grid toggle, undo/redo with `Ctrl/⌘ Z`, shuffle/cycle, and an `.if-btn-double` Export action whose caret opens `.export-popover`. Copy and download actions show a stage toast.
- **Controls tab**: several collapsible `IF.createSection` groups. Use section badges, `.if-grid-2` metric pairs, sliders, compact numeric inputs, pill switches, dropdowns, color swaps, a text field, and segmented button rows.
- **Layouts tab**: preset cards that switch the stage between Card, Split, and Stack compositions.
- **Layers tab**: a counted layer list. Selecting a row highlights the matching preview block; the visibility button hides or shows it.
- **Stage**: controls write CSS variables and `data-*` attributes on `#preview`, so layout, spacing, color, grid, and labels update live.

## Building the Prototype

1. Edit `index.html`, `app.js`, and `style.css`. Add extra scripts or assets next to them as needed.
2. Link the shared UI kit with root-relative paths (`components.css` automatically imports `color.css` and `typography.css`):
   ```html
   <link rel="stylesheet" href="components/interface/components.css" />
   <link rel="stylesheet" href="style.css" />
   <script src="components/interface/components.js"></script>
   <script src="app.js"></script>
   ```
3. Run `npm run watch` (or `npm run dev`) and open `http://localhost:5501/`. The server serves the repo root and reloads the browser when files change.
4. Do not add a bundler or build step — files in this repo are served statically as-is.
5. Keep this a single-tool repo: one prototype at `/`, with shared UI in `components/interface/` and tokens in `styles/`.
