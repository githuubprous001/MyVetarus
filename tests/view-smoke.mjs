import assert from 'node:assert/strict';
import { makeDb } from './stub-db.mjs';
import { TABLES } from '../core/backup.js';
import { createFactsView } from '../features/facts-view.js';
import { reviewFact } from '../core/fact-srs.js';
import { PHYSIO1_FACTS } from './lib/physio1.mjs';
import { PHYSIO1 } from './lib/physio1.mjs';
import { buildLookups } from '../content/loader.js';
import { buildCourseTopics } from '../content/topics.js';
import { COURSES } from '../data/courses.js';
import { loadStudyState, onFlashcardRevealed, onListItemOpened } from '../core/study-store.js';

const db = makeDb(TABLES, { activity: r => r.id, sessions: r => r.id, answers: r => r.id, outbox: r => r.id });
const lookups = buildLookups({ facts: PHYSIO1_FACTS.facts, terms: PHYSIO1.terms });
const appState = { currentSub: 'physio1', facts: PHYSIO1_FACTS, lesson: PHYSIO1, lookups, view: 'facts' };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let model = buildCourseTopics(COURSES.find(c => c.id === 'physiology'), new Map([['physio1', { ...PHYSIO1, facts: PHYSIO1_FACTS.facts }]]));
const study = {
  getState: () => loadStudyState(db),
  topic: async (sub, section) => { const t = model.topics.find(x => x.subId === sub && (x.factSection === section || (x.factSections || []).includes(section))); return t && { topic: t, courseId: 'physiology', courseName: 'فیزیولوژی' }; },
  canonSection: (sub, sec) => { const t = model.topics.find(x => x.subId === sub && (x.factSection === sec || (x.factSections || []).includes(sec))); return t ? t.factSection : sec; },
  sessionOfFact: (sub, fid) => model.sessionsAll.find(s => s.kind === 'fact' && s.subId === sub && s.ids.includes(fid)) || null,
  reveal: (session, fid) => onFlashcardRevealed(db, { item: fid, session, courseId: 'physiology' }),
  open: (session, fid) => onListItemOpened(db, { item: fid, session, courseId: 'physiology' }),
};
let renders = 0;
const mk = st => createFactsView({ db, appState, esc, ic: () => '', toast: () => {}, renderEmptyState: o => `<EMPTY ${o.title}>`, render: async () => { renders++; }, study: st });
const v = mk(study);

// ----- مبحث + سطح + جلسه‌ی ۱۰تایی -----
v.applyRoute({ section: 1, level: 'basic', mode: 'sessions' });
let html = await v.renderFacts();
assert.match(html, /id="factsRoot"/); assert.match(html, /نمایش جواب/); assert.match(html, /<span>1 از 10<\/span>/, 'جلسه‌ی ۱۰تایی'); assert.match(html, /flashcard-progress-fill" style="width:10%/, 'نوار پیشرفت مثل اصطلاحات');
assert.match(html, /class="fact-head"><h2 class="fact-q"[\s\S]*?<span class="fact-id">Phy-A/, 'سؤال و شناسه هم‌ردیف'); assert.ok(!/<kbd>Space<\/kbd>/.test(html.split('fact-body')[1]), 'تب جلسه‌ها: بدون Space'); assert.ok(!/class="fact-meta">\s*<span class="badge (transparent|opaque)"/.test(html.split('fact-body')[1]), 'تب جلسه‌ها: بدون برچسب پایه/چالش');
assert.match(html, /مقدمات و فیزیولوژی سلول/); assert.ok(!/undefined|\[object/.test(html), 'نباید undefined در HTML باشد');
assert.match(html, /data-level="basic"/); assert.match(html, /data-level="challenge"/, 'تب‌های سطح'); assert.ok(!/data-level="any"/.test(html), 'تب «همه» ندارد');
assert.ok(!/<select/.test(html), 'هیچ <select> کشویی نباید باشد');
assert.equal((html.match(/data-act="session"/g) || []).length, 4, 'مبحث سلول: ۴ جلسه‌ی پایه (۴۰ چکیده)');
// Dropdown وضعیت: هشت گزینه با شمارنده
for (const label of ['همه‌ی وضعیت‌ها', 'جدید', 'سررسید', 'در حال یادگیری', 'تثبیت‌شده', 'مسلط', 'دشوار', 'مزاحم']) assert.ok(html.includes(label), label);
assert.equal((html.match(/class="vdd-opt"/g) || []).length, 8);
assert.ok(!html.replace(/<[^>]*>/g, '').includes('leech'), 'برچسب فنی leech در متن نمایش داده نمی‌شود');
// سطح چالشی: ۱۹ چکیده → ۲ جلسه (۱۰ + ۹)
v.applyRoute({ section: 1, level: 'challenge', mode: 'sessions' }); html = await v.renderFacts();
assert.equal((html.match(/data-act=\"session\"/g) || []).length, 2, 'سطح چالشی: ۲ جلسه (جلسه‌ی آخر کمتر از ۱۰ مورد)');
// فهرست: فقط ردیف‌های همان مبحث+سطح
const sec1 = PHYSIO1_FACTS.facts.filter(f => f.sectionIndex === 1), nBasic = sec1.filter(f => f.level === 'basic').length, nChal = sec1.length - nBasic;
v.reset(); v.applyRoute({ section: 1, level: 'challenge', mode: 'list' }); html = await v.renderFacts();
assert.equal((html.match(/class=\"fact-row[ \"]/g) || []).length, 10, 'تسک ۷: فهرست فقط همان جلسه');
v._S.pick = 'all'; html = await v.renderFacts();   // دکمه‌ی کتاب = کل مبحث
assert.equal((html.match(/class=\"fact-row[ \"]/g) || []).length, nChal);
v.applyRoute({ section: 1, level: 'basic', mode: 'list' }); v._S.pick = 'all'; html = await v.renderFacts();
assert.equal((html.match(/class=\"fact-row[ \"]/g) || []).length, nBasic); assert.equal(nBasic + nChal, 59);
// بدون مبحث (مسیر قدیمی مرور): همه‌ی چکیده‌ها
v.reset(); v.applyRoute({ section: null }); v.setMode('review'); html = await v.renderFacts();
assert.match(html, /EMPTY هیچ کارتی سررسید نیست/);
for (const f of PHYSIO1_FACTS.facts.slice(0, 10)) await reviewFact(db, 'physio1', f, 3);
v.reset(); v.applyRoute({ section: 1, level: 'basic', mode: 'sessions' }); html = await v.renderFacts();
assert.match(html, /<span>1 از 10<\/span>/);
// XSS: چکیده با <script> escape می‌شود
const evil = { ...PHYSIO1_FACTS.facts[20], q: '<img onerror=alert(1)>' };
const v2 = createFactsView({ db, appState: { ...appState, facts: { facts: [evil] }, lookups: buildLookups({ facts: [evil], terms: [] }) }, esc, ic: () => '', toast: () => {}, renderEmptyState: () => '', render: async () => {} });
v2.applyRoute({ section: null }); v2.setMode('list');
const h2 = await v2.renderFacts(); assert.ok(!h2.includes('<img onerror'), 'XSS escape');
// جزئیات
// V6.4.7.33: صفحه‌ی جدا برای چکیده حذف شد؛ نشانی قدیمیِ چکیده = لیستِ مبحث و سطحِ همان چکیده + بازشدن همان چکیده از داخل لیست (pendingOpen)
v.reset(); v.openDetail('Phy-A002'); html = await v.renderFacts();
assert.match(html, /data-id="Phy-A002"/); assert.match(html, /پمپ سدیم-پتاسیم/); assert.ok(!html.includes('data-act="back"'), 'صفحه‌ی جزئیات (دکمه‌ی بازگشت) حذف شده');
assert.equal(v._S.pendingOpen, 'Phy-A002'); assert.equal(v._S.tab, 'list'); assert.equal(v._S.level, 'basic');
// چکیده‌ای از بخش ۳ به لیست مبحث خودش می‌رود
const f3 = PHYSIO1_FACTS.facts.find(f => f.sectionIndex === 3 && f.level === 'basic');
v.reset(); v.openDetail(f3.id); html = await v.renderFacts();
assert.equal(v._S.section, 3); assert.ok(html.includes('data-id="' + f3.id + '"'), 'ردیف چکیده‌ی بخش ۳ در لیست مبحث خودش');
const ids = new Set(PHYSIO1.terms.map(t => t.id));
const orphan = PHYSIO1_FACTS.facts.flatMap(f => f.terms).filter(id => !ids.has(id));
assert.equal(orphan.length, 0, 'چیپ یتیم: ' + orphan);
// مبحثِ چندبخشی (مثل «قلب و گردش خون» = ۵ فایل مبحث): موقتاً سه بخش physio1 را یک مبحث تعریف می‌کنیم
{
  const { TOPICS } = await import('../data/topics.js'); const saved = TOPICS.physiology.slice();
  TOPICS.physiology.splice(0, TOPICS.physiology.length, { id: 'physio1.all', name: 'گروه آزمایشی', subId: 'physio1', factSection: 1, factSections: [1, 2, 3],
    terms: [['Phy-T001', 'Phy-T200']] });
  try {
    model = buildCourseTopics(COURSES.find(c => c.id === 'physiology'), new Map([['physio1', { ...PHYSIO1, facts: PHYSIO1_FACTS.facts }]]));
    assert.equal(model.topics.length, 1); assert.equal(model.topics[0].factSessionsAll.length, model.topics[0].factSessions.basic.length + model.topics[0].factSessions.challenge.length);
    v.reset(); v.applyRoute({ section: 2, level: 'basic', mode: 'sessions' }); html = await v.renderFacts();
    assert.equal(v._S.section, 1, 'بخشِ عضو ← شناسه‌ی مبحث'); assert.equal((html.match(/data-act="session"/g) || []).length, model.topics[0].factSessions.basic.length);
    v.reset(); v.applyRoute({ section: 1, level: 'basic', mode: 'list' }); v._S.pick = 'all'; html = await v.renderFacts();
    const nb = PHYSIO1_FACTS.facts.filter(f => f.level === 'basic').length; assert.equal((html.match(/class="fact-row[ "]/g) || []).length, nb, 'چکیده‌های پایه‌ی گروه');
    const g3 = PHYSIO1_FACTS.facts.find(f => f.sectionIndex === 3);
    v.reset(); v.openDetail(g3.id); html = await v.renderFacts(); assert.equal(v._S.section, 1); assert.equal(v._S.level, g3.level); assert.ok(html.includes('data-id="' + g3.id + '"'));
  } finally { TOPICS.physiology.splice(0, TOPICS.physiology.length, ...saved); }
}
console.log('view smoke ✓  (facts with term chips:', PHYSIO1_FACTS.facts.filter(f => f.terms.length).length + ')');
