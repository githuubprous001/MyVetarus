#!/usr/bin/env node
// build-precache.mjs — فهرست پیش‌کش و نسخه‌ی کش از روی فایل‌های واقعی و courses.js (B7، ۷.۳)
// ۲-الف: علاوه بر ریشه و content/ core/ ui/ (یک‌سطحی)، پوشه‌ی features/ هم (بازگشتی، فقط *.js) پیش‌کش می‌شود
// مرحله‌ی B: پوشه‌ی styles/ هم (بازگشتی، فقط *.css: tokens.css، features/*.css، shared/*.css) پیش‌کش می‌شود
// خروجی: data/precache.json  +  جای‌گذاری بین نشانگرهای sw.js (SW کلاسیک است؛ importScripts لازم نیست)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';

const exists = p => fs.existsSync(p);
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
const { COURSES } = await import('file://' + path.resolve('data/courses.js'));

const CODE = fs.readdirSync('.').filter(f => /\.(js|css)$/.test(f) && !['sw.js'].includes(f));
const DIRS = ['content', 'core', 'ui'];
const RECURSIVE_DIRS = ['features'];   // ۲-الف: پوشه‌های ماژول قابلیت‌ها؛ فقط *.js و با پیمایش زیرپوشه‌ها (DIRS بالا همچنان یک‌سطحی است)
const walkJs = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? walkJs(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []);
const RECURSIVE_CSS_DIRS = ['styles'];   // مرحله‌ی B: CSS بخش‌های تازه؛ بازگشتی، فقط *.css
const walkCss = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? walkCss(`${d}/${e.name}`) : e.name.endsWith('.css') ? [`${d}/${e.name}`] : []);
const ASSET_DIRS = ['assets'];
const core = ['./', './index.html', './manifest.json', ...CODE.map(f => './' + f)];
for (const d of DIRS) if (exists(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.js')) core.push(`./${d}/${f}`);
for (const d of RECURSIVE_DIRS) if (exists(d)) for (const f of walkJs(d)) core.push('./' + f);
for (const d of RECURSIVE_CSS_DIRS) if (exists(d)) for (const f of walkCss(d)) core.push('./' + f);
for (const d of ASSET_DIRS) if (exists(d)) for (const f of fs.readdirSync(d)) if (/\.(png|jpe?g|webp|svg|avif)$/i.test(f)) core.push(`./${d}/${f}`);
// Dexie برای راه‌اندازی لازم است: بدون آن بسته‌ی انتشار ساخته نشود (make vendor)
if (!exists('vendor/dexie.min.js')) { console.error('✗ vendor/dexie.min.js نیست ← اول «make vendor»'); process.exit(1); }
for (const f of ['vendor/dexie.min.js', 'fonts/fonts.css', 'fonts/Vazirmatn.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png']) if (exists(f)) core.push('./' + f);

const data = ['./data/courses.js', './data/general-dict.js', './data/content-manifest.js', './data/topics.js', './data/daily-knowledge.js'].filter(p => exists(p));
const missing = [];
const { contentUrls } = await import(new URL('./lib/lessons.mjs', import.meta.url).href);
for (const c of COURSES) for (const s of c.subs) {
  if ((s.status || 'ready') === 'hidden') continue;
  // قالب قدیمی: فایل ذکرشده باید باشد. درس JSON (dir): فقط فایل‌های فهرست‌شده در lesson.json (و خودش) — اعتبارسنجی کامل با lessons.mjs check
  for (const k of ['terms', 'facts']) if (s.content?.[k] && !exists(s.content[k].replace(/^\.\//, ''))) missing.push(`${s.id}: ${s.content[k]}`);
  for (const url of contentUrls(s)) if (!data.includes(url)) data.push(url);
}
const files = [...core.filter(u => u !== './'), ...data].sort();
const h = crypto.createHash('sha1');
for (const u of files) h.update(u + ':' + sha(fs.readFileSync(u.replace(/^\.\//, ''))));
// منطق خود sw.js (بدون بلوک تولیدی) هم در نسخه‌ی کش حساب می‌شود تا دو نسخه‌ی متفاوت هرگز یک کش را شریک نشوند
h.update('sw.js:' + sha(fs.readFileSync('sw.js', 'utf8').replace(/\/\*PRECACHE:START\*\/[\s\S]*\/\*PRECACHE:END\*\//, '')));
// فهرست همین نسخه هم پیش‌کش می‌شود (دکمه‌ی «آماده‌سازی آفلاین» آن را می‌خواند)؛ خروجی ساخت است، پس در hash نیست
core.push('./data/precache.json');
const buildHash = h.digest('hex').slice(0, 8);

const out = { buildHash, staticCache: `vet-static-${buildHash}`, dataCache: `vet-data-${buildHash}`, core, data };
fs.writeFileSync('data/precache.json', JSON.stringify(out, null, 1) + '\n');

let sw = fs.readFileSync('sw.js', 'utf8');
const block = `/*PRECACHE:START*/\nconst CACHE_VERSION = '${buildHash}';\nconst PRECACHE_CORE = ${JSON.stringify(core)};\nconst PRECACHE_DATA = ${JSON.stringify(data)};\n/*PRECACHE:END*/`;
if (!/\/\*PRECACHE:START\*\/[\s\S]*\/\*PRECACHE:END\*\//.test(sw)) { console.error('✗ نشانگر PRECACHE در sw.js نیست'); process.exit(1); }
sw = sw.replace(/\/\*PRECACHE:START\*\/[\s\S]*\/\*PRECACHE:END\*\//, block);
fs.writeFileSync('sw.js', sw);
console.log(`✓ precache: ${core.length} کد/استاتیک + ${data.length} داده | buildHash ${buildHash}${missing.length ? ' | ⚠️ فایل ناموجود: ' + missing.join(', ') : ''}`);
if (missing.length) process.exit(1);
