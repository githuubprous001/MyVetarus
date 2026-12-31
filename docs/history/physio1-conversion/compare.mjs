// ============================================================
// docs/history/physio1-conversion/compare.mjs — برابریِ فیلدبه‌فیلدِ فیزیو ۱ قدیم (کپی ثابت) و JSON
// اجرا از ریشه: node docs/history/physio1-conversion/compare.mjs
// هر دو با همان loader و سازنده‌ی مبحث‌های برنامه بارگذاری می‌شوند. خروج ۱ = فرقِ پیش‌بینی‌نشده.
// بخش‌ها: ۱) بارگذاری  ۲) فیلدبه‌فیلد  ۳) پیوندها، مبحث‌ها و جلسه‌ها
// ============================================================
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { isDeepStrictEqual as eq } from 'node:util';
const root = path.resolve('.');
const imp = f => import(pathToFileURL(path.join(root, f)).href);
const { loadLessonContent } = await imp('content/loader.js');
const { buildCourseTopics } = await imp('content/topics.js');
const { COURSES } = await imp('data/courses.js');

// ۱) بارگذاری
const course = COURSES.find(c => c.id === 'physiology');
const io = { fileExists: async u => fs.existsSync(path.join(root, u)), importer: u => imp(u), fetchJson: async u => JSON.parse(fs.readFileSync(path.join(root, u), 'utf8')) };
const FX = './tests/fixtures/legacy-physio1/';
async function load(legacy) {
  const lessons = new Map();
  for (const sub of course.subs) lessons.set(sub.id, await loadLessonContent(legacy && sub.id === 'physio1' ? { ...sub, content: { terms: FX + 'physio1.js', facts: FX + 'physio1.facts.js' } } : sub, io));
  return { l: lessons.get('physio1'), model: buildCourseTopics(course, lessons) };
}
const a = await load(true), b = await load(false);

// ۲) فیلدبه‌فیلد (فرق‌های مجاز: section اصطلاح = شماره‌ی مبحث، و فیلدهای تازه‌ی قالب JSON)
const EXPECTED = new Set(['term.section', 'term.factIds', 'term.topicId', 'term.topicN', 'term.proposedFactIds']);
let bad = 0;
const check = (ok, label) => { console.log(ok ? '✓' : '✗', label); if (!ok) bad++; };
console.log('مجموعه.فیلد | برابر | متفاوت');
for (const [name, xs, ys] of [['term', a.l.terms, b.l.terms], ['fact', a.l.facts, b.l.facts]]) {
  check(eq(xs.map(x => x.id), ys.map(x => x.id)), `${name}: شناسه و ترتیب (${xs.length})`);
  for (const k of new Set([...xs, ...ys].flatMap(Object.keys))) {
    const diff = xs.filter((x, i) => !eq(x[k], ys[i]?.[k])).length, id = `${name}.${k}`;
    console.log(`${diff && !EXPECTED.has(id) ? '✗ ' : ''}${id} | ${xs.length - diff} | ${diff}${diff && EXPECTED.has(id) ? ' (پیش‌بینی‌شده)' : ''}`);
    if (diff && !EXPECTED.has(id)) bad++;
  }
}

// ۳) پیوندها، مبحث‌ها و جلسه‌ها
const links = m => [...m].sort();
check(eq(a.l.stories, b.l.stories), 'داستان‌ها');
check(eq(links(a.l.lookups.termToFacts), links(b.l.lookups.termToFacts)), `پیوند اصطلاح ← چکیده (${a.l.facts.flatMap(f => f.terms).length})`);
check(eq(links(a.l.lookups.termToFactsApproved), links(b.l.lookups.termToFactsApproved)), 'پیوندهای تأییدشده');
const { facts: _a, ...ma } = a.l.factsMeta; const { facts: _b, format: _f, ...mb } = b.l.factsMeta;
check(eq(ma, mb), 'factsMeta (شمارش‌ها)');
const strip = t => ({ id: t.id, name: t.name, order: t.order, subId: t.subId, factSection: t.factSection, factSections: t.factSections, terms: t.terms.map(x => x.id), facts: t.facts.map(x => x.id) });
check(eq(a.model.topics.map(strip), b.model.topics.map(strip)), `مبحث‌ها (${a.model.topics.length})`);
check(eq(a.model.sessionsAll, b.model.sessionsAll), `جلسه‌ها: کلید و اعضا (physio1: ${a.model.sessionsAll.filter(s => s.subId === 'physio1').length})`);
console.log(bad ? `✗ ${bad} فرقِ پیش‌بینی‌نشده` : '✓ بدون فرقِ پیش‌بینی‌نشده');
process.exit(bad ? 1 : 0);
