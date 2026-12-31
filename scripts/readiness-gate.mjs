#!/usr/bin/env node
// readiness-gate.mjs — دروازه‌ی آمادگی (فاز ۸، ۲۶.۳). ارتقای status فقط از اینجا.
//   node scripts/readiness-gate.mjs [--sub physio1] [--target ready|beta] [--promote]
// بدون --sub: همه‌ی درس‌های غیرپنهان را می‌سنجد. بخش‌های «انسانی» از content/<sub>/READINESS.json خوانده می‌شود
// (گواهی خودتان؛ ابزار نمی‌تواند جای بازبینی با کتاب چاپی را بگیرد).
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const { contentUrls } = await import(new URL('./lib/lessons.mjs', import.meta.url).href);   // درس JSON (dir) و قالب قدیمی هر دو
const A = process.argv.slice(2); const opt = (k, d) => (A.includes('--' + k) ? A[A.indexOf('--' + k) + 1] : d);
const only = opt('sub', null), target = opt('target', 'ready'), PROMOTE = A.includes('--promote');
const NO_SELF_REVIEW = new Set(['pharma1', 'pharma2']);            // فارماکولوژی: self_reviewed مجاز نیست
const MIN = { physio1: 3, physio2: 2, physio3: 2, immuno1: 2, viro1: 2, bact1: 2, fungi1: 2, nematode: 2, cestode: 2, proto1: 2, arthro: 2, anat1: 4, anat2: 4, topo1: 4, path1: 4, path2: 4, pharma1: 2, pharma2: 2, animal1: 2, poultry1: 2 };

// ۱) Lint تازه
spawnSync('node', [new URL('./validate-content.mjs', import.meta.url).pathname, ...(only ? ['--sub', only] : [])], { encoding: 'utf8' });
const V = JSON.parse(fs.readFileSync('reports/validate.json', 'utf8'));
const { COURSES } = await import('file://' + path.resolve('data/courses.js'));
const PC = fs.existsSync('data/precache.json') ? JSON.parse(fs.readFileSync('data/precache.json', 'utf8')) : { data: [] };

const results = [];
for (const s of COURSES.flatMap(c => c.subs).filter(s => (!only || s.id === only) && (only || (s.status || 'ready') !== 'hidden'))) {
  const checks = []; const ck = (name, ok, hint = '') => checks.push({ name, ok: !!ok, hint });
  const sum = V.summary.find(x => x.id === s.id) || {};
  const mine = V.findings.filter(f => f.where === s.id || f.where?.startsWith(s.id + '/'));
  const errs = mine.filter(f => f.sev === 'E'); const lint = fs.existsSync(`reports/${s.id}.lint.json`) ? JSON.parse(fs.readFileSync(`reports/${s.id}.lint.json`, 'utf8')) : null;
  const srcWarn = (lint?.warnings || []).filter(w => w.code === 'L04');
  const need = target === 'beta' ? 1 : (MIN[s.id] ?? 2);
  ck('Lint: ۰ خطا', !errs.length, errs[0] ? `${errs[0].code}: ${errs[0].msg}` : '');
  ck('Lint: ۰ هشدار منبع (L04)', lint && !srcWarn.length, lint ? `${srcWarn.length} منبع ناقص` : 'گزارش lint نیست — make build');
  ck(`سطح آمادگی ≥ R${need}`, (sum.level || 0) >= need, `فعلی R${sum.level || 0}`);
  const files = contentUrls(s); ck('prepareOffline: فایل‌های درس در precache', files.length && files.every(u => PC.data.includes(u)), 'make build');
  const rf = `content/${s.id}/READINESS.json`; const R = fs.existsSync(rf) ? JSON.parse(fs.readFileSync(rf, 'utf8')) : null;
  if (target === 'ready') {
    ck('گواهی انسانی: READINESS.json موجود', !!R, `بساز: ${rf}  (نمونه: docs/READINESS.example.json)`);
    ck('نمونه‌ی ۳۰ فکتی با منبع چاپی بازبینی و خطاها اصلاح شد', R?.sample30?.done && (R.sample30.errorsFound || 0) <= (R.sample30.errorsFixed || 0), 'reports/<sub>.review-sample.md را پر کن');
    const mode = R?.sensitive?.mode;
    ck('فکت‌های حساس: بازبینی متخصص' + (NO_SELF_REVIEW.has(s.id) ? ' (self_reviewed مجاز نیست)' : ' یا self_reviewed صریح'), mode === 'expert' || (mode === 'self_reviewed' && !NO_SELF_REVIEW.has(s.id)), `mode=${mode ?? '—'}`);
    ck('جلسه‌ی ۱۰ کارتی دستی (RTL/Bidi) بدون مشکل', R?.manualSession10 === true);
    ck('شرایط ویژه‌ی برگه‌ی درس (بخش ۲۸)', R?.lessonSpecific === true, 'در READINESS.json: lessonSpecific:true بعد از بررسی');
  }
  const pass = checks.every(c => c.ok); results.push({ id: s.id, status: s.status || 'ready', target, pass, checks });
}
// کارت‌های علمی خانه: منبع همیشه؛ بازبینی انسانی برای ready
if (!only && fs.existsSync('data/daily-knowledge.js')) {
  const { DAILY_KNOWLEDGE } = await import('file://' + path.resolve('data/daily-knowledge.js'));
  const errs = V.findings.filter(f => f.sev === 'E' && f.where?.startsWith('daily-knowledge/'));
  const checks = [{ name: 'کارت‌های علمی: منبع کامل (DK01/DK02)', ok: !errs.length, hint: errs[0] ? `${errs[0].where}: ${errs[0].msg}` : '' }];
  if (target === 'ready') {
    const left = DAILY_KNOWLEDGE.filter(d => !['self_reviewed', 'expert_reviewed'].includes(d.reviewStatus));
    checks.push({ name: 'کارت‌های علمی: بازبینی انسانی', ok: !left.length, hint: `${left.length} کارت بازبینی نشده` });
  }
  results.push({ id: 'daily-knowledge', status: '—', target, pass: checks.every(c => c.ok), checks });
}
let failedAny = false;
for (const r of results) {
  console.log(`\n${r.pass ? '✅' : '❌'} ${r.id} (status فعلی: ${r.status} → ${r.target})`);
  for (const c of r.checks) console.log(`   ${c.ok ? '✓' : '✗'} ${c.name}${c.ok || !c.hint ? '' : '  — ' + c.hint}`);
  if (!r.pass) failedAny = true;
}
if (PROMOTE) {
  let src = fs.readFileSync('data/courses.js', 'utf8'); let n = 0;
  for (const r of results.filter(r => r.pass)) { const re = new RegExp(`(\\{ id:'${r.id}'.*?status:')(\\w+)(')`); if (re.test(src)) { src = src.replace(re, `$1${r.target}$3`); n++; } }
  fs.writeFileSync('data/courses.js', src); console.log(`\nارتقا داده شد: ${n} درس (فقط درس‌های سبز)`);
}
fs.writeFileSync('reports/readiness.json', JSON.stringify(results, null, 1));
process.exit(failedAny ? 1 : 0);
