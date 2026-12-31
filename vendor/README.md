# Optional / required browser libraries

Since V6.5.4.53 `dexie.min.js` (official `dexie@3.2.7`, Apache-2.0) ships with the project and must be part of every release; `make build` fails without it. This project does not substitute a localStorage test shim for production storage.

- **Required for startup and offline database access (Dexie 3.2.7):**
  ```
  node scripts/fetch-vendor.mjs      # or: make vendor   (downloads from the npm registry, verifies sha512 integrity)
  make build                         # so vendor/dexie.min.js lands in the service-worker precache list
  ```
  Manual alternative: copy `dist/dexie.min.js` from the official `dexie@3.2.7` npm package to `vendor/dexie.min.js`, then run `make build`.
- **Optional for Excel export only:** place the approved SheetJS browser bundle at `vendor/xlsx.full.min.js` (the npm copy of SheetJS is outdated, so the script does not fetch it). Since V6.5.4.67 the Excel button is not shown; after adding the file, restore the `#exportXlsx` button in `features/settings.js`.
- **Not required in V6.2:** Chart.js. The progress charts now use inline SVG.

Do not copy `tests/e2e/dexie-shim.js` to `vendor/dexie.min.js`; it is a limited test-only stand-in backed by localStorage, not a production IndexedDB database layer.
