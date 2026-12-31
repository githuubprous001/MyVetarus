#!/usr/bin/env node
// validate-content.mjs — Lint سراسری محتوا (پیوست ه). اجرا: node scripts/validate-content.mjs [--release] [--sub physio1]
//   --release : بازبینی انسانی کارت‌های علمی (DK03) از ⚠️ به ❌ تبدیل می‌شود
// خروجی: reports/validate.json + خلاصه؛ کد خروج ۱ اگر خطا باشد.
// پارسر (build-facts) کدهای L01–L05،L16،L17 را روی md اعمال می‌کند؛ اینجا قواعد روی خروجی‌های تولیدشده و مانیفست اعمال می‌شود.
import fs from 'node:fs'; import path from 'node:path';

const args = process.argv.slice(2);
const RELEASE = args.includes('--release');
const only = args.includes('--sub') ? args[args.indexOf('--sub') + 1] : null;
const imp = f => import('file://' + path.resolve(f));
const { COURSES } = await imp('data/courses.js');
const code = f => new URL('../' + f, import.meta.url).href;   // کد (نه داده) نسبت به خود اسکریپت
const { loadLessonDir } = await import(code('content/lesson-json.js'));
const { checkLesson, diskFetchJson } = await import(code('scripts/lib/lessons.mjs'));
const hasDirLesson = s => !!s.content?.dir && !s.content.terms && !s.content.facts && fs.existsSync(`data/lessons/${s.id}/lesson.json`);   // قانون loader: قدیمی تا activate

const REVIEW_STATUSES = ['draft', 'self_reviewed', 'expert_reviewed', 'disputed'];
const MIN_LEVEL = { physio1: 3, physio2: 2, physio3: 2, immuno1: 2, viro1: 2, bact1: 2, fungi1: 2, nematode: 2, cestode: 2, proto1: 2, arthro: 2, anat1: 4, anat2: 4, topo1: 4, path1: 4, path2: 4, pharma1: 2, pharma2: 2, animal1: 2, poultry1: 2 };
const PERSIAN_DIGITS = /[۰-۹٠-٩]/;
const SEV = { E: '❌', W: '⚠️', I: 'ℹ️' };

const findings = [];
const add = (sev, code, where, msg) => findings.push({ sev, code, where, msg });

const subs = COURSES.flatMap(c => c.subs).filter(s => !only || s.id === only);
const lock = fs.existsSync('content-lock.json') ? JSON.parse(fs.readFileSync('content-lock.json', 'utf8')) : { courses: {} };
const changelog = fs.existsSync('docs/CHANGELOG-content.md') ? fs.readFileSync('docs/CHANGELOG-content.md', 'utf8') : '';
const summary = [];

// ----- L11: مانیفست ↔ فایل‌ها (فقط درس‌های غیرپنهان باید فایل داشته باشند) -----
for (const s of subs) {
  const status = s.status || 'ready';
  // قالب قدیمی: فایل باید باشد. dir (درس JSON): پوشه همیشه هست؛ برای درس غیرپنهان باید lesson.json یا فایل قدیمی داشته باشد
  for (const [k, u] of Object.entries(s.content || {})) if (k !== 'dir' && !fs.existsSync(u.replace(/^\.\//, ''))) add('E', 'L11', s.id, `${k}: فایل ${u} در courses.js هست ولی روی دیسک نیست`);
  if (status !== 'hidden' && !Object.keys(s.content || {}).length) add('E', 'L11', s.id, `درس ${status} بدون content`);
  if (status !== 'hidden' && s.content?.dir && !hasDirLesson(s) && !s.content.terms && !s.content.facts) add('E', 'L11', s.id, `درس ${status} ولی data/lessons/${s.id}/lesson.json نیست`);
  if (!['ready', 'beta', 'hidden'].includes(status)) add('E', 'L10', s.id, `status نامعتبر: ${status}`);
}
const mdOrphans = fs.existsSync('content') ? fs.readdirSync('content').filter(d => fs.statSync('content/' + d).isDirectory() && /^[a-z]+\d*$/.test(d) && !COURSES.some(c => c.subs.some(x => x.id === d))) : [];
for (const d of mdOrphans) add('E', 'L11', d, `پوشه‌ی content/${d} در courses.js نیست`);

for (const s of subs) {
  const c = s.content || {}; const status = s.status || 'ready'; const before = findings.length;
  const dirMode = hasDirLesson(s);       // درس JSON اولویت دارد (همان منطق loader برنامه)
  if (!dirMode && !c.facts && !c.terms) { summary.push({ id: s.id, status, level: 0, note: 'بدون محتوا' }); continue; }
  const have = u => u && fs.existsSync(u.replace(/^\.\//, ''));
  let terms, stories, facts;
  if (dirMode) {
    const d = await loadLessonDir(`./data/lessons/${s.id}/`, { fetchJson: diskFetchJson(), subId: s.id });
    terms = d.terms; stories = d.stories; facts = d.facts;
    for (const w of d.warnings) add('E', 'L06', s.id, w);
    // قواعد ساختاری کامل درس JSON (M/T/F/B) — فقط خطاها اینجا می‌آیند؛ هشدارها: node scripts/lessons.mjs check ${s.id}
    for (const f of (await checkLesson(s, { loadApp: false })).findings) if (f.sev === 'E') add('E', f.code, `${s.id}/${f.file}`, f.msg);
  } else {
    const td = have(c.terms) ? Object.values(await imp(c.terms.replace(/^\.\//, '')))[0] : null;
    terms = td?.terms || []; stories = td?.stories || [];
    const fd = have(c.facts) ? Object.values(await imp(c.facts.replace(/^\.\//, '')))[0] : null;
    facts = fd?.facts || [];
  }
  const P = s.prefix;

  // ----- اصطلاحات: L07، L06 -----
  const seenT = new Set(); const idRe = dirMode && s.termIds !== 'legacy' ? new RegExp(`^T-${P}-\\d{3}$`) : new RegExp(`^${P}-T\\d{3}$`);
  for (const t of terms) {
    if (!t.id) { add('E', 'L07', s.id, `اصطلاح «${t.en}» بدون id`); continue; }
    if (!idRe.test(t.id)) add('E', 'L07', s.id, `${t.id}: پیشوند/قالب نادرست (انتظار ${dirMode && s.termIds !== 'legacy' ? `T-${P}-nnn` : `${P}-Tnnn`})`);
    if (seenT.has(t.id)) add('E', 'L07', s.id, `${t.id}: تکراری`);
    seenT.add(t.id);
    if (PERSIAN_DIGITS.test(t.id)) add('W', 'L12', s.id, `${t.id}: رقم فارسی در ID`);
  }
  const termIds = new Set(terms.map(t => t.id));
  const linkedAny = new Set(), linkedApproved = new Set();
  const seenQ = new Map();
  for (const f of facts) {
    const w = `${s.id}/${f.id}`;
    if (PERSIAN_DIGITS.test(f.id)) add('W', 'L12', w, 'رقم فارسی در ID');
    for (const id of f.terms || []) { if (!termIds.has(id)) add('E', 'L06', w, `terms به ${id} اشاره می‌کند که وجود ندارد`); else linkedAny.add(id); }
    for (const id of f.termsApproved || []) linkedApproved.add(id);
    if (f.reviewStatus && !REVIEW_STATUSES.includes(f.reviewStatus)) add('E', 'L13', w, `reviewStatus نامعتبر: ${f.reviewStatus}`);
    const txt = [f.q, f.a, f.anchor, ...(f.clinical || []), ...(f.exception || [])].join(' ');
    if (/[<>]/.test(txt)) add('W', 'L15', w, 'متن شامل < یا > (HTML خام؟) — در UI escape می‌شود');
    if (f.a && f.a.length > 220) add('W', 'L05', w, `پاسخ ${f.a.length} کاراکتر`);
    const q = String(f.q).trim(); if (seenQ.has(q)) add('E', 'L16', w, `سؤال تکراری با ${seenQ.get(q)}`); else seenQ.set(q, f.id);
    if (!(f.terms || []).length) add('I', 'L09', w, 'بدون اصطلاح مرتبط');
    // L14: rev>1 بدون ورودی CHANGELOG
    if ((f.rev || 1) > 1 && !changelog.includes(f.id)) add('W', 'L14', w, `rev=${f.rev} ولی docs/CHANGELOG-content.md ورودی ندارد`);
    // L36 مرتبط: sources
    if (!(f.sources || []).length) add('E', 'L03', w, 'منبع ندارد');
  }
  // L08: فقط اطلاع‌رسانی؛ الزامی نیست هر اصطلاح چکیده داشته باشد (V6.5.4.69، تصمیم کاربر)
  const unlinked = terms.filter(t => !linkedAny.has(t.id) && (t.curriculumRole || 'core') === 'core');
  for (const t of unlinked) add('W', 'L08', s.id, `${t.id} «${t.en}»: core بدون هیچ فکت — الزامی نیست`);
  // lock sync
  const lc = lock.courses?.[s.id];
  if (c.facts && !dirMode) {            // lock فقط برای قالب md→facts.js؛ درس JSON با hash زمان بارگذاری کار می‌کند
    if (!lc) add('W', 'L14', s.id, 'content-lock.json برای این درس ساخته نشده (make build)');
    else {
      const drift = facts.filter(f => lc.facts?.[f.id]?.hash !== f.contentHash).length;
      if (drift) add('E', 'L14', s.id, `${drift} فکت با content-lock.json هم‌خوان نیست — build را دوباره اجرا کن`);
    }
  }

  // ----- سطح آمادگی (۲۶.۱): R1 فکت Lint-سبز، R2 + اصطلاح و پیوند، R3 + داستان؛ R4+ نیاز به رسانه/کارت (فاز ۱۲+) -----
  const errs = findings.slice(before).filter(f => f.sev === 'E').length;
  let level = 0;
  if (facts.length && !errs) level = 1;
  const linkRatio = facts.length ? facts.filter(f => (f.terms || []).length).length / facts.length : 0;
  if (level >= 1 && terms.length && linkedAny.size > 0 && linkRatio >= 0.3) level = 2;
  if (level >= 2 && stories.length) level = 3;
  summary.push({ id: s.id, status, level, facts: facts.length, terms: terms.length, stories: stories.length,
    termsLinked: linkedAny.size, termsApproved: linkedApproved.size, factsWithTerms: facts.filter(f => (f.terms || []).length).length,
    factsWithApprovedTerms: facts.filter(f => (f.termsApproved || []).length).length, unresolvedCore: unlinked.length });

  // ----- L10/L36 -----
  const need = MIN_LEVEL[s.id] ?? 2;
  if (status === 'ready' || status === 'beta') {
    if (errs) add('E', 'L10', s.id, `status:${status} ولی ${errs} خطای Lint دارد`);
    if (status === 'ready' && level < need) add('E', 'L36', s.id, `status:ready نیاز به R${need} دارد، سطح فعلی R${level}`);
    if (status === 'beta' && level < 1) add('E', 'L36', s.id, `status:beta نیاز به حداقل R1`);
  }
}
// درس‌های hidden نباید فایل داده‌ی «خالی ولی ready-نما» داشته باشند: کافی است content خالی باشد.

// ----- DK: کارت‌های علمی خانه (data/daily-knowledge.js): منبع و بازبینی -----
if (!only && fs.existsSync('data/daily-knowledge.js')) {
  const { DAILY_KNOWLEDGE } = await imp('data/daily-knowledge.js');
  for (const d of DAILY_KNOWLEDGE) {
    const w = `daily-knowledge/${d.id}`;
    if (!d.sources?.length || d.sources.some(x => !String(x?.title || '').trim() || !/^https:\/\/\S+$/.test(x?.url || ''))) add('E', 'DK01', w, 'منبع ندارد یا ناقص است (title + url با https)');
    if (!REVIEW_STATUSES.includes(d.reviewStatus)) add('E', 'DK02', w, `reviewStatus نامعتبر: ${d.reviewStatus ?? '—'}`);
    else if (!['self_reviewed', 'expert_reviewed'].includes(d.reviewStatus)) add(RELEASE ? 'E' : 'W', 'DK03', w, `بازبینی انسانی نشده (${d.reviewStatus})`);
  }
}

for (const f of ['L18–L35 (رسانه/کارت‌های پیشرفته/گونه/ارجاع)']) add('I', 'N/A', '—', `${f}: تا فاز ۱۲–۱۵ محتوایی ندارد؛ قواعد پیاده نشده‌اند`);

const errors = findings.filter(f => f.sev === 'E'), warns = findings.filter(f => f.sev === 'W');
fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/validate.json', JSON.stringify({ release: RELEASE, summary, findings }, null, 1));
for (const f of findings.filter(f => f.sev !== 'I')) console.log(`${SEV[f.sev]} [${f.code}] ${f.where}: ${f.msg}`);
console.log('');
for (const r of summary.filter(r => r.level || r.facts)) console.log(`درس ${r.id}: وضعیت ${r.status} | سطح R${r.level} | فکت ${r.facts} | اصطلاح ${r.terms} (پیوند ${r.termsLinked}، تأییدشده ${r.termsApproved}) | بدون فکت: ${r.unresolvedCore}`);
console.log(`\n${errors.length} خطا، ${warns.length} هشدار${RELEASE ? ' (حالت release)' : ''}`);
process.exit(errors.length ? 1 : 0);
