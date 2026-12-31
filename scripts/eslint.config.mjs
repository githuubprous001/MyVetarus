// scripts/eslint.config.mjs — بررسی ساده‌ی متغیرهای تعریف‌نشده و بلااستفاده (مورد ۲۱ چک‌لیست)
// بخش‌ها: ۱) محیط هر دسته فایل  ۲) قاعده‌ها
// فقط همین دو قاعده؛ فرمت و سبک بررسی نمی‌شود. اجرا: make eslint  (بسته‌ای به پروژه اضافه نمی‌شود)

// ── ۱) محیط‌ها (فهرست دستی نام‌های سراسری، تا به بسته‌ی globals وابسته نباشیم) ──
const names = list => Object.fromEntries(list.split(' ').map(n => [n, 'readonly']));
const shared = names('console setTimeout clearTimeout setInterval clearInterval queueMicrotask structuredClone fetch URL URLSearchParams Blob Response Request Headers AbortController TextEncoder TextDecoder crypto performance atob btoa');
const browser = { ...shared, ...names('window document navigator location history localStorage sessionStorage indexedDB requestAnimationFrame cancelAnimationFrame getComputedStyle matchMedia Node NodeFilter Element HTMLElement HTMLInputElement Event CustomEvent KeyboardEvent MutationObserver ResizeObserver IntersectionObserver SpeechSynthesisUtterance speechSynthesis Audio Image FileReader File CSS DOMParser alert confirm prompt Dexie XLSX screen caches') };
const worker = { ...shared, ...names('self caches clients skipWaiting') };
const node = { ...shared, ...names('process Buffer') };

// ── ۲) قاعده‌ها ──
const rules = {
  'no-undef': 'error',
  'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
};
const block = (files, globals, sourceType = 'module') => ({ files, languageOptions: { ecmaVersion: 'latest', sourceType, globals }, rules });

export default [
  { ignores: ['vendor/**', 'data/**', 'docs/**', 'tests/**', 'reports/**'] },
  block(['app.js', 'core/**/*.js', 'content/**/*.js', 'ui/**/*.js', 'features/**/*.js'], browser),
  block(['sw.js'], worker, 'script'),
  block(['worker/src/**/*.js'], shared),
  block(['scripts/**/*.mjs'], node),
];
