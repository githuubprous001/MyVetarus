# UI/UX Redesign — V6.2

## Design direction

**Midnight Aurora** is a dark-first, Persian RTL design system inspired by the approved visual references: deep midnight navy surfaces, restrained violet and cyan glows, translucent layered cards, rounded geometry, and a clear hierarchy between content, actions, and progress. The light theme remains available.

## What changed

- Rebuilt the home dashboard around a visual hero, real progress metrics, a single primary continuation action, contextual review queue, six task-oriented shortcuts, daily goal, and recent lessons.
- Added a locally bundled horse illustration and generated matching 192/512 PWA icons.
- Unified the visual language for lesson navigation, fact cards, term flashcards, quiz setup and execution, results, progress cards, charts, settings, drawers, sheets, toasts, and the AI panel.
- Replaced the Chart.js line-chart use with an accessible, responsive inline SVG renderer. This removes one runtime dependency and keeps the progress charts available offline.
- Refined mobile spacing, safe-area handling, bottom navigation, touch states, hover states, focus-visible styles, and reduced-motion behavior.
- Preserved the V6.1 content model, IndexedDB schema, spaced-repetition logic, backup/restore, AI client, Worker API, and course files.

## Data and interaction rules

- Dashboard metrics are sourced from the existing local learning database; no sample performance figures are hard-coded.
- Shortcuts route into existing application flows. When a lesson has not yet been selected, the user is guided to the course list instead of landing on an empty study or quiz screen.
- The main continuation button resumes the last lesson when one exists; otherwise it opens course selection.
- Bottom navigation and page-level actions continue to use the existing router and state transitions.

## Responsive behavior

- Mobile: single-column content, 3-column shortcut grid, safe-area-aware floating navigation, compact cards, and reduced visual density.
- Tablet/desktop: wider content measure, persistent desktop drawer, larger hero and more generous card spacing.
- Reduced-motion preference is respected.

## Build and verification

Run from the project root:

```bash
node --check app.js
node scripts/build-precache.mjs
make lint
make test
make e2e
```

The JavaScript syntax checks, content lint, and unit/integration test suite were run for this delivery. The browser E2E suite could not be completed in the build environment because its Chromium executable was not installed in the Playwright cache; the installed system browser was blocked from navigating to the local test server by the container's browser policy.

## Important: dependency omission inherited from the supplied V6.1 ZIP

The uploaded V6.1 archive does **not** contain `vendor/dexie.min.js` (required for IndexedDB and app startup) or `vendor/xlsx.full.min.js` (optional Excel export). The visual redesign does not replace Dexie with an unsafe storage shim. The app now displays a clear dependency notice instead of remaining on a blank boot screen when Dexie is missing. Add the project's approved Dexie UMD build at `vendor/dexie.min.js` before deploying. Excel export additionally requires `vendor/xlsx.full.min.js`; JSON backup/restore remains independent of it.

Chart.js is no longer required.
