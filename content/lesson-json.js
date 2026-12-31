// ============================================================
// content/lesson-json.js — بارگذاری «درس JSON» (data/lessons/<subId>/) و تبدیل به همان مدلی که برنامه از قبل می‌شناسد
// ماژول خالص: بدون DOM/Dexie. fetchJson از بیرون می‌آید (مرورگر: fetch؛ Node/تست: خواندن از دیسک).
//
// ساختار پوشه (هر درس):
//   lesson.json                 ← فهرست مبحث‌ها «به ترتیب نمایش» (از پایه‌ای‌ترین تا تخصصی‌ترین) + پیشوندها + شمارش‌ها
//   terms/NN-slug.json          ← اصطلاحات یک مبحث
//   facts/NN-slug.json          ← چکیده‌های (چکیده‌های) همان مبحث
//   stories.json                ← اختیاری
//
// پیوند اصطلاح↔چکیده فقط یک‌بار و سمت اصطلاح ذخیره می‌شود (term.factIds)؛ جهت برعکس (fact.terms) هنگام بارگذاری ساخته می‌شود.
// فیلدهای اختیاری (V6.5.4.55، از تبدیل فیزیو ۱): topic.factName = نام بخش چکیده‌ها اگر با نام مبحث فرق دارد؛
//   term.proposedFactIds = زیرمجموعه‌ی factIds که پیوندشان «پیشنهادی» (تأییدنشده) است؛ fact.termOrder = ترتیب چیپ اصطلاح‌ها اگر با ترتیب درس فرق دارد.
// خروجی دقیقاً شکل قدیمی درس را دارد ({terms, stories, facts, factsMeta}) + topicDefs برای ساخت مبحث‌ها (content/topics.js).
// ============================================================
import { h8 } from '../core/hash.js';

export const LESSON_SCHEMA = 1;
export const topicIdOf = (subId, n) => `${subId}.s${n}`;

const arr = v => (Array.isArray(v) ? v.filter(x => x != null && String(x).trim() !== '') : v ? [v] : []);
const norm = s => String(s ?? '').normalize('NFC').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();

// «Guyton 13th, ch.4» | «Guyton 13th, ch.4, p.120» | «Guyton 13th, ch.7 (جفت‌شدگی تحریک-انقباض)»  →  {raw, book, chapter[, page]}؛ بدون فصل = incomplete (همان قاعده‌ی build-facts)
export function parseSource(raw) {
  const m = String(raw).match(/^(.*?),\s*ch\.\s*(\d+)(?:\s*,\s*p\.?\s*(\d+))?(?:\s*\([^)]*\))?$/i);   // «(توضیح)» اختیاریِ پایان منبع — مثل build-facts
  if (m) return { raw: String(raw), book: m[1].trim(), chapter: +m[2], ...(m[3] ? { page: +m[3] } : {}) };
  return { raw: String(raw), book: String(raw), incomplete: true };
}
export const normalizeSource = s => (typeof s === 'string' ? parseSource(s) : s && s.raw ? s : parseSource(String(s?.raw ?? s ?? '')));

export const baseOf = dir => (String(dir).endsWith('/') ? String(dir) : String(dir) + '/');

export function contentHashOf(f) {
  const hints = [...f.clinical, ...f.exception];
  return h8([f.q, f.a, f.anchor, f.sources.map(s => s.raw).join('|'), hints.join('|'), f.species].map(norm).join('\u241F'));
}
export function metaHashOf(f) {
  return h8([f.terms.join('|'), f.section, f.level, f.contrast.join('|'), f.similar.join('|'), f.children.join('|')].map(norm).join('\u241F'));
}

export function normalizeFact(raw, topic, n) {
  const f = {
    id: raw.id, level: raw.level === 'challenge' ? 'challenge' : 'basic',
    section: topic.factName || topic.name, sectionIndex: n,
    q: raw.q ?? '', a: raw.a ?? '', anchor: raw.anchor ?? '',
    sources: arr(raw.sources).map(normalizeSource),
    contrast: arr(raw.contrast), similar: arr(raw.similar), children: arr(raw.children),
    clinical: arr(raw.clinical), exception: arr(raw.exception),
    terms: [], termsApproved: [], termsProposed: [],
    species: raw.species || 'unspecified',
    rev: Number.isInteger(raw.rev) && raw.rev > 0 ? raw.rev : 1,
  };
  if (raw.reviewStatus) f.reviewStatus = raw.reviewStatus;
  // V6.5.4.7: هشِ قدیمیِ متنی که فقط ظاهرش (جهت فلش‌ها) اصلاح شده؛ برای اینکه مرورهای قبلی «اصلاح شد» نخورند (fact-srs.js ← wasRevised)
  if (Array.isArray(raw.hashAliases) && raw.hashAliases.length) f.hashAliases = raw.hashAliases.map(String);
  f.contentHash = contentHashOf(f);
  if (Array.isArray(raw.termOrder)) f.termOrder = raw.termOrder;
  return f;
}

export function normalizeTerm(raw, topic, n) {
  return { ...raw, dict: raw.dict && typeof raw.dict === 'object' ? raw.dict : {}, factIds: arr(raw.factIds), topicId: topic.id, topicN: n, section: n };
}

// dir: «./data/lessons/physio1/» — خروجی: { terms, stories, facts, factsMeta, topicDefs, manifest, warnings }
export async function loadLessonDir(dir, { fetchJson, subId = null } = {}) {
  const base = baseOf(dir);
  const man = await fetchJson(base + 'lesson.json');
  if (!man || man.schema !== LESSON_SCHEMA || !Array.isArray(man.topics)) throw new Error(`lesson.json نامعتبر است (schema ${LESSON_SCHEMA} و topics لازم است): ${base}`);
  if (subId && man.lesson && man.lesson !== subId) throw new Error(`lesson.json برای «${man.lesson}» است نه «${subId}»`);
  const lessonId = subId || man.lesson;
  const topics = man.topics.map((t, i) => ({ ...t, n: i + 1, id: t.id || topicIdOf(lessonId, i + 1) }));

  // همه‌ی فایل‌ها هم‌زمان؛ اگر یکی نیامد کل درس رد می‌شود (نیمه‌کاره‌خواندن شماره‌ی جلسه‌ها را جابه‌جا می‌کند)
  const [termFiles, factFiles, storiesDoc] = await Promise.all([
    Promise.all(topics.map(t => (t.terms ? fetchJson(base + t.terms) : null))),
    Promise.all(topics.map(t => (t.facts ? fetchJson(base + t.facts) : null))),
    man.stories ? fetchJson(base + man.stories) : null,
  ]);

  const terms = [], facts = [], warnings = [], topicDefs = [];
  topics.forEach((t, i) => {
    const n = i + 1, ids = [];
    for (const raw of termFiles[i]?.terms || []) { const term = normalizeTerm(raw, t, n); terms.push(term); ids.push(term.id); }
    for (const raw of factFiles[i]?.facts || []) facts.push(normalizeFact(raw, t, n));
    topicDefs.push({ id: t.id, name: t.name, nameEn: t.nameEn, slug: t.slug, subId: lessonId, factSection: n, termIds: ids, terms: null, derived: false });
  });
  // groups (اختیاری): چند فایل مبحث در یک «مبحثِ نمایشی» جمع می‌شوند (مطابق بخش‌های فایل‌های اصلی چکیده، مثلاً قلب | تنفس | کلیه).
  // فایل‌ها و شناسه‌ها دست‌نخورده‌اند؛ فقط فهرست مبحث‌ها تجمیع می‌شود: factSection = شماره‌ی اولین عضو، factSections = همه‌ی اعضا، termIds = اصطلاح‌ها به ترتیب فایل‌ها.
  if (Array.isArray(man.groups) && man.groups.length) {
    const bySlug = new Map(topicDefs.map(d => [d.slug, d])); const used = new Set(), grouped = [];
    for (const g of man.groups) {
      const mem = (g.slugs || []).map(x => bySlug.get(x)).filter(Boolean);
      for (const x of g.slugs || []) if (!bySlug.has(x) || used.has(x)) warnings.push(`groups: «${x}» ناموجود یا تکراری است`); else used.add(x);
      if (!mem.length) continue;
      grouped.push({ id: g.id || `${lessonId}.g${grouped.length + 1}`, name: g.name, nameEn: g.nameEn, slug: g.slug || mem[0].slug, subId: lessonId,
        factSection: mem[0].factSection, factSections: mem.map(m => m.factSection), termIds: mem.flatMap(m => m.termIds), terms: null, derived: false });
    }
    // g.facts: چکیده‌هایی که در فایل مبحثِ دیگری ذخیره‌اند ولی طبق فایل اصلیِ بخش، به این گروه تعلق دارند (فقط عضویت عوض می‌شود، نه شناسه/فایل)
    for (const g of grouped) { const src = man.groups.find(x => (x.id || '') === g.id)?.facts || []; const set = new Set(src);
      for (const f of facts) if (set.has(f.id)) f.sectionIndex = g.factSection; }
    for (const d of topicDefs) if (!used.has(d.slug)) { warnings.push(`groups: مبحث «${d.slug}» در هیچ گروهی نیست؛ جدا نمایش داده می‌شود`); grouped.push(d); }
    topicDefs.splice(0, topicDefs.length, ...grouped.sort((a, b) => a.factSection - b.factSection));
  }

  // پیوند: term.factIds → fact.terms (ترتیب = ترتیب اصطلاح‌ها در درس)
  const factById = new Map(facts.map(f => [f.id, f]));
  for (const term of terms) for (const fid of term.factIds) {
    const f = factById.get(fid);
    if (!f) { warnings.push(`${term.id}: چکیده ${fid} وجود ندارد`); continue; }
    if (!f.terms.includes(term.id)) f.terms.push(term.id);
  }
  const proposed = new Set(terms.flatMap(t => arr(t.proposedFactIds).map(fid => `${t.id}|${fid}`)));
  for (const f of facts) {
    if (f.termOrder) { const o = f.termOrder; delete f.termOrder; const at = id => (o.includes(id) ? o.indexOf(id) : o.length); f.terms.sort((a, b) => at(a) - at(b)); }   // پیوندِ بیرون از termOrder آخر می‌آید
    f.termsProposed = f.terms.filter(tid => proposed.has(`${tid}|${f.id}`));
    f.termsApproved = f.terms.filter(tid => !proposed.has(`${tid}|${f.id}`));
    f.metaHash = metaHashOf(f);
  }

  const stories = Array.isArray(storiesDoc) ? storiesDoc : storiesDoc?.stories || [];
  const factsMeta = {
    schemaVersion: 1, subId: lessonId, prefix: man.prefixes?.fact || null, format: 'lesson-json',
    counts: {
      facts: facts.length, basic: facts.filter(f => f.level === 'basic').length, challenge: facts.filter(f => f.level === 'challenge').length,
      incompleteSources: facts.filter(f => f.sources.some(s => s.incomplete)).length, sections: topics.length,
      proposedLinkFacts: facts.filter(f => f.termsProposed.length).length, approvedLinkFacts: facts.filter(f => f.termsApproved.length).length,
    },
  };
  return { terms, stories, facts, factsMeta, topicDefs, manifest: man, warnings };
}

// fetchJson با حافظه‌ی نهان (یک URL فقط یک‌بار گرفته می‌شود؛ شکست کش نمی‌شود). clear() برای محتوای تازه.
export function createJsonFetcher(fetchImpl) {
  const cache = new Map();
  const fn = url => {
    if (!cache.has(url)) cache.set(url, Promise.resolve().then(() => fetchImpl(url)).then(r => {
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return r.json();
    }).catch(e => { cache.delete(url); throw e; }));
    return cache.get(url);
  };
  fn.clear = () => cache.clear();
  return fn;
}
