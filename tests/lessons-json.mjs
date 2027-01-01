// tests/lessons-json.mjs — چارچوب «درس JSON» (V6.5.0): hash، loader، ترتیب مبحث‌ها، پیوندها، اعتبارسنج، SW/Worker/جستجو
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readApp } from './lib/source.mjs';
import { sha1Hex, h8 } from '../core/hash.js';
import { loadLessonDir, contentHashOf, parseSource, createJsonFetcher } from '../content/lesson-json.js';
import { loadLessonContent } from '../content/loader.js';
import { buildCourseTopics } from '../content/topics.js';
import { buildSearchIndex, searchIndex } from '../content/search.js';
import { COURSES } from '../data/courses.js';
import { checkLesson, subOf, allSubs, contentUrls, diskFetchJson } from '../scripts/lib/lessons.mjs';
import { demoFiles } from './fixtures/demo-lesson.mjs';
import { reKeyToCurrentIds, legacyToNewTermId, enToIdMap, REKEY_META } from '../core/term-keys.js';
import { makeDb } from './stub-db.mjs';

let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.message); process.exitCode = 1; } };

// ریشه‌ی موقت با پوشه‌ی data/lessons/physio2 ساخته‌شده از fixture (با امکان جهش)
function makeRoot(mutate) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vet-lessons-'));
  const files = demoFiles(); if (mutate) mutate(files);
  const base = path.join(root, 'data/lessons/physio2');
  fs.mkdirSync(path.join(base, 'terms'), { recursive: true }); fs.mkdirSync(path.join(base, 'facts'), { recursive: true });
  for (const [rel, obj] of Object.entries(files)) if (obj !== null) { fs.mkdirSync(path.dirname(path.join(base, rel)), { recursive: true }); fs.writeFileSync(path.join(base, rel), typeof obj === 'string' ? obj : JSON.stringify(obj, null, 1)); }
  return root;
}
const physio2 = subOf('physio2');
const codes = (res, sev) => res.findings.filter(f => !sev || f.sev === sev).map(f => f.code);
const check = async mutate => checkLesson(physio2, { root: makeRoot(mutate) });
const firstTerm = f => Object.values(f).find(x => x?.terms)?.terms[0];

console.log('hash');
await t('sha1Hex خالص = node:crypto (خالی، فارسی، بلندتر از یک بلوک)', () => {
  for (const s of ['', 'abc', 'سلام دنیا ‎— ATP', 'x'.repeat(55), 'y'.repeat(56), 'z'.repeat(64), 'پ'.repeat(500)]) assert.equal(sha1Hex(s), crypto.createHash('sha1').update(s).digest('hex'));
  assert.equal(h8('abc'), 'a9993e36');
});
await t('contentHash چکیده‌های JSON = contentHash قدیمی چکیده‌های md (۱۹۱ چکیده physio1) — سوابق مرور حفظ می‌شود', async () => {
  const d = Object.values(await import('./fixtures/legacy-physio1/physio1.facts.js'))[0];
  let bad = 0; for (const f of d.facts) if (contentHashOf(f) !== f.contentHash) bad++;
  assert.equal(bad, 0, `${bad} چکیده hash متفاوت دارد`); assert.equal(d.facts.length, 191);
});
await t('parseSource: کامل/ناقص مثل build-facts', () => {
  assert.deepEqual(parseSource('Guyton 13th, ch.4'), { raw: 'Guyton 13th, ch.4', book: 'Guyton 13th', chapter: 4 });
  assert.equal(parseSource('Guyton 1').incomplete, true);
});

console.log('loader (درس JSON)');
const root = makeRoot();
const fetchJson = diskFetchJson(root);
const L = await loadLessonDir('./data/lessons/physio2/', { fetchJson, subId: 'physio2' });
await t('ترتیب اصطلاح‌ها و چکیده‌ها = ترتیب مبحث‌های lesson.json؛ شمارش‌ها', () => {
  assert.equal(L.terms.length, 10); assert.equal(L.facts.length, 10);
  assert.deepEqual(L.terms.map(x => x.id), ['001', '002', '003', '004', '005', '006', '007', '008', '009', '010'].map(n => `Phy-T${n}`));
  assert.deepEqual([...new Set(L.facts.map(f => f.sectionIndex))], [1, 2, 3]);
  assert.equal(L.facts[0].section, 'غشای سلول و انتقال'); assert.equal(L.terms[4].topicId, 'physio2.s2');
  assert.deepEqual(L.factsMeta.counts, { facts: 10, basic: 7, challenge: 3, incompleteSources: 0, sections: 3, proposedLinkFacts: 0, approvedLinkFacts: 9 });
});
await t('پیوند فقط سمت اصطلاح ذخیره می‌شود و سمت چکیده ساخته می‌شود (هر دو جهت دیده می‌شود)', () => {
  const f5 = L.facts.find(f => f.id === 'Phy-A005');
  assert.deepEqual(f5.terms, ['Phy-T005', 'Phy-T006']);          // به ترتیب اصطلاح‌ها
  assert.deepEqual(f5.termsApproved, f5.terms); assert.deepEqual(f5.termsProposed, []);
  assert.deepEqual(L.terms.find(x => x.id === 'Phy-T006').factIds, ['Phy-A006', 'Phy-A005']);
  assert.deepEqual(L.facts.find(f => f.id === 'Phy-A004').terms, []);   // چکیده بدون اصطلاح
  assert.equal(L.terms.find(x => x.id === 'Phy-T004').factIds.length, 0);
  assert.deepEqual(L.warnings, []);
});
await t('فیلدهای اختیاری اصطلاح دست‌نخورده می‌مانند (definition، abbr، aliases، moreSenses، audit)', () => {
  const x = L.terms[0]; assert.match(x.definition, /^پروتئینی/); assert.equal(x.abbr, 'IP'); assert.deepEqual(x.aliases, ['Transmembrane protein']); assert.equal(x.audit.rank, 43);
  assert.equal(L.terms.find(y => y.id === 'Phy-T007').moreSenses[0].label, 'قلب');
});
await t('پیوند به چکیده ناموجود: هشدار runtime (نه کرش)؛ اعتبارسنج آن را خطا می‌گیرد', async () => {
  const r2 = makeRoot(f => { firstTerm(f).factIds.push('Phy-A999'); });
  const d = await loadLessonDir('./data/lessons/physio2/', { fetchJson: diskFetchJson(r2), subId: 'physio2' });
  assert.equal(d.warnings.length, 1);
});
await t('lesson.json برای درس دیگر / schema نامعتبر → خطا', async () => {
  await assert.rejects(() => loadLessonDir('./data/lessons/physio2/', { fetchJson, subId: 'physio3' }), /physio2/);
  await assert.rejects(() => loadLessonDir('./x/', { fetchJson: async () => ({ schema: 9, topics: [] }) }), /نامعتبر/);
});
await t('اگر فایل یک مبحث نیاید کل درس رد می‌شود (نیمه‌کاره‌خواندن شماره‌ی جلسه‌ها را جابه‌جا می‌کرد)', async () => {
  const r2 = makeRoot(f => { f['facts/02-membrane-potential.json'] = null; });
  await assert.rejects(() => loadLessonDir('./data/lessons/physio2/', { fetchJson: diskFetchJson(r2), subId: 'physio2' }));
});
await t('createJsonFetcher: هر URL یک‌بار؛ شکست کش نمی‌شود', async () => {
  let n = 0, fail = true; const f = createJsonFetcher(async () => { n++; if (fail) throw new Error('x'); return { ok: true, json: async () => ({ a: 1 }) }; });
  await assert.rejects(() => f('/a')); fail = false;
  const r = await f('/a'); await f('/a'); assert.equal(r.a, 1); assert.equal(n, 2);
  f.clear(); fail = false; await f('/a'); assert.equal(n, 3);
});

console.log('loadLessonContent / catalog');
const sub = { id: 'physio2', name: 'فیزیولوژی ۲', content: { dir: './data/lessons/physio2/' } };
const urlOk = u => fs.existsSync(path.join(root, u.replace(/^\.\//, '')));
const deps = { fileExists: async u => urlOk(u), importer: async () => { throw new Error('legacy نباید خوانده شود'); }, fetchJson };
await t('dir → درس JSON با features و lookups', async () => {
  const l = await loadLessonContent(sub, deps);
  assert.equal(l.features.terms, true); assert.equal(l.features.facts, true); assert.equal(l.topicDefs.length, 3);
  assert.deepEqual([...l.lookups.termToFacts.get('Phy-T006')].sort(), ['Phy-A005', 'Phy-A006']);
  assert.deepEqual(l.lookups.termToFactsApproved.get('Phy-T006').sort(), ['Phy-A005', 'Phy-A006']);
});
await t('ردیف با terms/facts قدیمی همان‌ها را می‌خواند (حتی اگر lesson.json هست — تا activate)؛ فقط-dir بدون lesson.json → empty', async () => {
  const legacy = { terms: [{ id: 'X-T001', en: 'A', fa: 'آ' }], stories: [] };
  const probed = [];
  const l = await loadLessonContent({ id: 'physio2', content: { dir: './data/lessons/physio2/', terms: './t.js' } }, { fileExists: async u => { probed.push(u); return true; }, importer: async () => ({ T: legacy }), fetchJson });
  assert.equal(l.terms[0].id, 'X-T001'); assert.equal(l.topicDefs, undefined); assert.ok(!probed.some(u => u.endsWith('lesson.json')), 'درخواست اضافه برای lesson.json نباید برود');
  await assert.rejects(() => loadLessonContent({ id: 'zz', content: { dir: './data/lessons/zz/' } }, { fileExists: async () => false, importer: async () => ({}), fetchJson }), e => e.code === 'empty');
});
await t('activate: setRowStatus وضعیت را عوض می‌کند و قدیمی‌ها را برمی‌دارد؛ بقیه‌ی ردیف‌ها دست‌نخورده', async () => {
  const { setRowStatus } = await import('../scripts/lib/lessons.mjs');
  const src = fs.readFileSync('data/courses.js', 'utf8').replace("content:{ dir:'./data/lessons/physio1/' }", "content:{ dir:'./data/lessons/physio1/', terms:'./data/physio1.js', facts:'./data/physio1.facts.js' }");
  const a = setRowStatus(src, 'physio1', 'beta', { dirOnly: true });
  assert.match(a, /\{ id:'physio1'[^\n]*content:\{ dir:'\.\/data\/lessons\/physio1\/' \}, status:'beta' \}/);
  assert.ok(!/physio1\.facts\.js/.test(a.split('\n').find(l => l.includes("id:'physio1'"))));
  const b = setRowStatus(src, 'physio3', 'beta', { dirOnly: true });
  assert.match(b, /id:'physio3'[^\n]*status:'beta'/); assert.equal(a.split('\n').length, src.split('\n').length);
  assert.equal(setRowStatus(src, 'physio1', 'hidden').match(/id:'physio1'[^\n]*/)[0].includes('physio1.facts.js'), true);   // deactivate قدیمی را نگه می‌دارد
  assert.throws(() => setRowStatus(src, 'nope', 'beta'), /الگو/);
});
await t('مبحث‌ها به ترتیب lesson.json (پایه → تخصصی) و شماره‌ی جلسه‌ی اصطلاحات پیوسته', async () => {
  const l = await loadLessonContent(sub, deps); l.name = sub.name; l.subId = 'physio2';
  const course = { id: 'physiology', name: 'فیزیولوژی', subs: [sub] };
  const { CURRICULA } = await import('../data/topics.js'); CURRICULA.flat = { id: 'flat', title: 'x', topicOrder: {}, topicNames: {} };   // ترتیب پیش‌فرض وِت فقط روی درس واقعی اثر دارد؛ این‌جا ترتیب خودِ lesson.json
  const m = buildCourseTopics(course, new Map([['physio2', l]]), { curriculum: 'flat' }); delete CURRICULA.flat;
  assert.deepEqual(m.topics.map(x => x.name), ['غشای سلول و انتقال', 'پتانسیل غشا و پتانسیل عمل', 'انقباض عضله']);
  assert.deepEqual(m.topics.map(x => x.id), ['physio2.s1', 'physio2.s2', 'physio2.s3']);
  assert.deepEqual(m.topics.map(x => x.terms.length), [4, 3, 3]);
  assert.deepEqual(m.topics.map(x => x.termSessions.map(s => s.sessionNum)), [[0], [1], [2]]);
  { const f1 = m.topics[1].factSessionsAll[0]; assert.deepEqual(f1.key, `physio2::s2::${f1.level}::0`); } for (const tp of m.topics) for (const lv of ['basic', 'challenge']) assert.equal(tp.factSessions[lv].length, Math.ceil(tp.facts.filter(f => f.level === lv).length / 10));
  assert.equal(m.totals.terms, 10); assert.equal(m.totals.facts, 10);
});
await t('اگر درس topicDefs دارد، مبحث‌های قدیمی data/topics.js برای همان درس نادیده گرفته می‌شوند', async () => {
  const l = await loadLessonContent(sub, deps); l.name = sub.name; l.subId = 'physio1';
  const fake = { ...sub, id: 'physio1' }; l.topicDefs = l.topicDefs.map(d => ({ ...d, subId: 'physio1', id: d.id.replace('physio2', 'physio1') }));
  const m = buildCourseTopics({ id: 'physiology', name: 'فیزیولوژی', subs: [fake] }, new Map([['physio1', l]]));
  assert.equal(m.topics.length, 3); assert.ok(m.topics.every(x => x.id.startsWith('physio1.s')));
});

console.log('اعتبارسنج');
await t('درس نمونه: صفر خطا', async () => { const r = await check(); assert.equal(r.state, 'ok', JSON.stringify(r.findings)); assert.deepEqual(codes(r, 'E'), []); assert.equal(r.summary.links, 10); assert.equal(r.summary.termsWithoutFacts, 1); assert.equal(r.summary.factsWithoutTerms, 1); });
await t('درس بدون lesson.json = missing (خطا نیست)', async () => { const r = await checkLesson(subOf('physio3'), { root: makeRoot() }); assert.equal(r.state, 'missing'); });
const mut = {
  'شناسه‌ی اصطلاح تکراری → T03': [f => { const a = Object.values(f).filter(x => x?.terms); a[1].terms[0].id = a[0].terms[0].id; }, 'T03'],
  'پیوند به چکیده ناموجود → T09': [f => { firstTerm(f).factIds.push('Phy-A999'); }, 'T09'],
  'فیلد قدیمیِ facts در اصطلاح → T06': [f => { const x = firstTerm(f); x.facts = x.factIds; delete x.factIds; }, 'T06'],
  'پیشوند اشتباه در شناسه‌ی اصطلاح → T02': [f => { firstTerm(f).id = 'T-PY1-001'; }, 'T02'],
  'پیوند ذخیره‌شده سمت چکیده ممنوع → F06': [f => { Object.values(f).find(x => x?.facts).facts[0].terms = ['Phy-T001']; }, 'F06'],
  'level نامعتبر → F05': [f => { Object.values(f).find(x => x?.facts).facts[0].level = 'hard'; }, 'F05'],
  'شناسه‌ی چکیده تکراری بین مبحث‌ها → F03': [f => { const a = Object.values(f).filter(x => x?.facts); a[1].facts[0].id = a[0].facts[0].id; }, 'F03'],
  'definition حذف‌شده → T04': [f => { delete firstTerm(f).definition; }, 'T04'],
  'type نامعتبر → T05': [f => { firstTerm(f).type = 'weird'; }, 'T05'],
  'فایل فهرست‌شده نیست → M07': [f => { f['terms/03-muscle-contraction.json'] = null; }, 'M07'],
  'شمارش lesson.json غلط → M09': [f => { f['lesson.json'].counts.terms = 99; }, 'M09'],
  'نام فایل با ترتیب/slug نمی‌خواند → M06': [f => { f['lesson.json'].topics[0].terms = 'terms/05-x.json'; }, 'M06'],
  'lesson درس دیگری است → M03': [f => { f['lesson.json'].lesson = 'physio3'; }, 'M03'],
  'پیشوند lesson.json با courses.js نمی‌خواند → M04': [f => { f['lesson.json'].prefixes.fact = 'ZZ'; }, 'M04'],
  'سرفایل مبحث اشتباه → T01': [f => { Object.values(f).find(x => x?.terms).topic = 'physio2.s9'; }, 'T01'],
  'واژه‌ی انگلیسی تکراری در درس → T14': [f => { const a = Object.values(f).filter(x => x?.terms); a[1].terms[0].en = a[0].terms[0].en; }, 'T14'],
  'JSON خراب → T01': [f => { f['terms/01-cell-membrane-transport.json'] = '{ bad json'; }, 'T01'],
};
for (const [name, [fn, code]] of Object.entries(mut)) await t(name, async () => { const r = await check(fn); assert.equal(r.state, 'error'); assert.ok(codes(r, 'E').includes(code), `${code} نیامد: ${JSON.stringify(codes(r))}`); });
const warn = {
  'منبع بدون فصل → L04 (هشدار)': [f => { Object.values(f).find(x => x?.facts).facts[0].sources = ['Guyton 1']; }, 'L04'],
  'mnemonic خالی → T15 (هشدار)': [f => { firstTerm(f).mnemonic = ''; }, 'T15'],
  'فایل بی‌صاحب → M08 (هشدار)': [f => { f['terms/99-orphan.json'] = { x: 1 }; }, 'M08'],
  'contextMeaning = fa → T12 (هشدار)': [f => { const x = firstTerm(f); x.contextMeaning = x.fa; }, 'T12'],
  'tier ۲ قبل از tier ۱ → T11 (هشدار)': [f => { const a = Object.values(f).find(x => x?.terms).terms; a[0].tier = 2; a[1].tier = 1; }, 'T11'],
  'audit.factIds زائد → T13 (هشدار)': [f => { firstTerm(f).audit.factIds = ['Phy-A001']; }, 'T13'],
};
for (const [name, [fn, code]] of Object.entries(warn)) await t(name, async () => { const r = await check(fn); assert.equal(r.state, 'ok', JSON.stringify(codes(r, 'E'))); assert.ok(codes(r, 'W').includes(code), `${code} نیامد`); });

console.log('سیم‌کشی courses.js / SW / Worker / جستجو / UI');
await t('courses.js: ۲۰ درس، هر کدام dir + factPrefix + پوشه‌ی terms/ و facts/', () => {
  const subs = allSubs(); assert.equal(subs.length, 20);
  for (const s of subs) {
    assert.equal(s.content.dir, `./data/lessons/${s.id}/`, s.id); assert.match(s.factPrefix, /^[A-Z][A-Za-z0-9]{0,3}$/, s.id); assert.match(s.prefix, /^[A-Z][A-Za-z0-9]{1,3}$/, s.id);
    for (const k of ['terms', 'facts']) assert.ok(fs.existsSync(`data/lessons/${s.id}/${k}`), `${s.id}/${k}`);
  }
  const own = subs.filter(s => s.idStyle !== 'field');   // فیزیولوژی پیشوند مشترک رشته‌ای دارد (Phy)
  assert.equal(new Set(own.map(s => s.prefix)).size, 17); assert.equal(new Set(own.map(s => s.factPrefix)).size, 17);
  assert.deepEqual(subs.filter(s => s.idStyle === 'field').map(s => s.prefix + s.factPrefix), ['PhyPhy', 'PhyPhy', 'PhyPhy']);
  assert.equal(COURSES.flatMap(c => c.subs).filter(s => s.status !== 'hidden').map(s => s.id).join(), 'physio1,physio2,physio3');
});
await t('contentUrls: فقط فایل‌های موجودِ فهرست‌شده؛ برای physio1 قالب قدیمی', () => {
  const u = contentUrls({ id: 'physio2', content: { dir: './data/lessons/physio2/' } }, root);
  assert.equal(u.length, 7); assert.equal(u[0], './data/lessons/physio2/lesson.json'); assert.ok(u.includes('./data/lessons/physio2/facts/03-muscle-contraction.json'));
  assert.deepEqual(contentUrls({ id: 'physio3', content: { dir: './data/lessons/physio3/' } }, root), []);
  const u1 = contentUrls(subOf('physio1')); assert.equal(u1.length, 8); assert.equal(u1[0], './data/lessons/physio1/lesson.json');
});
await t('sw.js: JSON درس‌ها در کش داده (SWR)', () => {
  const sw = fs.readFileSync('sw.js', 'utf8'); const m = sw.match(/if \((\/\\\/data\\\/\(\?:[^\n]*?\/i)\.test\(url\.pathname\)\)/); assert.ok(m, 'regex پیدا نشد');
  const re = eval(m[1]);
  assert.ok(re.test('/data/lessons/physio1/terms/01-x.json')); assert.ok(re.test('/data/lessons/physio1/lesson.json')); assert.ok(re.test('/data/physio1.js'));
  assert.ok(!re.test('/data/lessons/physio1/')); assert.ok(!re.test('/other/lessons/a.json'));
});
await t('Worker: شناسه‌ی اصطلاح درس JSON (T-PY1-001) و قدیمی‌ها پذیرفته می‌شوند', () => {
  const src = fs.readFileSync('worker/src/index.js', 'utf8'); const m = src.match(/const ID_RE = (\/.*?\/);/); assert.ok(m);
  const re = eval(m[1]); for (const id of ['Phy-T001', 'Phy-A579', 'T-PY1-001', 'PY1-028', 'PY1-T012', 'A1-092', 'T-PH2-200']) assert.ok(re.test(id), id); for (const id of ['', 'x', 'T-PY1', '<script>']) assert.ok(!re.test(id), id);
});
await t('جستجو: definition و فیلدهای جدید ایندکس می‌شوند؛ فیلدهای تألیفی نه', () => {
  const l = { subId: 'physio2', courseId: 'physiology', courseName: 'فیزیولوژی', terms: L.terms, facts: L.facts };
  const idx = buildSearchIndex({ lessons: [l] });
  const hit = searchIndex(idx, 'فرو رفته').find(r => r.d.type === 'term'); assert.ok(hit, 'تعریف پیدا نشد'); assert.equal(hit.d.id, 'Phy-T001'); assert.ok(hit.d.fields.some(f => f.k === 'definition' && f.label === 'تعریف'));
  assert.ok(searchIndex(idx, 'Transmembrane').some(r => r.d.id === 'Phy-T001'));
  assert.equal(searchIndex(idx, 'syllabus').length, 0); assert.equal(searchIndex(idx, 'physio2.s1').length, 0);
});
await t('UI: کارت اصطلاح تعریف و فیلدهای اختیاری را نشان می‌دهد (app.js + CSS)', () => {
  const app = readApp(), css = fs.readFileSync('styles/legacy/theme-v64.css', 'utf8');
  assert.match(app, /fc-meaning-def/); assert.match(app, /function termExtrasHtml/); assert.match(app, /term\.definition/);
  for (const c of ['.fc-meaning-def', '.fc-extras', '.fc-x', '.fc-sense']) assert.ok(css.includes(c), c);
  assert.match(app, /createJsonFetcher/); assert.doesNotMatch(app, /contentOf\(info\.sub\)\.terms/);
});

console.log('انتقال خودکار شناسه‌ی اصطلاح (PY1-T001 ← T-PY1-001)');
const mkDb = () => makeDb(['states', 'mastery', 'answers', 'studied', 'openedInList', 'meta'], { answers: r => r.id });
const newMaps = () => new Map([['physio1', enToIdMap([{ id: 'T-PY1-001', en: 'Integral protein' }, { id: 'T-PY1-002', en: 'Diffusion' }, { id: 'T-PY1-003', en: 'Osmosis' }])]]);
await t('legacyToNewTermId: فقط شکل PY1-T001', () => {
  assert.equal(legacyToNewTermId('PY1-T001'), 'T-PY1-001'); assert.equal(legacyToNewTermId('A1-T012'), 'T-A1-012');
  assert.equal(legacyToNewTermId('T-PY1-001'), null); assert.equal(legacyToNewTermId('PY1-028'), null); assert.equal(legacyToNewTermId(undefined), null);
});
await t('states/mastery/answers با واژه‌ی انگلیسی؛ studied/openedInList با شکل قدیمی؛ پشتیبان؛ بار دوم هیچ', async () => {
  const db = mkDb();
  await db.states.put({ key: 'physio1::PY1-T001', subId: 'physio1', termId: 'PY1-T001', termEn: 'Integral protein', reviewCount: 5 });
  await db.mastery.put({ key: 'physio1::PY1-T003', subId: 'physio1', termId: 'PY1-T003', termEn: 'Osmosis', reps: 2 });
  await db.mastery.put({ key: 'physio1::Gone', subId: 'physio1', termEn: 'Gone', reps: 1 });       // بدون اصطلاح متناظر: دست‌نخورده
  await db.answers.put({ id: 1, subId: 'physio1', termId: 'PY1-T002', termEn: 'Diffusion', correct: 1 });
  await db.studied.put({ key: 'term::physio1::PY1-T002', kind: 'term', subId: 'physio1', itemId: 'PY1-T002' });
  await db.studied.put({ key: 'fact::physio1::PY1-002', kind: 'fact', subId: 'physio1', itemId: 'PY1-002' });   // چکیده: دست‌نخورده
  await db.openedInList.put({ key: 'term::physio1::PY1-T003', kind: 'term', subId: 'physio1', itemId: 'PY1-T003' });
  const r = await reKeyToCurrentIds(db, newMaps());
  assert.equal(r.moved, 5); assert.equal(r.conflicts, 0);
  assert.equal((await db.states.get('physio1::T-PY1-001')).reviewCount, 5); assert.equal(await db.states.get('physio1::PY1-T001'), undefined);
  assert.equal((await db.mastery.get('physio1::T-PY1-003')).termId, 'T-PY1-003'); assert.ok(await db.mastery.get('physio1::Gone'));
  assert.equal((await db.answers.get(1)).termId, 'T-PY1-002');
  assert.equal((await db.studied.get('term::physio1::T-PY1-002')).itemId, 'T-PY1-002'); assert.ok(await db.studied.get('fact::physio1::PY1-002'));
  assert.ok(await db.openedInList.get('term::physio1::T-PY1-003'));
  assert.ok(JSON.parse((await db.meta.get('preReKeyBackup')).value).length === 4);   // states + mastery + studied + openedInList (answers فقط termId را عوض می‌کند)
  assert.deepEqual(await reKeyToCurrentIds(db, newMaps()), { skipped: true });
});
await t('کلید جدید از قبل هست → بازنویسی نمی‌شود (conflict)؛ شناسه‌ی جدید دوباره جابه‌جا نمی‌شود', async () => {
  const db = mkDb();
  await db.states.put({ key: 'physio1::PY1-T001', subId: 'physio1', termEn: 'Integral protein', reviewCount: 1 });
  await db.states.put({ key: 'physio1::T-PY1-001', subId: 'physio1', termId: 'T-PY1-001', termEn: 'Integral protein', reviewCount: 9 });
  const r = await reKeyToCurrentIds(db, newMaps());
  assert.equal(r.conflicts, 1); assert.equal((await db.states.get('physio1::T-PY1-001')).reviewCount, 9); assert.ok(await db.states.get('physio1::PY1-T001'));
});
await t('تغییر امضا (درس تازه بارگذاری شد) دوباره اجرا می‌شود؛ بی‌تغییر نه', async () => {
  const db = mkDb(); await reKeyToCurrentIds(db, newMaps());
  const maps = newMaps(); maps.set('physio2', enToIdMap([{ id: 'T-PY2-001', en: 'Sarcomere' }]));
  const r = await reKeyToCurrentIds(db, maps); assert.equal(r.skipped, undefined);
  assert.equal((await db.meta.get(REKEY_META)).value.includes('physio2'), true);
});
await t('app.js: reKeyToCurrentIds بعد از migrateTermKeysOnce صدا زده می‌شود', () => {
  const app = readApp(); assert.ok(app.indexOf('reKeyToCurrentIds(db, termMaps)') > app.indexOf('migrateTermKeysOnce(db, termMaps)'));
});
await t('parseSource: «(توضیح)» پایانی (مثل build-facts) کامل حساب می‌شود', () => {
  assert.deepEqual(parseSource('Guyton 13th, ch.7 (جفت‌شدگی تحریک-انقباض)'), { raw: 'Guyton 13th, ch.7 (جفت‌شدگی تحریک-انقباض)', book: 'Guyton 13th', chapter: 7 });
});

console.log(`\n${pass} تست گذشت`);
