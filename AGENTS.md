# Fabric (`AGENTS.md`)

Fabric is a static, zero-build-step 3D cloth and fabric studio. Cloudflare Workers Assets (`wrangler.jsonc`) serve the repo root as-is, and `watch.js` serves the same files locally with live reload. The homepage is `index.html` at `/`.

## Layout

- **`index.html`** — Fabric workbench markup, theme sync, and import map for vendored Three.js.
- **`app.js`** — Sidebar controls, upload/paste/drop, undo/redo, and export actions.
- **`js/cloth.js`** — Three.js renderer, original Meji Breeze wave math, pinning, cursor wind, PNG and loop export.
- **`js/artwork.js`** — Surface presets. The default Meji Meji cloth uses `assets/meji-meji-browser.png`; other surfaces are drawn on a high-res Canvas2D with alpha-masked rounded corners.
- **`assets/meji-meji-browser.png`** — Original 2400×1500 Meji Meji browser artwork used by the default cloth.
- **`js/weave.js`** — Procedural weave maps for bump and diffuse shading.
- **`style.css`** — Fabric-only styles layered on the shared workbench kit.
- **`components/interface/`** — Shared Icon Factory workbench UI.
- **`styles/color.css`** and **`styles/typography.css`** — Semantic color tokens and the type scale.
- **`vendor/three.module.js`** — Local Three.js build so Cloudflare static assets never depend on a CDN path.
- **`watch.js`** — Local static server with live reload (`npm run watch` or `npm run dev`).

## Working on Fabric

1. Edit `index.html`, `app.js`, `style.css`, and the files in `js/`. Keep shared tokens, layout, and controls in `components/interface/`.
2. Link the shared UI kit with root-relative paths (`components.css` automatically imports `styles/color.css` and `styles/typography.css`).
3. Run `npm run watch` and open `http://localhost:5501/`.
4. Do not add a bundler. Three.js is imported from `vendor/three.module.js` through the import map in `index.html`.
5. Keep this a single-tool repo: one studio at `/`.
