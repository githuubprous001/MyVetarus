// content/search.js — جستجوی محلی در اصطلاح و چکیده (برای ابزار agent و جستجوی یکپارچه). خالص، بدون DOM.
export const normFa = x => String(x ?? '').normalize('NFC').toLowerCase().replace(/[\u0640\u064b-\u065f\u0670]/g, '').replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/ۀ/g, 'ه').replace(/[\u200c\u200f\u200e]/g, ' ')
  .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ').trim();

const cut = (s, n = 140) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
// سقف ۵تایی فقط برای «ابزار agent دستیار هوشمند» است (خروجی کوتاه برای مدل). صفحه‌ی نتایج جستجوی کاربر از
// موتور جامع پایین (searchIndex) استفاده می‌کند و هیچ سقفی ندارد.
export const AGENT_MAX_RESULTS = 5;
export const MAX_RESULTS = AGENT_MAX_RESULTS;

// lessons: [{ id, terms, facts }]
export function searchContent(lessons, { query, types, courseId, level, limit } = {}) {
  const q = normFa(query); if (!q) return { error: 'query لازم است' };
  const want = new Set(Array.isArray(types) && types.length ? types : ['term', 'fact']);
  if (level) want.delete('term');          // level فقط برای چکیده معنا دارد
  const max = Math.max(1, Math.min(Number(limit) || MAX_RESULTS, MAX_RESULTS));
  const hits = [];
  for (const L of lessons) {
    if (courseId && L.id !== courseId) continue;
    if (want.has('fact')) for (const f of L.facts || []) {
      if (level && f.level !== level) continue;
      let score = 0;
      if (normFa(f.id) === q) score = 100;
      else if (normFa(f.q).includes(q)) score = 60;
      else if (normFa(f.anchor).includes(q)) score = 40;
      else if (normFa([f.a, ...(f.clinical || []), ...(f.exception || [])].join(' ')).includes(q)) score = 30;
      if (score) hits.push({ score, r: { type: 'fact', id: f.id, courseId: L.id, title: f.q, snippet: cut(f.a) } });
    }
    if (want.has('term')) for (const t of L.terms || []) {
      let score = 0;
      const names = [t.en, t.fa, ...(t.aliases || [])].map(normFa);
      if (names.some(n => n === q)) score = 90;
      else if (names.some(n => n.includes(q))) score = 55;
      else if (normFa(t.contextMeaning).includes(q) || normFa(t.definition).includes(q)) score = 25;
      if (score) hits.push({ score, r: { type: 'term', id: t.id || t.en, courseId: L.id, title: `${t.en} — ${t.fa}`, snippet: cut(t.definition || t.contextMeaning) } });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, max).map(h => h.r);
}

export function getContent(lessons, { type, id } = {}) {
  if (!['fact', 'term'].includes(type) || !id) return { error: 'type (fact|term) و id لازم‌اند' };
  for (const L of lessons) {
    const termTitle = tid => { const t = (L.terms || []).find(x => x.id === tid); return t ? { id: t.id, title: `${t.en} — ${t.fa}` } : null; };
    if (type === 'fact') {
      const f = (L.facts || []).find(x => x.id === id); if (!f) continue;
      return { type, id: f.id, courseId: L.id, level: f.level, section: f.section, q: f.q, a: f.a, anchor: f.anchor,
        sources: (f.sources || []).map(s => s.raw), clinical: f.clinical || [], exception: f.exception || [],
        contrast: f.contrast || [], similar: f.similar || [], terms: (f.terms || []).map(termTitle).filter(Boolean), rev: f.rev };
    }
    const t = (L.terms || []).find(x => x.id === id || x.en === id); if (!t) continue;
    const facts = (L.facts || []).filter(f => (f.terms || []).includes(t.id)).map(f => ({ id: f.id, title: f.q }));
    return { type, id: t.id, courseId: L.id, en: t.en, fa: t.fa, contextMeaning: t.contextMeaning, ...(t.definition ? { definition: t.definition } : {}), usage: t.usage, mnemonic: t.mnemonic, facts };
  }
  return { error: `«${id}» در محتوای وِت پیدا نشد` };
}


// ============================================================
// موتور جستجوی جامع دانشنامه‌ی وِت (بخش ۸) — کل محتوای محلی، آفلاین، فارسی/انگلیسی، بدون سقف نتیجه
// ============================================================
export const FACT_FIELDS = ['q', 'a', 'anchor', 'contrast', 'similar', 'clinical', 'children', 'exception'];
export const FACT_FIELD_LABEL = { q: 'سؤال', a: 'پاسخ', anchor: 'لنگر', contrast: 'متضاد', similar: 'مشابه', clinical: 'بالینی', children: 'زیرمجموعه', exception: 'استثنا' };
// فیلدهای ارتباطی/فنی اصطلاح که وارد متن جستجو نمی‌شوند
const TERM_EXCLUDE = new Set(['id', 'type', 'facts', 'factIds', 'terms', 'related', 'relations', 'links', 'termsApproved', 'termsProposed', 'sources', 'rev', 'contentHash', 'metaHash', 'isPhrase',
  // درس‌های JSON: برچسب‌های فنی/تألیفی (رتبه، مبحث، audit) در جستجو نمی‌آیند
  'proposedFactIds', 'tier', 'topicId', 'topicN', 'section', 'curriculumRole', 'audit']);
export const TERM_FIELD_LABEL = { en: 'واژه', fa: 'معادل فارسی', aliases: 'نام‌های دیگر', contextMeaning: 'معنی', usage: 'کاربرد', mnemonic: 'یادآور', dict: 'واژه‌نامه', examples: 'مثال‌ها', synonyms: 'مترادف‌ها',
  definition: 'تعریف', abbr: 'مخفف', faAliases: 'معادل‌های دیگر', plural: 'جمع', variants: 'صورت‌های دیگر', forms: 'صورت‌ها', senseLabel: 'بافت معنی', moreSenses: 'معنی‌های دیگر' };

// تبدیل بازگشتی هر مقدار (رشته/آرایه/شیء) به متن‌های قابل‌جستجو
export function collectStrings(v, exclude = TERM_EXCLUDE, key = '') {
  if (v === null || v === undefined) return [];
  if (typeof v === 'string') return v.trim() ? [v] : [];
  if (typeof v === 'number') return [String(v)];
  if (Array.isArray(v)) return v.flatMap(x => collectStrings(x, exclude, key));
  if (typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => (exclude.has(k) ? [] : [...(key === 'dict' ? [k] : []), ...collectStrings(x, exclude, k)]));
  return [];
}

const tokensOf = q => normFa(q).split(' ').filter(Boolean);

// lessons: [{ subId, courseId, courseName, terms, facts, topicOfTerm(id), topicOfFact(id) }]، notes: [{id,title,text}]
export function buildSearchIndex({ lessons = [], notes = [] } = {}) {
  const docs = [];
  for (const L of lessons) {
    const termMap = new Map((L.terms || []).map(t => [t.id, t]));
    for (const f of L.facts || []) {
      const fields = FACT_FIELDS.map(k => ({ k, label: FACT_FIELD_LABEL[k], text: collectStrings(f[k]).join(' ؛ ') })).filter(x => x.text);
      docs.push({ type: 'fact', id: f.id, subId: L.subId, courseId: L.courseId, courseName: L.courseName, topicName: L.topicNameOfFact?.(f) || f.section || '', sessionName: L.sessionNameOfFact?.(f) || '', title: f.q, fields, item: f, related: (f.terms || []).map(id => termMap.get(id)).filter(Boolean).map(t => ({ en: t.en, fa: t.fa })) });
    }
    for (const t of L.terms || []) {
      const keys = Object.keys(t).filter(k => !TERM_EXCLUDE.has(k));
      const fields = keys.map(k => ({ k, label: TERM_FIELD_LABEL[k] || k, text: collectStrings(t[k], TERM_EXCLUDE, k).join(' ؛ ') })).filter(x => x.text);
      docs.push({ type: 'term', id: t.id || t.en, subId: L.subId, courseId: L.courseId, courseName: L.courseName, topicName: L.topicNameOfTerm?.(t) || '', sessionName: L.sessionNameOfTerm?.(t) || '', title: `${t.en} — ${t.fa}`, fields, item: t });
    }
  }
  for (const n of notes) docs.push({ type: 'note', id: n.id, subId: null, courseId: null, courseName: '', topicName: '', sessionName: '', title: n.title, fields: [{ k: 'title', label: 'عنوان', text: n.title }, { k: 'text', label: 'متن', text: n.text }].filter(x => x.text), item: n });
  for (const d of docs) { for (const f of d.fields) f.norm = normFa(f.text); d.idNorm = normFa(d.id); d.titleNorm = normFa(d.title); }
  return { docs, size: docs.length };
}

// همه‌ی نتایج مرتب‌شده (بدون سقف). ترتیب: انطباق عبارت کامل در عنوان ← عبارت در فیلدها ← همه‌ی کلمات (در هر فیلد/پراکنده)
export function searchIndex(index, query, { types } = {}) {
  const q = normFa(query); if (!q) return [];
  const toks = tokensOf(query); const want = types ? new Set(types) : null; const out = [];
  for (const d of index.docs) {
    if (want && !want.has(d.type)) continue;
    let score = 0; const hitFields = [];
    if (d.idNorm === q) score = 120;   // کد دقیق (Phy-T001 / Phy-A001) اول می‌آید
    if (d.titleNorm === q) score = Math.max(score, 110);
    else if (d.titleNorm.startsWith(q)) score = Math.max(score, 90);
    else if (d.titleNorm.includes(q)) score = Math.max(score, 80);
    for (const f of d.fields) {
      if (f.norm.includes(q)) { hitFields.push(f.k); score = Math.max(score, f.k === 'q' || f.k === 'en' || f.k === 'fa' ? 70 : 50); }
    }
    if (!score && toks.length > 1) {
      const allIn = d.fields.find(f => toks.every(t => f.norm.includes(t)));
      if (allIn) { hitFields.push(allIn.k); score = 40; }
      else { const blob = d.fields.map(f => f.norm).join(' '); if (toks.every(t => blob.includes(t))) { for (const f of d.fields) if (toks.some(t => f.norm.includes(t))) hitFields.push(f.k); score = 25; } }
    }
    if (score) out.push({ score, d, hitFields: [...new Set(hitFields)] });
  }
  out.sort((a, b) => b.score - a.score || (a.d.type > b.d.type ? 1 : a.d.type < b.d.type ? -1 : 0) || (a.d.id > b.d.id ? 1 : -1));
  return out;
}

// ---- هایلایت امن: متن اصلی escape می‌شود و فقط <mark> ساخته می‌شود؛ HTML خام هرگز تزریق نمی‌شود ----
const escHtml = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
function normWithMap(text) {
  let norm = ''; const map = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    // V6.4.7.34: فاصله/نیم‌فاصله یک فاصله‌ی تکی در متن نرمال می‌ماند (قبلاً حذف می‌شد و انطباق می‌توانست از وسط دو کلمه رد شود)
    if (/[\s\u200c\u200e\u200f]/.test(ch)) { if (norm.length && norm[norm.length - 1] !== ' ') { norm += ' '; map.push(i); } continue; }
    const c = normFa(ch); for (let j = 0; j < c.length; j++) { norm += c[j]; map.push(i); }
  }
  return { norm, map };
}
// V6.4.7.34: بازه‌های انطباق (اندیس در متن اصلی، مرتب و بدون هم‌پوشانی) — مشترک بین هایلایت ردیف‌های لیست چکیده‌ها و رنگی‌شدنِ پنجره‌ی چکیده
export function matchRanges(text, query) {
  const src = String(text ?? ''); const toks = [...new Set([normFa(query), ...tokensOf(query)])].filter(Boolean).sort((a, b) => b.length - a.length);
  if (!toks.length || !src) return [];
  const { norm, map } = normWithMap(src); const marks = [];
  for (const t of toks) { let i = 0; while ((i = norm.indexOf(t, i)) >= 0) { marks.push([map[i], map[i + t.length - 1] + 1]); i += Math.max(1, t.length); } }
  marks.sort((a, b) => a[0] - b[0]); const merged = [];
  for (const m of marks) { const l = merged[merged.length - 1]; if (l && m[0] <= l[1]) l[1] = Math.max(l[1], m[1]); else merged.push([...m]); }
  return merged;
}
// cls: کلاس اختیاری؛ بدون آن همان <mark> قبلی (جستجوی صفحه‌ی اصلی) ساخته می‌شود
export function highlightHtml(text, query, cls) {
  const src = String(text ?? ''); const merged = matchRanges(src, query);
  if (!merged.length) return escHtml(src);
  const [open, close] = cls ? [`<span class="${cls}">`, '</span>'] : ['<mark>', '</mark>'];   // با کلاس: span (تا استایل عمومی mark تداخل نکند)
  let out = '', pos = 0; for (const [a, b] of merged) { out += escHtml(src.slice(pos, a)) + open + escHtml(src.slice(a, b)) + close; pos = b; }
  return out + escHtml(src.slice(pos));
}
// برش کوتاه اطراف اولین انطباق (برای پیشنهادهای خودکار)
export function snippetAround(text, query, len = 90) {
  const src = String(text ?? ''); const { norm, map } = normWithMap(src); const i = norm.indexOf(normFa(query));
  if (i < 0 || src.length <= len) return src.slice(0, len);
  const start = Math.max(0, map[i] - 25); return (start ? '…' : '') + src.slice(start, start + len) + (start + len < src.length ? '…' : '');
}


// ایزوله‌ی جهت (Bidi) برای عبارت‌های لاتین داخل HTML امن‌شده: فقط بین تگ‌ها و بدون شکستن entityها (&amp; ...)
export function isolateLatinHtml(html) {
  const RUN = /&(?:amp|lt|gt|quot|#39);|(?:[0-9]+-(?=[A-Za-z]))?[A-Za-z][A-Za-z0-9_+\-'’./]*(?:\s+[A-Za-z][A-Za-z0-9_+\-'’./]*)*/g;
  return String(html).split(/(<[^>]+>)/).map(part => part.startsWith('<') ? part : part.replace(RUN, m => (m.startsWith('&') ? m : `<bdi dir="ltr" class="ltr-run">${m}</bdi>`))).join('');
}
