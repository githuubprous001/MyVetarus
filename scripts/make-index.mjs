#!/usr/bin/env node
// make-index.mjs — ایندکس‌های خودکار (مرحله‌ی A): فهرست دقیق CSS، متغیرهای CSS، features/facts-view.js و app.js
// فقط Node (بدون وابستگی؛ node ≥ 18). خروجی: docs/map/index/{css-index,css-tokens,facts-view-index,app-index}.md
// دستورها:
//   node scripts/make-index.mjs                  ← ساخت ایندکس‌ها                          (make index)
//   node scripts/make-index.mjs --check          ← ساخت در پوشه‌ی موقت + مقایسه با موجود؛ تفاوت = خروجی ۱  (make index-check)
//   node scripts/make-index.mjs css-find <نام>   ← محل قاعده‌های یک کلاس / پیشوند / متغیر (--x)   (make css-find CLASS=نام)
// خروجی فقط از روی فایل‌های پروژه ساخته می‌شود (بدون زمان و مسیر مطلق) تا دوبار اجرا بایت‌به‌بایت یکسان باشد.
// فهرست بخش‌ها: ۱) ابزارها  ۲) اسکنر JS  ۳) تقسیم دستورها  ۴) ایندکس JS  ۵) اسکنر CSS  ۶) مدل CSS  ۶ب) معیارهای استایل (ratchet)
//               ۷) css-index  ۸) css-tokens  ۹) css-find  ۱۰) ساخت/بررسی  ۱۱) خط فرمان
// مرحله‌ی B: علاوه بر چهار ایندکس، docs/map/index/style-baseline.json (شمار رنگ خام، !important و انتخاب‌گر تکراریِ پنج CSS قدیمی) ساخته و در index-check مقایسه می‌شود؛
//   make index آن را فقط پایین می‌آورد (افزایش = خطا و فایل عوض نمی‌شود)؛ بررسی‌گرها در scripts/style-check.mjs (make style-check) این فایل را می‌خوانند.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

// ───────── ۱) ابزارها ─────────
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = 'docs/map/index';
const HEADER = 'ساخته\u200cشده با make index؛ دستی ویرایش نشود';   // خط اول هر ایندکس
const BASELINE = 'style-baseline.json';
const NAMES = ['css-index.md', 'css-tokens.md', 'facts-view-index.md', 'app-index.md', BASELINE];
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const rng = (a, b) => (a === b ? `${a}` : `${a}-${b}`);
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const readRel = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const splitLines = t => { const L = t.split('\n'); if (L.length && L[L.length - 1] === '') L.pop(); return L; };
const listJs = dir => (fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith('.js')).sort(cmp).map(f => (dir ? `${dir}/${f}` : f)) : []);
const flat = s => s.replace(/\s+/g, ' ').trim();

// ───────── ۲) اسکنر JS (توکن‌ساز سبک: رشته، قالب، regex، کامنت؛ عمق براکت برای هر توکن) ─────────
const REGEX_AFTER = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
const PUNCT_RE = /^(?:>>>=|\.\.\.|===|!==|\*\*=|<<=|>>=|>>>|&&=|\|\|=|\?\?=|=>|==|!=|<=|>=|&&|\|\||\?\?|\?\.(?![0-9])|\+\+|--|\+=|-=|\*=|%=|&=|\|=|\^=|<<|>>|\*\*|[-+*%=<>!&|^~?:;,.@#])/;
export function scanJs(src) {
  const toks = [], comments = [], strings = [], tplStack = [];
  const n = src.length;
  let i = 0, line = 1, lineStart = 0, depth = 0;
  const nl = pos => { line++; lineStart = pos + 1; };
  // عمق هر توکن: بازکننده پیش از افزایش، بسته‌کننده بعد از کاهش ← هر دستورِ هم‌سطح، همه‌ی توکن‌هایش هم‌عمق‌اند
  const push = (t, v, ln = line) => { const tk = { t, v, line: ln, depth }; toks.push(tk); return tk; };
  const idStart = c => /[A-Za-z_$\u0080-\uffff]/.test(c);
  const idPart = c => /[\w$\u0080-\uffff]/.test(c);
  const regexOk = () => {
    const p = toks[toks.length - 1];
    if (!p) return true;
    if (p.t === 'num' || p.t === 'str' || p.t === 'tpl' || p.t === 'tplend' || p.t === 're') return false;
    if (p.t === 'id') return REGEX_AFTER.has(p.v);
    return !(p.v === ')' || p.v === ']' || p.v === '}');
  };
  // خواندن متن قالب تا ` پایانی یا ${ ؛ j = بعد از ` یا بعد از } بسته‌کننده‌ی ${
  const readTpl = j => {
    let s = j, ln = line;
    while (j < n) {
      const ch = src[j];
      if (ch === '\\') { if (src[j + 1] === '\n') nl(j + 1); j += 2; continue; }
      if (ch === '\n') { nl(j); j++; continue; }
      if (ch === '`') { strings.push({ text: src.slice(s, j), line: ln }); push('tplend', '`'); return j + 1; }
      if (ch === '$' && src[j + 1] === '{') { strings.push({ text: src.slice(s, j), line: ln }); push('p', '${'); depth++; tplStack.push(depth); return j + 2; }
      j++;
    }
    return j;
  };
  while (i < n) {
    const c = src[i];
    if (c === '\n') { nl(i); i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') {
      const s = i; while (i < n && src[i] !== '\n') i++;
      comments.push({ kind: 'line', text: src.slice(s, i), line, col: s - lineStart, depth }); continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const s = i, ln = line, col = s - lineStart; i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') nl(i); i++; }
      i += 2; comments.push({ kind: 'block', text: src.slice(s, i), line: ln, col, depth }); continue;
    }
    if (c === '"' || c === "'") {
      const q = c, s = i + 1, ln = line; i++;
      while (i < n && src[i] !== q) { if (src[i] === '\\') { if (src[i + 1] === '\n') nl(i + 1); i += 2; continue; } if (src[i] === '\n') nl(i); i++; }
      const text = src.slice(s, i); i++; strings.push({ text, line: ln }); push('str', text, ln); continue;
    }
    if (c === '`') { push('tpl', '`'); i = readTpl(i + 1); continue; }
    if (c === '/') {
      if (regexOk()) {
        let j = i + 1, inCls = false, ok = false;
        while (j < n && src[j] !== '\n') {
          const ch = src[j];
          if (ch === '\\') { j += 2; continue; }
          if (ch === '[') inCls = true; else if (ch === ']') inCls = false;
          else if (ch === '/' && !inCls) { ok = true; break; }
          j++;
        }
        if (ok) { j++; while (j < n && /[A-Za-z]/.test(src[j])) j++; push('re', src.slice(i, j)); i = j; continue; }
      }
      if (src[i + 1] === '=') { push('p', '/='); i += 2; } else { push('p', '/'); i++; }
      continue;
    }
    if (idStart(c)) { const s = i; i++; while (i < n && idPart(src[i])) i++; push('id', src.slice(s, i)); continue; }
    if (c >= '0' && c <= '9') {
      const s = i; i++;
      while (i < n && /[\w.]/.test(src[i])) { if (src[i] === '.' && !/[0-9]/.test(src[i + 1] || '')) break; i++; }
      push('num', src.slice(s, i)); continue;
    }
    if (c === '(' || c === '[' || c === '{') { push('p', c); depth++; i++; continue; }
    if (c === ')' || c === ']') { depth--; push('p', c); i++; continue; }
    if (c === '}') {
      if (tplStack.length && tplStack[tplStack.length - 1] === depth) { tplStack.pop(); depth--; push('p', '}').tpl = true; i = readTpl(i + 1); continue; }   // بستنِ ${…} پایان دستور نیست
      depth--; push('p', '}'); i++; continue;
    }
    const m = PUNCT_RE.exec(src.slice(i, i + 4));
    if (m) { push('p', m[0]); i += m[0].length; continue; }
    i++;
  }
  return { toks, comments, strings, lineCount: line };
}

// ───────── ۳) تقسیم دستورهای هم‌سطح و دسته‌بندی ─────────
const CONT_P = new Set(['.', '?.', ',', ')', ']', ':', '?', '=>', '=', '==', '===', '!=', '!==', '&&', '||', '??', '+', '-', '*', '/', '%', '<', '>', '<=', '>=', '|', '&', '^', '<<', '>>']);
const isCont = t => (t.t === 'p' && CONT_P.has(t.v)) || (t.t === 'id' && (t.v === 'else' || t.v === 'catch' || t.v === 'finally'));
// دستورهای هم‌عمقِ D در بازه‌ی [from,to) ← [{ s, e }] (اندیس توکن آغاز و پایان)
export function segment(toks, from, to, D) {
  const out = []; let s = -1, last = -1;
  for (let k = from; k < to; k++) {
    const t = toks[k];
    if (t.depth !== D) continue;
    if (s < 0) s = k;
    last = k;
    let end = false;
    if (t.t === 'p' && t.v === ';') end = true;
    else if (t.t === 'p' && t.v === '}' && !t.tpl) {
      const nx = toks[k + 1];
      if (k + 1 >= to || nx.depth < D) end = true;
      else if (!(nx.t === 'p' && nx.v === ';') && nx.line > t.line && !isCont(nx)) end = true;
    }
    if (end) { out.push({ s, e: k }); s = -1; }
  }
  if (s >= 0) out.push({ s, e: last });
  return out;
}
const MODS = new Set(['export', 'default', 'async']);
// دسته‌بندی یک دستور: function | class | import | var (با decls) | other
export function classify(toks, a, b, D) {
  let k = a;
  while (k < b && toks[k].t === 'id' && MODS.has(toks[k].v)) k++;
  const t = toks[k];
  if (t.t !== 'id') return { kind: 'other', names: [] };
  if (t.v === 'import') return { kind: 'import', names: [] };
  if (t.v === 'function') { let m = k + 1; if (toks[m] && toks[m].v === '*') m++; return { kind: 'function', names: [toks[m] && toks[m].t === 'id' ? toks[m].v : '(anon)'] }; }
  if (t.v === 'class') return { kind: 'class', names: [toks[k + 1] && toks[k + 1].t === 'id' ? toks[k + 1].v : '(anon)'] };
  if (t.v !== 'const' && t.v !== 'let' && t.v !== 'var') return { kind: 'other', names: [] };
  const decls = [];
  k++;
  while (k <= b) {
    const names = [];
    if (toks[k].t === 'id') { names.push(toks[k].v); k++; }
    else if (toks[k].v === '{' || toks[k].v === '[') {
      let j = k + 1;
      while (j <= b && !(toks[j].depth === D && (toks[j].v === '}' || toks[j].v === ']'))) {
        const p = toks[j - 1], x = toks[j], q = toks[j + 1];
        if (x.t === 'id' && toks[j].depth === D + 1 && q && [',', '}', '=', ']'].includes(q.v) && ['{', ',', ':', '['].includes(p.v)) names.push(x.v);
        j++;
      }
      k = j + 1;
    } else { k++; continue; }
    let init = 'other', factory = '';
    if (k <= b && toks[k].v === '=') {
      let j = k + 1;
      if (toks[j] && toks[j].t === 'id' && toks[j].v === 'async') j++;
      const x = toks[j], y = toks[j + 1];
      if (x && x.t === 'id' && x.v === 'function') init = 'fn';
      else if (x && x.v === '(' && x.t === 'p') {
        let c2 = j + 1; while (c2 <= b && !(toks[c2].depth === D && toks[c2].v === ')')) c2++;
        if (toks[c2 + 1] && toks[c2 + 1].v === '=>') init = 'fn';
      } else if (x && x.t === 'id' && y && y.v === '=>') init = 'fn';
      else if (x && x.t === 'id' && /^create[A-Z]\w*$/.test(x.v) && y && y.v === '(') { init = 'factory'; factory = x.v; }
    }
    decls.push({ names, init, factory });
    while (k <= b && !(toks[k].depth === D && toks[k].t === 'p' && toks[k].v === ',')) k++;
    k++;
  }
  return { kind: 'var', names: decls.flatMap(d => d.names), decls };
}

// ───────── ۴) ایندکس JS (بنر + تابع با بازه‌ی خط) ─────────
const parseBanner = text => {
  let m = /^\/\/\s*={3,}\s*(.*?)\s*={3,}\s*(.*)$/.exec(text);
  if (m && m[1]) return { level: 1, title: m[1], note: m[2] };
  m = /^\/\/\s*-{3,}\s*(.*?)\s*-{3,}\s*(.*)$/.exec(text);
  if (m && m[1]) return { level: 2, title: m[1], note: m[2] };
  return null;
};
// تحلیل یک «ظرف» (کل فایل یا بدنه‌ی یک تابع) ← { stmts, banners }
export function analyze(S, from, to, D, lineFrom, lineTo) {
  const stmts = segment(S.toks, from, to, D).map(({ s, e }) => ({ ...classify(S.toks, s, e, D), s, e, startLine: S.toks[s].line, endLine: S.toks[e].line }));
  const banners = [];
  for (const c of S.comments) {
    if (c.kind !== 'line' || c.depth !== D || c.line < lineFrom || c.line > lineTo) continue;
    const b = parseBanner(c.text);
    if (b) banners.push({ ...b, line: c.line });
  }
  banners.sort((a, b) => a.line - b.line);
  return { stmts, banners };
}
function renderSections(L, { stmts, banners }, preLabel, lineFrom, lineTo) {
  const minLv = Math.min(2, ...banners.map(b => b.level));   // اگر فقط بنرهای «----» هست، همان‌ها سطح اول‌اند
  const bs = banners.map(b => ({ ...b, level: b.level - minLv + 1 }));
  if (!bs.length || bs[0].line > lineFrom) bs.unshift({ level: 0, title: preLabel, note: '', line: lineFrom });
  const endOf = k => {
    const b = bs[k];
    let e = lineTo;
    for (let j = k + 1; j < bs.length; j++) if (b.level === 2 || b.level === 0 || bs[j].level <= b.level) { e = bs[j].line - 1; break; }
    while (e > b.line && !L[e - 1].trim()) e--;
    return e;
  };
  const out = [];
  const owner = st => { let r = 0; for (let k = 0; k < bs.length; k++) if (bs[k].line <= st.startLine) r = k; return r; };
  const items = bs.map(() => ({ lines: [], vars: [] }));
  for (const st of stmts) {
    const slot = items[owner(st)], r = rng(st.startLine, st.endLine);
    if (st.kind === 'function' || st.kind === 'class') slot.lines.push(`- ${st.names[0]} ${r}`);
    else if (st.kind === 'var') {
      for (const d of st.decls) {
        if (d.init === 'fn') for (const nm of d.names) slot.lines.push(`- ${nm} ${r}`);
        else if (d.init === 'factory') slot.lines.push(`- ${d.factory} ⇒ { ${d.names.join(', ')} } ${r}`);
        else slot.vars.push(...d.names);
      }
    }
  }
  bs.forEach((b, k) => {
    out.push(`${b.level === 2 ? '####' : '###'} ${rng(b.line, endOf(k))} ${b.title}${b.note ? ' — ' + b.note : ''}`);
    out.push(...items[k].lines);
    if (items[k].vars.length) out.push(`  متغیر: ${items[k].vars.join(', ')}`);
  });
  return out;
}
function appIndex() {
  const src = readRel('app.js'), L = splitLines(src), S = scanJs(src);
  const A = analyze(S, 0, S.toks.length, 0, 1, L.length);
  const nFn = A.stmts.filter(s => s.kind === 'function' || (s.kind === 'var' && s.decls.some(d => d.init === 'fn'))).length;
  const out = [HEADER, '', '# app-index — بنرها و توابع سطح‌بالای app.js',
    `> app.js: ${L.length} خط. بنر = کامنت \`// ==== عنوان ====\` (\`###\`) و \`// ---- عنوان ----\` (\`####\`)؛ بازه‌ی \`a-b\` = از خط a تا b (شماره‌خط ویرایشگر؛ خط‌های خالی پایانی کنار گذاشته شد).`,
    '> هر ردیف `نام a-b` یک تابع سطح‌بالا (function یا const با arrow/function) است؛ `createX ⇒ { … }` = اتصال ماژول `features/`؛ «متغیر» = const/let سطح‌بالای غیرتابع. ورودی و دستورهای اجرایی ثبت نمی‌شوند.',
    `> ${A.banners.length} بنر، ${nFn} تابع سطح‌بالا. بخش‌های استخراج‌شده (فقط بنر + یک خط createX) در همین فهرست می‌آیند؛ بدنه‌شان در features/ است.`, '',
    ...renderSections(L, A, 'سرآیند و importها', 1, L.length)];
  return out.join('\n') + '\n';
}
function factsViewIndex() {
  const src = readRel('features/facts-view.js'), L = splitLines(src), S = scanJs(src);
  const top = analyze(S, 0, S.toks.length, 0, 1, L.length);
  const cf = top.stmts.find(s => s.kind === 'function' && s.names[0] === 'createFactsView');
  if (!cf) throw new Error('make-index: createFactsView در features/facts-view.js پیدا نشد');
  let open = cf.s; while (!(S.toks[open].t === 'p' && S.toks[open].v === '{' && S.toks[open].depth === 0)) open++;
  const inner = analyze(S, open + 1, cf.e, 1, cf.startLine, cf.endLine);
  // سطح فایل: بدون خودِ createFactsView (بدنه‌اش جدا فهرست می‌شود)
  const topOnly = { stmts: top.stmts.filter(s => s !== cf), banners: top.banners };
  const nFn = inner.stmts.filter(s => s.kind === 'function' || (s.kind === 'var' && s.decls.some(d => d.init === 'fn'))).length;
  const out = [HEADER, '', '# facts-view-index — بخش‌ها و توابع features/facts-view.js',
    `> features/facts-view.js: ${L.length} خط؛ \`createFactsView(ctx)\` در خط ${rng(cf.startLine, cf.endLine)}. بنر داخلی = \`// ---------- عنوان ----------\`؛ بازه‌ی \`a-b\` = از خط a تا b (شماره‌خط ویرایشگر).`,
    '> هر ردیف `نام a-b` یک تابع داخلیِ هم‌سطح است (function یا const با arrow)؛ «متغیر» = const/let هم‌سطحِ غیرتابع. تابع‌های تودرتو ثبت نمی‌شوند.',
    `> ${inner.banners.length} بخش، ${nFn} تابع داخلی.`, '',
    '## سطح فایل (بیرون از createFactsView)', '',
    ...renderSections(L, topOnly, 'سرآیند، importها و ثابت‌ها', 1, cf.startLine - 1), '',
    '## داخل createFactsView', '',
    ...renderSections(L, inner, 'ابتدای تابع (وضعیت و کمک‌ها)', cf.startLine, cf.endLine)];
  return out.join('\n') + '\n';
}

// ───────── ۵) اسکنر CSS (قاعده با بازه‌ی خط، تعریف و استفاده‌ی متغیر) ─────────
export function scanCss(src) {
  const n = src.length;
  let i = 0, line = 1;
  const rules = [], defs = [], uses = [], decls = [];
  const skipWs = () => {
    for (;;) {
      const c = src[i];
      if (c === '\n') { line++; i++; }
      else if (c === ' ' || c === '\t' || c === '\r' || c === '\f') i++;
      else if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; }
      else return;
    }
  };
  // متن تا { ; } سطح‌بالا (بیرون از پرانتز، کروشه و رشته)؛ نویسه‌ی پایان مصرف نمی‌شود
  const readPrelude = () => {
    skipWs();
    const startLine = line; let text = '', pd = 0, bd = 0;
    while (i < n) {
      const c = src[i];
      if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; text += ' '; continue; }
      if (c === '"' || c === "'") {
        let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === '\\') j++; if (src[j] === '\n') line++; j++; }
        text += src.slice(i, j + 1); i = j + 1; continue;
      }
      if (c === '(') pd++; else if (c === ')') pd = Math.max(0, pd - 1); else if (c === '[') bd++; else if (c === ']') bd = Math.max(0, bd - 1);
      else if (pd === 0 && bd === 0 && (c === '{' || c === ';' || c === '}')) return { text: flat(text), line: startLine, term: c };
      if (c === '\n') line++;
      text += c; i++;
    }
    return { text: flat(text), line: startLine, term: '' };
  };
  const splitTop = (s, sep) => {
    const out = []; let pd = 0, bd = 0, q = '', cur = '';
    for (let k = 0; k < s.length; k++) {
      const ch = s[k];
      if (q) { cur += ch; if (ch === '\\') cur += s[++k] || ''; else if (ch === q) q = ''; continue; }
      if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
      if (ch === '(') pd++; else if (ch === ')') pd--; else if (ch === '[') bd++; else if (ch === ']') bd--;
      if (ch === sep && pd === 0 && bd === 0) { out.push(cur); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur); return out.map(x => x.trim()).filter(Boolean);
  };
  // بدنه‌ی یک قاعده: اعلان‌ها (متغیرهای --x) و قاعده‌ی تودرتو؛ ← خط بسته‌شدن
  const parseBlock = (sels, ctx, record) => {
    for (;;) {
      skipWs();
      if (i >= n) return line;
      if (src[i] === '}') { const e = line; i++; return e; }
      const p = readPrelude();
      if (p.term === '{') {
        i++; const startLine = p.line; const e = parseBlock([p.text], ctx, false);
        if (record) rules.push({ kind: 'rule', line: startLine, endLine: e, selectors: splitTop(p.text, ','), ctx, nested: true });
        continue;
      }
      if (p.term === ';') i++;
      const ix = p.text.indexOf(':');
      if (ix > 0) {
        const prop = p.text.slice(0, ix).trim(), value = flat(p.text.slice(ix + 1));
        decls.push({ prop, value, line: p.line, ctx });
        if (prop.startsWith('--')) defs.push({ name: prop, value, line: p.line, sel: sels[0] || '', ctx });
        for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g)) uses.push({ name: m[1], line: p.line });
      }
      if (p.term === '') return line;
    }
  };
  const parseRules = ctx => {
    for (;;) {
      skipWs();
      if (i >= n || src[i] === '}') return;
      const p = readPrelude();
      if (p.term === '') return;
      if (p.term === '}') { return; }
      if (p.term === ';') { i++; if (p.text.startsWith('@')) rules.push({ kind: 'at', line: p.line, endLine: p.line, selectors: [p.text], ctx }); continue; }
      i++;   // {
      if (p.text.startsWith('@')) {
        const nm = (/^@([\w-]+)/.exec(p.text) || [])[1] || '';
        if (/^(media|supports|layer|container|document|scope|starting-style)$/.test(nm)) {
          parseRules((ctx ? ctx + ' › ' : '') + p.text);
          skipWs(); if (src[i] === '}') i++;
          continue;
        }
        const e = parseBlock([p.text], ctx, false);
        if (nm === 'property') { const pn = (/^@property\s+(--[\w-]+)/.exec(p.text) || [])[1]; if (pn) defs.push({ name: pn, value: '@property', line: p.line, sel: p.text, ctx }); }
        rules.push({ kind: /keyframes$/.test(nm) ? 'keyframes' : 'at', line: p.line, endLine: e, selectors: [p.text], ctx });
        continue;
      }
      const sels = splitTop(p.text, ',');
      const e = parseBlock(sels, ctx, true);
      rules.push({ kind: 'rule', line: p.line, endLine: e, selectors: sels, ctx });
    }
  };
  parseRules('');
  rules.sort((a, b) => a.line - b.line || a.endLine - b.endLine);
  return { rules, defs, uses, decls, lineCount: splitLines(src).length };
}
// انتخاب‌گر ← کلاس‌ها
const stripAttr = s => s.replace(/\[[^\]]*\]/g, '');
const stripFnPseudo = s => {
  let out = '', k = 0;
  const re = /:(?:not|is|where|has|matches|-webkit-any|-moz-any)\(/y;
  while (k < s.length) {
    re.lastIndex = k;
    if (s[k] === ':' && re.test(s)) { let d = 1, j = re.lastIndex; while (j < s.length && d) { if (s[j] === '(') d++; else if (s[j] === ')') d--; j++; } k = j; continue; }
    out += s[k++];
  }
  return out;
};
const compoundsOf = sel => {
  const out = []; let pd = 0, cur = '';
  for (const ch of sel) {
    if (ch === '(') pd++; else if (ch === ')') pd--;
    if (pd === 0 && (ch === ' ' || ch === '>' || ch === '+' || ch === '~')) { if (cur) out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur) out.push(cur); return out;
};
const classesIn = s => [...s.matchAll(/\.((?:[\w\u00A0-\uFFFF-]|\\.)+)/g)].map(m => m[1].replace(/\\(.)/g, '$1'));
const allClasses = sel => classesIn(stripAttr(sel));
// کلاس‌های «موضوع»: آخرین بخش انتخاب‌گر که کلاس دارد (بدون :not/:is/…)
const ownerClasses = sel => {
  const comps = compoundsOf(stripAttr(sel));
  for (let k = comps.length - 1; k >= 0; k--) { const cl = classesIn(stripFnPseudo(comps[k])); if (cl.length) return cl; }
  return [];
};

// ───────── ۶) مدل CSS: فایل‌ها به ترتیب بارگذاری، گروه‌بندی کلاس‌ها ─────────
// CSS قدیمی (مشمول ratchet، نه قاعده‌ی سخت): پنج فایل styles/legacy/ و هر CSS بیرون از styles/
export const isLegacyCss = f => !f.startsWith('styles/') || f.startsWith('styles/legacy/');
export function cssFiles() {
  const html = readRel('index.html'), out = [];
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = m[0];
    if (!/rel=["']stylesheet["']/.test(tag)) continue;
    const h = /href=["']([^"']+)["']/.exec(tag);
    if (!h || /^[a-z]+:/i.test(h[1])) continue;
    const f = h[1].replace(/^\.\//, '').split(/[?#]/)[0];
    if (f.endsWith('.css') && fs.existsSync(path.join(ROOT, f))) out.push(f);
  }
  return out.length ? out : fs.readdirSync(ROOT).filter(f => f.endsWith('.css')).sort(cmp);
}
// واحدهای JS/HTML که کلاس را لفظی به کار می‌برند ← Map(واحد ← Set(واژه‌ها))
function jsUnits() {
  const files = [...listJs(''), ...listJs('core'), ...listJs('ui'), ...listJs('features'), ...listJs('content')];
  const units = new Map();
  for (const f of files) {
    const set = new Set();
    for (const s of scanJs(readRel(f)).strings) for (const w of s.text.match(/[A-Za-z_][\w-]*/g) || []) set.add(w);
    units.set(f, set);
  }
  const set = new Set();
  for (const m of readRel('index.html').matchAll(/\bclass=["']([^"']*)["']/g)) for (const w of m[1].match(/[A-Za-z_][\w-]*/g) || []) set.add(w);
  units.set('index.html', set);
  return units;
}
let _model = null;
function cssModel() {
  if (_model) return _model;
  const files = cssFiles(), rules = [], defs = [], uses = [], decls = [], lineCounts = {};
  for (const file of files) {
    const r = scanCss(readRel(file)); lineCounts[file] = r.lineCount;
    for (const x of r.rules) rules.push({ ...x, file, id: rules.length });
    for (const d of r.defs) defs.push({ ...d, file });
    for (const u of r.uses) uses.push({ ...u, file });
    for (const d of r.decls) decls.push({ ...d, file });
  }
  for (const r of rules) r.owners = r.kind === 'rule' ? [...new Set(r.selectors.flatMap(ownerClasses))] : [];
  const owned = new Set(rules.flatMap(r => r.owners));
  const everyClass = new Set(rules.flatMap(r => (r.kind === 'rule' ? r.selectors.flatMap(allClasses) : [])));
  const units = jsUnits();
  const groupOf = new Map();   // کلاس ← { kind: 'M'|'U'|'P', key }
  for (const c of owned) {
    const users = [...units].filter(([, set]) => set.has(c)).map(([u]) => u);
    if (users.length === 1 && users[0].startsWith('features/')) groupOf.set(c, { kind: 'M', key: users[0] });
    else if (users.length === 1) groupOf.set(c, { kind: 'U', key: users[0] });
    else groupOf.set(c, { kind: 'P', key: c.split('-')[0] });
  }
  _model = { files, rules, defs, uses, decls, lineCounts, owned, everyClass, groupOf };
  return _model;
}
// ───────── ۶ب) معیارهای استایل برای ratchet (مرحله‌ی B) ─────────
// رنگ خام = #hex، rgb()/rgba()/hsl()/hsla()/hwb()/lab()/lch()/oklab()/oklch()/color() در مقدار اعلان، بیرون از url(...) و رشته (نام رنگ مثل white و transparent رنگ خام حساب نمی‌شود)
const RAW_COLOR_RE = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/g;
export const rawColors = value => (value.replace(/url\((?:[^()"']|"[^"]*"|'[^']*')*\)/gi, ' ').replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, ' ').match(RAW_COLOR_RE) || []);
export const importantCount = value => (value.match(/!\s*important/gi) || []).length;
// کلید انتخاب‌گر برای مقایسه‌ی «هم‌نام» بین فایل‌ها: متن انتخاب‌گر (فاصله‌ها یکی؛ @media در نظر گرفته نمی‌شود)؛ فقط قاعده و @keyframes
export const selectorKeys = r => (r.kind === 'rule' || r.kind === 'keyframes' ? r.selectors : []);
// شمار رنگ خام و !important و انتخاب‌گر تکراری (انتخاب‌گری که در فایل قدیمیِ دیگری هم هست) برای هر یک از پنج CSS قدیمی (فایل‌های بیرون از styles/)
export function styleMetrics() {
  const M = cssModel(), legacy = M.files.filter(isLegacyCss);
  const where = new Map();
  for (const r of M.rules) if (legacy.includes(r.file)) for (const k of selectorKeys(r)) { if (!where.has(k)) where.set(k, new Set()); where.get(k).add(r.file); }
  const files = {}, total = { rawColors: 0, important: 0, dupSelectors: 0 };
  for (const f of legacy) {
    const ds = M.decls.filter(d => d.file === f), mine = new Set(M.rules.filter(r => r.file === f).flatMap(selectorKeys));
    const m = { rawColors: ds.reduce((n, d) => n + rawColors(d.value).length, 0), important: ds.reduce((n, d) => n + importantCount(d.value), 0), dupSelectors: [...mine].filter(k => where.get(k).size > 1).length };
    files[f] = m; total.rawColors += m.rawColors; total.important += m.important;
  }
  total.dupSelectors = [...where.values()].filter(set => set.size > 1).length;
  return { files, total };
}
const baselineText = () => JSON.stringify({ _: HEADER + ' — ratchet پنج CSS قدیمی: افزایش = قرمز (make style-check)؛ کاهش مجاز (make index پایین می‌آورد، بالا نمی‌برد)', ...styleMetrics() }, null, 2) + '\n';
// افزایش‌های fresh نسبت به baseline ← فهرست متن؛ فایل تازه در baseline نبود = مبنایش صفر
export function baselineIncreases(old, fresh) {
  const out = [], keys = ['rawColors', 'important', 'dupSelectors'];
  for (const [f, m] of Object.entries(fresh.files)) for (const k of keys) { const was = (old.files?.[f]?.[k]) ?? 0; if (m[k] > was) out.push(`${f}: ${k} ${was} ← ${m[k]} (+${m[k] - was})`); }
  for (const k of keys) { const was = old.total?.[k] ?? 0; if (fresh.total[k] > was) out.push(`مجموع: ${k} ${was} ← ${fresh.total[k]} (+${fresh.total[k] - was})`); }
  return out;
}
// بازه‌های ادغام‌شده‌ی چند قاعده: پیاپی بودن در فایل (بدون قاعده‌ی دیگر در میان) و هم‌زمینه (ctx)
function intervals(rules) {
  const rs = rules.slice().sort((a, b) => a.id - b.id), out = [];
  for (const r of rs) {
    const p = out[out.length - 1];
    if (p && p.file === r.file && p.lastId + 1 === r.id && p.ctx === r.ctx) { p.b = Math.max(p.b, r.endLine); p.lastId = r.id; p.rules.push(r); }
    else out.push({ file: r.file, a: r.line, b: r.endLine, ctx: r.ctx, lastId: r.id, rules: [r] });
  }
  return out;
}
const ctxTag = ctx => (ctx ? `[${ctx}]` : '');
// «a-b, c-d ; [@media …] e-f» برای هر فایل یک خط (بازه‌های بدون زمینه اول، سپس به تفکیک @media/@supports)
function rangeLines(rules, indent = '- ') {
  const byFile = new Map();
  for (const iv of intervals(rules)) {
    if (!byFile.has(iv.file)) byFile.set(iv.file, new Map());
    const m = byFile.get(iv.file); if (!m.has(iv.ctx)) m.set(iv.ctx, []);
    m.get(iv.ctx).push(rng(iv.a, iv.b));
  }
  return cssModel().files.filter(f => byFile.has(f)).map(f => {
    const m = byFile.get(f), parts = [];
    if (m.has('')) parts.push(m.get('').join(', '));
    for (const [c, rs] of m) if (c) parts.push(`${ctxTag(c)} ${rs.join(', ')}`);
    return `${indent}${f}: ${parts.join(' ; ')}`;
  });
}

// ───────── ۷) css-index.md ─────────
function cssIndex() {
  const M = cssModel();
  const general = M.rules.filter(r => !r.owners.length);
  const groups = new Map();   // 'M|key' ← { classes:Set, rules:[] }
  for (const r of M.rules) {
    const gk = new Set(r.owners.map(c => { const g = M.groupOf.get(c); return `${g.kind}|${g.key}`; }));
    for (const k of gk) { if (!groups.has(k)) groups.set(k, { classes: new Set(), rules: [] }); groups.get(k).rules.push(r); }
  }
  for (const c of M.owned) { const g = M.groupOf.get(c); groups.get(`${g.kind}|${g.key}`).classes.add(c); }
  const section = kind => [...groups].filter(([k]) => k.startsWith(kind + '|')).sort((a, b) => cmp(a[0], b[0]));
  const nCls = M.owned.size, nRules = M.rules.length;
  const out = [HEADER, '', '# css-index — فهرست CSS بر پایه‌ی ماژول و پیشوند کلاس',
    `> ترتیب بارگذاری (index.html؛ بعدی روی قبلی غلبه می‌کند): ${M.files.map(f => `${f} (${M.lineCounts[f]} خط)`).join(' ← ')}.`,
    `> ${nRules} قاعده و ${nCls} کلاسِ «موضوع» (کلاسِ آخرین بخشِ انتخاب‌گر که کلاس دارد؛ مثلاً در \`.a .b svg\` کلاس b). محل دقیق یک کلاس: \`make css-find CLASS=نام\`؛ متغیرها: css-tokens.md.`,
    '> بخش ۱ = کلاسی که فقط یک ماژول `features/` آن را لفظی در رشته‌های JS دارد؛ بخش ۲ = همین برای فایل‌های دیگر (app.js، ui/…)؛ بخش ۳ = کلاسِ مشترک بین چند فایل یا بدون کاربرد لفظی در JS (مثلاً نام‌سازی پویا) به تفکیک پیشوند (بخش پیش از اولین «-»)؛ بخش ۴ = قاعده‌ی بی‌کلاس.',
    '> بازه‌ی `a-b` = از خط a تا b؛ بلوک‌های پیوسته (بدون قاعده‌ی دیگری در میان) ادغام شده‌اند؛ `[…]` = داخل @media/@supports. یک قاعده با چند کلاسِ موضوع در چند گروه می‌آید.', ''];
  const one = (title, g) => {
    out.push(`### ${title} — ${g.classes.size} کلاس، ${g.rules.length} قاعده`);
    out.push(`کلاس‌ها: ${[...g.classes].sort(cmp).join(', ')}`);
    if (g.classes.size > 8) {   // پیشوندهای دومنظوره‌ی گروه بزرگ (فقط پیشوند با ≥۲ کلاس)
      const pc = new Map();
      for (const c of g.classes) if (c.includes('-')) { const p = c.slice(0, c.indexOf('-') + 1); pc.set(p, (pc.get(p) || 0) + 1); }
      const ps = [...pc].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || cmp(a[0], b[0])).map(([p, n]) => `${p}(${n})`);
      if (ps.length) out.push(`پیشوندها: ${ps.join(' ')}`);
    }
    out.push(...rangeLines(g.rules), '');
  };
  out.push('## ۱) ماژول‌های features/ (کلاس‌های اختصاصی)', '');
  for (const [k, g] of section('M')) one(k.slice(2), g);
  const hasMod = new Set(section('M').map(([k]) => k.slice(2)));
  const noCss = listJs('features').filter(f => !hasMod.has(f));
  if (noCss.length) out.push(`ماژول‌های بدون کلاس اختصاصی (کلاس‌هایشان مشترک است یا قاعده‌ای ندارند): ${noCss.join(', ')}`, '');
  out.push('## ۲) فایل‌های دیگر (کلاس‌های اختصاصی)', '');
  for (const [k, g] of section('U')) one(k.slice(2), g);
  out.push('## ۳) پیشوند اصلی کلاس (کلاس‌های مشترک یا بدون کاربرد لفظی در JS)', '');
  const multi = [], single = [];
  for (const [k, g] of section('P')) (g.classes.size > 1 ? multi : single).push([k.slice(2), g]);
  for (const [p, g] of multi) one(`${p}-`, g);
  if (single.length) {
    out.push(`### کلاس‌های تکیِ بدون پیشوند مشترک — ${single.length} کلاس`);
    for (const [, g] of single) { const [c] = g.classes; const rl = rangeLines(g.rules, '').map(x => x.replace(/^(\S+): /, '$1 ')); out.push(`- ${c} — ${rl.join(' | ')}`); }
    out.push('');
  }
  out.push('## ۴) قاعده‌های عمومی (بدون کلاس: :root، عنصر، @keyframes، @font-face، ویژگی…)', '');
  for (const f of M.files) {
    const ivs = intervals(general.filter(r => r.file === f));
    if (!ivs.length) continue;
    out.push(`### ${f}`);
    for (const iv of ivs) {
      const sels = [...new Set(iv.rules.map(r => clip(r.selectors[0], 36)))];
      out.push(`- ${rng(iv.a, iv.b)}${ctxTag(iv.ctx)} — ${sels.slice(0, 3).join(' ; ')}${sels.length > 3 ? ` (+${sels.length - 3})` : ''}`);
    }
    out.push('');
  }
  return out.join('\n').replace(/\n+$/, '\n');
}

// ───────── ۸) css-tokens.md ─────────
function tokenModel() {
  const M = cssModel(), byName = new Map();
  for (const d of M.defs) { if (!byName.has(d.name)) byName.set(d.name, { name: d.name, defs: [], uses: 0, useFiles: new Map() }); byName.get(d.name).defs.push(d); }
  const undef = new Map();
  for (const u of M.uses) {
    const v = byName.get(u.name);
    if (v) { v.uses++; v.useFiles.set(u.file, (v.useFiles.get(u.file) || 0) + 1); }
    else undef.set(u.name, (undef.get(u.name) || 0) + 1);
  }
  return { M, vars: [...byName.values()].sort((a, b) => cmp(a.name, b.name)), undef };
}
const esc = s => s.replace(/\|/g, '\\|');
function cssTokens() {
  const { M, vars, undef } = tokenModel();
  const grp = v => v.name.slice(2).split('-')[0];
  const groups = new Map();
  for (const v of vars) { const g = grp(v); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(v); }
  const nDefs = vars.reduce((s, v) => s + v.defs.length, 0);
  const multiFile = vars.filter(v => new Set(v.defs.map(d => d.file)).size > 1);
  const out = [HEADER, '', '# css-tokens — متغیرهای CSS (custom properties)',
    `> ${vars.length} متغیر، ${nDefs} تعریف در ${M.files.length} فایل (ترتیب بارگذاری: ${M.files.join(' ← ')}). گروه = بخش اول نام پس از «--». محل همه‌ی تعریف‌های یک متغیر: \`make css-find CLASS=--نام\`.`,
    '> «تعریف» = فایل:خطِ اولین تعریف (به ترتیب بارگذاری) و مقدار آن؛ «×n» = تعداد کل تعریف‌ها (تم تیره/روشن و @media هم شمرده می‌شود)؛ «استفاده» = تعداد `var(--x)` در CSS.', ''];
  const single = [];
  out.push('## جدول متغیرها (به تفکیک گروه)', '');
  const row = v => `| \`${v.name}\` | \`${esc(clip(v.defs[0].value, 70))}\` | ${v.defs[0].file}:${v.defs[0].line}${v.defs.length > 1 ? ` ×${v.defs.length}` : ''} | ${v.uses} |`;
  for (const [g, vs] of [...groups].sort((a, b) => cmp(a[0], b[0]))) {
    if (vs.length === 1) { single.push(vs[0]); continue; }
    out.push(`### ${g} (${vs.length})`, '', '| متغیر | مقدار | تعریف | استفاده |', '|---|---|---|---|', ...vs.map(row), '');
  }
  if (single.length) out.push(`### سایر (گروه تک‌عضوی) (${single.length})`, '', '| متغیر | مقدار | تعریف | استفاده |', '|---|---|---|---|', ...single.map(row), '');
  out.push(`## بازتعریف‌شده در چند فایل (${multiFile.length} متغیر)`, '');
  for (const v of multiFile) out.push(`- \`${v.name}\`: ${v.defs.map(d => `${d.file}:${d.line} (${clip(d.sel, 28)}${d.ctx ? ' ' + clip(d.ctx, 24) : ''}) = ${clip(d.value, 36)}`).join(' · ')}`);
  out.push('');
  if (undef.size) out.push(`## استفاده‌شده ولی بدون تعریف در CSS (${undef.size}؛ احتمالاً از JS یا style درون‌خطی تنظیم می‌شوند)`, '', [...undef].sort((a, b) => cmp(a[0], b[0])).map(([k, c]) => `\`${k}\` (${c})`).join(', '), '');
  return out.join('\n').replace(/\n+$/, '\n');
}

// ───────── ۹) css-find ─────────
function cssFind(arg) {
  const M = cssModel();
  const out = [];
  if (arg.startsWith('--')) {
    const { vars } = tokenModel();
    let hit = vars.filter(v => v.name === arg);
    const pre = arg.endsWith('-') || arg.endsWith('*') ? arg.replace(/\*$/, '') : arg + '-';
    if (!hit.length || arg.endsWith('*') || arg.endsWith('-')) hit = vars.filter(v => v.name.startsWith(pre) || v.name === arg);
    for (const v of hit) {
      out.push(`${v.name} — ${v.defs.length} تعریف، ${v.uses} استفاده${v.uses ? ' (' + [...v.useFiles].map(([f, c]) => `${f} ${c}`).join('، ') + ')' : ''}`);
      for (const d of v.defs) out.push(`  ${d.file}:${d.line}  ${clip(d.sel, 60)}${d.ctx ? '  ' + ctxTag(clip(d.ctx, 50)) : ''}  = ${clip(d.value, 70)}`);
    }
    if (!hit.length) out.push(`متغیری با نام «${arg}» پیدا نشد.`);
    return { text: out.join('\n') + '\n', found: hit.length > 0 };
  }
  const prefixMode = arg.endsWith('-') || arg.endsWith('*');
  const name = arg.replace(/^\./, '').replace(/\*$/, '');
  const exactRules = [];
  const classRules = new Map();   // کلاس‌های هم‌پیشوند ← قاعده‌ها
  for (const r of M.rules) {
    if (r.kind !== 'rule') continue;
    for (const sel of r.selectors) {
      const cls = allClasses(sel);
      if (!prefixMode && cls.includes(name)) exactRules.push({ r, sel });
      for (const c of cls) if (c !== name && c.startsWith(prefixMode ? name : name + '-')) { if (!classRules.has(c)) classRules.set(c, new Set()); classRules.get(c).add(r); }
      if (prefixMode && cls.includes(name)) { if (!classRules.has(name)) classRules.set(name, new Set()); classRules.get(name).add(r); }
    }
  }
  if (exactRules.length) {
    const seen = new Set(), uniq = exactRules.filter(({ r, sel }) => { const k = r.id + '|' + sel; if (seen.has(k)) return false; seen.add(k); return true; });
    out.push(`.${name} — ${uniq.length} قاعده در ${new Set(uniq.map(x => x.r.file)).size} فایل (به ترتیب بارگذاری؛ بعدی روی قبلی غلبه می‌کند):`);
    for (const { r, sel } of uniq) out.push(`  ${r.file}:${rng(r.line, r.endLine)}  ${clip(sel, 90)}${r.ctx ? '  ' + ctxTag(clip(r.ctx, 50)) : ''}`);
  }
  if (classRules.size) {
    out.push(`${prefixMode ? 'پیشوند' : 'کلاس‌های هم‌پیشوند'} ${name}${prefixMode ? '' : '-'} — ${classRules.size} کلاس:`);
    for (const [c, rs] of [...classRules].sort((a, b) => cmp(a[0], b[0]))) out.push(`  ${c} — ${rangeLines([...rs], '').join(' | ')}`);
  }
  if (!out.length) out.push(`قاعده‌ای برای «${arg}» پیدا نشد.`);
  return { text: out.join('\n') + '\n', found: exactRules.length + classRules.size > 0 };
}

// ───────── ۱۰) ساخت و بررسی ─────────
export function buildAll() {
  _model = null;
  return new Map([['css-index.md', cssIndex()], ['css-tokens.md', cssTokens()], ['facts-view-index.md', factsViewIndex()], ['app-index.md', appIndex()], [BASELINE, baselineText()]]);
}
function build() {
  const dir = path.join(ROOT, OUT_DIR); fs.mkdirSync(dir, { recursive: true });
  let raised = [];
  for (const [name, txt] of buildAll()) {
    const p = path.join(dir, name);
    if (name === BASELINE && fs.existsSync(p)) { raised = baselineIncreases(JSON.parse(fs.readFileSync(p, 'utf8')), JSON.parse(txt)); if (raised.length) continue; }   // ratchet: baseline بالا نمی‌رود
    fs.writeFileSync(p, txt);
  }
  if (!raised.length) console.log(`✓ make index: ${NAMES.length} فایل در ${OUT_DIR}/ ساخته شد`);
  else { console.log(`✗ make index: ${NAMES.length - 1} ایندکس ساخته شد ولی ${BASELINE} بالا نرفت — این پنج CSS قدیمی بدتر شده‌اند (رنگ خام / !important / انتخاب‌گر تکراری)؛ اصلاح کن، نه baseline:`); for (const r of raised) console.log('  ' + r); process.exitCode = 1; }
}
function check() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vet-index-'));
  const bad = [];
  try {
    for (const [name, txt] of buildAll()) fs.writeFileSync(path.join(tmp, name), txt);
    for (const name of NAMES) {
      const fresh = fs.readFileSync(path.join(tmp, name)), p = path.join(ROOT, OUT_DIR, name);
      if (!fs.existsSync(p)) { bad.push(`${name}: فایل موجود نیست`); continue; }
      const old = fs.readFileSync(p);
      if (Buffer.compare(fresh, old) === 0) continue;
      const A = fresh.toString('utf8').split('\n'), B = old.toString('utf8').split('\n');
      let k = 0; while (k < A.length && k < B.length && A[k] === B[k]) k++;
      bad.push(`${name}: اولین تفاوت در خط ${k + 1} — تازه: «${clip(A[k] || '(پایان)', 70)}» | موجود: «${clip(B[k] || '(پایان)', 70)}»`);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  if (bad.length) {
    console.log(`✗ index-check: ایندکس کهنه است (${bad.length} فایل) ← اجرا کن: make index`);
    for (const b of bad) console.log('  ' + b);
    process.exitCode = 1;
  } else console.log(`✓ index-check: ${NAMES.length - 1} ایندکس (css-index، css-tokens، facts-view-index، app-index) و ${BASELINE} با کد فعلی یکسان است`);
}

// ───────── ۱۱) خط فرمان ─────────
const [cmd, ...rest] = process.argv.slice(2);
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {   // فقط هنگام اجرای مستقیم (import در بررسی‌های بیرونی بی‌اثر است)
  if (cmd === '--check') check();
  else if (cmd === 'css-find') {
    const arg = (rest[0] || '').trim();
    if (!arg) { console.error('کاربرد: make css-find CLASS=نام   (نام کلاس، پیشوند مثل fc- ، یا متغیر مثل --bg)'); process.exitCode = 2; }
    else { const r = cssFind(arg); process.stdout.write(r.text); if (!r.found) process.exitCode = 1; }
  } else if (!cmd || cmd === '--build') build();
  else { console.error('کاربرد: node scripts/make-index.mjs [--check | css-find <نام>]'); process.exitCode = 2; }
}
