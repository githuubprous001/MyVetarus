// ============================================================
// content/topics.js — ساخت مدل «درس ← مبحث ← جلسه» (خالص، بدون DOM/Dexie)
// جلسه‌ی اصطلاحات: همان شماره‌گذاری قدیمی `${subId}::${sessionNum}` (۱۰تایی روی ترتیب فایل) حفظ می‌شود تا سوابق
// قبلی (sessionProgress، آزمون‌ها) بدون مهاجرت درست بمانند.
// جلسه‌ی چکیده‌ها: برای هر سطح (پایه / چالشی) جدا، ده‌تا‌ده‌تا روی ترتیب (بخش ← ترتیب فایل)؛ هر سطح از جلسه‌ی ۱ شروع می‌شود.
// کلید `${subId}::s${factSection}::${level}::${n}`؛ جلسه‌ی آخرِ هر سطح با کمتر از ۱۰ مورد یک جلسه‌ی کامل و مستقل است.
// ============================================================
import { TOPICS, CURRICULA, DEFAULT_CURRICULUM } from '../data/topics.js';

export const SESSION_SIZE = 10;
export const LEVELS = ['basic', 'challenge'];
export const LEVEL_LABEL = { basic: 'پایه', challenge: 'چالشی' };

const chunk = (arr, n) => { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; };

function expandRanges(ranges, terms) {
  const idx = new Map(terms.map((t, i) => [t.id, i]));
  const out = [];
  for (const r of ranges || []) {
    const [a, b] = Array.isArray(r) ? r : [r, r];
    if (!idx.has(a) || !idx.has(b)) continue;
    for (let i = idx.get(a); i <= idx.get(b); i++) out.push(terms[i].id);
  }
  return out;
}

// مبحث‌های خودکار برای زیردرسی که در data/topics.js تعریف نشده: از section چکیده‌ها
function deriveDefs(sub, lesson) {
  const secs = new Map();
  for (const f of lesson.facts || []) if (!secs.has(f.sectionIndex)) secs.set(f.sectionIndex, f.section);
  const defs = [...secs].sort((a, b) => a[0] - b[0]).map(([i, name]) => ({ id: `${sub.id}.s${i}`, name, subId: sub.id, factSection: i, terms: null, derived: true }));
  if (!defs.length && (lesson.terms || []).length) defs.push({ id: `${sub.id}.all`, name: sub.name, subId: sub.id, factSection: null, terms: null, derived: true });
  if (defs.length && (lesson.terms || []).length) {
    // اصطلاح → مبحث: ۱) فیلد topicId/section اصطلاح، ۲) اکثریت پیوند چکیده، ۳) هم‌جواری ترتیب فایل
    const secOfTerm = new Map();
    for (const f of lesson.facts || []) for (const tid of f.terms || []) { const o = secOfTerm.get(tid) || {}; o[f.sectionIndex] = (o[f.sectionIndex] || 0) + 1; secOfTerm.set(tid, o); }
    const byDef = new Map(defs.map(d => [d.factSection, []])); let cur = defs[0].factSection;
    for (const t of lesson.terms) {
      const o = secOfTerm.get(t.id); let pick = null;
      if (t.section != null && byDef.has(t.section)) pick = t.section;
      else if (o) pick = Number(Object.entries(o).sort((a, b) => b[1] - a[1])[0][0]);
      if (pick == null || !byDef.has(pick)) pick = cur; else cur = pick;
      byDef.get(pick).push(t.id);
    }
    for (const d of defs) d.termIds = byDef.get(d.factSection);
  }
  return defs;
}

// lessons: Map<subId, lesson>  (lesson = خروجی loadLessonContent)
export function buildCourseTopics(course, lessons, { curriculum = DEFAULT_CURRICULUM } = {}) {
  const defs = [];
  const covered = new Set();
  // اولویت مبحث‌ها: ۱) lesson.topicDefs (درس JSON: ترتیب lesson.json، از پایه‌ای‌ترین تا تخصصی‌ترین)  ۲) data/topics.js  ۳) استخراج خودکار از section چکیده‌ها
  for (const d of TOPICS[course.id] || []) if (lessons.get(d.subId) && !lessons.get(d.subId).topicDefs) { defs.push({ ...d }); covered.add(d.subId); }
  for (const sub of course.subs) {
    const lesson = lessons.get(sub.id); if (!lesson || covered.has(sub.id)) continue;
    defs.push(...(lesson.topicDefs ? lesson.topicDefs.map(d => ({ ...d })) : deriveDefs(sub, lesson)));
  }
  const cur = CURRICULA[curriculum] || CURRICULA[DEFAULT_CURRICULUM];
  const order = cur.topicOrder?.[course.id];
  if (order?.length) { const rank = new Map(order.map((id, i) => [id, i])); defs.sort((a, b) => (rank.has(a.id) ? rank.get(a.id) : 1e6) - (rank.has(b.id) ? rank.get(b.id) : 1e6)); }

  // پایه‌ی شماره‌ی جلسه‌ی اصطلاحات (حفظ شماره‌گذاری قدیمی): به ترتیب «اولین اصطلاح در فایل»
  const bySub = new Map();
  const prepared = defs.map((d, order) => {
    const lesson = lessons.get(d.subId);
    const termIds = d.termIds || (d.terms ? expandRanges(d.terms, lesson.terms) : []);
    const termById = new Map(lesson.terms.map(t => [t.id, t]));
    const terms = termIds.map(id => termById.get(id)).filter(Boolean);
    const first = terms.length ? lesson.terms.indexOf(terms[0]) : Infinity;
    // یک مبحث می‌تواند چند بخش چکیده را در خود جمع کند (factSections؛ مثل فیزیولوژی ۱)؛ بدون آن فقط بخش factSection
    const secs = d.factSection == null ? [] : (d.factSections?.length ? d.factSections : [d.factSection]);
    const facts = lesson.facts.map((f, i) => ({ f, i })).filter(({ f }) => secs.includes(f.sectionIndex))
      .sort((a, b) => (secs.indexOf(a.f.sectionIndex) - secs.indexOf(b.f.sectionIndex)) || (LEVELS.indexOf(a.f.level) - LEVELS.indexOf(b.f.level)) || (a.i - b.i)).map(x => x.f);
    return { d, order, lesson, terms, first, facts, secs };
  });
  for (const p of prepared) { if (!bySub.has(p.d.subId)) bySub.set(p.d.subId, []); bySub.get(p.d.subId).push(p); }
  for (const list of bySub.values()) { let base = 0; for (const p of [...list].sort((a, b) => a.first - b.first)) { p.base = base; base += Math.ceil(p.terms.length / SESSION_SIZE); } }

  const topics = prepared.map(p => {
    const { d } = p;
    const termSessions = chunk(p.terms, SESSION_SIZE).map((ts, i) => ({ kind: 'term', subId: d.subId, sessionNum: p.base + i, key: `${d.subId}::${p.base + i}`, ids: ts.map(t => t.id), topicId: d.id, n: i }));
    // جلسه‌های چکیده: جدا برای هر سطح (پایه / چالشی) — هر جلسه ۱۰ چکیده، جز آخریِ هر سطح
    const factSessions = {};
    for (const lv of LEVELS) {
      const fs = p.facts.filter(f => f.level === lv);
      factSessions[lv] = chunk(fs, SESSION_SIZE).map((xs, i) => ({ kind: 'fact', subId: d.subId, level: lv, section: d.factSection, key: `${d.subId}::s${d.factSection}::${lv}::${i}`, ids: xs.map(f => f.id), topicId: d.id, n: i }));
    }
    return {
      id: d.id, name: cur.topicNames?.[d.id] || d.name, order: p.order, courseId: course.id, subId: d.subId, factSection: d.factSection, factSections: p.secs,
      terms: p.terms, facts: p.facts, termSessions, factSessions,
      factSessionsAll: [...factSessions.basic, ...factSessions.challenge],
    };
  });
  const sessionsAll = topics.flatMap(t => [...t.termSessions, ...t.factSessionsAll]);
  return { courseId: course.id, curriculum, topics, sessionsAll,
    totals: { termSessions: topics.reduce((a, t) => a + t.termSessions.length, 0), factSessions: topics.reduce((a, t) => a + t.factSessionsAll.length, 0),
              terms: topics.reduce((a, t) => a + t.terms.length, 0), facts: topics.reduce((a, t) => a + t.facts.length, 0) } };
}

export const topicById = (model, id) => model.topics.find(t => t.id === id) || null;
