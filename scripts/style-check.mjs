#!/usr/bin/env node
// style-check.mjs — بررسی‌گرهای ظاهر و ساختار styles/ (مرحله‌ی B)
// فقط Node (بدون وابستگی). اجرا: make style-check  (در زنجیره‌ی make test هم هست؛ هر بررسی‌گر در حالت سبز یک خط ✓ چاپ می‌کند)
// فهرست بخش‌ها:
//   ۱) ابزارها
//   ۲) بررسی‌گر ۱: قواعد styles/** به‌جز styles/legacy/   (رنگ خام، !important، var تعریف‌نشده، انتخاب‌گر هم‌نام با فایل دیگر، متغیر تکراری در tokens.css)
//   ۳) بررسی‌گر ۲: ratchet پنج CSS قدیمی (رنگ خام، !important، انتخاب‌گر تکراری ← docs/map/index/style-baseline.json)
//   ۴) بررسی‌گر ۳: module-check (features/*.js در جدول MAP.md، هر styles/features/*.css ماژول دارد، لینک و precache)
//   ۵) اجرا
// محدودیت شناخته‌شده: «رنگ خام» فقط #hex و تابع‌های رنگ (rgb، rgba، hsl، hsla، hwb، lab، lch، oklab، oklch، color) است؛ نام رنگ مثل white یا transparent حساب نمی‌شود.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { scanCss, cssFiles, rawColors, importantCount, selectorKeys, styleMetrics, baselineIncreases, isLegacyCss } from './make-index.mjs';

// ───────── ۱) ابزارها ─────────
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readRel = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const TOKENS = 'styles/tokens.css';
// تنها فایل‌های مجاز styles/legacy/ (فایل تازه آنجا = خطا؛ وگرنه راه دور زدن قاعده‌ی سخت می‌شد)
const LEGACY_FILES = new Set(['styles', 'theme-v62', 'theme-v62-complete', 'theme-v64', 'theme-v646-light'].map(n => `styles/legacy/${n}.css`));
const BASELINE = 'docs/map/index/style-baseline.json';
// پنج متغیری که در CSS مصرف می‌شوند ولی از JS (style درون‌خطی) ست می‌شوند؛ تعریف CSS ندارند (docs/map/index/css-tokens.md، بخش «بدون تعریف»)
const JS_SET_VARS = new Set(['--blf-w', '--course-art', '--gc', '--hard-col', '--p']);
const walkCss = dir => {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => cmp(a.name, b.name)).flatMap(e => (e.isDirectory() ? walkCss(`${dir}/${e.name}`) : e.name.endsWith('.css') ? [`${dir}/${e.name}`] : []));
};
const where = (f, line) => `${f}:${line}`;
const joinMore = (arr, n = 1) => (arr.length > n ? `${arr.slice(0, n).join('، ')} و ${arr.length - n} فایل دیگر` : arr.join('، '));

// ───────── ۲) بررسی‌گر ۱: قواعد styles/** ─────────
function checkStylesRules() {
  const errs = [], newFiles = walkCss('styles').filter(f => !isLegacyCss(f)), legacy = cssFiles().filter(isLegacyCss);
  const scans = new Map();
  for (const f of [...legacy, ...newFiles]) if (!scans.has(f)) scans.set(f, scanCss(readRel(f)));
  const allDefs = new Set();
  for (const r of scans.values()) for (const d of r.defs) allDefs.add(d.name);
  // انتخاب‌گرها به تفکیک فایل (tokens.css بیرون است: :root و حالت‌های تم عمداً با فایل‌های قدیمی هم‌نام‌اند)
  const selFiles = new Map();
  for (const [f, r] of scans) {
    if (f === TOKENS) continue;
    for (const rule of r.rules) for (const k of selectorKeys(rule)) { if (!selFiles.has(k)) selFiles.set(k, new Set()); selFiles.get(k).add(f); }
  }
  for (const f of newFiles) {
    const r = scans.get(f), isTokens = f === TOKENS;
    for (const d of r.decls) {
      const cols = rawColors(d.value);
      if (cols.length && !(isTokens && d.prop.startsWith('--'))) errs.push(`${where(f, d.line)} رنگ خام «${cols[0]}» در ${d.prop} ← متغیر موجود را به کار ببر (css-tokens.md) یا متغیر تازه را در ${TOKENS} تعریف کن`);
      if (importantCount(d.value)) errs.push(`${where(f, d.line)} !important در ${d.prop} ممنوع است`);
      if (isTokens && !d.prop.startsWith('--')) errs.push(`${where(f, d.line)} ${TOKENS} فقط اعلان متغیر (--x) می‌پذیرد، نه «${d.prop}»`);
    }
    for (const u of r.uses) if (!allDefs.has(u.name) && !JS_SET_VARS.has(u.name)) errs.push(`${where(f, u.line)} var(${u.name}) در هیچ CSS تعریف نشده`);
    if (isTokens) {
      for (const d of r.defs) {
        const other = [...scans].find(([g, x]) => g !== f && x.defs.some(y => y.name === d.name));
        if (other) errs.push(`${where(f, d.line)} متغیر ${d.name} از قبل در ${other[0]} تعریف شده (${TOKENS} فقط متغیر تازه می‌پذیرد)`);
      }
      continue;
    }
    for (const rule of r.rules) for (const k of selectorKeys(rule)) {
      const others = [...selFiles.get(k)].filter(g => g !== f);
      if (others.length) errs.push(`${where(f, rule.line)} انتخاب‌گر «${k.length > 60 ? k.slice(0, 59) + '…' : k}» در ${joinMore(others)} هم هست ← قاعده‌ی موجود را درجا ویرایش کن، نه قاعده‌ی هم‌نام تازه`);
    }
  }
  return { name: 'styles/**', errs, ok: `${newFiles.length} فایل — بدون رنگ خام، !important، var تعریف‌نشده و انتخاب‌گر هم‌نام با فایل دیگر` };
}

// ───────── ۳) بررسی‌گر ۲: ratchet ─────────
function checkRatchet() {
  const errs = [];
  if (!fs.existsSync(path.join(ROOT, BASELINE))) return { name: 'ratchet', errs: [`${BASELINE} نیست ← make index`], ok: '' };
  const old = JSON.parse(readRel(BASELINE)), fresh = styleMetrics();
  for (const line of baselineIncreases(old, fresh)) errs.push(`${line} ← افزایش ممنوع است؛ کد تازه را اصلاح کن (baseline بالا نمی‌رود)`);
  const t = fresh.total;
  return { name: 'ratchet', errs, ok: `پنج CSS قدیمی نسبت به baseline بدتر نشده‌اند (رنگ خام ${t.rawColors}، !important ${t.important}، انتخاب‌گر تکراری ${t.dupSelectors})` };
}

// ───────── ۴) بررسی‌گر ۳: module-check ─────────
function checkModules() {
  const errs = [];
  // الف) هر features/*.js در جدول ماژول‌های docs/MAP.md (بخش ۲) هست و ردیف بی‌فایل نیست
  const mods = fs.readdirSync(path.join(ROOT, 'features')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort(cmp);
  const map = readRel('docs/MAP.md'), a = map.indexOf('## ۲)'), b = map.indexOf('## ۳)');
  const sec = a >= 0 && b > a ? map.slice(a, b) : '';
  if (!sec) errs.push('docs/MAP.md: بخش «## ۲)» تا «## ۳)» پیدا نشد');
  const rows = new Set([...sec.matchAll(/^\|\s*`([\w-]+)\.js`/gm)].map(m => m[1]));
  for (const m of mods) if (sec && !rows.has(m)) errs.push(`features/${m}.js: ردیف در جدول ماژول‌های docs/MAP.md (بخش ۲) نیست`);
  for (const r of rows) if (!mods.includes(r)) errs.push(`docs/MAP.md: ردیف «${r}.js» در بخش ۲ هست ولی features/${r}.js وجود ندارد`);
  // ب) ساختار styles/: فقط tokens.css و features/<نام>.css و shared/<نام>.css؛ هر styles/features/<نام>.css ماژول features/<نام>.js دارد
  const files = walkCss('styles'), slug = '[a-z0-9]+(?:-[a-z0-9]+)*';
  for (const f of files) {
    if (f === TOKENS || LEGACY_FILES.has(f)) continue;
    const m = new RegExp(`^styles/(features|shared)/(${slug})\\.css$`).exec(f);
    if (!m) { errs.push(`${f}: جای مجاز نیست (فقط ${TOKENS}، styles/features/<نام>.css، styles/shared/<نام>.css و پنج فایل styles/legacy/؛ نام با حرف کوچک و خط‌تیره)`); continue; }
    if (m[1] === 'features' && !mods.includes(m[2])) errs.push(`${f}: ماژول متناظر features/${m[2]}.js وجود ندارد (CSS بخش = هم‌نام ماژول)`);
  }
  if (!files.includes(TOKENS)) errs.push(`${TOKENS} نیست`);
  // پ) index.html: یک بلوک برچسب‌دار بعد از پنج CSS قدیمی؛ همه‌ی فایل‌های styles/** در آن، tokens.css اول، بدون لینک بی‌فایل یا بیرون از بلوک
  const html = readRel('index.html'), bm = /<!--\s*styles:begin[^>]*-->([\s\S]*?)<!--\s*styles:end\s*-->/.exec(html);
  const hrefs = txt => [...txt.matchAll(/<link\b[^>]*>/g)].filter(m => /rel=["']stylesheet["']/.test(m[0])).map(m => ((/href=["']\.\/([^"']+)["']/.exec(m[0])) || [])[1]).filter(Boolean);
  if (!bm) errs.push('index.html: بلوک «<!-- styles:begin … -->» تا «<!-- styles:end -->» نیست');
  else {
    const inBlock = hrefs(bm[1]), outside = hrefs(html.slice(0, bm.index) + html.slice(bm.index + bm[0].length));
    for (const f of files) if (!LEGACY_FILES.has(f) && !inBlock.includes(f)) errs.push(`index.html: لینک ${f} در بلوک styles نیست (فایل بارگذاری نمی‌شود)`);
    for (const h of inBlock) if (!fs.existsSync(path.join(ROOT, h))) errs.push(`index.html: لینک ${h} فایل ندارد`);
    if (inBlock.length && inBlock[0] !== TOKENS) errs.push(`index.html: اولین لینک بلوک styles باید ${TOKENS} باشد`);
    if (new Set(inBlock).size !== inBlock.length) errs.push('index.html: لینک تکراری در بلوک styles');
    for (const h of outside) if (!isLegacyCss(h)) errs.push(`index.html: لینک ${h} باید داخل بلوک styles باشد`);
    const lastLegacy = Math.max(...outside.filter(isLegacyCss).map(h => html.indexOf(h)));
    if (!(bm.index > lastLegacy)) errs.push('index.html: بلوک styles باید بعد از پنج CSS قدیمی بیاید');
  }
  // ت) precache تازه است (فایل CSS تازه با make build وارد پیش‌کش می‌شود؛ sw.js دستی ویرایش نشود)
  const pcPath = path.join(ROOT, 'data/precache.json');
  if (fs.existsSync(pcPath)) {
    const core = new Set(JSON.parse(fs.readFileSync(pcPath, 'utf8')).core || []);
    for (const f of files) if (!core.has('./' + f)) errs.push(`data/precache.json: ./${f} نیست ← make build`);
  } else errs.push('data/precache.json نیست ← make build');
  return { name: 'module-check', errs, ok: `${mods.length} ماژول features/ در جدول MAP.md؛ ${files.length} فایل styles/ با ساختار، لینک index.html و precache درست` };
}

// ───────── ۵) اجرا ─────────
const checks = [checkStylesRules, checkRatchet, checkModules];
let failed = 0;
checks.forEach((fn, i) => {
  const r = fn(), tag = `style-check ${i + 1}/${checks.length} ${r.name}`;
  if (!r.errs.length) console.log(`✓ ${tag}: ${r.ok}`);
  else { failed++; console.log(`✗ ${tag}: ${r.errs.length} خطا`); for (const e of r.errs.slice(0, 40)) console.log('  ' + e); if (r.errs.length > 40) console.log(`  … و ${r.errs.length - 40} خطای دیگر`); }
});
if (failed) process.exitCode = 1;
