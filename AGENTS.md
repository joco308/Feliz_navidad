# AGENTS.md

Static, dependency-free single-page site (a Spanish Christmas letter). No package manager, build step, generated files, tests, lint config, or CI.

## Commands / verification
- No test, build, or lint commands. Preview with `python3 -m http.server` from the repo root (or open `index.html` directly) and verify behavior manually in a browser; no JS runtime/browser is assumed present in the dev environment.

## Structure
- `index.html` — both screens (`#introScreen`, `#letterScreen`), canvas background, music toggle; loads `styles.css` and deferred `main.js`.
- `styles.css` — all styling, responsive breakpoints (860/480/360px, landscape short viewport), reduced-motion rules.
- `main.js` — all behavior inside one IIFE; no modules or globals.
- `fotos/foto1.jpg`–`foto4.jpg`, `musica/navidad.mp3` — assets with hard-coded paths.

## Content and behavior quirks
- All user-facing text and comments are in Spanish; keep new copy in Spanish.
- Editable content lives in `main.js` arrays: `photos` (src/alt/caption) and `segments` (letter paragraphs; `isClosing` styles the final paragraph). Thumbnails are generated from `photos`.
- The photo gallery is independent of letter typing and starts at the first photo. Once the letter opens it auto-advances (5.2s, or 6s with reduced motion); controls include prev/next buttons, numbered thumbnails, touch swipe, arrow keys, and a click/expand lightbox. Keep the thumbnails, counter, caption, and lightbox in sync when changing photo logic.
- On mobile (≤860px) the letter screen is a full-height flex layout: the photo gallery stays fixed at the top while `#letterText` scrolls internally below it, so photos remain visible while typing; the layout fits 100svh without page scroll. `#letterProgress`/`#letterStep` show reading progress.
- Missing photo shows `#photoFallback`. A missing/unplayable audio file disables `#musicToggle`; browser-blocked autoplay does not. Preserve these graceful-fallback paths when changing assets or media code.
- Music tries to autoplay on load; if the browser blocks autoplay, `#musicHint` appears and the first user gesture (`pointerdown`/`keydown`/`touchstart`/`click`) resumes playback. Do not disable the toggle on `NotAllowedError`; only real load/format errors should disable it.
- `prefers-reduced-motion` short-circuits typing and canvas animation: full letter is rendered immediately via `readAllNow()` and background draws a single frame. Keep both paths consistent.
