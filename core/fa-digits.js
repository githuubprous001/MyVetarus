// ============================================================
// core/fa-digits.js — تبدیل مرکزی ارقام به فارسی (بخش ۱۳)
// فقط لایه‌ی نمایش: داده‌ی عددی در محاسبات و پایگاه داده لاتین/عدد واقعی می‌ماند.
// - fa(n): عدد یا رشته → رشته با ارقام فارسی
// - digitizeText(str): ارقام «توکن‌های عددی خالص» فارسی می‌شوند؛ توکن‌های مخلوط با حروف لاتین
//   (PY1-001, B12, 13th, mmHg120, ATP2) دست‌نخورده می‌مانند تا شناسه‌ها و نام‌های علمی سالم بماند.
// - installDigitizer(root): MutationObserver که متن‌های پویا (SVG، toast، tooltip، aria) را هم تبدیل می‌کند.
// ============================================================

const FA = '۰۱۲۳۴۵۶۷۸۹';
const AR = '٠١٢٣٤٥٦٧٨٩';
export const toFaDigits = s => String(s).replace(/[0-9]/g, d => FA[+d]);
export const fa = n => (n === null || n === undefined || Number.isNaN(n)) ? '—' : toFaDigits(n);
// ورودی کاربر (فارسی/عربی/لاتین) → رشته‌ی لاتین برای پارس
export const toEnDigits = s => String(s ?? '').replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => AR.indexOf(d));
export const parseIntFa = (s, fallback = 0) => { const n = parseInt(toEnDigits(s).replace(/[^\d-]/g, ''), 10); return Number.isFinite(n) ? n : fallback; };

// درصد: علامت ٪ همیشه «سمت چپِ» عدد (V6.4.1). ترتیب منطقی «٪ سپس رقم‌ها» داخل یک جزیره‌ی چپ‌به‌راست (LRI…PDI)
// قرار می‌گیرد تا چیدمان به متن اطراف و جهت پاراگراف وابسته نباشد (در HTML، SVG، title و aria-label یکسان است).
export const pctFa = n => `\u2066٪${n}\u2069`;

const HAS_LATIN = /[A-Za-z]/;
const PURE_NUM = /^[\d]+(?:[.,٫٬:/\-][\d]+)*[%٪]?$/;
// هر «توکن» = دنباله‌ای بدون فاصله؛ نقطه‌گذاری لبه‌ها جدا بررسی می‌شود
export function digitizeText(str) {
  const s = String(str ?? '');
  if (!/[0-9]/.test(s)) return s;
  return s.replace(/[^\s\u200c]+/g, tok => {
    if (!/[0-9]/.test(tok)) return tok;
    if (HAS_LATIN.test(tok)) return tok;                     // PY1-001, 13th, B12, 70mV
    const core = tok.replace(/^[^\d]+|[^\d%٪]+$/g, '');       // نقطه‌گذاری لبه (، ) : …
    if (core && PURE_NUM.test(core)) return toFaDigits(tok);
    return tok;
  });
}

const SKIP_SEL = 'script,style,textarea,input,code,pre,kbd,samp,[contenteditable="true"],[data-latin],.fact-id,.ltr-run,bdi[dir="ltr"],[dir="ltr"] .latin-only,.sheet-title[dir="ltr"],.term-usage';
const ATTRS = ['title', 'aria-label', 'placeholder'];

function skipNode(el) { return !!(el && el.closest && el.closest(SKIP_SEL)); }

export function digitizeTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { const p = root.parentElement; if (p && !skipNode(p)) { const v = digitizeText(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; } return; }
  if (root.nodeType !== 1) return;
  if (skipNode(root)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let n; const batch = [];
  while ((n = w.nextNode())) batch.push(n);
  for (const t of batch) { const p = t.parentElement; if (!p || skipNode(p)) continue; const v = digitizeText(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; }
  const els = root.matches?.('[title],[aria-label],[placeholder]') ? [root, ...root.querySelectorAll('[title],[aria-label],[placeholder]')] : [...root.querySelectorAll('[title],[aria-label],[placeholder]')];
  for (const el of els) { if (skipNode(el)) continue; for (const a of ATTRS) { const v = el.getAttribute(a); if (v && /[0-9]/.test(v)) { const d = digitizeText(v); if (d !== v) el.setAttribute(a, d); } } }
}

let observer = null, raf = 0; const pending = new Set();
export function installDigitizer(root = document.body) {
  if (typeof MutationObserver === 'undefined' || observer) return;
  const flush = () => { raf = 0; const items = [...pending]; pending.clear(); observer?.disconnect(); try { for (const n of items) if (n.isConnected !== false) digitizeTree(n); } finally { observer?.observe(root, OPTS); } };
  const OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS };
  observer = new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'childList') m.addedNodes.forEach(n => pending.add(n));
      else if (m.type === 'characterData') pending.add(m.target);
      else if (m.type === 'attributes') pending.add(m.target);
    }
    if (!raf) raf = requestAnimationFrame(flush);
  });
  observer.observe(root, OPTS);
  digitizeTree(root);
}
