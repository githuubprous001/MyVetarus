// tests/v64.mjs — منطق خالص V6.4: ارزیابی پاسخ، مبحث/جلسه، مطالعه‌ی یکتا، پیشرفت، مهاجرت، جستجو، ارقام، اهداف
import assert from 'node:assert/strict';
import { makeDb } from './stub-db.mjs';
import { TABLES } from '../core/backup.js';
import { COURSES } from '../data/courses.js';
import { PHYSIO1 } from './lib/physio1.mjs';
import { PHYSIO1_FACTS } from './lib/physio1.mjs';
import { buildCourseTopics, SESSION_SIZE } from '../content/topics.js';
import { evaluateAnswer, normalizeAnswer, acceptedFor, similarityPercent } from '../core/answer-eval.js';
import { donutSegments, DONUT_MID_GAP, DONUT_SEG_GAP, liquidColor, gateColor, liquidGradient, liquidBar, donut, LIQUID_STOPS, LIQUID_AI, SPECTRUM_GREEN_AT, SPECTRUM_BLUE_AT, LIQUID_LIGHT_BLUE, pct, DONUT_SIZE, DONUT_STROKE, WAVE_RESERVE, WAVE_CREST, WAVE_OVERLAP, liquidCssVars, tickIcon, TICK_GREEN } from '../core/liquid.js';
import { createWaterModel, deviceToScreenY, mulberry32 } from '../core/liquid-wave.js';
import { periodRange, localDateStr } from '../core/periods.js';
import { digitizeText, fa, toEnDigits, parseIntFa, pctFa } from '../core/fa-digits.js';
import { itemKey, sessKey, loadStudyState, recordStudied, onFlashcardRevealed, onListItemOpened, evaluateSession } from '../core/study-store.js';
import { topicProgress, topicItemProgress, itemsProgress, topicComplete, courseProgress, courseKindProgress, overallProgress, uniqueCounts, dayCounts, masteryOverall, gateBests, periodActivity, isQuizCompleted } from '../core/progress.js';
import { migrateStudyModelOnce } from '../core/migrate-v7.js';
import { buildSearchIndex, searchIndex, highlightHtml } from '../content/search.js';
import { normalizeGoals, DEFAULT_GOALS, goalUnit } from '../ui/stats.js';
import { DAILY_KNOWLEDGE } from '../data/daily-knowledge.js';
import { ringSvg, ringArcs, crumbHtml } from '../ui/shared.js';
import { createCourseWindow } from '../ui/course-window.js';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { fakeDexie, el, withGlobals, loadSw } from './lib/behave.mjs';
import { readApp, readAppOnly, readSource, readSessionBar, readTermFull, readFlashcard, APP_MODULES } from './lib/source.mjs';

let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.stack?.split('\n').slice(0, 3).join('\n    ')); process.exitCode = 1; } };
const mkdb = () => makeDb(TABLES, { activity: r => r.id, sessions: r => r.id, answers: r => r.id, outbox: r => r.id });
// scripts/build-version.mjs را در پوشه‌ی موقت با VERSION (و در صورت نیاز core/version.js قبلی) اجرا می‌کند
const buildVersion = (v, old) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ver-'));
  try {
    fs.mkdirSync(path.join(d, 'core')); fs.writeFileSync(path.join(d, 'VERSION'), v + '\n');
    if (old) fs.writeFileSync(path.join(d, 'core/version.js'), old);
    execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-version.mjs', import.meta.url))], { cwd: d, stdio: 'pipe' });
    const out = fs.readFileSync(path.join(d, 'core/version.js'), 'utf8');
    return { out, version: out.match(/APP_VERSION = '(.*)'/)[1], build: out.match(/APP_BUILD = '(.*)'/)[1] };
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
};
const course = COURSES.find(c => c.id === 'physiology');
const lesson = { ...PHYSIO1, facts: PHYSIO1_FACTS.facts };
const model = buildCourseTopics(course, new Map([['physio1', lesson]]));

console.log('v6.4');
await t('ارزیابی پاسخ: برابری دقیق پس از نرمال‌سازی فنی؛ بدون fuzzy', () => {
  assert.equal(evaluateAnswer('  Cell   MEMBRANE ', ['Cell membrane']).correct, true, 'فاصله و حروف بزرگ');
  assert.equal(evaluateAnswer('Cell membran', ['Cell membrane']).correct, false, 'یک حرف کم = غلط');
  assert.equal(evaluateAnswer('Cell membrane s', ['Cell membrane']).correct, false);
  assert.equal(evaluateAnswer('membrane cell', ['Cell membrane']).correct, false, 'ترتیب کلمات');
  assert.equal(evaluateAnswer('ك', ['ک']).correct, true, 'ك عربی ≡ ک فارسی');
  assert.equal(evaluateAnswer('انتقال‌غیرفعال', ['انتقال غیرفعال']).correct, true, 'نیم‌فاصله ≡ فاصله');
  assert.equal(evaluateAnswer('', ['x']).correct, false);
  const near = evaluateAnswer('Cell membran', ['Cell membrane']); assert.ok(near.similarity > 90 && near.similarity < 100, 'شباهت تشخیصی فقط اطلاعات است');
  assert.equal(similarityPercent('abc', 'abc'), 100);
  assert.equal(normalizeAnswer('۱۲'), '12');
});
await t('پاسخ جایگزین فقط وقتی صریحاً در داده‌ی همان سؤال تعریف شده؛ aliases خودکار پذیرفته نمی‌شود', () => {
  const tm = { en: 'cAMP', fa: 'ای‌ام‌پی حلقوی', aliases: ['cyclic AMP'], acceptedEn: ['cyclic adenosine monophosphate'] };
  assert.equal(evaluateAnswer('cyclic AMP', acceptedFor(tm, 'en')).correct, false);
  assert.equal(evaluateAnswer('Cyclic Adenosine Monophosphate', acceptedFor(tm, 'en')).correct, true);
});
await t('طیف (۶.۴.۷.۳): سبز در ۴۰٪ تمام می‌شود و آبیِ کم‌رنگ شروع می‌شود (گذار ملایم تا ۶۰٪)، از ۶۰٪ آبیِ کم‌رنگ پیوسته تا ۱۰۰٪ به بنفشِ هوش مصنوعی می‌رود', () => {
  assert.equal(SPECTRUM_GREEN_AT, 0.4); assert.equal(SPECTRUM_BLUE_AT, 0.6);
  const ch = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));
  // سبز کامل در ۴۰٪؛ درست بعد از آن دیگر سبزِ لنگر نیست
  assert.equal(liquidColor(0.4), '#86c440'); assert.notEqual(liquidColor(0.42), '#86c440'); assert.notEqual(liquidColor(0.35), '#86c440');   // (نزدیک ۴۰٪ منحنی smootherstep به سبز می‌چسبد، پس ۳۸–۳۹٪ هم تقریباً همان سبز است)
  // ۵۰٪ (جایی که قبلاً سبز کامل بود) دیگر سبز نیست: سبزِ غالب پایین آمده و کانال آبی بالاست
  const c50 = ch(liquidColor(0.5)); assert.ok(c50[2] > 150 && c50[0] < 90, '۵۰٪ باید فیروزه‌ای/آبی باشد، نه سبز: ' + liquidColor(0.5));
  // آبیِ کم‌رنگ دقیقاً در ۶۰٪؛ و از LIQUID_BLUE (آبی آسمانیِ ربع‌های گیت) روشن‌تر است
  assert.equal(liquidColor(0.6), LIQUID_LIGHT_BLUE); assert.equal(LIQUID_LIGHT_BLUE, '#79c9f8');
  const lum = c => { const [r, g, b] = ch(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  assert.ok(lum(LIQUID_LIGHT_BLUE) > lum('#4db6f5'), 'آبی کم‌رنگ باید روشن‌تر از آبی آسمانی باشد');
  // بعد از ۶۰٪ دیگر ثابت نیست (بدون توقف) و یکنواخت به بنفشِ هوش مصنوعی نزدیک می‌شود
  const ai = ch(LIQUID_AI), dist = x => ch(liquidColor(x)).reduce((a, v, j) => a + Math.abs(v - ai[j]), 0);
  assert.notEqual(liquidColor(0.61), LIQUID_LIGHT_BLUE);
  let last = dist(0.6); for (const x of [0.7, 0.8, 0.9, 0.95, 1]) { const d = dist(x); assert.ok(d < last, `x=${x} نزدیک‌تر به رنگ هوش مصنوعی نشد`); last = d; }
  assert.equal(dist(1), 0);
  // رنگ پایان با بنفشِ دکمه‌ی هوش مصنوعی (سر گرادیانت) در CSS یکی است
  const m = fs.readFileSync(new URL('../styles/legacy/theme-v62-complete.css', import.meta.url), 'utf8').match(/\.chat-fab\s*\{[^}]*linear-gradient\(140deg,\s*(#[0-9a-f]{6})/i); assert.ok(m, 'گرادیانت دکمه‌ی هوش مصنوعی پیدا نشد');
  assert.equal(m[1].toLowerCase(), LIQUID_AI, 'LIQUID_AI با سر گرادیانت دکمه‌ی هوش مصنوعی یکی نیست');
});
await t('رنگ ربع گیت (۶.۴.۷.۳): ۰–۳۳ قرمزِ خون، ۳۴–۴۰ سبز چمنی (قبلاً تا ۵۰)، ۴۱–۱۰۰ آبی آسمانی؛ بدون تلاش خنثی', () => {
  assert.equal(gateColor(0), '#9c1a22'); assert.equal(gateColor(33), '#9c1a22'); assert.equal(gateColor(34), '#86c440');
  assert.equal(gateColor(40), '#86c440'); assert.equal(gateColor(41), '#4db6f5'); assert.equal(gateColor(50), '#4db6f5'); assert.equal(gateColor(66), '#4db6f5'); assert.equal(gateColor(100), '#4db6f5');
  assert.equal(gateColor(null), '#6b7280');
});
await t('طیف مایع (۶.۴.۷.۳): قرمزِ خون ← سبز چمنی (۴۰٪) ← آبیِ کم‌رنگ (۶۰٪) ← بنفشِ آیکون هوش مصنوعی (۱۰۰٪) با گذار هموار؛ بدون باند سخت', () => {
  assert.deepEqual(LIQUID_STOPS, ['#9c1a22', '#86c440', '#79c9f8', '#5430da']);
  assert.equal(liquidColor(0), '#9c1a22'); assert.equal(liquidColor(0.4), '#86c440'); assert.equal(liquidColor(1), LIQUID_AI);
  assert.equal(liquidColor(-5), liquidColor(0)); assert.equal(liquidColor(7), liquidColor(1));
  // پیوستگی: بین دو نمونه‌ی مجاور (Δt = ۰٫۰۰۱) هیچ کانال رنگی بیش از ۱۴ پله نمی‌پرد (باند سخت = پرش بزرگ)
  // (۶.۴.۷.۱: گذار سبز ← آبی در ۲۰٪ از نوار جا شد و همین شیب را تندتر کرد؛ قبلاً سقف ۸ بود)
  const ch = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)); let prev = ch(liquidColor(0)), worst = 0;
  for (let i = 1; i <= 1000; i++) { const cur = ch(liquidColor(i / 1000)); worst = Math.max(worst, ...cur.map((v, j) => Math.abs(v - prev[j]))); prev = cur; }
  assert.ok(worst <= 14, 'بیشترین پرش کانال: ' + worst);
  assert.notEqual(liquidColor(0.25), liquidColor(0.1)); assert.notEqual(liquidColor(0.6), liquidColor(0.9));   // رنگ‌های میانی واقعاً درون‌یابی می‌شوند
  const g = liquidGradient();
  assert.ok(g.startsWith('linear-gradient(to left, #9c1a22 0.00%') && g.endsWith(LIQUID_AI + ' 100.00%)'), g.slice(0, 60));
  assert.ok(!/\d% \d+\.\d+%/.test(g), 'ایستگاه دو-موقعیتی (باند سخت) ندارد');
  assert.ok((g.match(/#[0-9a-f]{6}/gi) || []).length >= 15, 'گرادیانت چندایستگاهی و پیوسته');
  assert.equal(pct(1, 3), 33); assert.equal(pct(0, 0), 0);
});
await t('درصد: علامت ٪ همیشه سمت چپِ عدد (ترتیب منطقی «٪ سپس رقم» در جزیره‌ی LTR) در نوار، دونات و aria', () => {
  assert.equal(pctFa(50), '\u2066٪50\u2069');
  const bar = liquidBar({ p: 0.4, label: 'x' }), dn = donut({ p: 0.5 });
  assert.ok(bar.includes('\u2066٪40\u2069') && dn.includes('>\u2066٪50\u2069</text>') && dn.includes('aria-label="\u2066٪50\u2069"'));
  assert.ok(!/\d٪/.test(bar + dn), 'هیچ عددی با ٪ پس از خودش نمانده');
  assert.equal(digitizeText(pctFa(50)), '\u2066٪۵۰\u2069');
});
await t('موج نوار مایع V6.4.7: بوم فیزیکی (نه SVG ثابت)؛ فقط برای ۰ < p < ۱', () => {
  const b = liquidBar({ p: 0.4, label: 'x' });
  assert.ok(b.includes('<canvas class="liquid-wave" data-p="0.4000" aria-hidden="true"></canvas>') && !b.includes('<svg class="liquid-wave"'));
  assert.ok(!liquidBar({ p: 0, label: 'x' }).includes('liquid-wave') && !liquidBar({ p: 1, label: 'x' }).includes('liquid-wave'), 'بدون پرشدگی/کامل = بدون موج');
});
await t('ارقام فارسی: عدد خالص فارسی؛ شناسه/نام علمی/مخلوط لاتین دست‌نخورده', () => {
  assert.equal(digitizeText('۳ از 10 جلسه'), '۳ از ۱۰ جلسه');
  assert.equal(digitizeText('Phy-A001'), 'Phy-A001'); assert.equal(digitizeText('Vitamin B12'), 'Vitamin B12'); assert.equal(digitizeText('Guyton 13th'), 'Guyton 13th');
  assert.equal(digitizeText('پیشرفت 45%'), 'پیشرفت ۴۵%'); assert.equal(digitizeText('(12)'), '(۱۲)');
  assert.equal(fa(1405), '۱۴۰۵'); assert.equal(toEnDigits('۱۲٣'), '123'); assert.equal(parseIntFa('۴۲'), 42);
});
await t('بازه‌ها: هفته از شنبه، ماه شمسی، روز محلی', () => {
  const now = new Date('2026-11-27T10:00:00').getTime();
  assert.equal(periodRange('daily', now).fromDay, '2026-11-27');
  const w = periodRange('weekly', now); assert.equal(w.fromDay, '2026-11-21'); assert.equal(w.toDay, '2026-11-27');
  const m = periodRange('monthly', now); assert.equal(m.fromDay, '2026-11-22'); assert.equal(m.toDay, '2026-12-21');
});

await t('مدل مبحث: سه مبحث، ترتیب سلول/عضله/اعصاب، هر اصطلاح و چکیده در دقیقاً یک مبحث', () => {
  assert.deepEqual(model.topics.map(x => x.name), ['مقدمات و فیزیولوژی سلول', 'عضله', 'اعصاب']);   // «فیزیولوژی» از نام عضله/اعصاب حذف شد
  const all = model.topics.flatMap(x => x.terms.map(y => y.id)); assert.equal(all.length, 200); assert.equal(new Set(all).size, 200, 'تکرار/یتیم');
  const fa_ = model.topics.flatMap(x => x.facts.map(y => y.id)); assert.equal(fa_.length, 191); assert.equal(new Set(fa_).size, 191);
  assert.deepEqual(model.topics.map(x => x.factSections), [[1], [2], [3]]);
});
await t('جلسه‌ها: شماره‌گذاری اصطلاحات روی ترتیب فایل (سلول ۰–۶، عضله ۷–۱۱، اعصاب ۱۲–۱۹)، تقسیم‌بندی ۱۰تایی و پایه/چالشی قاطی‌نشده', () => {
  const by = Object.fromEntries(model.topics.map(x => [x.id, x.termSessions.map(s => s.sessionNum)]));
  assert.deepEqual(by['physio1.s1'], [0, 1, 2, 3, 4, 5, 6]); assert.deepEqual(by['physio1.s2'], [7, 8, 9, 10, 11]); assert.deepEqual(by['physio1.s3'], [12, 13, 14, 15, 16, 17, 18, 19]);
  const terms = PHYSIO1.terms; const all = model.topics.flatMap(x => x.termSessions);
  for (const s of all) assert.deepEqual(s.ids, terms.slice(s.sessionNum * SESSION_SIZE, s.sessionNum * SESSION_SIZE + SESSION_SIZE).map(x => x.id), 'برابر برش قدیمیِ ۱۰تایی');
  // چکیده‌ها: جلسه‌ها برای هر سطح (پایه/چالشی) جدا و هر سطح از ۱ شماره می‌خورد؛ جلسه‌ی آخرِ هر سطح می‌تواند کمتر از ۱۰ باشد
  for (const tp of model.topics) for (const lv of ['basic', 'challenge']) {
    const ss = tp.factSessions[lv]; assert.equal(ss.length, Math.ceil(tp.facts.filter(f => f.level === lv).length / SESSION_SIZE));
    assert.ok(ss.slice(0, -1).every(s => s.ids.length === 10), 'همه‌ی جلسه‌ها جز آخری ۱۰ چکیده');
    assert.ok(ss.every(s => s.ids.every(id => tp.facts.find(f => f.id === id).level === lv)), 'پایه و چالشی در یک جلسه قاطی نشود');
  }
  assert.equal(model.topics[0].factSessionsAll.length, model.topics[0].factSessions.basic.length + model.topics[0].factSessions.challenge.length);
  const cell = model.topics[0]; assert.equal(cell.factSessions.basic.length, 4); assert.equal(cell.factSessions.challenge.length, 2);
  assert.equal(cell.factSessions.challenge.at(-1).ids.length, 9, 'جلسه‌ی آخر کمتر از ۱۰ = یک جلسه‌ی مستقل');
  assert.equal(cell.factSessions.basic[0].key, 'physio1::s1::basic::0', 'کلید جلسه‌ی چکیده با سطح');
  assert.equal(model.totals.termSessions, 20); assert.equal(new Set(model.sessionsAll.map(s => `${s.kind}|${s.key}`)).size, model.sessionsAll.length, 'کلید جلسه یکتا');
});
await t('برنامه‌ی آموزشی: ترتیب مبحث‌ها با شناسه‌ی پایدار قابل تغییر است', async () => {
  const { CURRICULA, TOPICS } = await import('../data/topics.js');
  // فیزیولوژی ۱ دیگر یک مبحث است؛ برای آزمودن ترتیب، موقتاً همان سه بخش قدیمی را سه مبحث جدا تعریف می‌کنیم
  const saved = TOPICS.physiology.slice();
  TOPICS.physiology.splice(0, TOPICS.physiology.length,
    { id: 'physio1.s1', name: 'مقدمات و فیزیولوژی سلول', subId: 'physio1', factSection: 1, terms: [['Phy-T001', 'Phy-T030'], ['Phy-T101', 'Phy-T140']] },
    { id: 'physio1.s2', name: 'فیزیولوژی عضله', subId: 'physio1', factSection: 2, terms: [['Phy-T031', 'Phy-T060'], ['Phy-T141', 'Phy-T160']] },
    { id: 'physio1.s3', name: 'فیزیولوژی اعصاب', subId: 'physio1', factSection: 3, terms: [['Phy-T061', 'Phy-T100'], ['Phy-T161', 'Phy-T200']] });
  try {
    CURRICULA.testU = { id: 'testU', title: 'x', topicOrder: { physiology: ['physio1.s3', 'physio1.s1'] }, topicNames: { 'physio1.s3': 'اعصاب (دانشگاه X)' } };
    const m2 = buildCourseTopics(course, new Map([['physio1', lesson]]), { curriculum: 'testU' });
    assert.deepEqual(m2.topics.map(x => x.id), ['physio1.s3', 'physio1.s1', 'physio1.s2']); assert.equal(m2.topics[0].name, 'اعصاب (دانشگاه X)');
    assert.deepEqual(m2.topics[0].termSessions.map(s => s.sessionNum), [12, 13, 14, 15, 16, 17, 18, 19], 'شناسه‌ی جلسه با تغییر ترتیب عوض نمی‌شود');
    for (const tp of m2.topics) for (const lv of ['basic', 'challenge']) assert.equal(tp.factSessions[lv].length, Math.ceil(tp.facts.filter(f => f.level === lv).length / 10), 'جلسه‌های چکیده‌ی هر سطح = ceil(n ÷ ۱۰)');
  } finally { delete CURRICULA.testU; TOPICS.physiology.splice(0, TOPICS.physiology.length, ...saved); }
});

await t('مطالعه‌ی یکتا: فلش‌کارت idempotent؛ شمارش دوباره ندارد؛ جلسه با دیدن همه‌ی ۱۰ کامل می‌شود', async () => {
  const db = mkdb(); const s0 = model.topics[0].termSessions[0];
  for (let i = 0; i < 9; i++) { await onFlashcardRevealed(db, { item: s0.ids[i], session: s0, courseId: 'physiology' }); await onFlashcardRevealed(db, { item: s0.ids[i], session: s0, courseId: 'physiology' }); }
  let st = await loadStudyState(db); assert.equal(st.studied.size, 9, 'تکرار، شناسه‌ی یکتا را زیاد نمی‌کند'); assert.equal(st.sessions.size, 0, '۹ از ۱۰ = ناقص');
  const r = await onFlashcardRevealed(db, { item: s0.ids[9], session: s0, courseId: 'physiology' }); assert.equal(r.newlyCompleted, true);
  st = await loadStudyState(db); assert.equal(st.sessions.size, 1);
  const r2 = await onFlashcardRevealed(db, { item: s0.ids[9], session: s0, courseId: 'physiology' }); assert.equal(r2.newlyCompleted, false, 'تکمیل دوباره شمرده نمی‌شود');
  assert.equal((await loadStudyState(db)).sessions.size, 1);
});
await t('فهرست: اسکرول/باز‌شدن ناقص مطالعه نیست؛ باز‌شدن همه → جلسه کامل + ثبت برای همان روز', async () => {
  const db = mkdb(); const s0 = model.topics[0].factSessions.basic[0];
  for (let i = 0; i < 9; i++) await onListItemOpened(db, { item: s0.ids[i], session: s0, courseId: 'physiology' });
  let st = await loadStudyState(db); assert.equal(st.opened.size, 9); assert.equal(st.studied.size, 9, 'V6.4.7.12: باز‌شدن در لیست = مطالعه‌ی همان مورد'); assert.equal(st.sessions.size, 0, '۹ از ۱۰ = جلسه ناقص');
  const r = await onListItemOpened(db, { item: s0.ids[9], session: s0, courseId: 'physiology' }); assert.equal(r.newlyCompleted, true);
  st = await loadStudyState(db); assert.equal(st.studied.size, 10); assert.ok([...st.studied.values()].every(x => x.days.includes(localDateStr())));
});
await t('جلسه‌ی کوتاه ۹تایی با دیدن ۹ مورد کامل می‌شود', async () => {
  const db = mkdb(); const s = model.topics[0].factSessions.challenge.at(-1); assert.equal(s.ids.length, 9);
  let last; for (const id of s.ids) last = await onFlashcardRevealed(db, { item: id, session: s, courseId: 'physiology' });
  assert.equal(last.newlyCompleted, true);
});
await t('پیشرفت: فرمول درس/مبحث؛ آزمون پیشرفت مطالعه را زیاد نمی‌کند', async () => {
  const db = mkdb(); let st = await loadStudyState(db); const tp = model.topics[1];   // عضله: ۵۰ اصطلاح (۵ جلسه) + ۶۰ چکیده (۷ جلسه: پایه + چالشی)
  assert.equal(courseProgress(model, st).total, 41); assert.equal(courseProgress(model, st).p, 0);
  for (const s of tp.termSessions) for (const id of s.ids) await onFlashcardRevealed(db, { item: id, session: s, courseId: 'physiology' });
  st = await loadStudyState(db);
  assert.equal(topicProgress(tp, 'term', st).p, 1); assert.equal(topicComplete(tp, st), false, 'چکیده‌های مبحث هنوز مانده');
  for (const s of tp.factSessionsAll) for (const id of s.ids) await onFlashcardRevealed(db, { item: id, session: s, courseId: 'physiology' });
  st = await loadStudyState(db); assert.equal(topicComplete(tp, st), true);
  const cp = courseProgress(model, st); assert.equal(cp.topicsDone, 1); assert.equal(cp.done, 5 + 7); assert.equal(cp.total, 41);
  assert.equal(overallProgress([model], st).pct, Math.round(cp.itemDone / cp.itemTotal * 100), 'V6.4.7.12: درصد کلی تک‌به‌تک');
  assert.equal(cp.itemDone, 110, 'اصطلاحات ۵۰ + چکیده‌ها ۶۰'); assert.equal(cp.itemTotal, 391);
  const uc = uniqueCounts([model], st); assert.equal(uc.terms.studied, 50); assert.equal(uc.facts.studied, 60);
  const dc = dayCounts([model], st, localDateStr()); assert.equal(dc.terms, 50); assert.equal(dc.facts, 60);
});
await t('تسلط کلی: میانگین آخرین تلاش تکمیل‌شده‌ی هر آزمون مستقل؛ ناقص حساب نمی‌شود', () => {
  const mk = (mode, c, tot, end, extra = {}) => ({ subId: 'physio1', mode, sessionNum: 0, totalQuestions: tot, correctCount: c, wrongCount: tot - c, endTime: end, id: end, ...extra });
  const rows = [mk('gate1', 3, 10, 1), mk('gate1', 8, 10, 2), mk('gate2', 5, 10, 3), mk('gate2', 1, 10, 4, { completed: false }), mk('gate3', 0, 10, 5, { endTime: 0 })];
  const m = masteryOverall(rows); assert.equal(m.exams, 2); assert.equal(m.avg, 65, '(80+50)/2');
  assert.equal(masteryOverall([]).avg, null); assert.equal(isQuizCompleted(mk('gate1', 5, 10, 9)), true);
});
await t('بهترین گیت: ثبت تاریخچه؛ اجرای دوباره بهترین را پاک نمی‌کند', () => {
  const mk = (mode, c, end) => ({ subId: 'physio1', mode, sessionNum: 0, totalQuestions: 10, correctCount: c, wrongCount: 10 - c, endTime: end });
  const g = gateBests([mk('gate1', 9, 1), mk('gate1', 2, 2), mk('gate2', 4, 3)], 'physio1', 0);
  assert.equal(g.gate1.best, 90); assert.equal(g.gate1.attempts, 2); assert.equal(g.gate2.best, 40); assert.equal(g.gate3.best, null);
  assert.equal(gateBests([mk('gate1', 9, 1)], 'physio1', 1).gate1.best, null, 'جلسه‌ی دیگر');
});
await t('هدف‌ها: یکتا در بازه؛ جلسه‌ای فقط با تکمیل واقعی؛ آزمون ناقص حساب نمی‌شود', async () => {
  const db = mkdb(); const s = model.topics[0].termSessions[0];
  for (const id of s.ids.slice(0, 5)) await onFlashcardRevealed(db, { item: id, session: s, courseId: 'physiology' });
  let st = await loadStudyState(db); const r = periodRange('daily');
  let a = periodActivity([model], st, [], r); assert.equal(a.terms.items, 5); assert.equal(a.terms.sessions, 0, 'جلسه‌ی نیمه‌کاره پیشرفت جلسه‌ای ندارد');
  for (const id of s.ids.slice(5)) await onFlashcardRevealed(db, { item: id, session: s, courseId: 'physiology' });
  st = await loadStudyState(db); a = periodActivity([model], st, [{ subId: 'x', mode: 'gate1', sessionNum: 0, totalQuestions: 10, correctCount: 1, wrongCount: 9, endTime: Date.now(), completed: false }], r);
  assert.equal(a.terms.sessions, 1); assert.equal(a.exams, 0);
  assert.deepEqual(normalizeGoals({ terms: { daily: -5, weekly: 'x', unit: 'zzz' } }).terms, DEFAULT_GOALS.terms, 'ورودی نامعتبر نادیده گرفته می‌شود');
  assert.equal(normalizeGoals({ terms: { daily: 12 } }).terms.daily, 12);
});
await t('مهاجرت v7: سوابق قدیمی (viewed) به studied/sessionStudy می‌رسند؛ تکرارپذیر؛ غیرمخرب', async () => {
  const db = mkdb(); const s0 = model.topics[0].termSessions[0];
  for (const id of s0.ids) { const tm = PHYSIO1.terms.find(x => x.id === id); await db.states.put({ key: `physio1::${id}`, subId: 'physio1', termId: id, termEn: tm.en, viewed: true, lastReview: Date.now() - 86400000 }); }
  await db.sessionProgress.put({ key: 'physio1::0', subId: 'physio1', sessionNum: 0, viewed: true, gate1: true, updatedAt: 5 });
  await db.factStates.put({ key: 'physio1::Phy-A001', subId: 'physio1', factId: 'Phy-A001', viewed: true, lastReview: 9 });
  const before = JSON.stringify(await db.states.toArray());
  const r = await migrateStudyModelOnce(db, [model]); assert.ok(r.migrated);
  const st = await loadStudyState(db); assert.ok(st.sessions.has(sessKey('term', 'physio1', 'physio1::0')), 'جلسه‌ی قبلی');
  assert.ok(st.studied.has(itemKey('term', 'physio1', s0.ids[0]))); assert.ok(st.studied.has(itemKey('fact', 'physio1', 'Phy-A001')));
  assert.equal(JSON.stringify(await db.states.toArray()), before, 'جدول‌های قدیمی دست‌نخورده');
  assert.equal((await db.sessionProgress.get('physio1::0')).gate1, true);
  const again = await migrateStudyModelOnce(db, [model]); assert.ok(again.skipped);
  const forced = await migrateStudyModelOnce(db, [model], { force: true }); const st2 = await loadStudyState(db);
  assert.equal(st2.studied.size, st.studied.size, 'اجرای مجدد تکراری نمی‌سازد'); assert.equal(st2.sessions.size, st.sessions.size); assert.ok(forced.migrated);
});
await t('جستجو: همه‌ی فیلدهای محتوایی، بدون سقف نتیجه، فارسی/انگلیسی، فقط ایندکس محلی', () => {
  const idx = buildSearchIndex({ lessons: [{ subId: 'physio1', courseId: 'physiology', courseName: 'فیزیولوژی', terms: PHYSIO1.terms, facts: PHYSIO1_FACTS.facts }], notes: DAILY_KNOWLEDGE.map(n => ({ id: n.id, title: n.title, text: n.text })) });
  assert.equal(idx.size, 200 + 191 + 5);
  assert.ok(searchIndex(idx, 'پمپ سدیم').some(r => r.d.id === 'Phy-A002'));
  assert.ok(searchIndex(idx, 'ATP').length > 5, 'نتیجه‌ی بیش از ۵');
  assert.ok(searchIndex(idx, 'ا').length > 100, 'هیچ سقفی روی نتایج نیست');
  assert.ok(searchIndex(idx, 'membrane').length >= 1, 'جستجوی انگلیسی');
  const f = PHYSIO1_FACTS.facts.find(x => x.anchor); const word = f.anchor.split(/\s+/)[0];
  assert.ok(searchIndex(idx, word).some(r => r.d.id === f.id), 'فیلد anchor');
  assert.ok(searchIndex(idx, 'فومپیزول').some(r => r.d.type === 'note'), 'کارت‌های علمی کاروسل هم جستجو می‌شوند');
  assert.equal(highlightHtml('a <b>x</b>', 'x'), 'a &lt;b&gt;<mark>x</mark>&lt;/b&gt;', 'هایلایت امن');
  assert.equal(searchIndex(idx, '').length, 0);
});
await t('کاروسل: دقیقاً ۵ مطلب علمی مستقل از چکیده‌های اپ', () => {
  assert.equal(DAILY_KNOWLEDGE.length, 5);
  for (const d of DAILY_KNOWLEDGE) { assert.ok(!d.temporary && !d.sourceFactId, d.id + ': مستقل از چکیده‌های اپ'); assert.ok(d.title && d.text); assert.ok((d.title + d.text).length <= 200, d.id + ': جا در چهار خط کارت'); }
});

console.log('v6.4.2');
await t('حلقه‌ی چهارقسمتی V6.4.2: هر ربع از ۱:۳۰ (۹°) تا ۱۳:۳۰ (۸۱°) و بقیه با فاصله‌ی ۳ دقیقه‌ای (۱۸°)', () => {
  const a = ringArcs(4);
  assert.deepEqual(a.map(x => x.startDeg), [9, 99, 189, 279]);
  assert.deepEqual(a.map(x => x.lenDeg), [72, 72, 72, 72]);
  assert.equal(a[0].startDeg / 6, 1.5, 'ربع اول از دقیقه‌ی ۱:۳۰'); assert.equal((a[0].startDeg + a[0].lenDeg) / 6, 13.5, 'تا دقیقه‌ی ۱۳:۳۰');
  assert.equal((a[1].startDeg - (a[0].startDeg + a[0].lenDeg)) / 6, 3, 'فاصله‌ی بین ربع‌ها ۳ دقیقه'); assert.equal(a[1].startDeg - (a[0].startDeg + a[0].lenDeg), 18, '۱۸ درجه');
  // آخرین ربع تا ۵۸:۳۰ و فاصله‌ی آخر به اول هم ۱۸°
  assert.equal((a[3].startDeg + a[3].lenDeg) / 6, 58.5); assert.equal(360 - (a[3].startDeg + a[3].lenDeg) + a[0].startDeg, 18);
  // هندسه‌ی واقعی SVG (طول دش و آفست) با درجه‌ها یکی است
  const svg = ringSvg([1, 2, 3, 4].map(() => ({ color: '#fff', filled: true })), { size: 48, stroke: 6 });
  const r = 48 / 2 - 6 / 2 - 1, c = 2 * Math.PI * r; const circles = [...svg.matchAll(/class="ring-q on"[^>]*stroke-dasharray="([\d.]+) ([\d.]+)" stroke-dashoffset="(-?[\d.]+)"/g)];
  assert.equal(circles.length, 4);
  circles.forEach((m, i) => { assert.ok(Math.abs(+m[1] - c * 72 / 360) < 0.01, 'طول ۷۲°'); assert.ok(Math.abs(-m[3] - c * (9 + 90 * i) / 360) < 0.01, 'شروع ' + (9 + 90 * i) + '°'); });
  assert.ok(svg.includes('rotate(-90 24 24)'), 'مبدأ بالای ساعت (دقیقه‌ی ۰)');
  // حلقه‌ی تک‌ربعی (چکیده‌ها) دایره‌ی کامل
  const one = ringArcs(1); assert.deepEqual(one, [{ startDeg: 0, lenDeg: 360 }]);
});
await t('سرصفحه‌ی «والد ← عنوان»: یک قالب مشترک؛ فلش بین دو متن؛ بدون «‹» و آیکون قدیمی', () => {
  const h = crumbHtml({ backAttrs: 'data-x="1"', backLabel: 'درس‌ها', aria: 'بازگشت', title: 'فیزیولوژی' });
  assert.match(h, /^<div class="crumb-head"><button type="button" class="crumb-back" data-x="1" aria-label="بازگشت">درس‌ها<\/button><span class="crumb-sep" aria-hidden="true"><svg class="crumb-arrow"/);
  assert.match(h, /<h1 class="crumb-title">فیزیولوژی<\/h1><\/div>$/);
  assert.ok(!h.includes('‹')); assert.ok(crumbHtml({ backLabel: 'x', title: 'a<b' }).includes('a&lt;b'), 'escape');
  const css = fs.readFileSync(new URL('../styles/legacy/theme-v64.css', import.meta.url), 'utf8');
  assert.match(css, /--crumb-w-back: 400/, 'V6.4.7: وزن والد Regular (روی فونت‌های با وزن ثابت واقعاً نازک‌تر از عنوان)'); assert.match(css, /--crumb-w-title: 900/); assert.match(css, /\.crumb-back \{[^}]*font-weight: var\(--crumb-w-back\)/); assert.match(css, /\.crumb-title \{[^}]*font-weight: var\(--crumb-w-title\)/);
  assert.match(css, /\.crumb-back \{[^}]*font-size: var\(--crumb-fs\)/); assert.match(css, /\.crumb-title \{[^}]*font-size: var\(--crumb-fs\)/, 'هم‌اندازه');
  assert.match(css, /\.crumb-sep \{[^}]*width: min\(10vw/, 'فاصله ۱۰٪ عرض'); assert.match(css, /\.crumb-arrow \{[^}]*width: 1em; height: 1em/, 'فلش هم‌اندازه‌ی متن');
  for (const f of ['../app.js', '../features/facts-view.js', '../ui/course-window.js']) assert.ok(readSource(f).includes('crumbHtml('), f + ' از قالب مشترک استفاده می‌کند');
});
await t('مربع‌های نمره: ترتیب آسان (راست) ← فراموشی (چپ) در راست‌چین؛ بزرگ‌نمایی ×۱٫۳۵', () => {
  const app = readApp();
  const order = [...app.matchAll(/class="btn grade-btn [a-z-]+" data-grade="(\d)"/g)].map(m => +m[1]); assert.deepEqual(order, [4, 3, 2, 1], 'اصطلاحات (اولین آیتم در RTL = راست)');
  const fv = fs.readFileSync(new URL('../features/facts-view.js', import.meta.url), 'utf8'); assert.ok(fv.includes('[4, 3, 2, 1].map(g =>') && !fv.includes('[1, 2, 3, 4].map(g =>'), 'چکیده‌ها');
  const css = fs.readFileSync(new URL('../styles/legacy/theme-v64.css', import.meta.url), 'utf8');
  assert.match(css, /--k-grade: 1\.35/); for (const sel of ['.grade-group .btn', '.fact-grades .btn', '.flashcard-nav-row.two .btn']) assert.ok(css.includes(sel + ' {') && css.includes('var(--k-grade)'), sel);
});
console.log('v6.4.3');
const read = f => readSource(f);
await t('۹) هر فلش‌کارت تک‌به‌تک مطالعه‌شده حساب می‌شود؛ با تمام‌شدن همه‌ی کارت‌ها ربع مطالعه (جلسه) کامل می‌شود', async () => {
  const db = mkdb(); const topic = model.topics[0]; const sess = topic.termSessions[0];
  const ids = sess.ids; assert.ok(ids.length >= 2);
  // کارت‌به‌کارت (مثل «بعدی» روی هر کارت): بعد از هر کارت شمارش یکتا یکی زیاد می‌شود و جلسه فقط با آخرین کارت کامل می‌شود
  for (let i = 0; i < ids.length; i++) {
    const r = await onFlashcardRevealed(db, { item: ids[i], session: sess, courseId: 'physiology' });
    const st = await loadStudyState(db);
    assert.equal(uniqueCounts([model], st).terms.studied, i + 1, 'هر کارت یک واحد در آمار');
    assert.equal(r.complete, i === ids.length - 1); assert.equal(r.newlyCompleted, i === ids.length - 1);
  }
  const st = await loadStudyState(db); assert.equal(st.sessions.has(sessKey('term', sess.subId, sess.key)), true, 'ربع مطالعه‌ی حلقه');
  // تکرار همان کارت چیزی را دوباره حساب نمی‌کند
  await onFlashcardRevealed(db, { item: ids[0], session: sess, courseId: 'physiology' });
  assert.equal(uniqueCounts([model], await loadStudyState(db)).terms.studied, ids.length);
  const app = read('../app.js');
  assert.match(app, /async function nextCard\(\) \{\s*const q = currentStudyQueue\(\);\s*try \{ await markCardStudied\(q\[appState\.currentCardIndex\]\)/, '«بعدی» کارت جاری را پیش از رندر مطالعه‌شده ثبت می‌کند');
  assert.match(app, /function recordTermStudy\(term, how\)[\s\S]*termStudyInflight/, 'ثبت هم‌زمان یک کارت یک‌بار انجام می‌شود');
  // شرط رقابتی کش: نتیجه‌ی کهنه بعد از invalidate در کش نمی‌نشیند
  assert.match(app, /let studyCache = null, studyVer = 0;/); assert.match(app, /if \(v === studyVer\) studyCache = st;/); assert.match(app, /const invalidateStudy = \(\) => \{ studyCache = null; studyVer\+\+; \};/);
});
await t('۱۰) برچسب گیت: «گیت n  ٪درصد» بدون هیچ متن «قبول/قبول‌نشده» (چیپ، aria و title) و با فاصله‌ی بیشتر بعد از «گیت n»؛ «اجرا نشده» دست‌نخورده', () => {
  const app = read('../app.js'); const line = app.split('\n').find(l => l.includes('class="gate-chip"'));
  assert.ok(line, 'برچسب گیت'); assert.ok(!line.includes(' · '), 'نقطه حذف شد');
  assert.ok(line.includes('class="gc-name"') && line.includes('class="gc-pct"') && line.includes("' اجرا نشده'"));
  assert.ok(!/قبول/.test(app.slice(app.indexOf('async function renderSessionBar'), app.indexOf('async function refreshSessionBar'))), 'هیچ «قبول/قبول‌نشده»ای در نوار جلسه نیست');
  const css = read('../styles/legacy/theme-v64.css'); assert.match(css, /\.gate-chip \.gc-pct \{[^}]*margin-inline-start: 10px/, 'فاصله‌ی بیشتر (۶px پیش‌فرض + ۱۰px)');
});
await t('۱۱) پرشدگی و درصد مستطیل‌های پنجره‌ی درس بر پایه‌ی تک‌تک اصطلاح/چکیده است؛ درصد سمت چپ هر دو تب اصلی هم هست', async () => {
  const db = mkdb(); const topic = model.topics[0]; const sess = topic.termSessions[0];
  await recordStudied(db, { kind: 'term', subId: topic.subId, itemIds: sess.ids.slice(0, 3), courseId: 'physiology', topicId: topic.id });
  await recordStudied(db, { kind: 'fact', subId: topic.subId, itemIds: topic.facts.slice(0, 2).map(f => f.id), courseId: 'physiology', topicId: topic.id });
  const st = await loadStudyState(db);
  const ti = topicItemProgress(topic, 'term', st); assert.equal(ti.done, 3); assert.equal(ti.total, topic.terms.length); assert.ok(Math.abs(ti.p - 3 / topic.terms.length) < 1e-9);
  assert.equal(topicProgress(topic, 'term', st).done, 0, 'جلسه‌ای هنوز کامل نشده؛ ولی نوار جلو رفته');
  assert.equal(topicItemProgress(topic, 'fact', st).done, 2);
  const tot = itemsProgress(model.topics, 'term', st); assert.equal(tot.done, 3); assert.equal(tot.total, model.totals.terms);
  // جلسه‌ی کامل‌شده بدون ردیف studied (سابقه‌ی قدیمی) هم شناسه‌هایش را مطالعه‌شده می‌کند
  const old = { studied: new Map(), opened: new Map(), sessions: new Map([[sessKey('term', sess.subId, sess.key), { key: sessKey('term', sess.subId, sess.key) }]]) };
  assert.equal(topicItemProgress(topic, 'term', old).done, sess.ids.length);
  // نمایش واقعی پنجره‌ی درس
  const cw = createCourseWindow({ catalog: { model: async () => ({ ...model, course }) }, getStudyState: async () => st, navigate() {}, renderEmptyState: () => '' });
  const html = await cw.render('physiology', 'terms');
  const tabs = [...html.matchAll(/<button class="liquid cw-tab[^"]*" style="--p:([\d.]+)[^>]*>([\s\S]*?)<\/button>/g)];
  assert.equal(tabs.length, 2); for (const m of tabs) assert.ok(m[2].includes('class="liquid-pct"'), 'درصد سمت چپ تب');
  assert.ok(Math.abs(+tabs[0][1] - 3 / model.totals.terms) < 1e-3, 'تب اصطلاحات: ۳ اصطلاح از کل'); assert.ok(Math.abs(+tabs[1][1] - 2 / model.totals.facts) < 1e-3, 'تب چکیده‌ها: ۲ چکیده از کل');
  const rows = [...html.matchAll(/<button class="liquid cw-topic[^"]*" style="--p:([\d.]+)/g)]; assert.ok(rows.length >= 1);
  assert.ok(Math.abs(+rows[0][1] - 3 / topic.terms.length) < 1e-3, 'مستطیل مبحث: ۳ اصطلاح از کل مبحث');
  assert.equal((html.match(/class="liquid-pct"/g) || []).length, 2 + rows.length);
});
await t('۱۲) جابه‌جایی بین فلش‌کارت‌ها اسکرول را حفظ می‌کند (بدون پرش به بالا)', () => {
  const app = read('../app.js');
  for (const fn of ['nextCard', 'prevCard']) { const m = app.match(new RegExp(`function ${fn}\\(\\) \\{[\\s\\S]*?\\n\\}`)); assert.ok(m && !/render\(\);/.test(m[0]) && m[0].includes('render({ keepScroll: true })'), fn); }
  assert.match(app, /async function render\(opts = \{\}\)/); assert.match(app, /pendingScroll = captureScroll\(\)/); assert.match(app, /m\.scrollTop = ps\.top/);
  assert.match(app, /const skMain = keeping \? null :/, 'بدون Skeleton هنگام حفظ اسکرول');
  const fv = read('../features/facts-view.js'); assert.ok(fv.includes("const nextQ = async () => { await markReadCurrent(); S.flipped = false; S.qi++; await finishIfDone(); await render({ keepScroll: true }); };") && fv.includes("focus({ preventScroll: true })"));
});
console.log('v6.4.4');
await t('۱۳) «پایه | چالشی» هم‌اندازه (flex:1 1 0) و هم‌عرض/هم‌قد با نوار «جلسه‌ها | مرور | لیست»', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.4'));
  assert.match(blk, /\.fact-level, \.fact-mode \{[^}]*width: 100%[^}]*box-sizing: border-box/, 'هر دو قاب هم‌عرض‌اند');
  assert.match(blk, /\.fact-level \.btn, \.fact-mode \.btn \{[^}]*flex: 1 1 0[^}]*min-height: 44px/, 'دکمه‌ها هم‌اندازه و هم‌قد');
  assert.match(blk, /\.fact-level \.btn\.primary, \.fact-mode \.btn\.primary/, 'رنگ فعال یکسان');
  const fv = read('../features/facts-view.js'); assert.ok(fv.includes('class="fact-level"') && fv.includes("['basic', 'challenge']"));
});
await t('۱۴) نام بخش «فهرست» در چکیده‌ها «لیست» شد (تب، بازگشت، جستجو)؛ کلید مسیر `list` بدون تغییر', () => {
  const fv = read('../features/facts-view.js');
  assert.ok(fv.includes("['list', 'لیست']") && !fv.includes("['list', 'فهرست']"));
  assert.ok(fv.includes('جستجو در این لیست…') && fv.includes('aria-label="جستجو در لیست"'));
  assert.ok(!/(تب|متن|برچسب)[^\n]*«فهرست»/.test(fv.split('\n').filter(l => !l.trim().startsWith('//')).join('\n')));
});
await t('۱۵) رقم ۱ تا ۴ از مربع‌های نمره (اصطلاحات و چکیده‌ها) حذف شد؛ کلیدهای ۱–۴ و aria-keyshortcuts می‌مانند', () => {
  const app = read('../app.js'); const seg = app.slice(app.indexOf('function renderFlashcardActions'), app.indexOf('async function renderFlashcardView'));
  const btns = [...seg.matchAll(/<button class="btn grade-btn [a-z-]+" data-grade="(\d)"[^>]*>([^<]*)<\/button>/g)];
  assert.deepEqual(btns.map(m => m[2]), ['آسان', 'خوب', 'سخت', 'فراموشی']);   // V6.4.5: «فراموش» ← «فراموشی» (هم‌متن با چکیده‌ها) for (const m of btns) assert.ok(!/[0-9۰-۹]/.test(m[2]), 'فقط خود کلمه');
  assert.equal([...seg.matchAll(/aria-keyshortcuts="(\d)"/g)].length, 4);
  const fv = read('../features/facts-view.js'); const line = fv.split('\n').find(l => l.includes('data-act="grade"'));
  assert.ok(line.includes('<span>${GRADE_LABELS[g]}</span></button>') && !line.includes('<kbd>${g}</kbd>') && line.includes('aria-keyshortcuts="${g}"'));
});
await t('۱۶) متن‌های زیر مربع‌های «قبلی | بعدی» (راهنمای کلیدها) حذف شد', () => {
  const app = read('../app.js'); const view = app.slice(app.indexOf('async function renderFlashcardView'), app.indexOf('function renderListView'));
  assert.ok(!view.includes('flashcard-keyboard-hints') && !view.includes('<kbd>'), 'راهنمای کلیدها');
  assert.ok(!view.includes('related-btn'), 'دکمه‌ی «چکیده‌های مرتبط» دیگر زیر مربع‌ها نیست');
});
await t('۱۷) کارت: بدون متن «برای دیدن پاسخ…»؛ کلمه و آیکون‌ها ×۱٫۵؛ سه آیکون (بلندگو، چکیده‌های مرتبط، سخت) هم‌ردیف؛ کشو؛ شمارنده‌ی سبز', () => {
  const app = read('../app.js'); const view = app.slice(app.indexOf('async function renderFlashcardView'), app.indexOf('function renderListView'));
  assert.ok(!view.includes('flashcard-hint') && !app.includes('برای دیدن پاسخ، روی کارت کلیک کن'), 'متن حذف شد');
  const tools = app.slice(app.indexOf('function fcToolsHtml'), app.indexOf('function renderFlashcardActions'));
  const order = ['fc-speak', 'fc-related', 'fc-hard'].map(c => tools.indexOf(c)); assert.ok(order.every(i => i > 0) && order[0] < order[1] && order[1] < order[2], 'ترتیب DOM در راست‌چین = از راست: بلندگو، چکیده‌های مرتبط، سخت');
  assert.ok(tools.includes('dir="rtl"') && tools.includes('class="fc-badge"') && tools.includes("faNum(nRel)"), 'عدد چکیده مرتبط در دایره');
  assert.equal((view.match(/fcToolsHtml\(term, s\)/g) || []).length, 2, 'روی هر دو روی کارت');
  const act = app.slice(app.indexOf('function renderFlashcardActions'), app.indexOf('async function renderFlashcardView'));
  assert.ok(!act.includes('data-flashcard-hard') && !act.includes('flashcard-nav-row three'), 'مربع «سخت» از ردیف قبلی/بعدی رفت');
  // کشو: کلیک اول باز، کلیک دوم عمل؛ کلیک بیرون بسته؛ بدون چرخش/کارت بعدی
  assert.match(app, /function onFcPillClick\(b\) \{\s*if \(b\.getAttribute\('aria-expanded'\) !== 'true'\)/);
  assert.match(app, /document\.addEventListener\('click', \(e\) => \{ closeFcPills\(e\.target\.closest\?\.\('\.fc-pill'\) \|\| null\); \}, true\)/, 'بستن با کلیک بیرون (capture)');
  assert.ok(app.includes("if (e.target.closest('[data-fc-tools]')) return;   // V6.4.4"), 'کلیک آیکون کارت را نمی‌چرخاند');
  assert.ok(!/fc-pill[^\n]*nextCard|onFcPillClick[\s\S]{0,400}nextCard/.test(app), 'به کارت بعدی نمی‌رود');
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.4'));
  assert.match(blk, /--k-card: 1\.5/); assert.match(blk, /\.term-en \{\s*font-size: calc\(clamp\(27px, 5vw, 40px\) \* var\(--k-card\)\)/, 'کلمه ×۱٫۵');
  assert.match(blk, /\.fc-tool \.icon, \.fc-tool svg \{ width: calc\(20px \* var\(--k-card\)\)/, 'آیکون ×۱٫۵ (۲۰→۳۰)');
  assert.match(blk, /\.fc-badge \{[^}]*top: -7px; right: -7px[^}]*background: #16a34a/, 'دایره‌ی سبز بالا-راست آیکون و روی آن');
  assert.match(blk, /\.fc-pill\.open \.fc-pill-label \{ max-width: 10em/, 'کشوی متن');
});
console.log('v6.4.5');
// تابع‌های سرتیتر را از متن app.js بیرون می‌کشیم و با stub اجرا می‌کنیم (app.js مستقیم import نمی‌شود: به DOM وابسته است)
const loadHead = (sessionNum) => {
  const app = read('../app.js');
  const src = app.slice(app.indexOf('function termHeadKind'), app.indexOf('function renderListView'));
  return new Function('appState', 'SESSION_SIZE', 'sessLbl', `${src}; return { termHeadKind, termHeadInner };`)({ sessionNum }, SESSION_SIZE, n => `جلسه ${n + 1}`);
};
await t('۱۸) سرتیتر لیست اصطلاحات (تاس): «جلسه n» + فقط در صورت مطالعه‌شدن «✔ جلسه مطالعه‌شده»؛ بدون «x از y باز شده»', () => {
  const H = loadHead('random');
  assert.equal(H.termHeadKind(10), 'random'); assert.equal(H.termHeadKind(25), 'random', 'حتی با بیش از ۱۰ مورد (صف مرور) همان قالب تاس');
  const open = H.termHeadInner('random', { sessionNum: 2 }, 3, 10, false);
  assert.equal(open, 'جلسه 3', 'جلسه‌ی ناتمام: فقط «جلسه n»'); assert.ok(!open.includes('باز شده'));
  const done = H.termHeadInner('random', { sessionNum: 2 }, 10, 10, true);
  assert.ok(done.startsWith('جلسه 3') && done.includes('جلسه مطالعه‌شده') && !done.includes('باز شده'), done);
  assert.ok(!/·/.test(done), 'نقطه‌ی «·» ندارد');
  // تیک اولین فرزند داخل «مطالعه‌شده» است ← در راست‌چین سمت راست متن
  assert.match(done, /<small class="lg-done"><span class="lg-tick" aria-hidden="true">✔<\/span>جلسه مطالعه‌شده<\/small>/);
  assert.ok(!/جلسه مطالعه‌شده[^<]*✔/.test(done), 'تیک بعد از متن (چپ) نیست');
});
await t('۱۸) سرتیتر لیست اصطلاحات (کتاب باز): «جلسه n  x از y باز شده  ✔ مطالعه‌شده» — بدون «·»، تیک راست متن، دو بخش مستقل با فاصله', () => {
  const H = loadHead(null);
  assert.equal(H.termHeadKind(40), 'all'); assert.equal(H.termHeadKind(10), 'single', 'لیست یک جلسه (بدون تاس) همان نوار قبلی');
  const done = H.termHeadInner('all', { sessionNum: 0 }, 10, 10, true);
  assert.equal(done, 'جلسه 1 <small class="lg-count">10 از 10 باز شده</small><small class="lg-done"><span class="lg-tick" aria-hidden="true">✔</span>مطالعه‌شده</small>', 'V6.4.7.10: عیناً قالب سرتیتر چکیده‌ها (بدون «·»، تیک سمت راست)');
  assert.ok(!done.includes('·') && done.indexOf('lg-tick') < done.indexOf('مطالعه‌شده'), 'تیک اولین فرزند = سمت راستِ متن');
  const part = H.termHeadInner('all', { sessionNum: 0 }, 4, 10, false);
  assert.ok(part.includes('4 از 10 باز شده') && !part.includes('مطالعه‌شده'));
  const one = H.termHeadInner('single', { sessionNum: 0 }, 10, 10, true);
  assert.ok(one.includes('10 از 10 باز شده') && one.includes('جلسه مطالعه‌شده') && !one.includes('·') && one.indexOf('lg-tick') < one.indexOf('جلسه مطالعه‌شده'), one);
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.5'));
  assert.match(blk, /\.lg-done \{ display: inline-flex; align-items: center; gap: 4px; \}/, 'تیک و متن در یک ردیف');
  assert.match(blk, /\.list-group \.lg-done \{ margin-inline-start: 8px; \}/, '۸px + gap ۸px = ۱۶px (قبلاً ≈۱۰px)');
  assert.match(blk, /\.list-progress \{[^}]*display: flex[^}]*column-gap: 16px/, 'نوار تک‌جلسه هم همان فاصله');
  const app = read('../app.js');
  assert.ok(!app.includes('· جلسه مطالعه‌شده ✔'), 'تاس و لیست تک‌جلسه همان قالب خودشان را دارند (V6.4.7.5: فقط کتاب باز هم‌قالب چکیده‌ها شد)');
  assert.ok(app.includes("box?.matches('.list-progress, .list-group')") && app.includes('termHeadInner(kind, sObj, op, sObj.ids.length, !!r.complete)'), 'به‌روزرسانی زنده هم از همان قالب استفاده می‌کند');
});
await t('۱۹) متن‌های فلش‌کارت و لیست اصطلاحات ×۱٫۵ (--k-text)؛ کلمه‌ی کارت دوباره بزرگ نمی‌شود؛ فلش‌کارت چکیده‌ها دست‌نخورده', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.5'), css.indexOf('/* ===== V6.4.7.32'));   // V6.4.7.32: ردیف‌های لیست چکیده‌ها بند ۷ جدا و پایین‌تر است
  assert.match(blk, /--k-text: 1\.5/);
  const k = (sel, px) => assert.ok(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\{[^}]*font-size: calc\\(' + px + 'px \\* var\\(--k-text\\)\\)').test(blk), `${sel} ← ${px}px × k`);
  k('.flashcard-progress span', 12); k('.list-group', 14); k('.list-group small', 11); k('.list-progress', 12); k('.term-row-en', 15); k('.term-row-fa', 13);
  assert.match(blk, /\.flashcard-usage, \.flashcard-mnemonic \{ font-size: calc\(var\(--fs-sm, 13\.5px\) \* var\(--k-text\)\)/);
  assert.match(blk, /\.flashcard \.badge, \.term-row \.badge \{ font-size: calc\(10px \* var\(--k-text\)\); padding: calc\(4px \* var\(--k-text\)\) calc\(9px \* var\(--k-text\)\)/);
  assert.match(blk, /@media \(max-width: 760px\) \{[^@]*\.term-row \{ flex-wrap: wrap/, 'در عرض باریک ردیف دوخطی می‌شود');
  assert.ok(!/\.term-en[^}]*k-text|\.term-fa[^}]*k-text/.test(blk), 'کلمه و معنی روی کارت (در V6.4.4 ×۱٫۵ شده بودند) دوباره ضرب نمی‌شوند');
  assert.ok(!/\.fact-(card|row|grades)[^{]*\{[^}]*k-text/.test(blk) && !blk.includes('.fact-row-q'), 'چکیده‌ها تغییر نکرد');
});
await t('۲۰) برچسب مربع نمره‌ی ۱ در اصطلاحات و چکیده‌ها یکی است: «فراموشی» (نه «فراموش» و نه «دوباره»)', async () => {
  const { GRADE_LABELS } = await import('../core/fact-srs.js');
  assert.equal(GRADE_LABELS[1], 'فراموشی');
  const app = read('../app.js'); const seg = app.slice(app.indexOf('function renderFlashcardActions'), app.indexOf('async function renderFlashcardView'));
  const m = seg.match(/<button class="btn grade-btn grade-again" data-grade="1" title="([^"]*)" aria-keyshortcuts="1">([^<]*)<\/button>/);
  assert.ok(m, 'دکمه‌ی نمره‌ی ۱'); assert.equal(m[2], GRADE_LABELS[1], 'متن دو بخش یکی است'); assert.equal(m[1], GRADE_LABELS[1], 'tooltip هم همان');
  assert.ok(!/>\s*دوباره\s*</.test(seg) && !read('../features/facts-view.js').includes('>دوباره<'), '«دوباره» برچسب مربع نمره نیست');
  assert.equal([...seg.matchAll(/aria-keyshortcuts="(\d)"/g)].length, 4, 'کلیدهای ۱ تا ۴ سر جایشان');
});
console.log('v6.4.6');
await t('حالت روشن (۶.۴.۶): همه‌ی قاعده‌های theme-v646-light.css فقط زیر [data-theme="light"] هستند و آخرین stylesheet بارگذاری‌شده است', () => {
  const css = read('../styles/legacy/theme-v646-light.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const sels = [...css.matchAll(/(?:^|})\s*([^{}@][^{}]*)\{/g)].map(m => m[1].trim()).filter(Boolean);
  assert.ok(sels.length > 250, 'قاعده‌ها پیدا شدند: ' + sels.length);
  const bad = sels.flatMap(g => g.split(',').map(x => x.trim())).filter(x => !x.startsWith(':root[data-theme="light"]'));
  assert.deepEqual(bad, [], 'انتخابگر بدون پیشوند حالت روشن = خطر تغییر حالت تاریک');
  const index = read('../index.html'); const links = [...index.matchAll(/<link rel="stylesheet" href="\.\/([^"]+)"/g)].map(m => m[1]);
  assert.equal(links.filter(h => !h.startsWith('styles/') || h.startsWith('styles/legacy/')).at(-1), 'styles/legacy/theme-v646-light.css', 'باید آخرین stylesheet قدیمی باشد (بعدش فقط بلوک styles/ می‌آید) تا بر لایه‌های قبلی غالب شود');
  assert.ok(read('../sw.js').includes('./styles/legacy/theme-v646-light.css'), 'در پیش‌کش سرویس‌ورکر است (make build)');
  assert.ok(read('../app.js').split("'#f4f5fb'").length === 4, 'theme-color حالت روشن در سه جا با --bg هماهنگ است');
});
await t('حالت روشن (۶.۴.۶): کنتراست جفت‌رنگ‌های اصلی ≥ ۴٫۵:۱ (متن) و رنگ‌های معنایی روی سطح خودشان', () => {
  const css = read('../styles/legacy/theme-v646-light.css');
  const blk = css.slice(css.indexOf(':root[data-theme="light"] {'), css.indexOf('}', css.indexOf(':root[data-theme="light"] {')));
  const v = n => { const m = blk.match(new RegExp('--' + n + ':\\s*(#[0-9a-fA-F]{6})\\b')); assert.ok(m, 'توکن ' + n); return m[1]; };
  const lin = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const L = h => { const n = parseInt(h.slice(1), 16); return .2126 * lin(n >> 16) + .7152 * lin((n >> 8) & 255) + .0722 * lin(n & 255); };
  const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const surfaces = ['bg', 'bg-2', 'bg-3'].map(v);
  for (const fg of ['text', 'text-2', 'text-3', 'accent', 'accent-2', 'success', 'warning', 'danger', 'info', 'aurora-cyan', 'aurora-violet', 'aurora-mint']) {
    for (const bg of surfaces) assert.ok(cr(v(fg), bg) >= 4.5, `${fg} روی ${bg}: ${cr(v(fg), bg).toFixed(2)}`);
  }
  assert.ok(cr('#ffffff', v('accent')) >= 4.5 && cr('#ffffff', '#7a36d8') >= 4.5, 'متن سفید روی دکمه‌ی اصلی (گرادیان)');
  assert.ok(cr('#ffffff', '#0d6b55') >= 4.5 && cr('#ffffff', '#a31a44') >= 4.5 && cr('#f6f4ff', '#25215a') >= 4.5, 'توست‌ها');
});
await t('راهنما (۶.۴.۶): showHelpModal تعریف شده و به #helpBtn وصل است؛ محتوای ثابت و escape‌شده', () => {
  const app = read('../app.js');
  assert.match(app, /function showHelpModal\(\)/, 'تابع تعریف شده (قبلاً ReferenceError)');
  assert.ok(app.includes("$('#helpBtn')?.addEventListener('click', () => showHelpModal())"));
  const seg = read('../features/help.js');   // V6.5.4.25: بدنه‌ی Help از app.js به این ماژول رفت (slice قدیمی با ترتیب متن چسبیده خالی می‌شد)
  assert.ok(seg.includes('esc(title)') && seg.includes('esc(desc)') && seg.includes('openModalWithFocus'), 'escape و focus-trap');
  const icons = [...seg.matchAll(/\['([A-Za-z0-9]+)', '/g)].map(m => m[1]); const svg = read('../ui/svg-icons.js');
  for (const n of icons) assert.ok(new RegExp('\\n\\s*' + n + ':').test(svg), 'آیکون موجود: ' + n);
});
await t('ادمین (۶.۴.۶): حالت روشن دارد، تم برنامه را از vet-theme می‌خواند و دکمه‌ی تغییر تم دارد', () => {
  const a = read('../admin.html');
  assert.ok(a.includes("localStorage.getItem('vet-theme')") && a.includes(':root[data-theme="light"]') && a.includes('id="themeBtn"'));
  assert.ok(a.indexOf("localStorage.getItem('vet-theme')") < a.indexOf('<style>'), 'تم قبل از رندر اعمال می‌شود (بدون فلش)');
});
await t('شماره‌ی نسخه فقط از فایل VERSION می‌آید (core/version.js تولیدی؛ بدون نسخه‌ی دستی در فایل دیگر)', async () => {
  const version = read('../VERSION').trim();
  const { APP_VERSION } = await import('../core/version.js');
  assert.equal(APP_VERSION, version, 'core/version.js کهنه است ← make build');
  const today = new Date().toISOString().slice(0, 10), first = buildVersion('9.8.7');
  assert.equal(first.version, '9.8.7', 'سازنده از VERSION می‌خواند'); assert.equal(first.build, today, 'تاریخ ساخت خودکار');
  const past = first.out.replace(today, '2000-01-02');
  assert.equal(buildVersion('9.8.7', past).build, '2000-01-02', 'همان نسخه: تاریخ ثابت می‌ماند (CI تغییر نمی‌بیند)');
  assert.equal(buildVersion('9.8.8', past).build, today, 'نسخه‌ی تازه: تاریخ تازه');
  assert.throws(() => buildVersion('abc'), 'VERSION نامعتبر ساخت را متوقف می‌کند');
  assert.ok(JSON.parse(read('../data/precache.json')).core.includes('./core/version.js'), 'در پیش‌کش (آفلاین)');
  assert.match(readAppOnly(), /import \{ APP_VERSION, APP_BUILD \} from '\.\/core\/version\.js';/);
  assert.ok(!/APP_BUILD =/.test(readAppOnly()), 'تاریخ ساخت دستی در app.js');
  const manual = /\b[vV]?\d+\.\d+\.\d+\.\d+/;   // نسخه‌ی دستی
  for (const [f, text] of [['app.js', readAppOnly()], ['sw.js', read('../sw.js').split('/*PRECACHE:START*/')[0]], ['README.md', read('../README.md').split('\n')[0]], ['CHANGELOG', read('../CHANGELOG-v6.md').split('\n')[0]]])
    assert.ok(!text.split('\n').some(l => /APP_(VERSION|BUILD) =|sw\.js —|^# /.test(l) && manual.test(l)), f + ': شماره‌ی نسخه دستی نوشته شده');
  assert.equal(read('../CHANGELOG-v6.md').match(/^## V(\S+)/m)[1], version, 'ورودی CHANGELOG برای همین نسخه نوشته شده');
});
await t('V6.5.4.53: کش هر نسخه فقط در install نوشته می‌شود؛ Dexie و فهرست نسخه پیش‌کش‌اند؛ SW به داده‌ی کاربر دست نمی‌زند', async () => {
  const pc = JSON.parse(read('../data/precache.json')), dev = read('../features/developer.js');
  for (const u of ['./vendor/dexie.min.js', './data/precache.json', './index.html', './']) assert.ok(pc.core.includes(u), u + ' در پیش‌کش نیست ← make vendor && make build');
  assert.ok(read('../vendor/dexie.min.js').length > 50000, 'vendor/dexie.min.js در بسته است');
  assert.equal(new Set(pc.core).size, pc.core.length, 'تکراری در core ← addAll رد می‌شود'); assert.equal(new Set(pc.data).size, pc.data.length, 'تکراری در data');
  const sw = loadSw();   // sw.js واقعاً اجرا می‌شود؛ indexedDB و localStorage در محیطش نیست
  await sw.run('install', {});
  const added = Object.values(sw.log.added).flat();
  assert.deepEqual(added.sort(), [...pc.core, ...pc.data].map(u => new URL(u, sw.base).href).sort(), 'install همه‌ی فهرست را کش می‌کند');
  assert.equal(sw.log.skipped, 0, 'بدون skipWaiting خودکار');
  await assert.rejects(loadSw({ failInstall: true }).run('install', {}), 'نصب همه یا هیچ');
  for (const [u, o] of [['app.js'], ['index.html', { mode: 'navigate' }], ['./', { mode: 'navigate' }]]) assert.match((await sw.get(u, o)).from, /^vet-static-/, u + ' از کش همین نسخه');
  assert.equal(sw.get('api/me'), undefined, '/api/ رهگیری نمی‌شود'); assert.equal(sw.get('app.js', { auth: true }), undefined, 'درخواست توکن‌دار رهگیری نمی‌شود');
  await sw.run('message', { data: { type: 'CACHE_URLS', urls: ['./app.js', './extra.js'] } });
  assert.deepEqual(sw.log.writes, ['./extra.js'], 'فایل پیش‌کش بیرون از install بازنویسی نمی‌شود');
  assert.equal((dev.match(/await dropServiceWorker\(\)/g) || []).length, 2, 'پاک کردن کش/همه‌چیز، SW را هم لغو ثبت می‌کند');
});
await t('V6.4.7.34: آیکون SVG روابط چکیده، چیپ اصطلاح ← لیست اصطلاحات، «سخت» زیر برچسب نوع/مشکل‌دار، مکث بلندگو ۱ ثانیه', () => {
  const fv = read('../features/facts-view.js'), app = read('../app.js'), css = read('../styles/legacy/theme-v64.css'), ico = read('../ui/svg-icons.js');
  for (const k of ['relContrast', 'relSimilar', 'relAnchor', 'relChildren', 'relException']) assert.ok(ico.includes(k + ':'), k);
  assert.ok(!/🔄 متضاد|🟰|⬇️|🔗|⚡/.test(fv), 'ایموجی روابط حذف شده');
  assert.match(fv, /function goTerm\(tid\)/); assert.match(app, /function showTermInList\(termId\)/);
  assert.match(app, /pendingTermOpen/); assert.match(css, /\.card-badges-stack > \.card-hard-under \{ grid-row: 2; grid-column: var\(--hard-col, 1\); \}/);
  assert.match(app, /const TERM_FULL_SPEAK_GAP_MS = 1000;/);
});
await t('V6.4.7: درصد پنجره‌ی درس ×۱٫۳؛ مستطیل‌های نمره −۳۰٪ عرض/+۱۵٪ متن؛ قبلی/بعدی −۳۵٪ عرض/+۱۵٪ متن', () => {
  const css = fs.readFileSync(new URL('../styles/legacy/theme-v64.css', import.meta.url), 'utf8'); const blk = css.slice(css.indexOf('V6.4.7'));
  assert.match(blk, /\.course-window \.liquid-pct \{ font-size: calc\(15px \* 1\.3\); min-width: calc\(3\.2 \* 15px\); \}/, 'درصد ×۱٫۳ با همان عرض حداقل قبلی');
  assert.match(blk, /--grade-w: 0\.91;/); assert.match(blk, /--nav-w: 0\.8775;/); assert.match(blk, /--grade-text-k: 1\.15;/);
  assert.match(blk, /\.grade-group, \.fact-grades \{[^}]*calc\(\(100% - 3 \* var\(--grade-gap\)\) \/ 4 \* var\(--grade-w\)\)/, 'عرض ۴ مربع نمره ×۰٫۷');
  assert.match(blk, /\.flashcard-nav-row\.two \{[^}]*calc\(\(100% - var\(--nav-gap\)\) \/ 2 \* var\(--nav-w\)\)/, 'عرض قبلی/بعدی ×۰٫۶۵');
  for (const sel of ['.grade-group .btn', '.fact-grades .btn', '.flashcard-nav-row.two .btn']) assert.ok(blk.includes(sel + ' { font-size: calc(') && blk.includes('var(--grade-text-k)'), sel);
});
await t('V6.4.7: کشوی «سخت» بعد از ثبت بسته نمی‌شود و صفحه دوباره رندر نمی‌شود', () => {
  const app = readApp();
  const fn = app.match(/function onFcPillClick\(b\) \{[\s\S]*?\n\}/)[0];
  assert.ok(/if \(b\.dataset\.fcPill === 'related'\) \{ closeFcPills\(\);/.test(fn) && /else toggleHardForCurrentCard\(\);/.test(fn) && !/closeFcPills\(\);\s*if \(b\.dataset/.test(fn), 'کشوی سخت بسته نمی‌شود');
  const tg = app.match(/async function toggleHardForCurrentCard\(\) \{[\s\S]*?\n\}/)[0];
  assert.ok(tg.includes('syncHardPill(nowHard)') && tg.includes('render({ keepScroll: true })'), 'به‌روزرسانی درجا + fallback');
  assert.ok(app.includes('function syncHardPill(isHard)') && app.includes("classList.toggle('on', isHard)"));
});
await t('V6.4.7 بندهای ۸–۱۲: سه آیکون پایین-راست؛ کلمات جمله کارت را نمی‌چرخانند؛ لیست نیم‌عرض/−۴۰٪/برچسب بالا-چپ/پرچم راست برچسب؛ برچسب پشت کارت پایین-چپ؛ تیک داخل عنوان', () => {
  const app = read('../app.js'); const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7 — بندهای ۸ تا ۱۲'));
  assert.ok(blk.length > 100, 'بلوک V6.4.7 در theme-v64.css');
  // ۸
  assert.match(blk, /\.fc-tools \{ align-self: stretch; justify-content: flex-start; \}/, 'سه آیکون راست (dir=rtl ⇒ flex-start = راست)');
  assert.match(blk, /\.flashcard > \.flashcard-front \.term-en \{ margin-block: auto; \}/, 'کلمه بالای آیکون‌ها وسط می‌ماند');
  // ۹
  const bind = app.slice(app.indexOf('function bindFlashcardEvents'), app.indexOf('// ============ v5: flip toggle'));
  assert.ok(bind.includes("if (e.target.closest('.tooltip-target, .plain-word')) return;"), 'کلیک روی کلمه کارت را نمی‌چرخاند');
  assert.ok(bind.indexOf("'.tooltip-target, .plain-word'") < bind.indexOf('flipCurrentCard();'), 'پیش از چرخاندن بررسی می‌شود');
  assert.ok(app.includes("const target = e.target.closest('.tooltip-target, .plain-word');") && !/tooltip-target[^\n]*stopPropagation/.test(app), 'نمایش معنی (handler سراسری) سالم است');
  // ۱۱: برچسب پشت کارت هم‌ردیف آیکون‌ها، سمت چپ؛ دیگر بالای کارت نیست
  const view = app.slice(app.indexOf('async function renderFlashcardView'), app.indexOf('function renderListView'));
  // V6.4.7.34 (بند ۱۲): گروه برچسب‌ها = «مشکل‌دار» (فقط اگر مشکل‌دار است، سمت چپ) + برچسب نوع؛ هنوز قبل از آیکون‌ها در همان ردیف
  assert.ok(view.includes('<div class="fc-bottom-row"><span class="fc-labels" dir="ltr"><span class="badge ${term.type}"') && /<\/span>\$\{s\.isProblem \? `[^`]*` : ''\}<\/span>\$\{fcToolsHtml\(term, s\)\}<\/div>/.test(view), 'برچسب‌ها قبل از آیکون‌ها در یک ردیف');
  assert.ok(!view.includes('fc-type-row') && (view.match(/class="badge/g) || []).length === 2, 'برچسب نوع + برچسب مشکل‌دار؛ بالای کارت نیست');
  assert.match(blk, /\.flashcard-back \.fc-bottom-row \{[^}]*margin-top: auto[^}]*direction: ltr/, 'ردیف ته کارت، ltr (برچسب = چپ)');
  // ۱۰
  assert.match(blk, /--term-row-w: 50%/); assert.match(blk, /--k-list: 0\.6/);
  assert.match(blk, /\.term-list \.term-row \{ display: block; width: var\(--term-row-w\); margin-inline: auto;/, 'ردیف نیم‌عرض و وسط‌چین');
  assert.match(blk, /\.term-list \.term-row-tags \{ float: left;[^}]*direction: rtl;/, 'برچسب بالا-چپ؛ گروه rtl ⇒ پرچم سمت راست برچسب');
  for (const [sel, px] of [['.term-list .term-row-en', 15], ['.term-list .term-row-fa', 13], ['.list-group small', 11], ['.list-progress', 12]])
    assert.ok(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\{[^}]*font-size: calc\\(' + px + 'px \\* var\\(--k-text\\) \\* var\\(--k-list\\)\\)').test(blk), `${sel} −۴۰٪`);
  assert.match(blk, /\.term-row \.badge \{ font-size: calc\(10px \* var\(--k-text\) \* var\(--k-list\)\)/); assert.match(blk, /\.term-row-hard \.icon, \.term-row-hard svg \{ width: calc\(13px \* var\(--k-text\) \* var\(--k-list\)\)/);
  assert.ok(!/\.list-group \{[^}]*k-list/.test(blk), '«جلسه n» تغییر نکرد');
  const fcText = readFlashcard(); const iAnchor = fcText.indexOf('// V6.4.7.34:'); assert.ok(iAnchor > fcText.indexOf('function renderListView') && fcText.indexOf('function renderListView') > 0, 'لنگر پایان برش (کامنت «V6.4.7.34:» ابتدای بلوک دوم، در features/flashcard.js) هست و بعد از renderListView است؛ نبودنش برش را بی‌صدا «تا انتهای متن» می‌کرد');   // V6.5.4.45: بلوک Flashcard به features/flashcard.js رفت؛ لنگر از خوانشگر ماژول
  const rows = fcText.slice(fcText.indexOf('function renderListView'), iAnchor);
  const iTags = rows.indexOf('term-row-tags'), iEn = rows.indexOf('term-row-en'), iFa = rows.indexOf('term-row-fa');
  assert.ok(iTags > 0 && iTags < iEn && iEn < iFa, 'ترتیب DOM: گروه برچسب (برای float)، کلمه، معنی');
  assert.ok(rows.indexOf('term-row-hard') < rows.indexOf('class="badge ${t.type}"'), 'پرچم سخت قبل از برچسب (= راست برچسب)');
  // ۱۲
  const cta = app.slice(app.indexOf('function renderStudyEndScreen'), app.indexOf('async function renderStudy()'));
  assert.equal((cta.match(/<h3><span class="session-complete-icon" aria-hidden="true">\$\{ic\('checkCircle', 26\)\}<\/span>/g) || []).length, 1, 'تیک داخل h3 در مستطیل پایان جلسه (مستطیل «آماده آزمون» در V6.5.4.9 حذف شد)');
  assert.ok(!/<div class="session-complete-icon">/.test(cta), 'آیکون تکی بالای متن حذف شد');
  assert.match(blk, /\.session-complete-card h3 \.session-complete-icon \{ display: inline-block;/); assert.match(blk, /\.session-complete-card h3 \.session-complete-icon svg \{ width: 1\.15em/);
});
await t('V6.4.6 بند ۱۶: چکیده‌ها — قبلی/بعدی زیر مربع‌های نمره؛ پایین پاسخ: منبع چپ، آیکون‌های «سخت» و «گزارش خطا» راست با کشوی فلش‌کارت اصطلاحات', () => {
  const fv = read('../features/facts-view.js'); const css = read('../styles/legacy/theme-v64.css'); const light = read('../styles/legacy/theme-v646-light.css'); const icons = read('../ui/svg-icons.js');
  const blk = css.slice(css.indexOf('۱۶) چکیده‌ها — پایین پاسخ'));
  assert.ok(blk.length > 200, 'بلوک بند ۱۶ در theme-v64.css');
  // قبلی | بعدی: همان ظرف و کلاس‌های فلش‌کارت اصطلاحات، زیر مربع‌های نمره
  const sh = fv.slice(fv.indexOf('function sessionHtml'), fv.indexOf('function doneHtml'));
  assert.ok(sh.indexOf('class="fact-grades"') > 0 && sh.indexOf('class="fact-grades"') < sh.indexOf('flashcard-nav-row two'), 'قبلی/بعدی زیر مربع‌های نمره');
  assert.ok(sh.includes('class="flashcard-actions fact-actions"') && sh.includes('data-act="prev"') && sh.includes('data-act="next"'), 'ظرف و دکمه‌ها مثل اصطلاحات');
  assert.match(sh, /data-act="prev" \$\{S\.qi === 0 \? 'disabled' : ''\}>\$\{ic\('chevronRight', 16\)\} قبلی/, 'قبلی در اولین کارت غیرفعال');
  assert.match(sh, /<button class="btn primary" data-act="next">بعدی \$\{ic\('chevronLeft', 16\)\}/, 'بعدی (primary)');
  assert.ok(!sh.includes('بعدی (بدون نمره)') && !sh.includes('hardtoggle') && !sh.includes('🐞'), 'ردیف قدیمی حذف شد');
  assert.ok(fv.includes("const prevQ = async () => { if (S.qi <= 0) return;") && fv.includes("a === 'prev') await prevQ()") && fv.includes("a === 'next'"), 'عمل‌های قبلی/بعدی');
  // پایین پاسخ: منبع + آیکون‌ها در یک ردیف؛ گزارش خطا سمت راستِ سخت (ترتیب DOM در dir=rtl: اول گزارش خطا)
  const ch = fv.slice(fv.indexOf('function factPills'), fv.indexOf('function head()'));
  assert.ok(ch.indexOf('fc-report') > 0 && ch.indexOf('fc-report') < ch.indexOf('fc-hard'), 'گزارش خطا قبل از سخت = راست سخت');
  assert.match(ch, /ic\(hard \? 'flagOff' : 'flag', 30\)\}<span class="fc-pill-label">/, 'همان آیکون ۳۰px و برچسب کشو مثل اصطلاحات');
  assert.match(ch, /ic\('reportIssue', 30\)\}<span class="fc-pill-label">گزارش مشکل/, 'آیکون تازه‌ی گزارش مشکل با کشو');
  assert.ok(ch.includes('class="fact-foot">${srcHtml}${factPills(f') && ch.indexOf('class="fact-src"') < ch.indexOf('factPills(f, !!state?.isHard)'), 'منبع اول (چپ در ردیف ltr)، آیکون‌ها بعدش');
  assert.ok(icons.includes('reportIssue:'), 'آیکون reportIssue');
  assert.match(blk, /\.fact-foot \{[^}]*display: flex[^}]*direction: ltr/, 'ردیف ltr: منبع چپ');
  assert.match(blk, /\.fc-report \{/); assert.match(light, /:root\[data-theme="light"\] \.fc-report \{/, 'حالت روشن');
  // کشو: کلیک اول باز، کلیک دوم اجرا؛ سخت بدون رندر دوباره
  assert.match(fv, /function onPill\(b\) \{\s*if \(b\.getAttribute\('aria-expanded'\) !== 'true'\) \{ closePills\(b\);/, 'کلیک اول کشو را باز می‌کند');
  assert.ok(fv.includes("if (b.dataset.fcPill === 'report') { closePills(); report(b.dataset.id); }") && fv.includes('else toggleHardFor(b.dataset.id);'), 'کلیک دوم: فرم گزارش / ثبت سخت');
  const th = fv.slice(fv.indexOf('async function toggleHardFor'), fv.indexOf('// ---------- عمل‌ها'));
  assert.ok(th.includes('toggleHard(db, subId(), f)') && !th.includes('await render('), 'سخت: ذخیره و به‌روزرسانی درجا، بدون رندر');
});
await t('V6.4.6: تله‌های فوکوس پشته‌اند (دو مودال هم‌زمان ⇒ بی‌نهایت فوکوس نمی‌دهند) و inert فقط با بسته شدن آخرین مودال برداشته می‌شود', () => {
  const a11y = read('../ui/a11y.js');
  assert.ok(a11y.includes('const activeTraps = [];') && a11y.includes('activeTraps.push(me);'), 'پشته‌ی تله‌ها');
  assert.match(a11y, /function onFocusIn\(e\) \{\s*if \(activeTraps\[activeTraps\.length - 1\] !== me\) return;/, 'فقط بالاترین تله');
  assert.ok(a11y.includes('activeTraps.splice(i, 1)') && a11y.includes("if (app && !activeTraps.length) app.removeAttribute('inert');"), 'آزادسازی و inert');
});
console.log('v6.4.7 — موج واقعی آب، طیف گرادیانتی، دونات بزرگ‌تر');
await t('طیف (۶.۴.۷): --liquid-grad در هر دو CSS و ثابت‌های موج با core/liquid.js یکی است', () => {
  for (const f of ['../styles/legacy/theme-v64.css', '../styles/legacy/theme-v646-light.css']) {
    const m = read(f).match(/--liquid-grad:\s*(linear-gradient\([^;]*\));/); assert.ok(m, f);
    assert.equal(m[1], liquidGradient(), f + ' با liquidGradient() یکی نیست؛ دوباره تولید کن');
  }
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes(`--wave-r: ${WAVE_RESERVE}px; --wave-m: ${WAVE_CREST}px; --wave-k: ${WAVE_OVERLAP}px;`), 'ثابت‌های --wave-* در CSS');
  assert.ok(liquidCssVars().includes(`--wave-r:${WAVE_RESERVE}px;--wave-m:${WAVE_CREST}px;--wave-k:${WAVE_OVERLAP}px;`));
  assert.ok(!css.includes('@keyframes liquid-wave'), 'انیمیشن CSS قدیمی موج حذف شده');
  assert.ok(/\.liquid-fill\s*\{[^}]*width:\s*max\(0px, calc\(var\(--p\) \* 100% - var\(--wave-r\)\)\)/.test(css), 'بدنه‌ی مایع به‌اندازه‌ی --wave-r کوتاه‌تر است');
});
await t('موج (۶.۴.۷): app.js ماژول را یک‌بار بعد از متغیرهای رنگ راه می‌اندازد و ماژول بدون DOM قابل import است', () => {
  const app = read('../app.js');
  assert.ok(app.includes("import { startLiquidWaves } from './core/liquid-wave.js';"));
  assert.ok(app.indexOf('liquidCssVars();\n    startLiquidWaves();') > 0, 'startLiquidWaves درست بعد از liquidCssVars');
  assert.equal(app.split('startLiquidWaves()').length, 2, 'فقط یک‌بار صدا زده می‌شود');
  assert.ok(read('../sw.js').includes('./core/liquid-wave.js'), 'در پیش‌کش سرویس‌ورکر است (make build)');
});
await t('مدل آب: قطعی با seed، پایدار و کراندار در ۹۰ ثانیه برای ارتفاع‌های مختلف نوار', () => {
  const run = (H, seed) => { const m = createWaterModel(H, seed), out = new Float32Array(m.M); const lc = Math.min(8.5, 0.14 * H + 0.8); let mx = 0, hash = 0;
    for (let f = 0; f < 90 * 60; f++) { m.advance(1 / 60, 0); m.sample(out, lc, lc); for (const x of out) { assert.ok(Number.isFinite(x)); mx = Math.max(mx, Math.abs(x)); } if (f % 600 === 0) hash += out[3]; }
    return { mx, hash, lc }; };
  for (const H of [12, 40, 64]) { const r = run(H, 5); assert.ok(r.mx <= r.lc + 1e-6, `سقف نرم دامنه H=${H}: ${r.mx}`); assert.ok(r.mx > 0.5, 'آب بی‌حرکت نیست'); }
  assert.equal(run(64, 11).hash, run(64, 11).hash, 'همان seed = همان حرکت'); assert.notEqual(run(64, 11).hash, run(64, 12).hash);
});
await t('مدل آب: رابطه‌ی پاشندگی (موج کوتاه‌تر آهسته‌تر از n·tanh) و میرایی چسبندگی (مد بالاتر زودتر می‌میرد)', () => {
  const m = createWaterModel(64, 3), K = 1.2, W1 = 2 * Math.PI * 0.85;
  assert.ok(Math.abs(m.omega[1] - W1) < 1e-9, 'مد اول = ۰٫۸۵ هرتز');
  for (let n = 1; n <= m.N; n++) assert.ok(Math.abs(m.omega[n] ** 2 - W1 * W1 * n * Math.tanh(n * K) / Math.tanh(K)) < 1e-6 * m.omega[n] ** 2, 'ω² مد ' + n);
  for (let n = 2; n <= m.N; n++) { assert.ok(m.omega[n] > m.omega[n - 1], 'بسامد صعودی'); assert.ok(m.gamma[n] > m.gamma[n - 1], 'میرایی صعودی'); assert.ok(m.gamma[n] < m.omega[n], 'کم‌میرا (نوسانی) می‌ماند'); }
});
await t('مدل آب: بدون تحریک، تاب مد اول با میرایی نمایی می‌زند و علامتش عوض می‌شود (نوسان میرا)', () => {
  const m = createWaterModel(64, 9, { energy: 1e-9 }); m.a.fill(0); m.v.fill(0); m.a[1] = 5;
  let flips = 0, prev = 1, peak = 0;
  for (let f = 0; f < 4 * 60; f++) { m.advance(1 / 60, 0); const s = Math.sign(m.a[1]) || prev; if (s !== prev) flips++; prev = s; if (f > 2 * 60) peak = Math.max(peak, Math.abs(m.a[1])); }
  assert.ok(flips >= 6, 'چند نوسان در ۴ ثانیه: ' + flips);
  assert.ok(peak < 5 * Math.exp(-0.45 * 2) * 1.15 && peak > 0.2, 'دامنه‌ی ثانیه‌ی ۲ تا ۴ ≈ e^{-γt}: ' + peak);
});
await t('مدل آب: پایستگی حجم (میانگین ارتفاع سطح صفر) و دیواره‌ی بازتاب‌دهنده (شیب سطح در دو سر صفر)', () => {
  const m = createWaterModel(64, 21), out = new Float32Array(m.M);
  for (let f = 0; f < 6 * 60; f++) { m.advance(1 / 60, 0); m.sample(out, 1e9, 1e9); const mean = out.reduce((a, b) => a + b, 0) / out.length; assert.ok(Math.abs(mean) < 1e-3, 'میانگین ' + mean); }
  let a = createWaterModel(64, 2, { energy: 1e-9 }); a.a.fill(0); a.v.fill(0); a.a[1] = 3; a.a[2] = 2; a.a[3] = 1; a.sample(out, 1e9, 1e9);
  const slopes = Array.from(out.slice(1), (v, i) => Math.abs(v - out[i])), inner = Math.max(...slopes);
  assert.ok(slopes[0] < 0.15 * inner && slopes.at(-1) < 0.15 * inner, `سطح در دیواره‌ها تقریباً افقی است (دیواره ${slopes[0].toFixed(3)} / ${slopes.at(-1).toFixed(3)} در برابر بیشینه‌ی داخلی ${inner.toFixed(3)})`);
});
await t('مدل آب: شتاب جانبی گوشی آب را مثل مخزن واقعی کج می‌کند (شتاب به پایین صفحه ⇒ بالای نوار بالاتر از پایین)', () => {
  const m = createWaterModel(64, 4, { energy: 1e-9 }), out = new Float32Array(m.M); m.a.fill(0); m.v.fill(0);
  for (let f = 0; f < 10 * 60; f++) m.advance(1 / 60, 3);   // ۳ m/s² ثابت، تا مدت کافی برای میرا شدن گذرا
  m.sample(out, 1e9, 1e9); const tilt = out[0] - out[out.length - 1];
  assert.ok(out[0] > 0 && out[out.length - 1] < 0, 'جهت شیب');
  assert.ok(tilt > 25 && tilt < 45, 'شیب ≈ (acc/g)·H = ' + (3 / 5.4 * 64).toFixed(1) + ' ⇒ ' + tilt.toFixed(1));
  const r = createWaterModel(64, 4, { energy: 1e-9 }); for (let f = 0; f < 10 * 60; f++) r.advance(1 / 60, -3); r.sample(out, 1e9, 1e9);
  assert.ok(out[0] < 0 && out[out.length - 1] > 0, 'شتاب مخالف = شیب مخالف');
});
await t('حسگر: نگاشت شتاب دستگاه به محور عمودی صفحه برای هر چرخش صفحه', () => {
  assert.equal(deviceToScreenY(1, 2, 0), -2); assert.equal(deviceToScreenY(3, 0, 90), -3); assert.equal(deviceToScreenY(0, 2, 180), 2); assert.equal(deviceToScreenY(3, 0, 270), 3); assert.equal(deviceToScreenY(0, 2, -90 + 360 + 0), 2 * 0 + deviceToScreenY(0, 2, 270));
  const r = mulberry32(1), q = mulberry32(1); assert.equal(r(), q(), 'تصادفی‌ساز قطعی');
});
await t('دونات (۶.۴.۷.۳): ضخامت ×۱٫۵ (۱۰٫۴ ← ۱۵٫۶)، قطر کل ×۱٫۱ (۹۸٫۸ ← ۱۰۸٫۶۸)، عدد وسط ×۱٫۲ ×۱٫۴ (۲۳٫۴ ← ۲۸٫۰۸ ← ۳۹٫۳۱۲)', () => {
  assert.ok(Math.abs(DONUT_STROKE - 8 * 1.3 * 1.5) < 1e-9, 'ضخامت'); assert.ok(Math.abs(DONUT_SIZE - 76 * 1.3 * 1.1) < 1e-9, 'قطر');
  const d = donut({ p: 0.5 });
  assert.ok(d.includes('viewBox="0 0 108.68 108.68"') && d.includes('width="108.68"') && d.includes('stroke-width="15.6"'));
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes('.course-card.v64 .donut { width: 85.8px; height: 85.8px; }'), 'موبایل ۶۰ × ۱٫۳ × ۱٫۱');
  assert.ok(css.includes('.donut-text { fill: var(--text); font-size: 39.312px;'), 'متن درصد ×۱٫۴ (۶.۴.۷.۳)');
  assert.ok(Math.abs(39.312 / 28.08 - 1.4) < 1e-9 && Math.abs(28.08 / 23.4 - 1.2) < 1e-9);
  assert.ok(read('../app.js').includes('donut({ p: cp.p, size: DONUT_SIZE, stroke: DONUT_STROKE, parts })'));
  assert.ok(d.includes(liquidColor(0.5)), 'رنگ حلقه از همان طیف');
  // قطر درونیِ دونات (۷۷٫۵) ثابت مانده؛ فقط عدد وسط بزرگ شده
  assert.ok(DONUT_SIZE - 2 * DONUT_STROKE > 70);
  assert.ok(/\.donut, \.tick-ic \{ overflow: visible; \}/.test(css), 'جلوگیری از بریده‌شدن لبه‌ی SVG');
});
await t('کارت درس (۶.۴.۷.۱): تیک‌ها «چک تأیید» سبز (دایره‌ی پُر + تیک سفید)، و دو خط وسط دونات', () => {
  assert.equal(TICK_GREEN, '#22c55e');
  const a = tickIcon(0.1, 15), b = tickIcon(0.9, 15);
  assert.equal(a, b, 'دیگر هم‌رنگ طیف نیست');
  assert.ok(a.includes('class="tick-ic"') && a.includes('fill="#22c55e"') && a.includes('stroke="#fff"') && a.includes('<circle'));
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(/\.course-card\.v64 \.cc-top \{ align-items: center; \}/.test(css) && /\.course-card\.v64 \.cc-stats \{ align-self: center; \}/.test(css));
  assert.ok(!/\.cc-top \{[^}]*align-items: flex-start/.test(css), 'نسخه‌ی موبایل دیگر بالا-چین نیست');
});
await t('مربع‌های نمره و قبلی/بعدی (۶.۴.۷.۱): عرض ×۱٫۳ و ارتفاع ×۰٫۷ — قبلی/بعدی عرض ×۱٫۳۵ و ارتفاع ×۰٫۶۵', () => {
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes('--grade-w: 0.91;') && css.includes('--nav-w: 0.8775;') && css.includes('--grade-h: 0.7;') && css.includes('--nav-h: 0.65;'));
  assert.ok(Math.abs(0.7 * 1.3 - 0.91) < 1e-12 && Math.abs(0.65 * 1.35 - 0.8775) < 1e-12);
  assert.ok(css.includes('--gh: calc(52px * var(--k-grade) * var(--grade-h))') && css.includes('--gh: calc(48px * var(--k-grade) * var(--grade-h))'));
  assert.ok(css.includes('--nh: calc(48px * var(--k-grade) * var(--nav-h))'));
  assert.ok(css.includes('font-size: calc(12px * var(--k-grade) * var(--grade-text-k))'), 'اندازه‌ی متن عوض نشده');
});
await t('کلمات جمله‌ی فلش‌کارت (۶.۴.۷.۱): همه‌ی کلمه‌ها span می‌شوند (حتی بدون معنی)، خط صاف، ×۱٫۱۵ هنگام کلیک', () => {
  const app = read('../app.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(app.includes('plain-word no-meaning'), 'کلمه‌ی بدون معنی هم span می‌شود تا کلیکش کارت را نچرخاند');
  assert.ok(app.includes('function setActiveWord') && app.includes("classList.add('word-active')"));
  assert.ok(app.includes("e.target.closest('.tooltip-target, .plain-word')) return;"), 'کارت با کلیک روی کلمه نمی‌چرخد');
  assert.ok(/\.plain-word\.word-active, \.tooltip-target\.word-active \{ font-size: 1\.15em;/.test(css), '۱۵٪ بزرگ‌تر');
  assert.ok(css.includes('.tooltip-target { border-bottom: 1px solid var(--accent); }'), 'خط صاف');
  const tail = css.slice(css.indexOf('V6.4.7.1 (۲۹ نوامبر')); assert.ok(!/(?:\.plain-word|\.tooltip-target)[^{]*\{[^}]*dashed/.test(tail), 'خط‌چین نیست');
});
await t('برچسب‌های چکیده‌های مرتبط/گزارش خطا (۶.۴.۷.۱): بدون درخشش، سایه، پس‌زمینه‌ی نیمه‌شفاف و محو شدن متن', () => {
  const css = read('../styles/legacy/theme-v64.css'); const tail = css.slice(css.indexOf('V6.4.7.1 (۲۹ نوامبر'));
  assert.ok(tail.includes('.fc-pill-label { opacity: 1; text-shadow: none;'));
  for (const sel of ['.fc-related', '.fc-report']) { const m = tail.match(new RegExp('\\' + sel + ' \\{[^}]*\\}')); assert.ok(m && /box-shadow: none/.test(m[0]) && !/rgba\([^)]*\.[0-9]+\)\s*;?\s*border/.test(m[0].split('border-color')[0].split('background:')[1] || ''), sel); }
  const light = read('../styles/legacy/theme-v646-light.css'); assert.ok(light.includes('V6.4.7.1 — بند ۱') && /fc-report \{ color: #a8123c; background: #fce8ee;/.test(light));
});
// ---------- V6.4.7.2: بندهای ۶ تا ۱۰ ----------
await t('V6.4.7.2 بند ۶: لیست اصطلاحات عرض ×۱٫۵ (۷۵٪) و ارتفاع ×۰٫۵؛ «جلسه n» −۲۵٪ فقط در لیست اصطلاحات', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.2 (۳۰ نوامبر'));
  assert.ok(blk.length > 500, 'بلوک V6.4.7.2');
  assert.match(blk, /--term-row-w: 75%/, 'عرض ۵۰٪ × ۱٫۵ = ۷۵٪');
  assert.match(blk, /--term-row-h: 38\.27px/); assert.match(blk, /--term-row-h: 50\.4px/);   // ۷۶٫۵۵/۲ و ۱۰۰٫۸/۲
  assert.match(blk, /\.term-list \.term-row \{ display: grid; width: var\(--term-row-w\); min-height: var\(--term-row-h\);/);
  assert.match(blk, /\.term-list \.list-group \{ font-size: calc\(14px \* var\(--k-text\) \* var\(--k-sess\)\); \}/); assert.match(blk, /--k-sess: 0\.75/);
  assert.ok(!/\.term-list \.term-row-(en|fa)[^{]*\{[^}]*font-size/.test(blk), 'اندازه‌ی متن ردیف‌ها دست‌نخورده');
});
await t('V6.4.7.2 بند ۷: آیکون چک بالاتر؛ «شروع مرور» فقط −۳۰٪ عرض', () => {
  const blk = read('../styles/legacy/theme-v64.css'); const b = blk.slice(blk.indexOf('V6.4.7.2 (۳۰ نوامبر'));
  assert.match(b, /\.session-complete-card h3 \.session-complete-icon \{ vertical-align: \.08em; \}/);
  assert.match(b, /--review-w: 105px; width: var\(--review-w\); min-width: 0;/);   // ۱۵۰ × ۰٫۷
  assert.ok(!/review-start[^{]*\{[^}]*font-size/.test(b), 'متن دکمه دست‌نخورده');
});
await t('V6.4.7.2 بند ۸: کلمه‌ی روی کارت دقیقاً وسط کارت (سه ردیف 1fr / auto / 1fr)', () => {
  const b = read('../styles/legacy/theme-v64.css'); const blk = b.slice(b.indexOf('V6.4.7.2 (۳۰ نوامبر'));
  assert.match(blk, /\.flashcard > \.flashcard-front \{ display: grid;[^}]*grid-template-rows: 1fr auto 1fr;/);
  assert.match(blk, /\.flashcard > \.flashcard-front \.term-en \{ grid-row: 2; margin: 0; \}/); assert.match(blk, /\.flashcard > \.flashcard-front \.fc-tools \{ grid-row: 3; align-self: end;/);
});
await t('V6.4.7.2 بند ۹: آیکون‌های «سخت» و «گزارش خطا» فقط در چکیده‌ها ×۰٫۶۵', () => {
  const b = read('../styles/legacy/theme-v64.css'); const blk = b.slice(b.indexOf('V6.4.7.2 (۳۰ نوامبر'));
  assert.match(blk, /--k-fact-tool: 0\.65/);
  for (const sel of ['.fact-foot .fc-tool {', '.fact-foot .fc-tool .icon, .fact-foot .fc-tool svg {']) assert.ok(blk.includes(sel) && /\* var\(--k-fact-tool\)/.test(blk.slice(blk.indexOf(sel), blk.indexOf(sel) + 220)), sel);
  assert.ok(!/(^|\n)\.fc-tool[^{]*\{[^}]*k-fact-tool/.test(blk), 'قاعده‌ی عمومی .fc-tool (اصطلاحات) تغییر نکرد');
});
await t('V6.4.7.2 بند ۱۰: نوار مایع در ۱۰۰٪ تا آخر پر می‌شود (بدون ۱۰px خالی)', async () => {
  const b = read('../styles/legacy/theme-v64.css'); const blk = b.slice(b.indexOf('V6.4.7.2 (۳۰ نوامبر'));
  assert.match(blk, /\.liquid\[style\*="--p:1\.0000"\] \.liquid-fill \{ width: 100%; background-size: 100% 100%; \}/);
  const { liquidBar } = await import('../core/liquid.js');
  for (const p of [1, 0.995, 0.9999, 0.9951]) { const h = liquidBar({ p }); assert.ok(h.includes('--p:1.0000') && !h.includes('<canvas'), `p=${p} ⇒ کامل پر، بدون موج`); }
  for (const p of [0.99, 0.5, 0.0001]) { const h = liquidBar({ p }); assert.ok(!h.includes('--p:1.0000') && h.includes('<canvas'), `p=${p} هنوز موج دارد`); }
  assert.ok(!liquidBar({ p: 0 }).includes('<canvas'));
});
// ---------- V6.4.7.3: طیف رنگ + کارت درس ----------
console.log('v6.4.7.3 — طیف سبز ← آبیِ کم‌رنگ ← بنفش، دو خط کنار دونات، عدد دونات');
await t('V6.4.7.3 بند ۱: --liquid-grad در هر دو CSS با طیف تازه یکی است و ایستگاه‌ها از ۴۰٪ سبز، ۶۰٪ آبی کم‌رنگ، ۱۰۰٪ بنفش‌اند', () => {
  const g = liquidGradient();
  assert.ok(g.includes('#86c440 40.00%') && g.includes('#79c9f8 60.00%') && g.endsWith('#5430da 100.00%)'), 'ایستگاه‌های لنگر');
  assert.ok(!g.includes('#4db6f5'), 'آبی آسمانیِ قدیمیِ ثابت از طیف حذف شده');
  for (const f of ['../styles/legacy/theme-v64.css', '../styles/legacy/theme-v646-light.css']) assert.ok(read(f).includes(g), f + ' گرادیانت تازه را ندارد');
});
await t('V6.4.7.3 بند ۲: کارت درس — متن «مبحث/جلسه» ×۱٫۳، فاصله‌ی دو خط بیشتر، آیکون چک دست‌نخورده، عدد دونات ×۱٫۴', () => {
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(Math.abs(19.8 * 1.3 - 25.74) < 1e-9 && Math.abs(17.325 * 1.3 - 22.5225) < 1e-9, 'نسبت ۱٫۳');
  assert.ok(/\.cc-stats \{[^}]*gap: 14px;[^}]*clamp\(19\.8px, [^}]*25\.74px\)/.test(css), 'دسکتاپ: متن ۲۵٫۷۴ و فاصله ۱۴ (قبلاً ۹)');
  assert.ok(/\.course-card\.v64 \.cc-stats \{ font-size: clamp\(17\.325px, [^}]*22\.5225px\); gap: 11px; \}/.test(css), 'موبایل: متن ۲۲٫۵۲۲۵ و فاصله ۱۱ (قبلاً ۷)');
  assert.ok(css.includes('container-type: inline-size'), 'کارت ظرفِ اندازه‌گیری است');
  assert.ok(css.includes('.course-card.v64 .cc-stats .tick-ic { width: 24.75px; height: 24.75px; }') && css.includes('.course-card.v64 .cc-stats .tick-ic { width: 21.45px; height: 21.45px; margin-top: 0; }'), 'اندازه‌ی چک دست‌نخورده');
  assert.ok(css.includes('.donut-text { fill: var(--text); font-size: 39.312px;'), 'عدد دونات ×۱٫۴');
  assert.ok(read('../app.js').includes('tickIcon(cp.p, 15)'), 'آیکون چک در app.js دست نخورده');
});
// ---------- V6.4.7.4: عرض مستطیل‌های نمره/قبلی-بعدی، متن‌ها، آیکون‌های کارت، فاصله‌ی راهنمای ترجمه ----------
console.log('v6.4.7.4 — هم‌عرض شدن با کارت، متن ×۱٫۲ / ×۱٫۱، آیکون‌ها ×۰٫۸۵، فاصله‌ی راهنما نصف');
await t('V6.4.7.4 بند ۳: مجموع عرض چهار مستطیل نمره و دو مستطیل قبلی/بعدی = عرض کارت؛ متن‌ها ×۱٫۲ و ×۱٫۱', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.4 (۳۰ نوامبر ۲۰۲۶)'));
  assert.match(blk, /--grade-w: 1;/); assert.match(blk, /--nav-w: 1;/);
  assert.match(blk, /--grade-text-k: 1\.38;/); assert.match(blk, /--nav-text-k: 1\.265;/);
  assert.ok(Math.abs(1.15 * 1.2 - 1.38) < 1e-12 && Math.abs(1.15 * 1.1 - 1.265) < 1e-12, 'نسبت‌های ۲۰٪ و ۱۰٪');
  // ستون‌های هم‌اندازه: (۱۰۰٪ − فاصله‌ها) ÷ n × ۱  ⇒ جمع ستون‌ها + فاصله‌ها = ۱۰۰٪
  assert.ok(css.includes('calc((100% - 3 * var(--grade-gap)) / 4 * var(--grade-w))') && css.includes('calc((100% - var(--nav-gap)) / 2 * var(--nav-w))'));
  assert.match(blk, /\.flashcard-nav-row\.two \.btn \{[^}]*calc\(13\.5px \* var\(--k-grade\) \* var\(--nav-text-k\)\)/);
});
await t('V6.4.7.4 بند ۴: سه آیکون مربع کارت ×۰٫۸۵ (قرص ۴۵٫۹، آیکون ۲۵٫۵)', () => {
  const blk = read('../styles/legacy/theme-v64.css').split('V6.4.7.4 (۳۰ نوامبر ۲۰۲۶)')[1];
  assert.match(blk, /--k-fc-icons: 0\.85;/);
  assert.ok(blk.includes('.flashcard .fc-tool { height: calc(36px * var(--k-card) * var(--k-fc-icons));'));
  assert.ok(blk.includes('.flashcard .fc-tool .icon, .flashcard .fc-tool svg { width: calc(20px * var(--k-card) * var(--k-fc-icons));'));
  assert.ok(Math.abs(54 * 0.85 - 45.9) < 1e-9 && Math.abs(30 * 0.85 - 25.5) < 1e-9);
});
await t('V6.4.7.10 بند ۱ (به‌روز در V6.4.7.16: ۱px): فاصله‌ی راهنمای ترجمه تا کلمه روی فلش‌کارت؛ کارت بازشده‌ی لیست اصطلاحات هم همان', () => {
  const app = read('../app.js');
  assert.ok(app.includes('const TIP_GAP = 10, TIP_GAP_FLASHCARD = TIP_GAP / 10;'), 'V6.4.7.16: ۲٫۵ ← ۱px');
  assert.ok(app.includes("target.closest('.flashcard, [data-sheet=\"term-full\"]') ? TIP_GAP_FLASHCARD : TIP_GAP") && app.includes('let top = r.top - bh - gap;') && app.includes('top = r.bottom + gap;'));
});
await t('V6.4.7.16: فاصله‌ی مستطیل ترجمه تا کلمه ۶۰٪ کمتر (۲٫۵ ← ۱px)؛ فقط متن ترجمه ۳۰٪ بزرگ‌تر', () => {
  const app = read('../app.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(Math.abs(2.5 * 0.4 - 1) < 1e-9 && 10 / 10 === 1, '۶۰٪ کمتر');
  assert.ok(app.includes("box.classList.toggle('tooltip-fc', !!target.closest('.flashcard, [data-sheet=\"term-full\"]'))"), 'کلاس فقط برای فلش‌کارت/کارت بازشده');
  assert.ok(app.indexOf("box.classList.toggle('tooltip-fc'") < app.indexOf("const bw = box.offsetWidth"), 'کلاس پیش از اندازه‌گیری جای راهنما');
  const blk = css.slice(css.indexOf('V6.4.7.16 (۱ دسامبر ۲۰۲۶)'));
  assert.ok(blk.includes('.tooltip.tooltip-fc .tooltip-section { font-size: calc(var(--fs-sm) * 1.3); }'), 'متن ترجمه ×۱٫۳');
  assert.ok(!/\.tooltip-related|\.tooltip-target|\.plain-word/.test(blk), 'فقط متن ترجمه تغییر کرده');
  assert.ok(Math.abs(13.5 * 1.3 - 17.55) < 1e-9);
});
await t('V6.4.7.10 بند ۲: راهنمای ترجمه بالاتر از کشوی کارت بازشده است (z-index)', () => {
  const css = read('../styles/legacy/styles.css'), v64 = read('../styles/legacy/theme-v64.css');
  const z = (re, src) => Number(src.match(re)[1]);
  const sheetZ = z(/\.sheet-overlay \{[^}]*z-index: (\d+)/, css);
  const blk = v64.slice(v64.indexOf('V6.4.7.10 (۱ دسامبر ۲۰۲۶)'));
  const tipZ = z(/\.tooltip \{ z-index: (\d+); \}/, blk);
  assert.ok(tipZ > sheetZ, `tooltip ${tipZ} > sheet ${sheetZ}`);
  assert.ok(tipZ < z(/\.palette-overlay \{[^}]*z-index: (\d+)/, css), 'پالت جستجو همچنان بالاتر');
});
// ---------- V6.4.7.5: لیست اصطلاحات — سرتیتر هم‌قالب چکیده‌ها، عدد تعداد، عرض مستطیل‌ها، جای برچسب ----------
console.log('v6.4.7.5 — سرتیتر و عدد تعداد هم‌قالب چکیده‌ها، مستطیل‌ها هم‌عرض چکیده‌ها');
await t('V6.4.7.5 بند ۶ (به‌روز در V6.4.7.10): سرتیتر کتاب باز عیناً قالب چکیده‌ها (بدون «·»، تیک سمت راست)، اندازه‌ها یکسان، عدد «n اصطلاح» بالای لیست', () => {
  const app = read('../app.js'), facts = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  // V6.4.7.10: قالب عوض شد (بدون «·»، تیک سمت راستِ «مطالعه‌شده»)؛ هر دو لیست یک نشانه‌گذاری دارند
  assert.ok(facts.includes('<small class=\\"lg-count\\">${op} از ${g.ids.length} باز شده</small>') || facts.includes('<small class="lg-count">${op} از ${g.ids.length} باز شده</small>'));
  assert.ok(facts.includes('<small class="lg-done"><span class="lg-tick" aria-hidden="true">✔</span>مطالعه‌شده</small>') && !facts.includes("· مطالعه‌شده ✔"));
  assert.ok(app.includes('<small class="lg-count">${opened} از ${total} باز شده</small>') && !app.includes("· مطالعه‌شده ✔'"), 'همان متن و ترتیب (تیک قبل از متن = سمت راست در راست‌چین)');
  assert.ok(app.includes('<div class="fact-count" role="status">${terms.length} اصطلاح</div>') && app.includes("kind === 'all' ? `<div class=\"fact-count\""), 'عدد فقط در کتاب باز');
  assert.ok(app.includes("return countHtml + `<div class=\"term-list\" data-term-list>`"), 'عدد بالای لیست، قبل از اولین سرتیتر');
  const blk = css.slice(css.indexOf('V6.4.7.5 (۳۰ نوامبر ۲۰۲۶)'));
  assert.match(blk, /--k-sess: 1;/, '«جلسه n» هم‌اندازه‌ی چکیده‌ها (۱۴ × ۱٫۵ × ۱ = ۲۱px)');
  assert.ok(Math.abs(14 * 1.5 * 1 - 21) < 1e-9);
});
await t('V6.4.7.5 بند ۷: عرض مستطیل اصطلاح = عرض مستطیل چکیده (۱۰۰٪)، پدینگ چپ برچسب ۱۴ ← ۷px', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.5 (۳۰ نوامبر ۲۰۲۶)'));
  assert.match(blk, /--term-row-w: 100%;/); assert.match(blk, /--term-row-pl: 7px;/);
  assert.match(blk, /\.term-list \.term-row \{ padding: 4px 14px 4px var\(--term-row-pl\); \}/);
  assert.match(css, /\.fact-row, \.term-row \{ width: 100%;/, 'ردیف چکیده ۱۰۰٪ عرض لیست');
});
console.log(`\n${pass} passed`);

// ---------- V6.4.7.6: مستطیل‌های پایان مرور + ثبت جلسه در فلش‌کارت چکیده‌ها ----------
console.log('v6.4.7.6 — آیکون رفرش، هم‌اندازه شدن دو دکمه، پایان فلش‌کارت چکیده‌ها = جلسه‌ی مطالعه‌شده');
await t('V6.4.7.6 بند ۸: «شروع مرور» آیکون refreshCw دارد (هر دو مستطیل)، دو دکمه هم‌اندازه، آیکون‌ها ۱px پایین‌تر', () => {
  const app = read('../app.js'); const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.6 (۳۰ نوامبر ۲۰۲۶)'));
  assert.equal((app.match(/شروع مرور \$\{ic\('refreshCw', 16\)\}/g) || []).length, 1, 'فقط مستطیل «جلسه کامل شد» (مستطیل آماده آزمون حذف شد)');
  assert.ok(/\.session-complete-actions \.btn\.lg \{[^}]*width: var\(--cta-w\)/.test(blk) && /--cta-w: 142px/.test(blk));
  assert.ok(/\.session-complete-actions \.btn\.lg svg \{[^}]*top: 1px/.test(blk));
  assert.ok(/\.session-complete-card h3 \.session-complete-icon \{ vertical-align: \.02em/.test(blk));
});
await t('V6.4.7.6 بند ۹: رسیدن به انتهای چکیده‌های جلسه در فلش‌کارت جلسه را ثبت می‌کند', () => {
  const fv = read('../features/facts-view.js'); const app = read('../app.js');
  assert.ok(fv.includes('async function finishIfDone()') && fv.includes('S.qi < S.queue.length'));
  assert.ok(/S\.qi\+\+;\s*await finishIfDone\(\);/.test(fv) && fv.includes('S.qi++; await finishIfDone();'));
  assert.ok(app.includes('finish: async session =>') && app.includes('recordStudied(db,') && app.includes('evaluateSession(db, session'));
});

// ---------- V6.4.7.7: برچسب «چکیده‌های مرتبط» / «گزارش خطا» بریده نمی‌شود ----------
console.log('v6.4.7.7 — متن برچسب کشو کامل دیده می‌شود');
await t('V6.4.7.7 بند ۱۰: برچسب کشو line-height 1.8 و padding عمودی دارد (دیگر ۱ نیست که حروف را ببرد)', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.7 — ۱۰)'));
  assert.ok(/\.fc-pill-label \{ line-height: 1.8; padding-block: \.15em; \}/.test(blk));
});

// ---------- V6.4.7.8: کادر جستجوی صفحه‌ی اصلی ----------
console.log('v6.4.7.8 — جستجوی صفحه‌ی اصلی');
await t('V6.4.7.8 بند ۱۱: ذره‌بین آخرین فرزند کادر (چپ)، برچسب تعداد کنارش، ذره‌بین ۲۴px', () => {
  const h = read('../ui/home.js'); const sh = h.slice(h.indexOf('const searchHtml = count =>'), h.indexOf('// ---------- صفحه‌ی نتایج'));
  assert.ok(sh.indexOf('hs-input') < sh.indexOf('hs-count') && sh.indexOf('hs-count') < sh.indexOf('class="hs-ic"'));
  assert.ok(sh.includes("ic('search', 24)") && h.includes('`${n} نتیجه`') && h.includes('setCount(all.length)'));
});
await t('V6.4.7.8 بند ۱۱: کادر قرصی، رنگ فوکوس دور کادر (نه مستطیل ورودی)، نتایج شب مات، متن‌ها بزرگ‌تر', () => {
  const css = read('../styles/legacy/theme-v64.css'); const b = css.slice(css.indexOf('V6.4.7.8 (۳۰ نوامبر ۲۰۲۶)'));
  assert.ok(/\.home-search \.hs-box \{ border-radius: 999px;/.test(b));
  assert.ok(/\.hs-input:focus-visible[^{]*\{ outline: none;/.test(b));
  assert.ok(/:root\[data-theme="light"\] \.home-search \.hs-box:focus-within \{ border-color: var\(--accent\)/.test(b));
  assert.ok(/\.ac-box \{ background: #15123b;/.test(b));
  assert.ok(/\.hs-input \{ font-size: 18px; height: 44px; padding-block: 0; \}/.test(b) && /\.ac-title \{ font-size: 15\.5px; \}/.test(b) && /\.ac-type \{ font-size: 11\.5px; margin-top: 3px; \}/.test(b));
});
await t('V6.4.7.8 بند ۱۱: مسیر درس ‹ مبحث ‹ جلسه با فلش و ایندکس نام جلسه دارد', async () => {
  const h = read('../ui/home.js');
  assert.ok(h.includes("[r.d.courseName, r.d.topicName, r.d.sessionName].filter(Boolean).map(escH).join(acArrow)") && !h.includes("join(' · ')"));
  const { buildSearchIndex } = await import('../content/search.js');
  const idx = buildSearchIndex({ lessons: [{ terms: [{ id: 'T1', en: 'Cell', fa: 'سلول' }], facts: [{ id: 'F1', q: 'سلول چیست', a: 'x' }], sessionNameOfTerm: () => 'جلسه ۱', sessionNameOfFact: () => 'جلسه ۲ (پایه)' }] });
  assert.equal(idx.docs.find(d => d.id === 'T1').sessionName, 'جلسه ۱'); assert.equal(idx.docs.find(d => d.id === 'F1').sessionName, 'جلسه ۲ (پایه)');
});

// ---------- V6.4.7.9: کارت درس‌ها سه‌فازی + دونات دوقسمتی + جای اهداف در منو ----------
console.log('v6.4.7.12 — اتصال فلش‌کارت و لیست؛ درصد دونات تک‌به‌تک');
await t('V6.4.7.12 بند ۶: خواندن در فلش‌کارت، همان مورد را در لیست «باز شده» می‌کند (اصطلاح و چکیده)', async () => {
  const db = mkdb(); const s0 = model.topics[0].termSessions[0]; const f0 = model.topics[0].factSessions.basic[0];
  await onFlashcardRevealed(db, { item: s0.ids[0], session: s0, courseId: 'physiology' });
  await onFlashcardRevealed(db, { item: f0.ids[0], session: f0, courseId: 'physiology' });
  const st = await loadStudyState(db);
  assert.ok(st.opened.has(itemKey('term', s0.subId, s0.ids[0])), 'اصطلاحِ خوانده‌شده در لیست باز شده است');
  assert.ok(st.opened.has(itemKey('fact', f0.subId, f0.ids[0])), 'چکیده‌ی خوانده‌شده در لیست باز شده است');
  assert.equal(st.opened.size, 2); assert.equal(st.studied.size, 2);
});
await t('V6.4.7.12 بند ۶: باز کردن در لیست، همان مورد را مطالعه‌شده (فلش‌کارت/آمار) هم می‌کند', async () => {
  const db = mkdb(); const s0 = model.topics[0].termSessions[0];
  await onListItemOpened(db, { item: s0.ids[0], session: s0, courseId: 'physiology' });
  const st = await loadStudyState(db);
  assert.ok(st.studied.has(itemKey('term', s0.subId, s0.ids[0]))); assert.ok(st.opened.has(itemKey('term', s0.subId, s0.ids[0])));
  assert.equal(uniqueCounts([model], st).terms.studied, 1);
});
await t('V6.4.7.12 بند ۶: سوابق قدیمی (فقط یک طرف ثبت‌شده) هنگام بارگذاری دوطرفه کامل می‌شوند', async () => {
  const db = mkdb(); const s0 = model.topics[0].termSessions[0];
  await db.studied.put({ key: itemKey('term', s0.subId, s0.ids[0]), kind: 'term', subId: s0.subId, itemId: s0.ids[0], days: [localDateStr()], firstStudiedAt: 1, lastStudiedAt: 1 });
  await db.openedInList.put({ key: itemKey('term', s0.subId, s0.ids[1]), kind: 'term', subId: s0.subId, itemId: s0.ids[1], sessionKey: s0.key, openedAt: 2 });
  const st = await loadStudyState(db);
  assert.ok(st.opened.has(itemKey('term', s0.subId, s0.ids[0])) && st.studied.has(itemKey('term', s0.subId, s0.ids[1])));
  assert.equal((await db.openedInList.count()), 2); assert.equal((await db.studied.count()), 2, 'همگام‌سازی ماندگار است');
});
await t('V6.4.7.12 بند ۷: درصد دونات‌ها با هر اصطلاح/چکیده تغییر می‌کند (نه فقط با تمام‌شدن جلسه)', async () => {
  const db = mkdb(); const s0 = model.topics[0].termSessions[0]; const f0 = model.topics[0].factSessions.basic[0];
  let st = await loadStudyState(db); const base = courseProgress(model, st); assert.equal(base.p, 0); assert.equal(courseKindProgress(model, st).term.p, 0);
  await onFlashcardRevealed(db, { item: s0.ids[0], session: s0, courseId: 'physiology' });
  st = await loadStudyState(db); let cp = courseProgress(model, st), kp = courseKindProgress(model, st);
  assert.equal(cp.sessionsDone, 0, 'جلسه هنوز کامل نیست'); assert.equal(kp.term.itemDone, 1);
  assert.ok(cp.p > 0 && kp.term.p > 0 && kp.fact.p === 0, 'درصد با یک اصطلاح بالا رفت'); assert.ok(overallProgress([model], st).p > 0);
  const p1 = cp.p;
  await onListItemOpened(db, { item: f0.ids[0], session: f0, courseId: 'physiology' });   // لیست هم همان اثر را دارد
  st = await loadStudyState(db); cp = courseProgress(model, st); kp = courseKindProgress(model, st);
  assert.ok(cp.p > p1 && kp.fact.p > 0 && kp.fact.itemDone === 1);
  assert.ok(Math.abs(kp.term.itemDone / cp.itemTotal + kp.fact.itemDone / cp.itemTotal - cp.p) < 1e-12, 'سهم دو بخش دونات = درصد کل');
});

await t('V6.4.7.14 بند ۸ و ۹: بدون خط نئونیِ سفید/سیاه؛ فاصله‌ی خط‌های کارت درس‌ها', () => {
  const css = read('../styles/legacy/theme-v64.css'); const b = css.slice(css.indexOf('V6.4.7.14 (۱ دسامبر ۲۰۲۶)'));
  assert.ok(b.includes('.cc-ph-all .cc-stats { gap: 11.9px; }') && b.includes('.cc-ph-all .cc-stats { gap: 9.35px; }'), '۱۴px و ۱۱px × ۰٫۸۵');
  assert.ok(b.includes('gap: calc(108.68px * 0.03)') && b.includes('gap: calc(85.8px * 0.03)'), '۳٪ ضلع دونات (دسکتاپ و موبایل)');
  assert.ok(!donut({ parts: [{ p: 0.3 }, { p: 0.4, neon: true }] }).includes('donut-neon-g'));
});
await t('V6.4.7.13: «بعدی» در فلش‌کارت چکیده هم مطالعه‌ی همان چکیده را ثبت می‌کند', () => {
  const fv = read('../features/facts-view.js'); assert.match(fv, /const nextQ = async \(\) => \{ await markReadCurrent\(\);/); assert.match(fv, /async function markReadCurrent/);
});
console.log('v6.4.7.9 — کارت سه‌فازی، دونات دوقسمتی، منو');
await t('V6.4.7.9 بند ۱۳: آمار جدای اصطلاحات/چکیده‌ها؛ مجموعشان = پیشرفت کلی', async () => {
  const { sessKey: sk } = await import('../core/study-store.js');
  const tp = model.topics[0]; const st = { studied: new Map(), opened: new Map(), sessions: new Map() };
  const all = [...tp.termSessions, ...tp.factSessionsAll];
  for (const s of [...tp.termSessions, ...tp.factSessionsAll.slice(0, 1)]) st.sessions.set(sk(s.kind, s.subId, s.key), { completedAt: 1 });
  const kp = courseKindProgress(model, st), cp = courseProgress(model, st);
  assert.equal(kp.term.done + kp.fact.done, cp.done); assert.equal(kp.term.total + kp.fact.total, cp.total);
  assert.equal(kp.term.done, tp.termSessions.length); assert.equal(kp.fact.done, 1); assert.equal(kp.term.topicsDone, 1); assert.equal(kp.fact.topicsDone, 0);
  assert.equal(kp.term.itemDone + kp.fact.itemDone, cp.itemDone); assert.equal(kp.term.itemTotal + kp.fact.itemTotal, cp.itemTotal);
  assert.ok(Math.abs(kp.term.itemDone / cp.itemTotal + kp.fact.itemDone / cp.itemTotal - cp.p) < 1e-12 && all.length > 0);
});
await t('V6.4.7.9 بند ۱۳: دونات دوقسمتی: دو بیضی خمیده با فاصله، نئون فقط دور چکیده‌ها، رنگ هر دو رنگ درصد کل', () => {
  const c = 2 * Math.PI * ((DONUT_SIZE - DONUT_STROKE) / 2);
  const segs = donutSegments([{ p: 0.3 }, { p: 0.4, neon: true }], c, DONUT_STROKE);
  assert.equal(segs.length, 2); assert.ok(Math.abs(segs[1].s - segs[0].e - DONUT_STROKE) < 1e-9, 'V6.4.7.18: لبه‌های گردِ دو بیضی به هم می‌چسبند (فاصله‌ی دیدنی ۰)');
  assert.equal(segs[0].neon, false); assert.equal(segs[1].neon, true);
  const full = donutSegments([{ p: 0.5 }, { p: 0.5, neon: true }], c, DONUT_STROKE); assert.ok(full[1].e <= c - DONUT_STROKE - 4 + 1e-9, 'فاصله در محل بسته‌شدن دایره');
  const d = donut({ parts: [{ p: 0.3 }, { p: 0.4, neon: true }] });
  assert.equal((d.match(/class="donut-arc/g) || []).length, 2); assert.equal((d.match(/donut-arc-neon/g) || []).length, 0, 'V6.4.7.30: نئون حذف شد'); assert.equal((d.match(/class="donut-bar"/g) || []).length, 1, 'نوار سفید فقط داخل بخش چکیده‌ها'); assert.ok(!d.includes('donut-neon-g'));
  assert.ok(!d.includes('feGaussianBlur') && d.includes(liquidColor(0.7)) && d.includes(pctFa(70)));
  assert.ok(!donut({ p: 0.5 }).includes('donut-arc-neon') && !donut({ p: 0.5 }).includes('donut-bar'), 'حالت ساده بدون نئون و بدون نوار');
  const f = donut({ p: 0.4, neon: true }); assert.ok(!f.includes('donut-arc-neon') && f.includes('class="donut-bar"') && f.includes(liquidColor(0.4)) && !f.includes('class="donut-neon"'));
  assert.equal((donut({ parts: [{ p: 0 }, { p: 0.4, neon: true }] }).match(/class="donut-arc/g) || []).length, 1, 'بخش خالی کشیده نمی‌شود');
});
await t('V6.4.7.9 بند ۱۳: کارت سه نما دارد (اصطلاحات، چکیده‌ها با نئون، کلی با همان دو خط قبلی) و CSS ۳ثانیه‌ای/نئون روز و شب', () => {
  const a = read('../app.js'); const blk = a.slice(a.indexOf('async function renderAllCourses'), a.indexOf('// ============ PROGRESS', a.indexOf('async function renderAllCourses')));
  assert.ok(blk.includes("kindPhase('cc-ph-term', 'اصطلاحات', kp.term, false)") && blk.includes("kindPhase('cc-ph-fact', 'چکیده‌ها', kp.fact, true)") && blk.includes('cc-ph-all'));
  assert.ok(blk.includes('cc-badge') && (blk.match(/<li>\$\{tickIcon\(cp\.p, 15\)\}/g) || []).length === 2, 'نمای کلی = همان دو خط');
  const css = read('../styles/legacy/theme-v64.css'); const b = css.slice(css.indexOf('V6.4.7.9 (۳۰ نوامبر ۲۰۲۶)'));
  assert.ok(b.includes('animation: ccPhase 9s linear infinite') && b.includes('.cc-ph-term { animation-delay: 0s; }') && b.includes('.cc-ph-fact { animation-delay: -6s; }') && b.includes('.cc-ph-all { animation-delay: -3s; }'));
  assert.ok(!b.includes('--donut-neon') && !b.includes('.donut-arc-neon { filter: drop-shadow(') && b.includes('.donut-bar {'), 'V6.4.7.30: هاله‌ی نئون حذف، نوار سفید جایگزین');
});
await t('V6.4.7.9 بند ۱۴: «اهداف یادگیری» بیرون از کادر تنظیمات و زیر آن است', () => {
  const a = read('../app.js'); const d = a.slice(a.indexOf('<div class="accordion open" data-acc="stats">'), a.indexOf('return `\n    <div class="drawer-overlay'));
  const body = d.slice(d.indexOf('id="acc-stats"'), d.indexOf('</div>', d.indexOf('id="acc-stats"')));
  assert.ok(!body.includes("'goals'") && body.includes("'settings'") && body.includes("'privacy'") && body.includes("'developer'"));
  assert.ok(d.indexOf("link('goals'") > d.indexOf('</div>\n    </div>'));
});

await t('V6.4.7.11 بند ۴: فاصله‌ی چک تا متن ۶۰٪ کمتر؛ تا «شروع مرور» فلش‌کارتی زیر مستطیل نیست', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.11 (۱ دسامبر ۲۰۲۶)'));
  assert.match(blk, /\.session-complete-card h3 \.session-complete-icon \{ margin-inline-end: \.16em; \}/, '۰٫۴em × ۰٫۴ = ۰٫۱۶em');
  const app = read('../app.js');
  assert.match(app, /studyReviewStarted: false/);
  // V6.5.4.9: مستطیل «این جلسه آماده آزمون است» کلاً حذف شد
  assert.ok(!app.includes('renderSessionCompleteCTA') && !app.includes('showCTA') && !app.includes('studyCtaWithCard') && !app.includes('data-go-back-study'), 'مستطیل آماده آزمون و پرچم‌ها و دکمه‌هایش حذف شدند');
  assert.ok(!app.includes('این جلسه آماده آزمون است</h3>'), 'متن مستطیل در کد نیست');
  assert.match(app, /const studyContent = appState\.studyMode === 'flashcard'\s*\? await renderFlashcardView\(terms, map\)/, 'فلش‌کارت همیشه رندر می‌شود');
  assert.match(app, /data-restart-study\]'\)\.forEach[\s\S]{0,260}studyReviewStarted = true/);
  assert.match(app, /!document\.querySelector\('\.flashcard'\)\) return;/, 'میان‌برها بدون کارت کاری نمی‌کنند');
});
await t('V6.4.7.11 بند ۵: ذره‌بین/متن/برچسب جستجو و نور نئونی لامپ مهتابی', () => {
  const css = read('../styles/legacy/theme-v64.css'); const b = css.slice(css.indexOf('V6.4.7.11 — ۱۶)'));
  assert.match(b, /\.hs-ic \{ padding: 0; width: 44px; height: 44px; \}/);
  assert.match(b, /\.hs-ic svg, \.hs-ic \.icon \{ width: 28\.8px; height: 28\.8px; \}/, '۲۴ × ۱٫۲');
  assert.match(b, /\.home-search \.hs-box \{ padding-left: 1\.4px; \}/, '(۴۴−۲۸٫۸)/۲ + ۱٫۴ = ۹px = نصف ۱۸px');
  assert.match(b, /\.hs-input \{ font-size: 21\.6px; \}/, '۱۸ × ۱٫۲');
  assert.match(b, /\.hs-count \{ font-size: 14\.4px; padding: 2\.4px 12px; margin-inline-end: -9\.6px; \}/, '۱۲ × ۱٫۲؛ فاصله ۶px');
  assert.match(b, /\.hs-box:focus-within,\s*:root\[data-theme="light"\] \.home-search \.hs-box:focus-within \{[^}]*0 0 34px 8px[^}]*animation: hsTube/);
  assert.match(b, /@keyframes hsTube/); assert.match(b, /prefers-reduced-motion: reduce\) \{ \.home-search \.hs-box:focus-within \{ animation: none/);
  const h = read('../ui/home.js'); assert.ok(h.includes("ic('search', 24)"), 'اندازه‌ی ۲۸٫۸ با CSS اعمال می‌شود، نه با تغییر markup');
});
await t('V6.4.7.17 بند ۲: کلیک دوباره روی تاس/کتاب فعال‌شده آن را غیرفعال می‌کند و به جلسه‌ی قبلی برمی‌گرداند', async () => {
  fakeDexie();
  const { createSessionBar } = await import('../features/session-bar.js');
  const appState = { currentSub: 'physio1', sessionNum: 3, randomQueue: [1] };
  const buttons = ['random', 'all'].map(s => el({ dataset: { session: s } }));
  const location = { hash: '' };
  await withGlobals({ location }, () => {
    createSessionBar({ appState, $$: () => buttons }).bindSessionBarEvents();
    for (const b of buttons) {
      const mode = b.dataset.session;
      appState.sessionNum = 3; b.listeners.click();
      assert.equal(location.hash, `#study/physio1/${mode}`);
      appState.sessionNum = mode; appState.randomQueue = [1]; b.listeners.click();
      assert.equal(location.hash, '#study/physio1/3', 'کلیک دوباره = بازگشت به جلسه‌ی قبلی');
      assert.equal(appState.randomQueue, null);
    }
    delete appState.lastNumericSession; appState.sessionNum = 'all'; buttons[1].listeners.click();
    assert.equal(location.hash, '#study/physio1/0', 'بدون جلسه‌ی قبلی ← ۰');
  });
  const app = read('../app.js');
  const sh = read('../ui/shared.js');   // تسک ۷: دکمه‌ها مشترک اصطلاحات و چکیده‌هاست
  assert.ok(sh.includes(`aria-pressed="${'$'}{current === key}"`) && sh.includes("b('random'") && sh.includes("b('all'") && app.includes('sessionActionsHtml(appState.sessionNum'), 'aria-pressed روی هر دو دکمه');
});

await t('V6.4.7.18: دو بخش دونات می‌چسبند؛ فاصله‌ی خط‌های کارت درس‌ها ۲۵٪ و ۳۰٪ کمتر', () => {
  assert.equal(DONUT_MID_GAP, 0); assert.equal(DONUT_SEG_GAP, 4, 'فاصله‌ی محل بسته‌شدن دایره دست‌نخورده');
  const c = 2 * Math.PI * ((DONUT_SIZE - DONUT_STROKE) / 2);
  const sg = donutSegments([{ p: 0.3 }, { p: 0.4, neon: true }], c, DONUT_STROKE);
  assert.ok(Math.abs((sg[1].s - sg[0].e) - DONUT_STROKE) < 1e-9, 'فاصله‌ی دیدنی = ۰');
  const full = donutSegments([{ p: 0.5 }, { p: 0.5, neon: true }], c, DONUT_STROKE);
  assert.ok(full[1].e <= c - DONUT_STROKE - DONUT_SEG_GAP + 1e-9, 'بسته‌شدن دایره: فاصله‌ی قبلی');
  const css = read('../styles/legacy/theme-v64.css'); const b = css.slice(css.indexOf('V6.4.7.18 (۱ دسامبر ۲۰۲۶)'));
  assert.ok(b.includes('.cc-ph-all .cc-stats { gap: 8.925px; }') && b.includes('.cc-ph-all .cc-stats { gap: 7.0125px; }'), '۱۱٫۹ و ۹٫۳۵ × ۰٫۷۵');
  assert.ok(b.includes('gap: calc(108.68px * 0.03 * 0.7)') && b.includes('gap: calc(85.8px * 0.03 * 0.7)'), 'سه‌خطی × ۰٫۷');
});

await t('V6.4.7.19 بند ۴: کارت «ادامه مطالعه» — فلش به‌جای خط فاصله، نوع بخش، فاصله‌ها ۶۰٪ کمتر', () => {
  const app = read('../app.js'); const css = read('../styles/legacy/theme-v64.css');
  assert.ok(app.includes('CRUMB_ARROW }') && app.includes('<small>${continueTrailHtml(continueInfo)}</small>'), 'مسیر با فلش');
  assert.ok(!app.includes('${continueInfo.courseName} - ${continueInfo.topicName}'), 'خط فاصله‌ی قدیمی حذف شده');
  assert.ok(app.includes("info.kind === 'term' ? 'اصطلاحات' : 'چکیده‌ها'"), 'نوع بخش بین نام درس و مبحث');
  const card = css.match(/\.continue-card \{[^}]*\}/)[0];
  assert.ok(card.includes('padding: 6.4px 18px') && card.includes('gap: 5.6px') && !card.includes('min-height'), 'padding و gap × ۰٫۴');
  assert.ok(css.includes('.continue-copy { flex: 1; display: flex; flex-direction: column; gap: 1.6px;'), 'gap متن × ۰٫۴');
});

await t('V6.4.7.20 بند ۵: پروفایل صفحه‌ی اصلی — آدمک، فاصله‌ی آیکون ۶۰٪ کمتر، مستطیل ۶٪ بزرگ‌تر از چپ', () => {
  const home = read('../ui/home.js'); const css = read('../styles/legacy/theme-v64.css');
  assert.ok(home.includes('${HERO_PERSON_ICON}</span>') && !home.includes('${escH(initial)}'), 'آدمک به‌جای حرف اول');
  const hp = css.match(/\.hero-profile \{[^}]*\}/)[0];
  assert.ok(hp.includes('gap: 4px') && hp.includes('padding: 5px 7.7px 5px 20.9px'), 'V6.4.7.30: gap ×۰٫۴؛ پدینگ راست ۲۲٫۶ ← ۷٫۷ (۱۰٪ عرض مستطیل ۱۴۹٫۳px) و پدینگ چپ ۶ ← ۲۰٫۹');
});

await t('V6.4.7.30 بند ۱: متن ترجمه‌ی کلمه (راهنمای فلش‌کارت) ×۰٫۹ و پدینگ مستطیل ×۰٫۴', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.30 (۳ دسامبر ۲۰۲۶) بند ۱'));
  assert.ok(blk.includes('.tooltip.tooltip-fc .tooltip-section { font-size: calc(var(--fs-sm) * 1.3 * 0.9); padding: calc(var(--s-2) * 0.4) calc(var(--s-3) * 0.4); }'));
  assert.ok(Math.abs(13.5 * 1.3 * 0.9 - 15.795) < 1e-9 && Math.abs(8 * 0.4 - 3.2) < 1e-9 && Math.abs(12 * 0.4 - 4.8) < 1e-9, '۶۰٪ کمتر = ×۰٫۴');
});
await t('V6.4.7.30 بند ۲: دونات بدون نئون؛ نوار سفید گرد ۴۰٪ ضخامت، ۱۰٪ فاصله از دو انتهای داخلی حلقه‌ی چکیده‌ها', () => {
  const c = 2 * Math.PI * ((DONUT_SIZE - DONUT_STROKE) / 2); const W = DONUT_STROKE;
  for (const parts of [[{ p: 0.3 }, { p: 0.4, neon: true }], [{ p: 0.5 }, { p: 0.2, neon: true }], [{ p: 0.05 }, { p: 0.02, neon: true }]]) {
    const d = donut({ parts }); assert.ok(!d.includes('neon') && !d.includes('drop-shadow'), 'هیچ اثر نئونی');
    const arcs = [...d.matchAll(/<circle class="donut-arc"[^>]*stroke-dasharray="([\d.]+) [\d.]+" stroke-dashoffset="(-?[\d.]+)"/g)].map(m => ({ len: +m[1], s: -m[2] }));
    const bar = d.match(/<circle class="donut-bar"[^>]*stroke="#fff" stroke-width="([\d.]+)" stroke-linecap="round" stroke-dasharray="([\d.]+) [\d.]+" stroke-dashoffset="(-?[\d.]+)"/);
    assert.ok(bar && arcs.length === 2, 'یک نوار برای بخش چکیده‌ها');
    const [t, dash, off] = [+bar[1], +bar[2], -bar[3]]; const a = arcs[1], V = a.len + W;
    assert.ok(Math.abs(t - 0.2 * W) < 0.01, 'V6.5.4: ضخامت ۲۰٪ حلقه (نصفِ ۴۰٪ قبلی)');
    const visStart = off - t / 2, visEnd = off + dash + t / 2, segStart = a.s - W / 2, segEnd = a.s + a.len + W / 2;
    assert.ok(Math.abs((visStart - segStart) - 0.1 * V) < 0.02 && Math.abs((segEnd - visEnd) - 0.1 * V) < 0.02, 'فاصله‌ی ۱۰٪ طول از دو انتها');
  }
  const one = donut({ p: 0.4, neon: true }); assert.equal((one.match(/class="donut-bar"/g) || []).length, 1, 'دونات تک‌بخشی چکیده‌ها هم نوار دارد');
  assert.ok(!donut({ parts: [{ p: 0.4 }, { p: 0 , neon: true }] }).includes('donut-bar'), 'بخش خالی نوار ندارد');
  const app = read('../app.js'); assert.equal((app.match(/donut\(\{/g) || []).length, 2, 'همه‌ی دونات‌های برنامه از همین تابع');
});
await t('V6.4.7.30 بند ۳: پروفایل صفحه‌ی اصلی — آیکون و نام ۱۰٪ عرض مستطیل نزدیک‌تر به لبه‌ی راست؛ مستطیل با نام کش می‌آید', () => {
  const css = read('../styles/legacy/theme-v64.css'); const hp = css.match(/\.hero-profile \{[^}]*\}/)[0];
  assert.ok(Math.abs((22.6 - 7.7) - 0.1 * 149.3) < 0.05, '۱۴٫۹px = ۱۰٪ از ۱۴۹٫۳px');
  assert.ok(hp.includes('padding: 5px 7.7px 5px 20.9px') && hp.includes('max-width: 100%') && Math.abs(7.7 + 20.9 - (22.6 + 6)) < 1e-9, 'عرض کل مستطیل کم نشد');
  assert.ok(/\.hero-name \{[^}]*white-space: nowrap[^}]*text-overflow: ellipsis/.test(css), 'نام در یک خط؛ فقط در لبه‌ی هدر کوتاه می‌شود');
});

await t('V6.4.7.21 بندهای ۶ تا ۸: کارت هدف دو برابر، «هدف‌گذاری»، حذف یادداشت پایین، اسکرول ثابت', () => {
  const app = read('../app.js'); const st = read('../ui/stats.js'); const css = read('../styles/legacy/theme-v64.css');
  assert.ok(st.includes('home-goal-kicker') && st.includes("هدف‌گذاری ${ic('chevronLeft', 28)}"), 'لینک کارت هدف: متن جدید و آیکون ۲۸');
  assert.ok(css.includes('.home-goal-top .home-goal-kicker { font-size: 20px') && css.includes('.home-goal-top .home-goal-link { font-size: 17.6px'), 'اندازه‌ی متن‌ها دو برابر');
  assert.equal((app.match(/link\('goals', 'target', 'هدف‌گذاری'\)/g) || []).length, 2, 'منوی همبرگری');
  assert.ok(!app.includes('اهداف یادگیری') && !st.includes('اهداف یادگیری</'), 'نام قدیمی حذف شده');
  assert.ok(!app.includes('home-footer-note') && !app.includes('پیشرفتت به‌صورت محلی ذخیره می‌شود'), 'یادداشت پایین صفحه حذف شده');
  assert.ok(app.includes('statsUi.bindGoals()'), 'فرم هدف‌گذاری بدون رندر مجدد کار می‌کند (اسکرول و انیمیشن سر جا می‌مانند)');
});

await t('V6.4.7.22: مدل هدف — واحد هر بازه جدا ذخیره می‌شود؛ داده‌ی قدیمی (unit واحد) مهاجرت می‌کند', () => {
  const old = normalizeGoals({ terms: { unit: 'sessions', daily: 3, weekly: 0, monthly: 0 }, facts: { unit: 'items', daily: 5 }, exams: { daily: 2 } });
  assert.deepEqual(old.terms.units, { daily: 'sessions', weekly: 'sessions', monthly: 'sessions' }, 'unit قدیمی به هر سه بازه می‌رسد');
  assert.equal(old.terms.unit, undefined, 'فیلد قدیمی unit ذخیره نمی‌شود');
  assert.equal(old.exams.units, undefined, 'آزمون واحد ندارد');
  const mixed = normalizeGoals({ terms: { daily: 4, weekly: 2, units: { daily: 'items', weekly: 'sessions', monthly: 'zzz' } } });
  assert.deepEqual(mixed.terms.units, { daily: 'items', weekly: 'sessions', monthly: 'items' });
  assert.equal(goalUnit(mixed, 'terms', 'weekly'), 'sessions'); assert.equal(goalUnit(mixed, 'terms', 'daily'), 'items'); assert.equal(goalUnit(mixed, 'exams', 'daily'), 'exams');
  assert.equal(normalizeGoals({ terms: { daily: null } }).terms.daily, DEFAULT_GOALS.terms.daily, 'null صفر حساب نمی‌شود');
  assert.deepEqual(normalizeGoals(JSON.parse(JSON.stringify(old))), old, 'نرمال‌سازی تکرارپذیر است');
});

await t('V6.4.7.22: صفحه‌ی هدف‌گذاری — فرم سه‌دراپ‌داونه، متن قدیمی حذف، چیدمان و هم‌اندازگی', () => {
  const st = read('../ui/stats.js'); const css = read('../styles/legacy/theme-v64.css');
  assert.ok(!st.includes('عدد صفر یعنی هدفی تعیین نشده') && !st.includes('هفته از شنبه و ماه براساس تقویم شمسی است'), 'متن راهنمای قدیمی حذف شده');
  for (const x of ["'مطالعه اصطلاحات'", "'مطالعه چکیده‌ها'", "'شرکت در آزمون'", "'فلش‌کارتی'", "'جلسه‌ای'", "'روزانه'", "'هفتگی'", "'ماهانه'", 'ذخیره هدف']) assert.ok(st.includes(x), 'گزینه/متن ' + x);
  assert.ok(!st.includes('data-gl-step') && !st.includes('gl-stepper') && !st.includes('gl-unit'), 'کنترل‌های قدیمی (+/−، تعداد موردی) حذف شده');
  assert.ok(st.includes("form.kind === 'terms' || form.kind === 'facts'") && st.includes("(!hasMode() || !!form.mode)"), 'شیوه فقط برای اصطلاحات/چکیده‌ها؛ آزمون مستقیم به بازه می‌رود');
  assert.ok(css.includes('.gf-kind { grid-column: 1; } .gf-mode { grid-column: 2; } .gf-period { grid-column: 1; } .gf-num { grid-column: 2; }'), 'دو ستون: نوع هدف و بازه راست، نوع مطالعه و عدد چپ');
  assert.ok(/\.gf \.vdd-btn, \.gf-numbox \{ width: 100%; height: var\(--gf-h\); min-height: var\(--gf-h\)/.test(css), 'همه‌ی کادرها هم‌اندازه');
  assert.ok(css.includes('.gf.has-num .gf-r3 { grid-template-rows: 1fr; }') && css.includes('.gf.has-r2 .gf-r2 { grid-template-rows: 1fr; }'), 'با ساخته شدن کادر عدد مستطیل بلندتر می‌شود و «ذخیره هدف» ظاهر می‌شود');
  assert.ok(css.includes('prefers-reduced-motion') && css.includes('[data-motion="reduce"] .gf-cell'), 'حرکت کاهش‌یافته');
});

await t('V6.4.7.22: فرم هدف‌گذاری در DOM (jsdom-free): رندر اولیه فقط یک دراپ‌داون فعال دارد', async () => {
  const { createStats } = await import('../ui/stats.js');
  const ui = createStats({ getModels: async () => [], getStudyState: async () => ({ studied: new Map(), sessions: new Map() }), getQuizSessions: async () => [], getGoals: async () => normalizeGoals(null), saveGoals: async () => {}, ic: () => '', toast: () => {} });
  const html = await ui.renderGoals();
  assert.equal((html.match(/data-vdd="/g) || []).length, 3, 'سه دراپ‌داون');
  assert.equal((html.match(/ inert /g) || []).length, 3, 'مودال، بازه و عدد در ابتدا غیرفعال‌اند (inert)');
  assert.ok(html.indexOf('class="page-title">هدف‌گذاری</h1>') > 0 && html.indexOf('data-gf-save') > html.indexOf('data-gf-input'), 'عنوان، فرم، دکمه');
  assert.ok(!html.includes('gl-row') && !html.includes('gl-hint'), 'هیچ ردیف یا راهنمای قدیمی نیست');
});

await t('V6.4.7.31 بند ۴: کارت هدف صفحه‌ی اصلی — متن و فلش ۲۰٪ کوچک‌تر، فاصله نصف، فلش ۲٪ عرض مستطیل به چپ', () => {
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes('.home-goal-top .home-goal-link { font-size: 17.6px; gap: 3px;') && Math.abs(22 * 0.8 - 17.6) < 1e-9 && 6 / 2 === 3, 'متن ۲۲←۱۷٫۶ و فاصله ۶←۳');
  assert.ok(css.includes('.home-goal-top .home-goal-link svg { width: 22.4px; height: 22.4px;') && Math.abs(28 * 0.8 - 22.4) < 1e-9, 'فلش ۲۸←۲۲٫۴');
  assert.ok(css.includes('translate: calc(-0.02 * (100cqw + 2 * var(--hg-px) + 2px)) 0;') && css.includes('.home-goal-card { container-type: inline-size; --hg-px: 17px;') && css.includes('@media (max-width: 600px) { .home-goal-card { --hg-px: 14px; } }'), 'فلش ۲٪ عرض کل کارت (محتوا + پدینگ + حاشیه) به چپ');
});

await t('V6.4.7.31 بند ۵: فرم هدف‌گذاری دو ستونه — چیدمان، «نوع مطالعه»، آزمون، ۳ ثانیه', async () => {
  const st = read('../ui/stats.js'); const css = read('../styles/legacy/theme-v64.css'); const app = read('../app.js');
  assert.ok(st.includes("'نوع مطالعه', 'نوع مطالعه', MODES") && !st.includes("'شیوه‌ی هدف', 'شیوه'"), '«شیوه» به «نوع مطالعه» تغییر کرد');
  assert.ok(/repeat\(2, minmax\(0, 1fr\)\)/.test(css) && !/\.gf-r1, \.gf-r2-pad \{[^}]*repeat\(3/.test(css), 'هر ردیف دو مستطیل');
  assert.ok(css.includes('.gf.is-exams .gf-period { grid-column: 2; } .gf.is-exams .gf-num { grid-column: 1; }'), 'آزمون: بازه بالا-چپ، عدد زیر نوع هدف');
  assert.ok(css.includes('padding: 16px 8px;') && css.includes('.gf { --gf-h: 48px;'), 'کادر بزرگ نزدیک مستطیل‌ها؛ V6.5.4.12: ارتفاع کادرها ۶۴←۴۸ (فاصله‌ی متن تا لبه‌ی بالا/پایین نصف)');
  assert.ok(st.includes('const SAVED_MS = 3000;') && st.includes('}, SAVED_MS)') || st.includes('SAVED_MS);'), 'ثابت ۳ ثانیه');
  assert.ok(st.includes("btn.classList.remove('done'), SAVED_MS") && st.includes("'success', TOAST_MS"), 'V6.5.4.12: دکمه ۳ ثانیه (SAVED_MS) و toast جدا ۴ ثانیه (TOAST_MS)');
  assert.ok(app.includes("function toast(msg, type = '', ms = 2500)") && app.includes('}, ms);'), 'toast مدت‌دار');
  assert.ok(st.includes('هدف ذخیره شد</span>') && st.includes('ذخیره هدف</span>'), 'متن‌های دکمه');
  assert.ok(st.indexOf('data-gfcell-kind') < 0 && st.indexOf('gf-kind') < st.indexOf('gf-mode'), 'نوع هدف قبل از نوع مطالعه (راست‌به‌چپ)');
});

await t('V6.4.7.23 بند ۱۰: فیلتر «دارای اصطلاح مرتبط» و «وضعیت» در صف تب جلسه‌ها اعمال می‌شود و جلسه‌ی فیلترشده کامل ثبت نمی‌شود', () => {
  const fv = read('../features/facts-view.js');
  const q = fv.slice(fv.indexOf('function buildQueue_'), fv.indexOf('async function ensureTab'));
  assert.ok(q.includes('!S.hasTerms || (f.terms || []).length') && q.includes("S.status === 'all' || matches(f, S.status, now)"), 'صف جلسه فیلتر دارد');
  assert.ok(fv.includes('if (S.queue.length < sess.ids.length) return;'), 'جلسه‌ی فیلترشده مطالعه‌شده ثبت نمی‌شود');
  assert.equal((fv.match(/function report\(id\)/g) || []).length, 1, 'report() تکراری نیست');
});

await t('V6.4.7.23 بند ۱۱: معنی فارسی پشت فلش‌کارت، کاهش ۳۰٪ و نصف شدن فاصله', () => {
  const app = read('../app.js'); const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.23'));
  assert.ok(app.includes('function termMeaningHtml') && app.includes('${termMeaningHtml(term, termMap, { skipMainWhenDef: true })}'), 'پشت فلش‌کارت معنی فارسی دارد');
  assert.ok(app.includes('termMeaningHtml(t, termMap, opts.full ? { skipMainWhenDef: true } : {})'), 'کارت بازشده‌ی لیست هم معنی دارد (V6.5.4.14: با skipMainWhenDef)');
  assert.equal((app.match(/findTermMatches\(tok, termMap\)/g) || []).length, 4, 'تعریف + سه مصرف‌کننده: wrapUsage، wrapStory و معنی از تطبیق مشترک استفاده می‌کنند');
  assert.match(blk, /--k-ans: 0\.7;/);
  assert.match(blk, /--fc-gap-fa-usage: 14px;/);
  assert.ok(blk.includes('.flashcard-back .term-fa { margin-bottom: 0; }') && blk.includes('.flashcard-back .term-fa + .flashcard-usage { margin-top: calc(var(--fc-gap-fa-usage) - var(--s-3, 12px)); }'), 'فاصله ۲۸ ← ۱۴');
  assert.ok(blk.includes('.flashcard > .flashcard-back .term-fa { font-size: calc(clamp(22px, 3.8vw, 31px) * var(--k-card) * var(--k-ans)); }'));
  assert.ok(blk.includes('.flashcard-back .flashcard-usage, .flashcard-back .flashcard-mnemonic, .flashcard-back .fc-meaning { font-size: calc(var(--fs-sm, 13.5px) * var(--k-text) * var(--k-ans)); }'));
  assert.ok(blk.includes('.flashcard > .flashcard-back .fc-speak { width: calc(36px'), 'بلندگو گرد می‌ماند');
});

await t('V6.4.7.23 بند ۱۲: بلندگوی پشت کارت کل عبارت انگلیسی را می‌خواند', () => {
  const app = read('../app.js');
  const fn = app.slice(app.indexOf('function speakTextFor'), app.indexOf('function bindCardActions'));
  assert.ok(fn.includes(".closest('.flashcard-back')?.querySelector('.flashcard-usage')") && fn.includes('btn.dataset.pronounceBtn'), 'پشت کارت: جمله؛ در غیر این صورت: خود اصطلاح');
  assert.ok(app.includes('const word = speakTextFor(b);'));
});

await t('V6.4.7.24 بند ۱۳: پنجره‌ی چکیده/اصطلاح مرتبط — حذف بخش اصطلاح و دکمه‌ها، 👀، مسیر بدون رنگ/زیرخط، بخش آخر بی‌اثر', () => {
  const fv = read('../features/facts-view.js'); const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.24'));
  const sb = fv.slice(fv.indexOf('function sheetBody'), fv.indexOf('function paintSheet'));
  assert.ok(!sb.includes('sheet-title" dir') && !sb.includes('term-fa') && !sb.includes('contextMeaning') && !sb.includes('term-usage'), 'بخش اصطلاح تا جمله‌ی انگلیسی حذف شده');
  assert.ok(sb.includes('<b>چکیده‌های مرتبط (${fids.length})</b>') && !sb.includes('<b>فکت‌های مرتبط'), 'بخش می‌ماند؛ از V6.4.7.33 «چکیده‌های مرتبط»');
  const ps = fv.slice(fv.indexOf('function paintSheet'), fv.indexOf('// ---------- گزارش خطا'));
  assert.ok(!ps.includes('data-sheet-close') && !ps.includes('باز کردن کامل') && !ps.includes('>بستن<'), 'دکمه‌های بستن و باز کردن کامل حذف شده');
  assert.ok(ps.includes("top.kind === 'fact'") && ps.includes('مشاهده کامل چکیده') && (ps.match(/\$\{EYE_SVG\}/g) || []).length === 2, 'فقط در پنجره‌ی چکیده و با دو چشمِ SVG (V6.4.7.33)');
  assert.ok(ps.includes('crumb-current') && ps.includes('i === S.sheets.length - 1'), 'بخش آخر مسیر button نیست');
  assert.ok(ps.includes('if (to >= S.sheets.length - 1) return;'), 'پرش به بخش آخر بی‌اثر');
  assert.match(blk, /\.crumb-sep \{[^}]*font-size: 22px/, 'فلش دو برابر');
  assert.match(blk, /\.crumb \{ color: inherit; text-decoration: none; \}/, 'بدون رنگ آبی و زیرخط');
  assert.match(blk, /\.crumb-current \{[^}]*pointer-events: none/);
  assert.match(blk, /height: 2\.5px/, 'ضخامت خط ۲٫۵ برابر');
  assert.match(blk, /@keyframes sheet-pupil-look/); assert.ok(blk.includes('data-motion="reduce"] .eye-pupil'));
});
await t('V6.4.7.25: پنجره‌ی کارت اصطلاح — ردیف ابزار فلش‌کارت، بدون «زمینه منسجم» و «بستن»؛ مستطیل آماده آزمون در لیست نمی‌آید', () => {
  const app = read('../app.js'); const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.4.7.25'));
  const rc = readSource('features/card.js');
  assert.ok(!rc.includes('زمینه منسجم'), 'برچسب «زمینه منسجم» حذف شده');
  assert.ok(!app.includes('card-section-label">زمینه'), 'در هیچ جای برنامه نیست');
  assert.ok(rc.includes('opts.full') && rc.includes('term-full-tools') && rc.includes('fcToolsHtml(t, s)'), 'ردیف ابزار فلش‌کارت در نسخه‌ی پنجره');
  const tfm = readTermFull(); const of = tfm.slice(tfm.indexOf('async function openTermFull'), tfm.indexOf('  return { openTermFull')) + app.slice(app.indexOf('function showTermInList'), app.indexOf('function renderStudyEndScreen'));   // V6.5.4.42: openTermFull به features/term-full.js رفت (پایان برش = خط خروجی ماژول)؛ showTermInList/openPendingTerm در app.js ماندند و همان پوشش قبلی را دارند
  assert.ok(!of.includes('data-term-full-close') && !of.includes('>بستن<') && !of.includes('sheet-actions'), 'دکمه‌ی «بستن» حذف شده');
  assert.ok(of.includes('e.target === ov') && app.includes("e.key === 'Escape'"), 'بستن با کلیک بیرون و Esc');
  assert.match(app, /const TERM_FULL_SPEAK_GAP_MS = 1000;/, 'مکث ۱ ثانیه (V6.4.7.34؛ نصفِ ۲ ثانیه‌ی قبلی)');
  const sp = app.slice(app.indexOf('function speakTermFull'), app.indexOf('async function paintTermFull'));
  assert.ok(sp.indexOf('forceSpeak(term.en, next)') > 0 && sp.includes('TERM_FULL_SPEAK_GAP_MS') && sp.includes('card-section-content.en'), 'اول اصطلاح، بعد مکث، بعد عبارت انگلیسی');
  assert.ok(app.includes('function forceSpeak(text, onEnd)'));
  assert.match(blk, /\[data-sheet="term-full"\] \.fc-speak \{ width: calc\(36px/, 'بلندگو مربع/گرد');
  assert.match(blk, /\[data-sheet="term-full"\] \.fc-tool \{ height: calc\(36px \* var\(--k-card\) \* var\(--k-fc-icons\) \* var\(--k-ans\)\)/, 'هم‌اندازه با پشت فلش‌کارت');
  const rs = app.slice(app.indexOf('async function renderStudy'), app.indexOf('function bindFlashcardEvents'));
  assert.ok(!rs.includes('renderSessionCompleteCTA'), 'مستطیل آماده آزمون در هیچ حالتی نمی‌آید (V6.5.4.9)');
});

await t('V6.4.7.26 بند ۱۶ و ۱۷: کادر جستجوی چکیده‌ها — بدون بازسازی صفحه، جستجوی جامع روی چکیده + اصطلاح‌های مرتبط (معنی فارسی)', async () => {
  const src = read('../features/facts-view.js'); const css = read('../styles/legacy/theme-v64.css');
  // کادر فقط یک‌بار ساخته می‌شود و نتایج در ناحیه‌ی جدا تازه می‌شوند؛ دیگر render() کامل و focus() دوباره نیست
  assert.match(src, /<div class="fact-results">\$\{resultsHtml\(\)\}<\/div>/);
  const bindSearch = src.slice(src.indexOf("const searchEl = root.querySelector('[data-act=\"search\"]')"));
  assert.ok(bindSearch.includes('box.innerHTML = resultsHtml()'), 'فقط ناحیه‌ی نتایج تازه می‌شود');
  assert.ok(!/setSelectionRange|await render\(\)/.test(bindSearch.slice(0, bindSearch.indexOf('if (!keyBound)'))), 'بدون render کامل/فوکوس مجدد');
  assert.match(bindSearch, /m\.scrollTop = top/, 'جای اسکرول حفظ می‌شود');
  assert.match(css, /\.fact-search \{ font-size: 16px !important/);
  // موتور: متن چکیده + اصطلاحات مرتبط (fa، contextMeaning، usage، dict …)
  assert.match(src, /parts\.push\(t\.en, t\.fa\)/);   // V6.5.4.5: فقط واژه و معنی فارسیِ اصطلاح
  const { PHYSIO1_FACTS } = await import('./lib/physio1.mjs'); const { PHYSIO1 } = await import('./lib/physio1.mjs');
  const { normFa, collectStrings } = await import('../content/search.js');
  const terms = new Map(PHYSIO1.terms.map(x => [x.id, x]));
  const hay = f => normFa(collectStrings([f.id, f.q, f.a, f.anchor, f.contrast, f.similar, f.children, f.clinical, f.exception, (f.sources || []).map(x => x.raw), ...(f.terms || []).flatMap(id => [terms.get(id)?.en, terms.get(id)?.fa])]).join(' ؛ '));
  let proved = 0;
  for (const f of (PHYSIO1_FACTS.facts || PHYSIO1_FACTS)) for (const id of f.terms || []) {
    const tm = terms.get(id); if (!tm) continue;
    const own = normFa([f.q, f.a, f.anchor, ...(f.clinical || []), ...(f.exception || [])].join(' '));
    const fa = normFa(tm.fa); if (fa && !own.includes(fa)) { assert.ok(hay(f).includes(fa), `${f.id}: معنی فارسی اصطلاح مرتبط جستجوپذیر نیست`); proved++; }
  }
  assert.ok(proved > 10, 'دست‌کم چند چکیده که معنی فارسی اصطلاح مرتبطشان در متن چکیده نیست باید با آن پیدا شوند (' + proved + ')');
  // V6.5.4.5 (بند ۱۱): متنِ سایر فیلدهای اصطلاح (تعریف/کاربرد/…) دیگر چکیده را پیدا نمی‌کند
  let notFound = 0;
  for (const f of (PHYSIO1_FACTS.facts || PHYSIO1_FACTS)) for (const id of f.terms || []) {
    const tm = terms.get(id); if (!tm?.definition) continue;
    const phrase = normFa(tm.definition).split(' ').slice(0, 6).join(' ');
    if (phrase.length > 12 && !hay(f).includes(phrase)) notFound++;
  }
  assert.ok(notFound > 20, 'تعریف اصطلاح در haystack نیست (' + notFound + ')');
});

await t('V6.4.7.27: ۲۰۰ اصطلاح فیزیولوژی ۱ — ۱۰۰ پایه + ۱۰۰ چالشی، شناسه‌ی یکتا، پیوند چکیده↔اصطلاح فقط به اصطلاح موجود، ۱۳ اصطلاح بی‌چکیده', () => {
  const T = PHYSIO1.terms, ids = new Set(T.map(x => x.id));
  assert.equal(T.length, 200); assert.equal(ids.size, 200, 'شناسه‌ی تکراری');
  assert.equal(T.filter(x => x.tier === 1).length, 100); assert.equal(T.filter(x => x.tier === 2).length, 100);
  assert.ok(T.every(x => /^Phy-T\d{3}$/.test(x.id) && x.en && x.fa && x.usage && x.definition && x.contextMeaning && x.dict && x.section), 'فیلد ضروری اصطلاح خالی است');
  for (const f of PHYSIO1_FACTS.facts) for (const id of f.terms) assert.ok(ids.has(id), `${f.id}: پیوند به اصطلاح ناموجود ${id}`);
  const approved = new Set(PHYSIO1_FACTS.facts.flatMap(f => f.termsApproved));
  assert.equal(PHYSIO1_FACTS.facts.filter(f => f.termsApproved.length).length, 161, 'چکیده‌های دارای پیوند دستی');
  assert.equal(T.filter(x => !approved.has(x.id)).length, 13, 'اصطلاح‌های بدون چکیده');
  assert.equal(PHYSIO1.stories.length, 2, 'داستان‌ها دست‌نخورده');
});

await t('V6.4.7.27: ۱۵ چکیده‌ی جایگزین‌شده‌ی فیزیولوژی ۱ — متن جدید با rev=۲، بقیه دست‌نخورده (rev=۱)، پیوند اصطلاحِ کهنه پاک و منبع‌ها درست', () => {
  const F = PHYSIO1_FACTS.facts, by = new Map(F.map(f => [f.id, f]));
  assert.equal(F.length, 191); assert.equal(PHYSIO1_FACTS.counts.basic, 124); assert.equal(PHYSIO1_FACTS.counts.challenge, 67);
  assert.deepEqual(F.map(f => f.id), Array.from({ length: 191 }, (_, i) => 'Phy-A' + String(i + 1).padStart(3, '0')), 'شناسه‌ها پیوسته و به ترتیب');
  const NEW = { 'Phy-A035': 'شبکهٔ آندوپلاسمی خشن و دستگاه گلژی', 'Phy-A037': 'شبکهٔ آندوپلاسمی صاف', 'Phy-A038': 'پراکسی‌زوم', 'Phy-A049': 'NCX', 'Phy-A050': 'فسفودی‌استراز (PDE)',
    'Phy-A057': 'معادلهٔ گلدمن', 'Phy-A060': 'ساختار فیبر عضلانی اسکلتی', 'Phy-A071': 'تون عضلانی', 'Phy-A076': 'نورون حرکتی گاما', 'Phy-A100': 'کالسکوئسترین', 'Phy-A105': 'ClC-1',
    'Phy-A121': 'غلظت K⁺ خارج‌سلولی', 'Phy-A143': 'مدولای آدرنال', 'Phy-A179': 'رنشاو', 'Phy-A181': 'تطابق گیرنده‌های حسی' };
  for (const [id, key] of Object.entries(NEW)) { assert.ok(by.get(id).q.includes(key), `${id}: سؤال جدید «${key}»`); assert.equal(by.get(id).rev, 2, `${id}: rev`); }
  const CH = ['Phy-A039', 'Phy-A040', 'Phy-A058', 'Phy-A059', 'Phy-A097', 'Phy-A118', 'Phy-A119', 'Phy-A164', 'Phy-A165', 'Phy-A191']; // فقط شماره‌ی فصل منبعشان اضافه شد
  for (const id of CH) assert.equal(by.get(id).rev, 2, `${id}: فصل منبع اضافه شد ← rev`);
  for (const f of F) if (!NEW[f.id] && !CH.includes(f.id)) assert.equal(f.rev, 1, `${f.id}: چکیده دست‌نخورده نباید rev بگیرد`);
  const OLD = ['نقش پروتئازوم در تخریب پروتئین', 'استرس اکسیداتیو و آنتی‌اکسیدان‌ها', 'تفاوت آپوپتوز و نکروز', 'نقش IP3 و DAG در پیام‌رسانی', 'تفاوت گیرنده‌های کانال یونی، GPCR، RTK و هسته‌ای', 'نقش پروتئین‌های شوک حرارتی (HSP)', 'تفاوت عضله اسکلتی، صاف و قلبی', 'تفاوت انقباض ایزومتریک و ایزوتونیک', 'نقش میوگلوبین در عضله', 'هایپرترمی بدخیم (Malignant hyperthermia)', 'رابطه طول-تنش در سارکومر', 'نقش پمپ Na-K در پتانسیل استراحت', 'نقش گیرنده بتا-۲', 'رفلکس بارورسپتور', 'رفلکس ادرار (Micturition)'];  // سؤال‌های قدیمیِ همین ۱۵ شناسه
  for (const k of OLD) assert.ok(!F.some(f => f.q === k), `سؤال قدیمی هنوز هست: ${k}`);
  // پیوند اصطلاح: همه‌ی شناسه‌ها معتبرند؛ چکیده‌های جایگزین‌شده فقط اصطلاحِ نام‌بردهشده در متن جدیدشان را دارند (نه پیوند قدیمی)
  const T = new Set(PHYSIO1.terms.map(x => x.id));
  for (const f of F) for (const id of f.terms || []) assert.ok(T.has(id), `${f.id}: اصطلاح ناموجود ${id}`);
  assert.deepEqual(by.get('Phy-A049').terms.slice().sort(), ['Phy-T012', 'Phy-T014', 'Phy-T015']); assert.deepEqual(by.get('Phy-A071').terms.slice().sort(), ['Phy-T054', 'Phy-T181']);
  assert.deepEqual(by.get('Phy-A057').terms.slice().sort(), ['Phy-T021', 'Phy-T022', 'Phy-T120']); assert.deepEqual(by.get('Phy-A100').terms.slice().sort(), ['Phy-T038', 'Phy-T040', 'Phy-T143']);
  for (const id of ['Phy-A035', 'Phy-A038', 'Phy-A105']) assert.equal((by.get(id).terms || []).length, 0, `${id}: اصطلاحِ نام‌بردهشده ندارد`);
  assert.ok(!by.get('Phy-A049').terms.includes('Phy-T025') && !by.get('Phy-A071').terms.includes('Phy-T091'));
  // منبع‌ها: هر منبع جدا (بدون «+»)؛ «Guyton 13th, ch.7 (توضیح)» کامل است
  for (const f of F) for (const s of f.sources) assert.ok(!s.raw.includes(' + '), `${f.id}: منبع‌های چندگانه باید با «;» جدا شوند`);
  const g = by.get('Phy-A100').sources[0]; assert.equal(g.book, 'Guyton 13th'); assert.equal(g.chapter, 7); assert.ok(!g.incomplete);
  assert.equal(PHYSIO1_FACTS.counts.incompleteSources, 0); for (const f of F) for (const s of f.sources) assert.ok(!s.incomplete && s.chapter, `${f.id}: منبع بدون شماره‌ی فصل`);
  const CHAP = { 'Phy-A039': [['Guyton 13th', 5]], 'Phy-A050': [['Guyton 13th', 75], ['Cunningham 5th', 1]], 'Phy-A058': [['Guyton 13th', 4], ['Guyton 13th', 25]], 'Phy-A118': [['Ganong 25th', 5], ['Cunningham 5th', 6]], 'Phy-A164': [['Ganong 25th', 12]], 'Phy-A181': [['Guyton 13th', 47], ['Ganong 25th', 8]] };
  for (const [id, want] of Object.entries(CHAP)) assert.deepEqual(by.get(id).sources.map(x => [x.book, x.chapter]), want, `${id}: فصل منبع`);
  // نتیجه‌ی ساخت با فایل‌های md یکی است (یک چکیده بدون مثال قدیمی در md نمانده)
  const md = fs.readdirSync(new URL('../docs/history/physio1-md/', import.meta.url)).filter(x => x.endsWith('.md')).map(x => fs.readFileSync(new URL('../docs/history/physio1-md/' + x, import.meta.url), 'utf8')).join('\n');
  assert.equal((md.match(/^\[PY1-\d{3}\]$/gm) || []).length, 191); for (const k of OLD) assert.ok(!md.includes('س: ' + k + '\n'), `md هنوز «${k}» دارد`);
});


await t('V6.4.7.28: «تعریف» اصطلاح زیر معنی نوشته می‌شود (پشت فلش‌کارت و کارت بازشده‌ی لیست)؛ تعریفِ خالی یا برابر معنی نمی‌آید', () => {
  const app = read('../app.js'), css = read('../styles/legacy/theme-v64.css');
  const i = app.indexOf('function termMeaningHtml'); const fn = app.slice(i, i + 1700);
  assert.match(fn, /term\.definition/); assert.match(fn, /def !== main/); assert.match(fn, /fc-meaning-def/);
  assert.equal((app.match(/termMeaningHtml\(/g) || []).length, 3, 'یک تعریف + دو جای استفاده: فلش‌کارت و کارت بازشده‌ی لیست');
  assert.match(css, /\.fc-meaning-def \{[^}]*font-weight: 400/);
  assert.equal(PHYSIO1.terms.filter(x => (x.definition || '').trim() && x.definition.trim() !== (x.contextMeaning || x.fa)).length, 200, 'هر ۲۰۰ اصطلاح تعریف جدا از معنی دارد');
});

await t('V6.4.7.32 بند ۶: دایره‌های جلسه‌ی چکیده‌ها — هاله‌ی زرد نئونی + نوار باریک برای جلسه‌ی دارای چکیده‌ی مطابق فیلتر', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(fv.includes("const filterActive = () => S.status !== 'all' || !!S.hasTerms;") && fv.includes('function sessionMatchCount'), 'فقط با فیلتر فعال');
  const fn = fv.slice(fv.indexOf('function sessionMatchCount'), fv.indexOf('function sessionBar'));
  assert.ok(fn.includes('!S.hasTerms || (f.terms || []).length') && fn.includes("S.status === 'all' || matches(f, S.status, now)"), 'همان شرط صف جلسه');
  assert.ok(fv.includes("${mc ? ' has-match' : ''}") && fv.includes('data-match="${mc}"') && fv.includes('مطابق فیلتر'), 'کلاس و aria');
  assert.ok(fv.includes('syncSessionMarks();'), 'بعد از علامت سخت به‌روز می‌شود');
  const sh = read('../ui/shared.js');
  assert.ok(!fv.includes('matchBar') && !sh.includes('matchBar') && !sh.includes('ring-match') && !css.includes('.ring-match { display'), 'V6.5.4.17: نوار زردِ جدا دور حلقه (matchBar/.ring-match) کاملاً حذف شد');
  assert.ok(!css.includes('.session-circle.has-match::after') && !css.includes('@keyframes sm-') && !/session-circle\.has-match[^{]*\{[^}]*(box-shadow|filter: drop-shadow)/.test(css), 'V6.5.4.1: هاله‌ی نئونی/حلقه‌ی بیرونی حذف شد');
  assert.ok(!css.includes('.session-circle.has-match { --ring-track') && !css.includes('.session-circle.has-match .session-ring .ring-q.on { stroke-width: 3px; }') && css.includes('--sm-yellow: #ffd60a'), 'V6.5.4.13: تغییر رنگ حلقه و نازک‌شدن قوس برداشته شد')
  assert.ok(!css.includes('--sm-glow') && !css.includes('box-shadow: 0 0 5px 1px rgba(var(--sm-glow)'), 'بدون هاله‌ی نئونی');
  assert.ok(css.includes('.fact-sessions { overflow: visible;') && css.includes('.fact-sessions .session-circles { flex-wrap: wrap; gap: 14px; }'), 'هاله بریده نمی‌شود');
  assert.ok(!css.includes('--sm-yellow: #f2a900') && !css.includes('sm-pulse') && css.includes('.fact-sessions .session-circle.has-match .session-ring circle { stroke: var(--sm-yellow); }'), 'V6.5.4.17: همان زرد در شب و روز؛ کل حلقه فقط با has-match زرد می‌شود')
});
await t('V6.4.7.32 بند ۷: ردیف لیست — شناسه ۸px از چپ، پرچم سخت کنار شناسه، متن تا ۷۰٪ کوچک می‌شود', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes('.fact-results .fact-row { padding-left: 6px; }') && 14 + 2 === 16 && 6 + 2 === 16 / 2, 'فاصله‌ی شناسه ۱۶←۸');
  const rows = fv.slice(fv.indexOf('<ul class="fact-rows">${rows.map'), fv.indexOf("}).join('');\n    return `<div class=\"fact-count\""));
  assert.ok(rows.indexOf('fact-row-q') < rows.indexOf('rowFlagHtml()') && rows.indexOf('rowFlagHtml()') < rows.indexOf('<span class="fact-id">'), 'ترتیب: متن ← پرچم ← شناسه (راست‌چین: پرچم سمت راستِ شناسه)');
  assert.ok(rows.includes("S.cache.states.get(f.id)?.isHard") && fv.includes("ic('flag', 14)"), 'فقط اگر سخت ذخیره شده');
  assert.ok(css.includes('.fact-results .fact-row-hard { color: #f59e0b;') && css.includes('margin-inline-end: -6px'), 'رنگ پرچم و فاصله‌ی ۴px (۱۰−۶)');
  assert.ok(fv.includes('const FIT_MIN = 0.7;') && fv.includes('function fitRowText') && fv.includes('fitRowText(box)') && fv.includes('bindRowFit(root)'), 'برازش متن، حداقل ۷۰٪، بعد از جستجو و ساخت');
  assert.ok(fv.includes("'loadingdone'") && fv.includes('ResizeObserver'), 'بعد از فونت و تغییر عرض');
  assert.ok(fv.includes("row.querySelector('.fact-row-hard')?.remove();") && fv.includes("insertAdjacentHTML('beforebegin', rowFlagHtml())"), 'پرچم ردیف با علامت‌زدن در همان‌جا به‌روز می‌شود');
});
await t('V6.4.7.32 بند ۹: پنجره‌ی چکیده — بدون «بستن»، برچسب‌های سطح و شناسه هم‌ردیف نام مبحث', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  const open = fv.slice(fv.indexOf('function openFull'), fv.indexOf('// ---------- Related Sheet'));
  assert.ok(!open.includes('data-full-close') && !open.includes('>بستن<') && !open.includes('sheet-actions'), 'دکمه‌ی بستن حذف شد');
  assert.ok(open.includes('if (e.target === ov) closeFull();'), 'بستن با کلیک بیرون');
  assert.ok(fv.includes("function onFullKey(e) { if (e.key === 'Escape')"), 'بستن با Esc');
  const meta = fv.slice(fv.indexOf('<span class="fact-section">'), fv.indexOf('<h2 class="fact-q">${B(f.q)}</h2>`}'));
  assert.ok(meta.indexOf('fact-section') < meta.indexOf('fact-meta-tags') && meta.indexOf('badge ${f.level') < meta.indexOf('class="fact-id"'), 'DOM راست‌چین: مبحث ← (سطح ← شناسه)');
  assert.ok(css.includes('.fact-meta .fact-meta-tags { margin-inline-start: auto;') && css.includes('[data-sheet="full"] .sheet-body { max-height: calc(88dvh - 48px); }'), 'گروه برچسب‌ها سمت چپ؛ بدنه بلندتر');
});
await t('V6.4.7.33: پنجره‌ی چکیده‌های مرتبط — بدون خط بالا، فلش نصف، چشم SVG، بی‌اثر شدن مورد باز، حذف صفحه‌ی چکیده', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(!css.includes('.sheet-sec::before'), 'خط بالای «چکیده‌های مرتبط» حذف شد');
  assert.ok(css.includes('.sheet-crumbs { gap: 4px; }') && css.includes('.crumb { padding: 0 2px; }'), 'فاصله‌ی فلش نصف');
  assert.ok(fv.includes('const EYE_SVG') && css.includes('@keyframes sheet-pupil-look') && css.includes('@keyframes sheet-eyelid-blink') && css.includes('justify-content: space-between'), 'چشم SVG و فاصله‌ی برابر');
  assert.ok(fv.includes('if (S.sheets.some(e => e.kind === kind && e.id === id)) return;') && fv.includes('skip?.has(id)') && css.includes('.term-chip.is-current'), 'مورد باز بی‌اثر');
  assert.ok(!fv.includes('detailId') && !fv.includes('data-act="back"') && fv.includes('function showFactInList') && fv.includes('S.pendingOpen'), 'صفحه‌ی چکیده حذف و مسیر به لیست');
  assert.ok(fv.includes('مشاهده کامل چکیده') && !fv.includes('مشاهده کامل فکت'), 'متن دکمه');
});

await t('V6.4.7.34: matchRanges / highlightHtml — بازه‌ها، فاصله‌ی بین کلمات، کلاس span', async () => {
  const { matchRanges, highlightHtml } = await import('../content/search.js');
  assert.deepEqual(matchRanges('Acetylcholine release', 'cholin'), [[6, 12]]);
  assert.deepEqual(matchRanges('ab c', 'ab'), [[0, 2]]);
  assert.deepEqual(matchRanges('لا ا', 'ال'), [], 'انطباق از وسط دو کلمه رد نمی‌شود');
  assert.equal(highlightHtml('استیل کولین آزاد', 'کولین', 'fs-hit'), 'استیل <span class="fs-hit">کولین</span> آزاد');
  assert.equal(highlightHtml('a x', 'x'), 'a <mark>x</mark>', 'بدون کلاس همان <mark> صفحه‌ی اصلی');
  assert.equal(highlightHtml('<b>x</b>', 'b', 'c'), '&lt;<span class="c">b</span>&gt;x&lt;/<span class="c">b</span>&gt;', 'escape');
});

await t('V6.4.7.34 بندهای ۱۱–۱۳: ساختار کد و CSS', async () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  // ۱۱
  assert.ok((css.match(/\.fc-meaning \{[^}]*\}/g) || []).some(r => r.includes('border: 1px solid') && r.includes('border-radius') && r.includes('background: linear-gradient')) && css.includes('.fc-meaning::before') && css.includes('.fc-meaning-def-label { display: inline-block'), 'مستطیل معنی');
  // ۱۲
  assert.ok(css.includes('.flashcard-back .fc-labels') && read('../app.js').includes('class="badge problem"'), 'برچسب مشکل‌دار');
  // ۱۳
  assert.ok(fv.includes("hitHtml(f.q, S.q, 'fq-hit')") && fv.includes('class="fact-row-sub"') && fv.includes("'fs-hit'"), 'خط‌زیر سؤال و خط دوم');
  assert.ok(fv.includes('const HIT_DELAY = 500, HIT_MS = 4000;') && fv.includes('IntersectionObserver') && fv.includes("S.tab === 'list' && S.q"), 'تأخیر ۰٫۵ (از ۶.۵.۴.۵)، ۴ ثانیه، دیده‌شدن');
  assert.ok(fv.includes('function closeFull() { clearHits();'), 'پاک‌سازی با بستن پنجره');
  assert.ok(css.includes('.fact-results .fact-rows { grid-template-columns: minmax(0, 1fr); }') && css.includes('.q-hit.on'), 'CSS');
});

// ---------- V6.5.3: مبحث‌بندی فیزیولوژی ۱ و شمار جلسه‌ها ----------
console.log('v6.5.3 — جلسه‌های ده‌تایی و مبحث واحد');
await t('هر سه درس: سه مبحث؛ جلسه‌ی چکیده = ceil(n÷۱۰)؛ هر چکیده در دقیقاً یک جلسه؛ شماره‌ی جلسه‌ی اصطلاح پیوسته', async () => {
  const path = await import('node:path'); const { pathToFileURL } = await import('node:url'); const { createCatalog } = await import('../content/catalog.js');
  const root = path.resolve('.') + '/';
  const cat = createCatalog({ courses: COURSES, fileExists: async p => fs.existsSync(root + p), importer: p => import(pathToFileURL(root + p).href), fetchJson: async p => JSON.parse(fs.readFileSync(root + p, 'utf8')) });
  const m = await cat.model('physiology'); assert.equal(m.topics.length, 9, 'هر درس سه مبحث (مطابق سه فایل بخش)');
  const seen = new Set();
  for (const tp of m.topics) {
    for (const lv of ['basic', 'challenge']) assert.equal(tp.factSessions[lv].length, Math.ceil(tp.facts.filter(f => f.level === lv).length / 10), tp.name + ' ' + lv);
    assert.equal(tp.termSessions.length, Math.ceil(tp.terms.length / 10), tp.name);
    for (const s of [...tp.factSessionsAll, ...tp.termSessions]) if (s.ids.length > 10) assert.fail('جلسه‌ی بیش از ۱۰');
    for (const s of tp.factSessionsAll) for (const id of s.ids) { const k = tp.subId + id; assert.ok(!seen.has(k), 'تکرار ' + k); seen.add(k); }
  }
  for (const sub of ['physio1', 'physio2', 'physio3']) {
    const nums = m.topics.filter(x => x.subId === sub).flatMap(x => x.termSessions.map(s => s.sessionNum)).sort((a, b) => a - b);
    assert.deepEqual(nums, nums.map((_, i) => i), sub + ': شماره‌ها پیوسته ۰..n-۱ (getNumSessions از مجموع جلسه‌های مبحث‌ها)');
  }
  const nm = sub => m.topics.filter(x => x.subId === sub).map(x => x.name);
  assert.deepEqual(nm('physio1'), ['مقدمات و فیزیولوژی سلول', 'عضله', 'اعصاب']);
  assert.deepEqual(nm('physio2'), ['تنفس', 'قلب و گردش خون', 'کلیه و مایعات']); assert.deepEqual(nm('physio3'), ['گوارش', 'غدد درون‌ریز', 'تولید مثل و شیردهی']);   // ترتیب آسان ← سخت
  // شمار چکیده‌ی هر مبحث = شمار چکیده‌های فایل اصلیِ همان بخش (سرتیتر «پایه ۴۹ + چالشی ۲۶» و …)
  // ترتیب پیش‌فرض: از آسان به سخت
  assert.deepEqual(m.topics.map(x => x.name), ['مقدمات و فیزیولوژی سلول', 'عضله', 'اعصاب', 'تنفس', 'گوارش', 'قلب و گردش خون', 'کلیه و مایعات', 'غدد درون‌ریز', 'تولید مثل و شیردهی']);
  assert.ok(m.topics.every(x => !/^فیزیولوژی /.test(x.name) || x.name === 'مقدمات و فیزیولوژی سلول') && m.topics.slice(1, 3).every(x => !x.name.includes('فیزیولوژی')));
  assert.deepEqual(m.topics.map(x => x.facts.length), [59, 60, 72, 61, 57, 75, 54, 62, 79]);
  // ترتیب فقط نمایش است: شماره‌ی جلسه‌های اصطلاحِ هر زیردرس (سابقه) پیوسته و بدون تغییر
  assert.deepEqual(m.topics.find(x => x.id === 'physio2.s1').termSessions.map(s => s.sessionNum), [...Array(8).keys()]);
});
await t('مهاجرت چینش جلسه‌ها: جلسه‌ی جدیدی که همه‌ی چکیده‌هایش قبلاً مطالعه شده کامل ثبت می‌شود (با زمان مطالعه)؛ تکرارپذیر؛ ناقص نه', async () => {
  const { reconcileOnLayoutChange } = await import('../core/migrate-v7.js');
  const db = mkdb(); const tp = model.topics[0]; const s0 = tp.factSessions.basic[0], s1 = tp.factSessions.basic[1];
  const T = 1700000000000;
  for (const id of s0.ids) await db.studied.put({ key: itemKey('fact', 'physio1', id), kind: 'fact', subId: 'physio1', itemId: id, firstStudiedAt: T, lastStudiedAt: T + 5, days: ['2023-11-14'] });
  for (const id of s1.ids.slice(0, 9)) await db.studied.put({ key: itemKey('fact', 'physio1', id), kind: 'fact', subId: 'physio1', itemId: id, firstStudiedAt: T, lastStudiedAt: T, days: ['2023-11-14'] });
  const r = await reconcileOnLayoutChange(db, [model]); assert.equal(r.sessions, 1);
  const row = await db.sessionStudy.get(sessKey('fact', 'physio1', s0.key)); assert.ok(row); assert.equal(row.completedAt, T + 5);
  assert.ok(!(await db.sessionStudy.get(sessKey('fact', 'physio1', s1.key))), '۹ از ۱۰ = ناقص');
  assert.equal((await reconcileOnLayoutChange(db, [model])).skipped, true, 'بار دوم همان چینش: هیچ');
  assert.equal(await db.sessionStudy.count(), 1);
  assert.equal((await reconcileOnLayoutChange(db, [model], { force: true })).sessions, 0, 'اجبار هم تکراری نمی‌سازد');
});
await t('app.js: شماره‌ی جلسه‌ی اصطلاح از مدل می‌آید، نه ایندکس ÷ ۱۰', () => {
  const a = readApp();
  assert.ok(a.includes('function termSessionNum(') && a.includes('function numTermSessionsOf('));
  assert.ok(!/Math\.floor\(idx \/ SESSION_SIZE\);\s*\n\s*if \(termSession/.test(a));
  assert.ok(a.includes('return numTermSessionsOf(appState.currentSub'));
});

// ---------- V6.5.4 ----------
console.log('v6.5.4 — آخرین کارت اصطلاحات، نوار دونات، کادر پروفایل');
await t('V6.5.4 بند ۱ (بازنگری V6.5.4.9): مستطیل «آماده آزمون» حذف شد؛ با چرخاندن آخرین کارت، کارت می‌ماند و چیزی بالایش نمی‌آید', () => {
  const app = readApp();
  assert.ok(!app.includes('studyCtaWithCard') && !app.includes('renderSessionCompleteCTA'), 'پرچم و تابع مستطیل حذف شدند');
  const fl = app.slice(app.indexOf('async function flipCurrentCard()'), app.indexOf('async function updateFlashcardActions()'));
  assert.ok(fl.includes('newlyCompleted') && !fl.includes('render({ keepScroll: true })'), 'پس از «تازه کامل شد» فقط toast؛ بدون بازرندر');
  const rs = app.slice(app.indexOf('async function renderStudy()'), app.indexOf('function bindFlashcardEvents()'));
  assert.ok(!rs.includes('session-complete-card'), 'صفحه‌ی مطالعه مستطیلی بالای کارت ندارد');
});
await t('V6.5.4 بند ۲: ضخامت نوار سفید داخل دونات نصف شد (۴۰٪ ← ۲۰٪ ضخامت حلقه) در همه‌ی دونات‌ها', () => {
  const c = 2 * Math.PI * ((DONUT_SIZE - DONUT_STROKE) / 2); const W = DONUT_STROKE;
  const bars = [];
  for (const parts of [[{ p: 0.3 }, { p: 0.4, neon: true }], [{ p: 0.5 }, { p: 0.2, neon: true }], [{ p: 0.05 }, { p: 0.02, neon: true }], [{ p: 0.9 }, { p: 0.1, neon: true }]]) bars.push(donut({ parts }));
  bars.push(donut({ p: 0.4, neon: true })); bars.push(donut({ p: 1, neon: true }));
  for (const d of bars) {
    const m = d.match(/<circle class="donut-bar"[^>]*stroke-width="([\d.]+)"/); assert.ok(m, 'نوار هست');
    assert.ok(Math.abs(+m[1] - 0.2 * W) < 0.01, `ضخامت نوار ${m[1]} = ۲۰٪ از ${W}`);
    assert.ok(Math.abs(+m[1] - 0.5 * (0.4 * W)) < 0.01, 'دقیقاً نصفِ ضخامت قبلی');
  }
  assert.ok(c > 0);
  const lq = fs.readFileSync(new URL('../core/liquid.js', import.meta.url), 'utf8');
  assert.match(lq, /export const DONUT_BAR_THICK = 0\.2, DONUT_BAR_INSET = 0\.1;/, 'ثابت‌ها: ضخامت ۰٫۲؛ فاصله‌ی انتها ۰٫۱ بدون تغییر');
  assert.ok(!donut({ p: 0.5 }).includes('donut-bar'), 'دونات ساده هنوز بدون نوار');
});
await t('V6.5.4.9 بند ۶: کادر پروفایل — نوار زرد حذف شد، نوار آبی (۲px + ۲٫۸px = ۴٫۸px، سایه‌ی درونی) جایش را گرفت، رنگ آرام می‌چرخد و هاله‌ی زرد هم‌زمان می‌آید و می‌رود', () => {
  const css = fs.readFileSync(new URL('../styles/legacy/theme-v64.css', import.meta.url), 'utf8');
  const base = css.match(/\.hero-profile \{[^}]*\}/)[0];
  assert.ok(base.includes('border: 1px solid rgba(190,200,255,.3)') && base.includes('background: rgba(14,12,40,.55)') && base.includes('padding: 5px 7.7px 5px 20.9px'), 'قاعده‌ی پایه بدون تغییر');
  const blk = css.slice(css.indexOf('V6.5.4.9 (۶ دسامبر ۲۰۲۶) بند ۶'));
  const ov = blk.match(/\.hero-profile \{[^}]*\}/)[0];
  assert.ok(Math.abs(4 * 0.7 - 2.8) < 1e-9 && Math.abs(2 + 2.8 - 4.8) < 1e-9, 'ضخامت = ۲ + (۴ × ۰٫۷) = ۴٫۸');
  assert.ok(ov.includes('border: 0;') && ov.includes('padding: 6px 8.7px 6px 21.9px'), 'border صفر و پدینگ = پدینگ قبلی + ۲px (اندازه‌ی مستطیل ثابت)');
  assert.ok(Math.abs((4 + 2) - 6) < 1e-9 && Math.abs((6.7 + 2) - 8.7) < 1e-9 && Math.abs((19.9 + 2) - 21.9) < 1e-9, 'جمع‌ها درست');
  const kf = blk.match(/@keyframes heroBlueBlink \{[\s\S]*?\n\}/)[0];
  const frames = [...kf.matchAll(/(\d+%(?:, \d+%)?)\s*\{([^}]*)\}/g)];
  assert.equal(frames.length, 3, 'سه کلید');
  const cols = frames.map(f => f[2].match(/box-shadow: inset 0 0 0 4\.8px (#[0-9a-f]{6})/)[1]);
  assert.equal(new Set(cols).size, 3, 'رنگ نوار آبی بین سه آبیِ مختلف می‌چرخد');
  for (const c of cols) { const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16); assert.ok(b >= 0xf0 && b > r && b > g - 0x30, `${c} آبی/آبی‌بنفش است`); }
  const n = x => (x.match(/rgba\(/g) || []).length;
  assert.ok(frames.every(f => n(f[2]) === 2 && !/box-shadow: [^;]*, 0 0 0 \d/.test(f[2]) && /rgba\(255, (1[5-9]\d|2[01]\d)/.test(f[2])), 'در هر کلید دو لایه هاله‌ی زردِ محو (بدون حلقه‌ی بی‌محو)');
  const alpha = f => +f[2].match(/rgba\(255, \d+, \d+, ([\d.]+)\)/)[1];
  assert.ok(alpha(frames[1]) > alpha(frames[0]) && alpha(frames[1]) > alpha(frames[2]), 'هاله‌ی زرد با تغییر رنگ می‌آید و می‌رود (کم ← زیاد ← کم)');
  assert.ok(ov.includes('animation: heroBlueBlink 5.2s ease-in-out infinite'), 'چرخش رنگ آرام');
  assert.ok(!css.includes('heroSunPulse'), 'انیمیشن نوار زرد قبلی حذف شد');
  assert.ok(/@media \(prefers-reduced-motion: reduce\) \{ \.hero-profile \{ animation: none; box-shadow: inset 0 0 0 4\.8px #4f8bff,/.test(blk) && /\[data-motion="reduce"\] \.hero-profile \{ animation: none; box-shadow: inset 0 0 0 4\.8px #4f8bff,/.test(blk), 'حرکت کاهش‌یافته: آبی ثابت و هاله‌ی ثابت');
  assert.ok(blk.includes('.hero-profile:focus-visible { outline-offset: 4px; }'), 'حلقه‌ی فوکوس');
});
await t('V6.5.4.9 بند ۵: متن ترجمه‌ی فارسیِ بالای پشت فلش‌کارت (.term-fa) ۳۵٪ بزرگ‌تر (فقط همین متن)', () => {
  const css = fs.readFileSync(new URL('../styles/legacy/theme-v64.css', import.meta.url), 'utf8');
  assert.ok(css.includes(':root { --k-term-fa: 1.35; }'), 'ضریب ۱٫۳۵ = ۱۰۰٪ + ۳۵٪');
  const blk = css.slice(css.indexOf('V6.5.4.9 بند ۵'));
  assert.ok(blk.includes('.flashcard > .flashcard-back .term-fa { font-size: calc(clamp(22px, 3.8vw, 31px) * var(--k-card) * var(--k-ans) * var(--k-term-fa)); }'), 'همان فرمول قبلی (قاعده‌ی V6.4.7.x) × ۱٫۳۵');
  assert.equal((css.match(/var\(--k-term-fa\)/g) || []).length, 1, 'فقط در همین یک قاعده استفاده شده');
  assert.ok(/\.flashcard > \.flashcard-back \.term-fa \{ font-size: calc\(clamp\(22px, 3\.8vw, 31px\) \* var\(--k-card\) \* var\(--k-ans\)\); \}/.test(css), 'قاعده‌ی قبلی دست‌نخورده (ضریب جدا لایه می‌شود)');
});

console.log('v6.5.4.1 — هدف‌گذاری، جلسه‌های زرد، مسیر پنجره، «چکیده»');
await t('V6.5.4.1: هدف‌گذاری و مسیر و نام «چکیده» در کد', () => {
  const css = read('../styles/legacy/theme-v64.css'), st = read('../ui/stats.js'), fv = read('../features/facts-view.js');
  assert.ok(st.includes('const SAVED_MS = 3000;') && st.includes('placeholder="تعداد"') && !st.includes('placeholder="عدد"'), 'تعداد؛ V6.5.4.12: مستطیل «هدف ذخیره شد» ۳ ثانیه');
  assert.ok(css.includes('padding: 1.2px 4px;') && css.includes('font-size: 28.8px') && css.includes('flex-direction: row'), 'پدینگ و اندازه‌ها');
  assert.ok(css.includes('.crumb-sep { width: auto; padding: 0 6px; }') && css.includes('row-gap: 3px'), 'فاصله‌ی فلش و دو خط');
  assert.ok(!/(?<![\u0600-\u06FF])فکت/.test(fv + st + read('../app.js')), 'بدون «فکت» در متن برنامه');
});

// ---------- V6.5.4.4 ----------
console.log('v6.5.4.4 — چیپ اصطلاح ← پنجره‌ی لیست، چشم‌های عمودی، جای «مشکل‌دار»');
await t('V6.5.4.4 بند ۸: چیپ اصطلاحِ پنجره‌ی چکیده همان goTerm (پنجره‌ی لیست) را باز می‌کند، نه پنجره‌ی مسیر', () => {
  const fv = read('../features/facts-view.js');
  const a = fv.indexOf('function paintSheet()'), blk = fv.slice(a, fv.indexOf('// ---------- گزارش خطا', a));
  // V6.5.4.15 (بند ۱۱): چیپ حالا کارت اصطلاح را داخل همین پنجره باز می‌کند (termcard)؛ goTerm فقط وقتی ctx.termCardHtml نیست (یا از «مشاهده کامل اصطلاح») می‌آید
  assert.ok(/const ch = t\.closest\('\[data-act="term"\]'\); if \(ch\) return typeof termCardHtml === 'function' \? openSheet\('termcard', ch\.dataset\.term\) : goTerm\(ch\.dataset\.term\);/.test(blk), 'چیپ ← termcard (یا goTerm بدون ctx)');
  assert.ok(!/if \(ch\) return openSheet\('term'/.test(blk), 'دیگر openSheet(term) نیست');
  // V6.5.4.18 (بند ۵): فقط اصطلاحی که از آن به این چکیده رسیده‌ایم (در مسیر پنجره) بی‌اثر است؛ بقیه‌ی چیپ‌ها مثل قبل کار می‌کنند
  assert.ok(fv.includes('${chips(f)}') && fv.includes("chips(f, new Set(S.sheets.filter(x => x.kind === 'term' || x.kind === 'termcard').map(x => x.id)))"), 'فقط اصطلاحِ مسیر در پنجره‌ی چکیده is-current است');
});
await t('V6.5.4.4 بند ۹: چشم‌ها عمودی (۱۶×۲۴)، با فاصله‌ی ۶px از متن و وسط‌چین', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  assert.match(fv, /const EYE_SVG = '<svg class="eye-svg" viewBox="0 0 16 24"/);
  const m = fv.match(/class="eye-ball" cx="8" cy="12" rx="([\d.]+)" ry="([\d.]+)"/); assert.ok(m && +m[2] > +m[1] * 1.4, 'بیضی عمودی');
  const blk = css.slice(css.indexOf('V6.5.4.4 — «مشاهده کامل چکیده»'));
  assert.match(blk, /\.sheet-actions-full \.sheet-full-btn \{ justify-content: center; gap: 6px; \}/);
  assert.match(blk, /\.sheet-full-btn \.sheet-full-txt \{ flex: 0 1 auto; \}/);
  assert.match(blk, /@keyframes sheet-pupil-look-v/); assert.ok(css.includes('data-motion="reduce"] .eye-pupil'));
});
await t('V6.5.4.4 بند ۱۰: «مشکل‌دار» سمت راستِ برچسب نوع (ترتیب DOM در ردیف ltr: نوع ← مشکل‌دار)', () => {
  const view = read('../app.js');
  const i = view.indexOf('<span class="fc-labels" dir="ltr">'), seg = view.slice(i, view.indexOf('${fcToolsHtml(term, s)}', i));
  assert.ok(seg.indexOf('badge ${term.type}') > 0 && seg.indexOf('badge ${term.type}') < seg.indexOf('badge problem'), 'نوع قبل از مشکل‌دار');
});

// ---------- V6.5.4.5 ----------
console.log('v6.5.4.5 — جستجوی چکیده فقط واژه/معنی اصطلاح، Back پنجره، خطِ دست‌نویس');
await t('V6.5.4.5 بند ۱۱: از اصطلاحِ وصل‌شده فقط en و fa در جستجوی لیست می‌آید (haystack و خط دوم)', () => {
  const fv = read('../features/facts-view.js');
  assert.ok(fv.includes('parts.push(t.en, t.fa)'), 'haystack فقط en/fa');
  assert.ok(!fv.includes('parts.push(collectStrings(t))'), 'کل اصطلاح دیگر وارد haystack نمی‌شود');
  assert.ok(fv.includes('const termStrings = t => [t.en, t.fa]'), 'خط دوم فقط en/fa');
  assert.ok(!fv.includes('termStrCache'), 'کش کل‌رشته‌های اصطلاح حذف شد');
});
await t('V6.5.4.5 بند ۱۲: Back پنجره‌ی باز را می‌بندد — ماژول ui/overlay-back.js وصل و در پیش‌کش است', () => {
  const ob = read('../ui/overlay-back.js'), app = read('../app.js'), sw = read('../sw.js');
  assert.ok(ob.includes("OVERLAY_SELECTOR = '.sheet-overlay'") && ob.includes('pushState') && ob.includes("addEventListener('popstate'") && ob.includes('MutationObserver'), 'ساختار ماژول');
  assert.ok(ob.includes("key: 'Escape'") && ob.includes('win.location.hash === pushHash'), 'بستن با Esc؛ بدون برگشت اگر همزمان صفحه عوض شده');
  assert.ok(app.includes("import { initOverlayBack } from './ui/overlay-back.js'") && app.includes('initOverlayBack();'), 'app.js آن را راه می‌اندازد');
  assert.ok(sw.includes('./ui/overlay-back.js'), 'در پیش‌کش');
});
await t('V6.5.4.5 بند ۱۳: تأخیر ۰٫۵، خطِ دست‌نویس قبل از هایلایت، چیپِ اصطلاح با معنی فارسی', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(fv.includes('const HIT_DELAY = 500, HIT_MS = 4000;'), 'تأخیر ۰٫۵');
  assert.ok(fv.includes('function drawPen(') && fv.includes('function penPath(') && fv.includes("path.style.transition = `stroke-dashoffset"), 'رسم خط با stroke-dashoffset');
  assert.ok(/const ms = drawPen\(m,[^\n]*\n(?:[^\n]*no-pen[^\n]*\n)?\s*later\(\(\) => \{ m\.classList\.add\('on'\)/.test(fv), 'اول خط، بعد on (هایلایت)');
  assert.ok(fv.includes("matchRanges(t.fa, q).length) wrapRanges(n, [[0, n.nodeValue.length]], marks)"), 'چیپ: معنی فارسی جور ← کل واژه‌ی انگلیسی');
  assert.ok(css.includes('.q-hit .q-pen path') && css.includes('stroke: #f5b700') && css.includes('.q-hit.pen-off .q-pen'), 'CSS خط');
  assert.ok(css.includes('prefers-reduced-motion: reduce) { .q-hit .q-pen { display: none; }'), 'کاهش حرکت');
});


// ---------- V6.5.4.6 ----------
console.log('v6.5.4.6 — بازچینی منوی همبرگری (بند ۱۴)');
await t('V6.5.4.6 بند ۱۴: «آزمون‌ها» فقط گیت۱/۲/۳ و دوطرفه؛ «داستان‌ها» تکی بین آزمون‌ها و مدیریت؛ چکیده‌ها و مطالعه کارتی از منو حذف', () => {
  const a = read('../app.js'); const d = a.slice(a.indexOf('function renderDrawer()'), a.indexOf('function renderTopbar()'));
  assert.ok(!d.includes('مطالعه و مرور'), 'نام قدیمی بخش نمانده');
  const lesson = d.slice(d.indexOf('const navContent = isInLesson'), d.indexOf('data-acc="stats"'));
  const accStart = lesson.indexOf('data-acc="study"'), accEnd = lesson.indexOf('</div>\n    </div>', accStart);
  const acc = lesson.slice(accStart, accEnd);
  assert.ok(acc.includes("accHeader('study', 'bookOpen', 'آزمون‌ها')"));
  const links = [...acc.matchAll(/link\('(\w+)'/g)].map(m => m[1]);
  assert.deepEqual(links, ['gate1', 'gate2', 'gate3', 'bidirectional'], 'فقط چهار آزمون در بخش آزمون‌ها');
  assert.ok(!lesson.includes("link('facts'") && !lesson.includes("link('study'"), 'چکیده‌ها و مطالعه کارتی در منو نیستند');
  const iAcc = lesson.indexOf('data-acc="study"'), iSt = lesson.indexOf("link('stories'"), iMan = lesson.indexOf('data-acc="manage"');
  assert.ok(iAcc < iSt && iSt < iMan, 'داستان‌ها بین آزمون‌ها و مدیریت است');
  assert.ok(!acc.includes("link('stories'"), 'داستان‌ها داخل آزمون‌ها نیست');
  assert.equal((lesson.match(/link\('stories'/g) || []).length, 1);
  assert.match(lesson, /factsOnly \? '' : `<div class="accordion open" data-acc="study">/, 'درس فقط‌چکیده آزمون/داستان ندارد');
});

// ---------- V6.5.4.7 ----------
console.log('v6.5.4.7 — جهت فلش‌ها (بند ۱۱)');
{
  const { wasRevised } = await import('../core/fact-srs.js');
  const { normalizeFact } = await import('../content/lesson-json.js');
  const lessonFactFiles = fs.readdirSync(new URL('../data/lessons', import.meta.url)).flatMap(l => {
    const d = new URL(`../data/lessons/${l}/facts/`, import.meta.url);
    return fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => ({ l, f, doc: JSON.parse(fs.readFileSync(new URL(f, d), 'utf8')) })) : [];
  });
  const allFacts = [...PHYSIO1_FACTS.facts.map(f => ({ src: 'physio1', f })), ...lessonFactFiles.flatMap(x => x.doc.facts.map(f => ({ src: x.l + '/' + x.f, f })))];
  const FIELDS = ['q', 'a', 'anchor'], LISTS = ['contrast', 'similar', 'children', 'clinical', 'exception'];
  const texts = ({ f }) => [...FIELDS.map(k => f[k] || ''), ...LISTS.flatMap(k => f[k] || [])];

  await t('V6.5.4.7 بند ۱۱: هیچ «→»یی در متن چکیده‌ها نمانده (صفحه راست‌به‌چپ است: فلش باید «←» باشد)', () => {
    const bad = allFacts.filter(x => texts(x).some(s => s.includes('→'))).map(x => x.src + ':' + x.f.id);
    assert.deepEqual(bad.slice(0, 5), [], 'چکیده‌های دارای → : ' + bad.length);
    const left = allFacts.reduce((n, x) => n + texts(x).join('').split('←').length - 1, 0);
    assert.ok(left >= 570, 'همه‌ی فلش‌ها «←» شده‌اند (تعداد: ' + left + ')');
  });
  await t('V6.5.4.7 بند ۱۱: منبع md هم «→» ندارد (تا بازسازی دوباره برنمی‌گردد)', () => {
    for (const f of fs.readdirSync(new URL('../docs/history/physio1-md/', import.meta.url)).filter(f => f.endsWith('.md')))
      assert.ok(!read('../docs/history/physio1-md/' + f).includes('→'), f);
  });
  await t('V6.5.4.7 بند ۱۱: «↔» و «↑ ↓» دست‌نخورده؛ فقط جهتِ افقی عوض شد', () => {
    const joined = allFacts.flatMap(texts).join('\n');
    assert.ok(joined.includes('↔'), '↔ ماند'); assert.ok(/[↑↓]/.test(joined), '↑↓ ماند');
  });
  await t('V6.5.4.7 اصلاح ظاهری: rev هیچ چکیده‌ی فیزیولوژی ۱ بالا نرفته و lock با خروجی یکی است', () => {
    const lock = JSON.parse(read('../content-lock.json')).courses.physio1.facts;
    for (const f of PHYSIO1_FACTS.facts) {
      assert.equal(lock[f.id].rev, f.rev, f.id + ' rev'); assert.equal(lock[f.id].hash, f.contentHash, f.id + ' hash');
      assert.ok(Number.isInteger(f.rev) && f.rev >= 1, f.id + ' rev');   // rev بعضی چکیده‌ها از ویرایش‌های واقعیِ قبلی ۲ است؛ اصلاح فلش آن را بالا نبرد (در گزارش مقایسه با نسخه‌ی قبل صفر تغییر)
      assert.deepEqual(lock[f.id].aliases || [], f.hashAliases || [], f.id + ' aliases');
    }
    assert.ok(PHYSIO1_FACTS.facts.filter(f => f.hashAliases?.length).length >= 50, 'چکیده‌های دارای فلش هشِ قدیمی را نگه داشته‌اند');
  });
  await t('V6.5.4.7 wasRevised: مرورِ پیش از اصلاح فلش «اصلاح شد» نمی‌خورد؛ ویرایش واقعی می‌خورد', () => {
    const f = PHYSIO1_FACTS.facts.find(x => x.hashAliases?.length);
    assert.equal(wasRevised({ seenContentHash: f.hashAliases[0] }, f), false, 'هش قدیمی = اصلاح ظاهری');
    assert.equal(wasRevised({ seenContentHash: f.contentHash }, f), false, 'هش فعلی');
    assert.equal(wasRevised({ seenContentHash: 'deadbeef' }, f), true, 'هش ناشناس = اصلاح واقعی');
    assert.equal(wasRevised({}, f), false, 'هنوز مرور نشده');
    const g = PHYSIO1_FACTS.facts.find(x => !x.hashAliases?.length);
    assert.equal(wasRevised({ seenContentHash: 'deadbeef' }, g), true, 'بدون نام مستعار مثل قبل');
  });
  await t('V6.5.4.7 درس JSON: hashAliases از فایل خوانده می‌شود، فرمتش هش ۸رقمی است و با هش فعلی فرق دارد', () => {
    const withAlias = lessonFactFiles.flatMap(x => x.doc.facts.map(f => ({ x, f }))).filter(o => o.f.hashAliases);
    assert.ok(withAlias.length >= 200, 'تعداد چکیده‌های دارای نام مستعار: ' + withAlias.length);
    for (const { x, f } of withAlias) {
      const n = normalizeFact(f, { name: x.doc.topic?.name ?? '' }, 1);
      assert.deepEqual(n.hashAliases, f.hashAliases);
      assert.ok(f.hashAliases.every(h => /^[0-9a-f]{8}$/.test(h) && h !== n.contentHash), f.id);
      assert.equal(wasRevised({ seenContentHash: f.hashAliases[0] }, n), false, f.id);
    }
    assert.equal(normalizeFact({ id: 'X-1', q: 'q', a: 'a' }, { name: 't' }, 1).hashAliases, undefined, 'بدون فیلد، بدون خروجی');
  });
  await t('V6.5.4.7 بند ۱۱: فلش‌های متنیِ رابط — «→ بازگشت»، «→ قبلی، ← بعدی»، کلیدها هم‌جهت دکمه‌ها (راست = قبلی)', () => {
    const a = read('../app.js');
    assert.ok(a.includes('href="#/settings">→ بازگشت به تنظیمات</a>'), 'بازگشت در راست‌به‌چپ به راست است');
    assert.ok(a.includes('→ قبلی، ← بعدی'), 'متن راهنمای کلیدها');
    assert.ok(!a.includes('← قبلی، → بعدی'));
    const k = a.slice(a.indexOf('GLOBAL KEYBOARD SHORTCUTS'));
    assert.match(k, /e\.key === 'ArrowRight'\) \{[^}]*prevCard\(\)/, 'ArrowRight = قبلی (دکمه‌ی قبلی سمت راست)');
    assert.match(k, /e\.key === 'ArrowLeft'\) \{[^}]*nextCard\(\)/, 'ArrowLeft = بعدی (دکمه‌ی بعدی سمت چپ)');
  });
  await t('V6.5.4.7 نگهبان: شورون‌های SVG که از قبل راست‌به‌چپ‌درست بودند برعکس نشده‌اند', () => {
    const s = read('../ui/svg-icons.js');
    assert.ok(s.includes('chevronLeft: `<polyline points="15 18 9 12 15 6"/>`'), 'chevronLeft ‹ (نوک به چپ)');
    assert.ok(s.includes('chevronRight: `<polyline points="9 18 15 12 9 6"/>`'), 'chevronRight › (نوک به راست)');
    const a = read('../app.js');
    assert.ok(a.includes("بعدی ${ic('chevronLeft', 16)}") && a.includes("${ic('chevronRight', 16)} قبلی"), 'بعدی ← چپ، قبلی ← راست');
    assert.ok(read('../ui/shared.js').includes('points="15 18 9 12 15 6"'), 'CRUMB_ARROW نوک به چپ');
  });
  await t('V6.5.4.8: فلش‌کارت بدون ترجمه‌ی تکراری/خط‌چین، چکِ toast اول متن، «جلسه کامل شد» ۳۰٪ بزرگ‌تر', () => {
    const a = read('../app.js'), css = read('../styles/legacy/theme-v64.css');
    const i = a.indexOf('function termMeaningHtml');
    const fn = a.slice(i, i + 2200);
    assert.match(fn, /skipMainWhenDef/); assert.match(fn, /hideMain = !!opts\.skipMainWhenDef && showDef/); assert.match(fn, /fc-meaning-nomain/);
    assert.ok(a.includes('termMeaningHtml(term, termMap, { skipMainWhenDef: true })'), 'فقط فلش‌کارت');
    assert.ok(a.includes('termMeaningHtml(t, termMap, opts.full ? { skipMainWhenDef: true } : {})'), 'کارت بازشده‌ی لیست (V6.5.4.14: ترجمه‌ی تکراری بالای تعریف هم حذف)');
    assert.match(css, /\.fc-meaning\.fc-meaning-nomain > \.fc-meaning-def:first-child \{[^}]*border-top: 0/);
    const ti = a.indexOf('function toast('); const tf = a.slice(ti, ti + 900);
    assert.match(tf, /el\.dir = 'rtl'/); assert.match(tf, /\[✔✓\]/); assert.ok(tf.includes('${tickAtEnd[2]} ${tickAtEnd[1]}'), 'چک می‌آید اول متن');
    assert.match(css, /\.session-complete-card h3 \{ font-size: 28\.6px; \}/);
  });
}

// ============ V6.5.4.10 — بخش آزمون‌ها ============
await t('V6.5.4.10: آزمون‌ها — «رد کردن» حذف، «قبلی»/«بعدی» + «بررسی پاسخ»، سبز/قرمز خونی با آیکون متحرک', () => {
  const a = read('../app.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(!a.includes('quizSkip') && !a.includes('quizSubmit'), 'رد کردن و دکمه‌ی قدیمی بررسی نمانده');
  assert.ok(a.includes('id="quizCheck"') && a.includes('id="quizNext"') && a.includes('بررسی پاسخ'), 'دو مستطیل');
  const qi = a.indexOf('async function renderQuizQuestion'); const qf = a.slice(qi, qi + 6000);
  assert.equal((qf.match(/\$\{quizNav\}/g) || []).length, 4, 'هر چهار حالت (گیت ۱/۲/۳/دوطرفه) همان دو مستطیل را دارند');
  assert.equal((qf.match(/\$\{answerSlot\}/g) || []).length, 3, 'سه حالت تایپی کادر بررسی دارند');
  assert.ok(a.includes('id="quizPrev"'), '«قبلی»');
  assert.match(css, /\.quiz-view \.quiz-nav \{[^}]*grid-template-columns: 1fr 1fr/);
  assert.match(css, /\.quiz-check\[data-state="correct"\][^{]*\{[^}]*#139a58/); assert.match(css, /\.quiz-check\[data-state="wrong"\][^{]*\{[^}]*#7d0c16/);
  assert.ok(a.includes('QUIZ_TICK_SVG') && a.includes('QUIZ_CROSS_SVG') && /qcDraw/.test(css), 'تیک/ضربدر اختصاصی متحرک');
  assert.match(css, /\.quiz-next\.arrive \{ animation: qnArrive/);
  assert.match(a, /if \(e\.key === 'Enter' && appState\.session\)[\s\S]*nextBtn && appState\.answerUi/);
});
await t('V6.5.4.10: ثانیه‌شمار با پاسخ می‌ایستد، با «بعدی» ادامه می‌دهد و در مدت جلسه حساب نمی‌شود', () => {
  const a = read('../app.js');
  assert.match(a, /async function recordAnswer[\s\S]{0,260}pauseQuizClock\(\)/);
  assert.match(a, /async function showQuestion\(index\) \{[\s\S]{0,200}await resumeQuizClock\(\)/);
  assert.match(a, /el\.textContent = fmtTime\(quizElapsed\(appState\.session\)\)/);
  assert.match(a, /async function finalizeSession[\s\S]{0,200}await resumeQuizClock\(\)/);
  assert.ok(a.includes('endTime - s.startTime - (s.pausedMs || 0)'));
});
await t('V6.5.4.10: رفتن به سؤال بعد صفحه را بالا نمی‌پراند (keepScroll) و منوی پایین در آزمون‌ها هم می‌آید', () => {
  const a = read('../app.js');
  const ai = a.indexOf('async function advanceQuiz'); const af = a.slice(ai, ai + 900);
  const si = a.indexOf('async function showQuestion'); const sf = a.slice(si, si + 1200);
  assert.ok(sf.includes("render({ keepScroll: true })"), 'سؤال بعد/قبل');
  assert.match(af, /render\(\);\s*\}/, 'خلاصه‌ی پایان از بالا شروع می‌شود');
  const bi = a.indexOf('function renderBottomNav'); const bf = a.slice(bi, bi + 500);
  assert.ok(!bf.includes('isQuiz') && bf.includes('appState.focusMode'), 'فقط حالت تمرکز منو را پنهان می‌کند');
});

// ============ V6.5.4.11 — صفحه‌ی شروع آزمون‌ها ============
await t('V6.5.4.11: عنوان نوار بالای هر چهار آزمون «آزمون‌ها» است، نه نام نوع آزمون', () => {
  const a = read('../app.js');
  const ti = a.indexOf('function renderTopbar'); const tf = a.slice(ti, ti + 900);
  for (const g of ['gate1', 'gate2', 'gate3', 'bidirectional']) assert.ok(tf.includes(g + ": 'آزمون‌ها'"), g);
  assert.ok(!/gate1: 'گیت ۱'/.test(tf) && !/bidirectional: 'دوطرفه'/.test(tf), 'نام قدیمی نمانده');
});
await t('V6.5.4.11: صفحه‌ی شروع — فقط نام آزمون (بزرگ)، بدون زیرعنوان/برچسب/«انصراف»؛ «شروع آزمون» پایین-چپ', () => {
  const a = read('../app.js'), css = read('../styles/legacy/theme-v64.css');
  const si = a.indexOf('async function renderStartDialog'); const sf = a.slice(si, a.indexOf('function qzSetSlot'));
  assert.ok(!sf.includes('modal-sub') && !sf.includes('جلسه مورد نظر</label>') && !sf.includes('cancelQuiz') && !sf.includes('انصراف'), 'زیرعنوان، برچسب و انصراف حذف شد');
  assert.ok(!sf.includes('شروع آزمون —') && sf.includes('QZ_MODE_LABEL[mode]'), 'فقط نام آزمون');
  assert.ok(!a.includes('cancelQuiz') && !a.includes('quizSessionSelect'), 'نه انصراف نه select قدیمی');
  assert.match(css, /\.quiz-view > \.modal-title\.qz-title \{ font-size: 42px/);        // دو برابر ۲۱px
  assert.match(css, /\.qz-actions \{[^}]*justify-content: flex-end/);                  // راست‌به‌چپ: چپ
});
await t('V6.5.4.11: سه Dropdown اختصاصی زنجیره‌ای — متن‌ها، فقط نام مبحث، «جلسه n»، ظهور مرحله‌ای', () => {
  const a = read('../app.js');
  for (const ph of ['درس مورد نظر را انتخاب کنید', 'مبحث مورد نظر را انتخاب کنید']) assert.ok(a.includes(ph), ph);
  assert.ok(a.includes("label: `جلسه ${i + 1}`"), 'گزینه‌ی جلسه «جلسه n»');
  assert.match(a, /quizTopicOptions = courseId => quizTopicsOf\(courseId\)\.map\(t => \(\{ value: t\.id, label: t\.name \}\)\)/);
  assert.match(a, /onDropdownChange\('qzCourse'[\s\S]*onDropdownChange\('qzTopic'[\s\S]*onDropdownChange\('qzSession'/);
  assert.match(a, /<div class="qz-rest\$\{restOpen \? ' is-open' : ''\}" id="qzRest"\$\{restOpen \? '' : ' hidden'\}>/, 'حالت اجرا و شروع تا انتخاب جلسه پنهان');
  assert.ok(a.includes("appState.quizPick.view !== route.view) appState.quizPick = null"), 'با رفتن به صفحه‌ی دیگر انتخاب پاک می‌شود');
});
await t('V6.5.4.11: ظاهر اختصاصی — انیمیشن ورود/لیست/گزینه، پس‌زمینه‌ی زنده، حرکت کاهش‌یافته، حالت روز', () => {
  const css = read('../styles/legacy/theme-v64.css'), light = read('../styles/legacy/theme-v646-light.css');
  for (const k of ['qzCardIn', 'qzFieldIn', 'qzList', 'qzOpt', 'qzFloat', 'qzShine']) assert.ok(css.includes('@keyframes ' + k), k);
  assert.ok(css.includes('prefers-reduced-motion') && css.includes('[data-motion="reduce"] .qz-view'));
  assert.ok(light.includes(':root[data-theme="light"] .qz-field .vdd-btn'));
});
await t('V6.5.4.11: عوض‌کردن درس/مبحث مرحله‌های پایین‌تر را پاک می‌کند و بخش حالت اجرا را می‌بندد (منطق انتخاب زنجیره‌ای)', async () => {
  fakeDexie();
  const { createQuiz } = await import('../features/quiz.js');
  const { bindDropdowns } = await import('../ui/shared.js');
  const session = n => ({ sessionNum: n });
  const appState = { view: 'gate1', quizPick: null, models: ['a', 'b'].map(c => ({ courseId: c, course: { name: c }, topics: [{ id: c + '1', name: c, subId: c + '-sub', termSessions: [session(4), session(5)] }] })) };
  const nodes = {}; const $ = q => (nodes[q] ??= el());
  const loaded = [], listeners = {};
  const dd = id => ({ dataset: { vdd: id }, classList: el().classList, querySelector: () => el(), closest: () => null });
  const document = { addEventListener: (type, fn) => { listeners[type] = fn; }, querySelector: () => null, querySelectorAll: () => [] };
  await withGlobals({ document, requestAnimationFrame: f => f() }, async () => {
    createQuiz({ $, appState, ic: () => '', esc: String, loadLesson: async id => loaded.push(id), getSessionProgress: async () => ({ viewed: false }), termsOfSession: () => [1] });
    bindDropdowns();
    const choose = async (id, value) => {
      const d = dd(id), opt = { dataset: { value }, closest: q => (q === '.vdd-opt' ? opt : q === '.vdd' ? d : null) };
      listeners.click({ target: opt }); await new Promise(r => setImmediate(r));
    };
    await choose('qzCourse', 'a'); await choose('qzTopic', 'a1'); await choose('qzSession', '1');
    assert.deepEqual(loaded, ['a-sub'], 'مبحث: زیردرس بارگذاری می‌شود');
    assert.equal(appState.quizSessionValue, 5, 'شماره‌ی سراسری جلسه'); assert.equal($('#qzRest').hidden, false);
    await choose('qzTopic', 'a1');
    assert.equal(appState.quizPick.local, null, 'مبحث: جلسه پاک'); assert.equal($('#qzRest').hidden, true); assert.equal($('#startQuiz').disabled, true);
    await choose('qzSession', '0'); await choose('qzCourse', 'b');
    assert.deepEqual(appState.quizPick, { view: 'gate1', courseId: 'b', topicId: null, local: null }, 'درس: مبحث و جلسه پاک');
    assert.equal($('#qzRest').hidden, true); assert.equal($('#qzSlotSession').innerHTML, '');
  });
});

// ============ V6.5.4.17 — حلقه‌ی جلسه‌ها (بند ۳) و کادر پروفایل (بند ۱) ============
await t('V6.5.4.17 بند ۳: ringSvg دیگر نوار match نمی‌سازد؛ حلقه‌ی کامل (پس‌زمینه + قوس) هم‌ضخامت می‌ماند', async () => {
  const { ringSvg } = await import('../ui/shared.js');
  const svg = ringSvg([{ color: 'red', filled: true }]);
  assert.ok(!svg.includes('ring-match'), 'بدون نوار');
  assert.equal((svg.match(/<circle /g) || []).length, 2, 'فقط حلقه‌ی پس‌زمینه + قوس مطالعه');
  assert.equal((svg.match(/stroke-width="6"/g) || []).length, 2, 'ضخامت هر دو ۶ (تغییر نمی‌کند)');
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes('.fact-sessions .session-circle.has-match .session-ring circle { stroke: var(--sm-yellow); }'), 'کل حلقه‌ی مطابق زرد می‌شود');
  assert.ok(!/has-match[^{]*\{[^}]*stroke-width/.test(css), 'ضخامت قوس با has-match تغییر نمی‌کند');
});
await t('V6.5.4.17 بند ۱: کادر پروفایل — ×۱٫۱۵، گردی آیکون ×۰٫۹۵، نوار آبی ۶۰٪ نازک‌تر با اوجِ ۴٫۸px در نوار روشن، رنگ روشن زردتر', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.17 (۶ دسامبر ۲۰۲۶) — دو اصلاح'));
  assert.ok(blk.includes('--k-prof: 1.15') && blk.includes('--prof-bar: 1.92px') && blk.includes('--prof-bar-max: 4.8px'), 'متغیرها');
  assert.ok(Math.abs(4.8 * 0.4 - 1.92) < 1e-9, '۶۰٪ کمتر از ۴٫۸ = ۱٫۹۲');
  assert.ok(blk.includes('gap: calc(4px * var(--k-prof))') && blk.includes('padding: calc(6px * var(--k-prof)) calc(8.7px * var(--k-prof)) calc(6px * var(--k-prof)) calc(21.9px * var(--k-prof))'), 'پدینگ و فاصله ×۱٫۱۵');
  assert.ok(blk.includes('.hero-profile .hero-avatar { width: calc(38px * var(--k-prof) * .95); height: calc(38px * var(--k-prof) * .95); margin: calc(38px * var(--k-prof) * .025);'), 'فقط گردی ×۰٫۹۵ (۴۱٫۵۱۵px)، جعبه ۴۳٫۷px');
  assert.ok(Math.abs(38 * 1.15 * 0.95 - 41.515) < 1e-9 && Math.abs(38 * 1.15 * 0.025 * 2 + 41.515 - 43.7) < 1e-9, 'حساب گردی و جعبه');
  assert.ok(blk.includes('.hero-profile .hero-avatar-ic { width: calc(22px * var(--k-prof)); height: calc(22px * var(--k-prof)); }') && blk.includes('.hero-profile .hero-name { font-size: calc(14px * var(--k-prof)); }'), 'آدمک و نام ×۱٫۱۵');
  const kf = blk.match(/@keyframes heroBlueBlink \{[\s\S]*?\n\}/)[0];
  const fr = [...kf.matchAll(/(\d+%(?:, \d+%)?)\s*\{([^}]*)\}/g)];
  assert.equal(fr.length, 3, 'سه کلید با همان زمان‌بندی');
  assert.ok(fr[0][2].includes('inset 0 0 0 var(--prof-bar) #3f6df2') && fr[1][2].includes('inset 0 0 0 var(--prof-bar-max) var(--prof-bright)') && fr[2][2].includes('inset 0 0 0 var(--prof-bar) #7b6bff'), 'نازک ← ضخیم (فقط در نوار روشن) ← نازک');
  assert.ok(/^35%/.test(fr[1][1]), 'اوج ضخامت در همان کلیدِ نوار روشن (۳۵٪)');
  const hex = blk.match(/--prof-bright: (#[0-9a-f]{6})/)[1];
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); const old = [0x38, 0xc6, 0xff];
  const hue = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  assert.ok(hue(rgb) < hue(old) && hue(rgb) > 150 && hue(old) - hue(rgb) < 40, `رنگ روشن کمی به سمت زردی (hue ${hue(old).toFixed(0)}° ← ${hue(rgb).toFixed(0)}°)`);
  assert.ok(/@media \(prefers-reduced-motion: reduce\) \{ \.hero-profile \{ animation: none; box-shadow: inset 0 0 0 var\(--prof-bar\) #4f8bff,/.test(blk) && /\[data-motion="reduce"\] \.hero-profile \{ animation: none; box-shadow: inset 0 0 0 var\(--prof-bar\) #4f8bff,/.test(blk), 'حرکت کاهش‌یافته: آبی نازکِ ثابت');
});

// ============ V6.5.4.12 — هدف‌گذاری (بند ۷) ============
await t('V6.5.4.12: هدف‌گذاری — ارتفاع ۴۸، پدینگ ۱٫۲، متن +۱۵٪، فلش +۴۰٪، «تعداد» = ۱٫۲ × واحد، واحد چپ', () => {
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes('.gf { --gf-h: 48px;') && css.includes('padding: 1.2px 4px;'), 'ارتفاع و پدینگ');
  assert.ok(css.includes('font-size: min(18.975px,') && css.includes('.gf .vdd-chev { width: 19.6px; height: 19.6px;') && css.includes('.gf .vdd-opt { padding: 6px 13px; font-size: 16.675px;'), 'متن و فلش و گزینه‌ها');
  assert.ok(css.includes('.gf-numbox small { font-size: 17.25px;') && css.includes('font-size: 20.7px') && Math.abs(20.7 / 17.25 - 1.2) < 1e-9, 'تعداد = ۱٫۲ × واحد');
  assert.ok(css.includes('.gf-numbox .gf-unit { position: absolute; left: 12px;') && css.includes('min-width: 5.4ch'), 'واحد چپ و جای ۵ رقم');
});
await t('V6.5.4.12: هدف‌گذاری — toast با چک، دکمه ۳ ثانیه، قفل ذخیره، ریست آبشاری', () => {
  const st = read('../ui/stats.js');
  assert.ok(st.includes('const SAVED_MS = 3000;') && st.includes("btn.classList.remove('done'), SAVED_MS") && st.includes("'هدف ذخیره شد ✔'"), 'ثابت‌ها و toast');
  assert.ok(st.indexOf("btn.classList.contains('done')) return") > st.indexOf('async function saveForm'), 'قفل ذخیره');
  const pi = st.indexOf('const onPick = field'); const pf = st.slice(pi, st.indexOf("onDropdownChange('gfKind'"));
  assert.ok(pf.includes('if (!changed) return;') && pf.includes("field !== 'period'") && st.includes("if (field === 'kind') { form.mode = ''; resetDd('gfMode'); }") && st.includes("form.period = ''; resetDd('gfPeriod');"), 'ریست آبشاری');
});

// ============ V6.5.4.14 — پنجره‌ی کارت اصطلاح و ردیف‌های لیست (بند ۱۰) ============
await t('V6.5.4.14: پنجره‌ی کارت اصطلاح — هدر دو ردیفی، بدون ترجمه/خط‌چین بالای تعریف؛ ردیف‌های لیست دو ردیفی', () => {
  const app = read('../app.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(app.includes('card-header card-header-full') && app.includes("termMeaningHtml(t, termMap, opts.full ? { skipMainWhenDef: true } : {})"), 'app.js');
  assert.ok(css.includes('.card-header.card-header-full { display: grid; direction: ltr;') && css.includes('grid-template-areas: "en fa" "badges badges"'), 'هدر');
  assert.ok(css.includes('[data-sheet="term-full"] .fc-meaning > .fc-meaning-def:first-child { padding-top: 0; border-top: 0; }') && css.includes('padding-top: 3px;'), 'تعریف/فاصله');
  assert.ok(css.includes('.term-list .term-row { direction: ltr; min-height: 0;') && css.includes('grid-template-areas: "en fa" "tags tags"'), 'ردیف لیست');
});
// ============ V6.5.4.15 — چکیده‌های مرتبط: کارت اصطلاح داخل پنجره، «مشاهده کامل اصطلاح»، مردمک ×۳ (بند ۱۱) ============
await t('V6.5.4.15: مردمک چشم ×۳ سریع‌تر (۳s ← ۱s) و فقط همین', () => {
  const css = read('../styles/legacy/theme-v64.css');
  assert.ok(css.includes('.eye-pupil { animation-duration: 1s; }'), 'مدت مردمک ۱s');
  assert.ok(css.includes('.eye-pupil { animation: sheet-pupil-look 3s ease-in-out .35s 1 both; }') && css.includes('.eye-lid { animation: sheet-eyelid-blink 3s linear .35s 1 both; }'), 'پلک و تعریف پایه دست‌نخورده');
});
await t('V6.5.4.15: چیپ اصطلاح در پنجره‌ی چکیده ← کارت اصطلاح (opts.sheet) با «مشاهده کامل اصطلاح»', () => {
  const app = read('../app.js'), fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css');
  assert.ok(app.includes("if (opts.sheet) opts = { ...opts, full: true };") && app.includes('flex-wrap:wrap">${opts.sheet ? \'\' : `\n        <span>مرور:'), 'کادر مرور/آخرین در پنجره‌ی چکیده نیست');
  assert.ok(app.includes("${opts.sheet ? '' : opts.full"), 'سه دکمه‌ی پایین در پنجره‌ی چکیده نیست');
  assert.ok(app.includes('termCardHtml: async id =>') && app.includes('{ sheet: true }'), 'ctx.termCardHtml');
  assert.ok(fv.includes("openSheet('termcard', ch.dataset.term)") && fv.includes("else if (e2.kind === 'termcard') { armBack(snap,") && fv.includes('goTerm(e2.id); }'), 'کلیک چیپ و دکمه‌ی کامل');
  assert.ok(fv.includes("'مشاهده کامل اصطلاح'") && fv.includes("ov.dataset.kind = top.kind"), 'دکمه‌ی مشاهده کامل اصطلاح');
  assert.ok(css.includes('[data-kind="termcard"] .fc-meaning > .fc-meaning-def:first-child'), 'CSS کارت');
});

// ============ V6.5.4.16 — جستجوی چکیده‌ها (بند ۱۲) و باز شدن فوری پنجره‌ی «مشاهده کامل» (بند ۱۳) ============
await t('V6.5.4.16 بند ۱۲: پنجره‌ی چکیده — مستطیل هایلایت حذف، خط از پایین شروع، دایره اندکی بزرگ‌تر', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.16 (بند ۱۲)'));
  assert.ok(fv.includes('a0 = Math.PI / 2 + .55') && !fv.includes('a0 = -Math.PI / 2'), 'شروع از پایین');
  assert.ok(fv.includes(': 8, padY = latin ? 16 : 6,') && !fv.includes('const padX = 7, padY = 5,'), 'دایره ۷×۵ ← ۸×۶');
  assert.ok(/\.q-hit\.on, :root\[data-theme="light"\] \.q-hit\.on \{ background: transparent; box-shadow: none; \}/.test(blk), 'مستطیل پنجره حذف');
  assert.ok(blk.includes('.q-hit.on.no-pen { text-decoration: underline'), 'کلمه‌ی چندخطی فقط زیرخط');
});
await t('V6.5.4.16 بند ۱۲: لیست — متن مستطیل رنگی ۹۰۰ و شفافیت ۱۰ درصد کمتر', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.16 (بند ۱۲)'));
  assert.ok(blk.includes('.fact-results .fs-hit { background: rgba(255, 214, 74, .32);') && blk.includes('font-weight: 900'), 'شب .42 ← .32 و پررنگ');
  assert.ok(blk.includes('rgba(250, 204, 21, .45)'), 'روز .55 ← .45');
});
await t('V6.5.4.16 بند ۱۳: «مشاهده کامل» پنجره را فوری باز می‌کند و لیست در پس‌زمینه می‌رود', () => {
  const fv = read('../features/facts-view.js'), app = read('../app.js'), ob = read('../ui/overlay-back.js');
  assert.ok(/showFactInList\(id\) \{[\s\S]*?navigate\('facts'[\s\S]*?\n\s*openFull\(id\);/.test(fv), 'چکیده: بعد از navigate فوراً openFull');
  assert.ok(fv.includes("fullEl.dataset.fid === id) return;"), 'openFull idempotent');
  assert.ok(fv.includes("if (e2.kind === 'fact') { armBack(snap,") && fv.includes('showFactInList(e2.id); closeSheets(); }'), 'پنجره‌ی مسیر بعد از پنجره‌ی تازه بسته می‌شود');
  assert.ok(fv.includes('Promise.resolve(p).then(done, done)'), 'goTerm: پنجره‌های قبلی بعد از باز شدن کارت');
  const tfm2 = readTermFull(); assert.ok(app.includes('return openTermFull(term);') && app.includes("appState.view === 'study' && isTermFullFor(pend)") && tfm2.includes('function isTermFullFor(pend) { return termFullBusy === pend || termFullEl?.dataset.tid === pend; }'), 'اصطلاح: کارت فوری و postRender آن را نمی‌بندد');   // V6.5.4.42: postRender حالا isTermFullFor را می‌پرسد؛ منطق termFullBusy === pend در ماژول است
  assert.ok(app.includes("termFullEl.dataset.tid === term.id"), 'openTermFull idempotent');
  assert.ok(ob.includes('win.history.length !== pushLen'), 'overlay-back: ورودی تاریخچه برای نشانی تازه');
});

// ============ V6.5.4.18 — هدف‌گذاری (بند ۲)، چشم‌های «مشاهده کامل» و چیپ/ردیف مبدأ (بند ۵) ============
await t('V6.5.4.18 بند ۲: هدف‌گذاری — واحد ۲۵٪ کوچک‌تر و ۶px از لبه‌ی چپ، هم‌خط با «تعداد» (wrapper)، دروپ‌داون‌های نوع مطالعه/بازه وسط‌چین', () => {
  const css = read('../styles/legacy/theme-v64.css'), st = read('../ui/stats.js'); const blk = css.slice(css.indexOf('V6.5.4.18 (۶ دسامبر ۲۰۲۶)'));
  assert.ok(st.includes('<span class="gf-unit-w" aria-hidden="true"><small class="gf-unit" data-gf-unit></small></span>'), 'واحد داخل wrapper');
  assert.ok(blk.includes('.gf-numbox small.gf-unit { position: relative; left: 0; top: -4px; transform: none; font-size: 12.9375px;'), '17.25 × 0.75 = 12.9375؛ وسط عمودی');
  assert.ok(blk.includes('.gf-numbox .gf-unit-w { position: absolute; left: 6px;') && blk.includes('font-size: 28.8px') && blk.includes('.gf-numbox.is-empty .gf-unit-w { font-size: 20.7px;'), 'wrapper هم‌اندازه‌ی عدد/«تعداد»، ۶px از چپ');
  assert.ok(blk.includes('.gf-mode .vdd-chev, .gf-period .vdd-chev { position: absolute; inset-inline-end: 10px;'), 'فلش مطلق (از جریان بیرون) در نوع مطالعه و بازه');
  assert.ok(!/\.gf-kind \.vdd-chev/.test(blk), 'نوع هدف دست‌نخورده');
});
await t('V6.5.4.18 بند ۲: کلیک دوباره داخل کادر عدد، عدد را پاک می‌کند (focusin/focusout + data-arm؛ تب پس‌زمینه بی‌اثر)', () => {
  const st = read('../ui/stats.js');
  assert.ok(st.includes("document.addEventListener('focusout', e => { const i = e.target.closest?.('[data-gf-input]'); if (i && i.value && document.hasFocus()) i.dataset.arm = '1'; });"), 'focusout آماده می‌کند');
  assert.ok(st.includes("if (i.dataset.arm === '1' && i.value) { i.value = ''; growInput(i); } i.dataset.arm = '';"), 'focusin پاک می‌کند');
  assert.ok(st.includes("inp.dataset.arm = inp.value ? '1' : '';"), 'عدد ثبت‌شده‌ی prefill هم پاک می‌شود');
});
await t('V6.5.4.18 بند ۵: مردمک ۲۰٪ کندتر (۱٫۲۵s)، پلک بلافاصله بعد از وسط‌رسیدن مردمک', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.18 (۶ دسامبر ۲۰۲۶)'));
  assert.ok(blk.includes('.eye-pupil { animation-duration: 1.25s; }'), 'مردمک 1s × 1.25');
  assert.ok(blk.includes('.eye-lid { animation-name: sheet-eyelid-blink-v2; animation-duration: 1.4s; }'), 'پلک ۱٫۴s');
  // مردمک در ۷۸٪ از ۱٫۲۵s = ۰٫۹۷۵s به وسط می‌رسد؛ شروع پلک (۷۳٪ از ۱٫۴s) = ۱٫۰۲۲s — فاصله ≈ ۰٫۰۵s (قبلاً ≈ ۱٫۸s)
  const pupilEnd = 0.78 * 1.25, blinkStart = 0.73 * 1.4; assert.ok(blinkStart > pupilEnd && blinkStart - pupilEnd < 0.1, `gap ${blinkStart - pupilEnd}`);
  assert.ok(/@keyframes sheet-eyelid-blink-v2 \{[\s\S]*?73%\s*\{ opacity: 1; transform: scaleY\(0\); \}[\s\S]*?83%\s*\{ opacity: 1; transform: scaleY\(1\); \}[\s\S]*?93%\s*\{[\s\S]*?94%, 100%/.test(blk), 'keyframes پلک');
});
await t('V6.5.4.18 بند ۵: اصطلاح/چکیده‌ی مبدأ در مسیر پنجره غیرقابل‌کلیک و متمایز (شب و روز)', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.18 (۶ دسامبر ۲۰۲۶)'));
  assert.ok(fv.includes("chips(f, new Set(S.sheets.filter(x => x.kind === 'term' || x.kind === 'termcard').map(x => x.id)))"), 'چیپ‌های چکیده‌ی پنجره');
  assert.ok(/const openF = new Set\(S\.sheets\.filter\(x => x\.kind === 'fact'\)/.test(fv) && fv.includes("openF.has(id) ? ' is-current' : ''"), 'ردیف چکیده‌ی مسیر در پنجره‌ی اصطلاح');
  assert.ok(blk.includes('border: 1px dashed') && blk.includes('pointer-events: none') && blk.includes('cursor: not-allowed'), 'خط‌چین و بی‌اثر');
  assert.ok(blk.includes(':root[data-theme="light"] .term-chip.is-current') && blk.includes(':root[data-theme="light"] .fact-row.is-current'), 'حالت روز');
});

// ============ V6.5.4.19 — هدر کارت اصطلاح (دو ردیفِ خودکار) و نوار کامل مستطیل «تعریف» (بند ۴) ============
await t('V6.5.4.19 بند ۴: هدر پنجره‌ی کارت اصطلاح — اگر اصطلاح و ترجمه در یک ردیف جا نشوند، دو ردیف (flex-wrap)؛ برچسب‌ها ردیف آخر', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.19 (۷ دسامبر ۲۰۲۶)'));
  assert.ok(blk.includes('.card-header.card-header-full { display: flex; flex-wrap: wrap; direction: ltr;'), 'flex-wrap');
  assert.ok(blk.includes('.card-header-full > .term-en-row { flex: 0 1 auto;') && blk.includes('.card-header-full > .term-fa { flex: 1 1 auto;'), 'اندازه‌ی طبیعی: جا نشدن ← ردیف بعد');
  assert.ok(blk.includes('.card-header-full::after { content: \'\'; order: 1; flex: 0 0 100%;') && blk.includes('.card-header-full > .card-badges { order: 2;'), 'برچسب‌ها همیشه ردیف جدا');
});
await t('V6.5.4.19 بند ۴: نوار رنگی مستطیل «تعریف» از لبه‌ی بالا تا لبه‌ی پایین، یک‌رنگ؛ همه‌ی نسخه‌ها (nomain، term-full، termcard، rtl)', () => {
  const css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.19 (۷ دسامبر ۲۰۲۶)'));
  for (const sel of ['.fc-meaning::before', '.fc-meaning.fc-meaning-nomain::before', '[dir="rtl"] .fc-meaning::before', '[data-sheet="term-full"] .fc-meaning::before', '[data-sheet="term-full"] .fc-meaning.fc-meaning-nomain::before', '[data-kind="termcard"] .fc-meaning::before', '[data-kind="termcard"] .fc-meaning.fc-meaning-nomain::before']) assert.ok(blk.includes(sel), sel);
  assert.ok(/inset-block: 0; border-radius: 0; background: var\(--accent\);/.test(blk), 'تمام‌قد، بدون محوشدن');
  assert.ok(css.includes('.fc-meaning { --mk: 1;') && /\.fc-meaning \{[^}]*overflow: hidden/.test(css), 'مستطیل overflow:hidden دارد تا نوار با گوشه‌های گرد بریده شود');
});

// ============ V6.5.4.20 — search highlight (pen ring around English words, label/text gap, pearl-white hit text) ============
await t('V6.5.4.20: drawPen — Latin words get bigger padding (width-proportional); Persian stays 8/6', () => {
  const fv = read('../features/facts-view.js');
  assert.ok(fv.includes("const latin = /[A-Za-z]/.test(m.textContent || '');"), 'latin detection');
  assert.ok(fv.includes('const padX = latin ? 10 + r.width * 0.12 : 8, padY = latin ? 16 : 6,'), 'padding: latin vs persian');
});
await t('V6.5.4.20: sub line — label and text are separate flex items with a fixed gap; hit has no horizontal padding', () => {
  const fv = read('../features/facts-view.js'), css = read('../styles/legacy/theme-v64.css'); const blk = css.slice(css.indexOf('V6.5.4.20 ('));
  assert.ok(fv.includes('<span class="fact-row-sub-text">'), 'text span');
  assert.ok(blk.includes('.fact-results .fact-row-sub { display: flex; align-items: center; gap: 12px; }'), 'flex gap');
  assert.ok(/\.fact-row-sub-text \{[^}]*text-overflow: ellipsis/.test(blk), 'ellipsis on the text span');
  assert.ok(blk.includes('.fact-results .fs-hit { padding: 0; }'), 'no horizontal hit padding');
});
await t('V6.5.4.20: hit text colour — pearl white (dark), ink (light)', () => {
  const css = read('../styles/legacy/theme-v64.css'); const b = css.slice(css.indexOf('V6.5.4.20 ('));
  assert.ok(/\.fact-results \.fs-hit \{ color: #fffdf6; font-weight: 900;/.test(b), 'pearl white');
  assert.ok(b.includes(':root[data-theme="light"] .fact-results .fs-hit { color: #14122e;'), 'light ink');
});

// ============ V6.5.4.21 — floating «بازگشت به پیوندها» button on the full fact / term windows ============
await t('V6.5.4.21: ui/back-to-links.js — 3 s hold, states enter/open/closed/exit, user icon, precached, wired in facts-view + app', () => {
  const m = read('../ui/back-to-links.js'), fv = read('../features/facts-view.js'), app = read('../app.js'), sw = read('../sw.js');
  assert.ok(m.includes('export const HOLD_MS = 3000;') && m.includes("LABEL = 'بازگشت به پیوندها'"), '3s hold + label');
  assert.ok(['enter', 'open', 'closed', 'exit'].every(x => m.includes(`'${x}'`)), 'states');
  assert.ok(m.includes('M 20.500,29.920 C 19.667,29.743') && m.includes('fill="currentColor"'), "the user's icon path");
  assert.ok(m.indexOf('blf-orb') < m.indexOf('blf-label'), 'icon circle first (right in RTL), text after (left)');
  assert.ok(fv.includes("import { createBackToLinks } from '../ui/back-to-links.js'") && fv.includes('function takeSnapshot()') && fv.includes('async function goBackToLinks(snap)'), 'facts-view wiring');
  assert.ok(fv.includes('armBack(snap, `.sheet-overlay[data-sheet="full"][data-fid=') && fv.includes('armBack(snap, `.sheet-overlay[data-sheet="term-full"][data-tid='), 'armed for both «مشاهده کامل» buttons');
  assert.ok(app.includes('openTermCard:') && app.includes('closeTermCard:') && app.includes("new CustomEvent('vet:rendered'"), 'app.js hooks');
  assert.ok(sw.includes('./ui/back-to-links.js'), 'in precache');
});
await t('V6.5.4.21: css — fixed right, 25% above bottom, pill 999px, drawer collapse, light theme, reduced motion', () => {
  const css = read('../styles/legacy/theme-v64.css'); const b = css.slice(css.indexOf('V6.5.4.21 ('));
  assert.ok(/\.back-links-fab \{[^}]*position: fixed;[^}]*right: max\(12px[^}]*bottom: 25vh; bottom: 25dvh;/s.test(b), 'position');
  assert.ok(b.includes('border-radius: 999px'), 'fully rounded');
  assert.ok(b.includes('.back-links-fab[data-state="closed"] .blf-label') && b.includes('width: 0; opacity: 0;'), 'drawer collapse');
  assert.ok(b.includes('.back-links-fab[data-state="closed"] { background: transparent;'), 'only circle remains');
  assert.ok(b.includes(':root[data-theme="light"] .back-links-fab') && b.includes('prefers-reduced-motion'), 'light theme + reduced motion');
});

// ============ V6.5.4.22 — بدون پرش به بالا (بند ۸) ============
await t('V6.5.4.22: render() پیش‌فرض اسکرول را نگه می‌دارد؛ resetScroll فقط در handleRouteChange', async () => {
  const { createRenderer } = await import('../features/renderer.js');
  let main = null;
  const app = { set innerHTML(v) { main = el({ scrollTop: 0, dataset: { view: appState.view } }); } };
  const appState = { view: 'privacy', theme: 'dark' };
  const noop = () => '';
  const ctx = new Proxy({ appState, LESSON_VIEWS: [], $: () => app, esc: String, getModels: async () => {}, homeUi: { stopCarousel() {} }, courseWindow: { close() {} }, factsView: { reset() {} } }, { get: (o, k) => (k in o ? o[k] : noop) });
  const location = { hash: '#/privacy', replace() {} };
  const document = { querySelector: q => (q === 'main.content' ? main : null), querySelectorAll: () => [], getElementById: () => null, documentElement: el(), body: el(), dispatchEvent() {} };
  const window = { scrollY: 0, scrollTo() {} };
  await withGlobals({ document, window, location, requestAnimationFrame: f => f(), CustomEvent: class {} }, async () => {
    const r = createRenderer(ctx);
    const settle = () => new Promise(res => setTimeout(res, 10));
    await r.handleRouteChange(); await settle();
    main.scrollTop = 300; await r.render(); assert.equal(main.scrollTop, 300, 'پیش‌فرض: حفظ اسکرول');
    await r.handleRouteChange(); await settle(); assert.equal(main.scrollTop, 300, 'همان صفحه: حفظ');
    location.hash = '#/settings'; await r.handleRouteChange(); await settle(); assert.equal(main.scrollTop, 0, 'صفحه‌ی دیگر: بالا');
  });
});
await t('V6.5.4.22: هیچ focus() بدون preventScroll در کد رابط نیست (به‌جز ورودی پالت)', () => {
  const files = ['../app.js', '../features/facts-view.js', '../ui/a11y.js', '../ui/shared.js', '../ui/stats.js', '../ui/home.js', '../ui/course-window.js', '../ui/overlay-back.js', '../ui/back-to-links.js', ...APP_MODULES.map(m => '../' + m.file)];
  const bad = [];
  for (const f of files) read(f).split('\n').forEach((l, i) => { if (/\.focus\(\)/.test(l) && !/^\s*input\.focus\(\);\s*$/.test(l) && !l.trim().startsWith('//')) bad.push(f + ':' + (i + 1)); });
  assert.deepEqual(bad, [], 'focus() بدون preventScroll: ' + bad.join(' '));
});
await t('V6.5.4.22: قانون دائمی مستند است و تست e2e در make e2e', () => {
  assert.ok(read('../docs/RULES-NO-SCROLL-JUMP.md').includes('preventScroll'));
  assert.ok(read('../Makefile').includes('tests/e2e/v654522.py'));
});
await t('تسک ۵: کارت اصطلاح کد خودش را در هر سه حالت (عادی، کامل، پنجره‌ی چکیده) نشان می‌دهد', async () => {
  const { createCard } = await import('../features/card.js');
  const { renderCard } = createCard({ buildTermMap: () => new Map(), esc: x => String(x ?? ''), fcToolsHtml: () => '', fmtDate: () => '-', ic: () => '', termMeaningHtml: () => '', wrapUsage: () => '' });
  for (const opts of [{}, { full: true }, { sheet: true }])
    assert.match(renderCard({ id: 'Phy-T001', en: 'Diffusion', fa: 'انتشار', type: 'semi' }, {}, opts), /<span class="fact-id">Phy-T001<\/span>/, JSON.stringify(opts));
});
await t('تسک ۵: جستجو با کد، خود اصطلاح و چکیده را پیدا می‌کند', async () => {
  const idx = buildSearchIndex({ lessons: [{ subId: 'physio1', courseId: 'physiology', courseName: 'فیزیولوژی', terms: PHYSIO1.terms, facts: PHYSIO1_FACTS.facts }] });
  for (const id of ['Phy-T001', 'phy-t001', 'Phy-A001']) assert.equal(searchIndex(idx, id)[0]?.d.id.toLowerCase(), id.toLowerCase(), id);
});
