// tests/lib/behave.mjs — ابزار تست رفتاری در Node (بدون مرورگر و بسته‌ی تازه)
// بخش‌ها: ۱) Dexie ساختگی · ۲) عنصر ساختگی · ۳) سراسری‌های موقت · ۴) اجرای sw.js
import vm from 'node:vm';
import fs from 'node:fs';

// ── ۱) Dexie ساختگی: فقط برای اینکه core/db.js در Node قابل import باشد ──
const chain = () => new Proxy(function () {}, { get: (_, k) => (k === 'then' ? undefined : chain()), apply: () => chain() });
export const fakeDexie = () => { globalThis.Dexie ??= function () { return chain(); }; };

// ── ۲) عنصر ساختگی ──
export const el = (extra = {}) => {
  const listeners = {}, classes = new Set();
  return {
    dataset: {}, style: {}, attrs: {}, innerHTML: '', textContent: '', hidden: false, disabled: false, listeners,
    classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c), toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
    addEventListener: (type, fn) => { listeners[type] = fn; }, setAttribute(k, v) { this.attrs[k] = v; },
    querySelector: () => null, closest: () => null, focus() {}, ...extra,
  };
};

// ── ۳) سراسری‌ها فقط تا پایان f جایگزین می‌شوند ──
export const withGlobals = async (values, f) => {
  const old = Object.keys(values).map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  for (const [k, v] of Object.entries(values)) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  try { return await f(); }
  finally { for (const [k, d] of old) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; } }
};

// ── ۴) اجرای واقعی sw.js با caches و fetch ساختگی ──
export const loadSw = ({ failInstall = false } = {}) => {
  const handlers = {}, log = { added: {}, writes: [], skipped: 0 };
  const cache = name => ({
    addAll: async reqs => { if (failInstall && name.startsWith('vet-data')) throw new Error('404'); log.added[name] = reqs.map(r => r.url); },
    add: async u => { log.writes.push(u); }, put: async r => { log.writes.push(r.url); },
    match: async k => ({ from: name, url: String(k.url || k) }),
  });
  const base = 'https://vet.test/app/';
  const self = { location: new URL(base + 'sw.js'), addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting: () => { log.skipped++; }, clients: { claim() {} } };
  class Request { constructor(u) { this.url = new URL(u, base).href; } }
  vm.runInNewContext(fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'), { self, URL, Request, Response, caches: { open: async n => cache(n), keys: async () => [], delete: async () => true }, fetch: async () => ({ from: 'network', ok: true, clone() { return this; } }) });
  const run = (type, ev) => { let p; handlers[type]({ ...ev, waitUntil: x => { p = x; }, respondWith: x => { p = x; } }); return p; };
  const get = (url, { mode = 'cors', auth = false } = {}) => run('fetch', { request: { method: 'GET', url: new URL(url, base).href, mode, destination: '', headers: { has: () => auth } } });
  return { base, log, run, get };
};
