// ============================================================
// content/loader.js — بارگذاری درس از مانیفست (courses.js) + قابلیت‌ها + lookup (۷.۱)
// ماژول خالص: بدون DOM/Dexie. importer/fileExists/fetchJson از بیرون تزریق می‌شود (مسیر نسبی import به app.js وابسته است).
// دو قالب محتوا (ردیف courses.js):
//   ۱) درس JSON (جدید، اولویت‌دار):  content:{ dir:'./data/lessons/<subId>/' }  ← lesson.json + terms/ + facts/ (content/lesson-json.js)
//   ۲) قدیمی (md→facts.js):          content:{ terms:'./data/x.js', facts:'./data/x.facts.js' }  ← فقط تا جایگزینی درس
// تا وقتی ردیف هنوز terms/facts قدیمی دارد، همان‌ها خوانده می‌شوند (بدون هیچ درخواستِ اضافه)؛ `node scripts/lessons.mjs activate <درس>` آن‌ها را برمی‌دارد و درس JSON جایگزین می‌شود.
// ردیفِ فقط-dir که lesson.json ندارد (مثلاً در DEV_MODE) «خالی» است و بی‌صدا رد می‌شود.
// ============================================================
import { loadLessonDir, baseOf } from './lesson-json.js';
export { createJsonFetcher } from './lesson-json.js';

export function visibleCourses(courses, { dev = false } = {}) {
  return courses.map(c => ({ ...c, subs: c.subs.filter(s => dev || (s.status || 'ready') !== 'hidden') })).filter(c => c.subs.length);
}

export function findSub(courses, id) {
  for (const c of courses) for (const s of c.subs) if (s.id === id) return { course: c, sub: s };
  return null;
}

// سازگاری عقب‌رو: اگر content نبود و file بود، terms:file فرض می‌شود
export function contentOf(sub) {
  if (sub.content && Object.keys(sub.content).length) return sub.content;
  return sub.file ? { terms: sub.file } : {};
}

const firstExport = m => Object.values(m).find(v => v && typeof v === 'object') || null;

export function buildLookups(lesson) {
  const factsById = new Map((lesson.facts || []).map(f => [f.id, f]));
  const termsById = new Map((lesson.terms || []).filter(t => t.id).map(t => [t.id, t]));
  const termToFacts = new Map();       // termId → [factId]  (پیوند معکوس؛ شامل پیشنهادی)
  const termToFactsApproved = new Map();
  for (const f of lesson.facts || []) {
    for (const tid of f.terms || []) {
      if (!termToFacts.has(tid)) termToFacts.set(tid, []);
      termToFacts.get(tid).push(f.id);
    }
    for (const tid of f.termsApproved || []) {
      if (!termToFactsApproved.has(tid)) termToFactsApproved.set(tid, []);
      termToFactsApproved.get(tid).push(f.id);
    }
  }
  return { factsById, termsById, termToFacts, termToFactsApproved };
}

// فهرست URLهای محتوای یک ردیف (برای precache/Gate/Lint) — dir و فایل‌های قدیمی
export const lessonDirOf = sub => { const d = contentOf(sub).dir; return d ? baseOf(d) : null; };

// → { terms, stories, facts, factsMeta, topicDefs?, features, lookups }  یا throw Error('empty')
export async function loadLessonContent(sub, { fileExists, importer, fetchJson }) {
  const c = contentOf(sub);
  let lesson = { terms: [], stories: [], facts: [], factsMeta: null };
  const dir = lessonDirOf(sub);
  if (dir && fetchJson && !c.terms && !c.facts && await fileExists(dir + 'lesson.json')) {
    const d = await loadLessonDir(dir, { fetchJson, subId: sub.id });
    lesson = { terms: d.terms, stories: d.stories, facts: d.facts, factsMeta: d.factsMeta, topicDefs: d.topicDefs, warnings: d.warnings };
  } else {
    if (c.terms && await fileExists(c.terms)) {
      const d = firstExport(await importer(c.terms)) || {};
      lesson.terms = d.terms || []; lesson.stories = d.stories || [];
    }
    if (c.facts && await fileExists(c.facts)) {
      const d = firstExport(await importer(c.facts)) || {};
      lesson.factsMeta = d; lesson.facts = d.facts || [];
    }
  }
  // draft در حالت کاربر نمایش داده نمی‌شود (۶.۴)
  lesson.facts = lesson.facts.filter(f => (f.reviewStatus || 'self_reviewed') !== 'draft');
  if (!lesson.terms.length && !lesson.facts.length) { const e = new Error('empty'); e.code = 'empty'; throw e; }
  lesson.features = { terms: lesson.terms.length > 0, facts: lesson.facts.length > 0, stories: lesson.stories.length > 0 };
  lesson.factsOnly = !lesson.features.terms;
  lesson.lookups = buildLookups(lesson);
  return lesson;
}

// تعداد جلسه‌ها: بدون اصطلاح = ۰ (B6)، نه ۱۰
export function numSessions(termCount, sessionSize) {
  return termCount > 0 ? Math.max(1, Math.ceil(termCount / sessionSize)) : 0;
}
