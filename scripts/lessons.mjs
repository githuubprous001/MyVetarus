#!/usr/bin/env node
// lessons.mjs — چرخه‌ی «درس JSON» (data/lessons/<subId>/) بدون دست‌زدن به app.js
//   status                     → جدول وضعیت ۲۰ درس (خالی | خطا | آماده) + شمارش مبحث/اصطلاح/چکیده/پیوند
//   check <subId|all> [--max N]→ اعتبارسنجی کامل؛ گزارش reports/<subId>.lint.json؛ خروج ۱ اگر خطا
//   activate <subId>           → check بدون خطا ← status:'beta' در courses.js ← precache/manifest ← validate-content
//   deactivate <subId>         → status:'hidden'
// قوانین و کدها: docs/PROMPT-LESSON-JSON.md
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, allSubs, subOf, checkLesson, lintReport, setRowStatus, hasLegacy } from './lib/lessons.mjs';

const args = process.argv.slice(2);
const cmd = args[0], target = args[1];
const maxIdx = args.indexOf('--max'); const MAX = maxIdx > -1 ? +args[maxIdx + 1] : 25;
const quiet = args.includes('--quiet');
const run = (f, a = []) => spawnSync('node', [path.join(ROOT, 'scripts', f), ...a], { stdio: 'inherit', cwd: ROOT }).status === 0;

function writeReport(sub, res) {
  if (res.state === 'missing') return;
  fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'reports', `${sub.id}.lint.json`), JSON.stringify(lintReport(sub, res), null, 2) + '\n');
}
function print(sub, res) {
  const E = res.findings.filter(f => f.sev === 'E'), W = res.findings.filter(f => f.sev === 'W');
  const s = res.summary;
  console.log(`${res.state === 'ok' ? '✓' : res.state === 'missing' ? '·' : '✗'} ${sub.id.padEnd(9)} ${sub.name}` + (s ? `  — ${s.topics} مبحث، ${s.terms} اصطلاح (T1 ${s.tier1}/T2 ${s.tier2})، ${s.facts} چکیده (پایه ${s.basic}/چالشی ${s.challenge})، ${s.links} پیوند` : '  — خالی (lesson.json نیست)'));
  if (quiet && !E.length) return;
  for (const f of [...E, ...W].slice(0, MAX)) console.log(`    ${f.sev === 'E' ? 'خطا ' : 'هشدار'} ${f.code}  ${f.file}: ${f.msg}`);
  const rest = E.length + W.length - MAX; if (rest > 0) console.log(`    … و ${rest} مورد دیگر (--max ${E.length + W.length} برای همه)`);
  if (s && (E.length || W.length)) console.log(`    جمع: ${E.length} خطا، ${W.length} هشدار`);
  if (s && !E.length && hasLegacy(sub)) console.log(`    ℹ️  ${sub.id} هنوز قالب قدیمی در courses.js دارد و برنامه همان را می‌خواند؛ برای جایگزینی: node scripts/lessons.mjs activate ${sub.id}`);
}

if (cmd === 'status') {
  console.log('درس        وضعیت   مبحث  اصطلاح  چکیده  پیوند  بدون‌فکت  بدون‌اصطلاح  خطا/هشدار   courses.js');
  for (const sub of allSubs()) {
    const r = await checkLesson(sub);
    const s = r.summary, E = r.findings.filter(f => f.sev === 'E').length, W = r.findings.length - E;
    const st = r.state === 'missing' ? '—' : r.state === 'ok' ? '✓' : '✗';
    console.log(`${sub.id.padEnd(10)} ${st.padEnd(6)} ${String(s?.topics ?? '').padStart(5)} ${String(s?.terms ?? '').padStart(8)} ${String(s?.facts ?? '').padStart(6)} ${String(s?.links ?? '').padStart(6)} ${String(s?.termsWithoutFacts ?? '').padStart(9)} ${String(s?.factsWithoutTerms ?? '').padStart(12)}  ${`${E}/${W}`.padStart(9)}   ${sub.status}`);
  }
} else if (cmd === 'check') {
  const subs = target === 'all' ? allSubs() : [subOf(target)].filter(Boolean);
  if (!subs.length) { console.error('usage: lessons.mjs check <subId|all>   (subId باید در courses.js باشد)'); process.exit(2); }
  let bad = 0;
  for (const sub of subs) {
    const r = await checkLesson(sub); writeReport(sub, r);
    if (r.state === 'missing' && target === 'all') continue;     // درسِ هنوز نیامده خطا نیست
    print(sub, r); if (r.state === 'error') bad++;
  }
  process.exit(bad ? 1 : 0);
} else if (cmd === 'activate' || cmd === 'deactivate') {
  const sub = subOf(target);
  if (!sub) { console.error('usage: lessons.mjs activate|deactivate <subId>'); process.exit(2); }
  if (cmd === 'activate') {
    const r = await checkLesson(sub); writeReport(sub, r); print(sub, r);
    if (r.state !== 'ok') { console.error(r.state === 'missing' ? '✗ lesson.json پیدا نشد' : '✗ خطا دارد؛ اول اصلاح کن'); process.exit(1); }
  }
  const p = path.join(ROOT, 'data/courses.js');
  try { fs.writeFileSync(p, setRowStatus(fs.readFileSync(p, 'utf8'), sub.id, cmd === 'activate' ? 'beta' : 'hidden', { dirOnly: cmd === 'activate' })); }
  catch (e) { console.error(e.message); process.exit(1); }
  if (cmd === 'activate' && hasLegacy(sub)) console.log(`ℹ️  قالب قدیمی ${sub.id} (data/${sub.id}.js و .facts.js) از courses.js برداشته شد؛ فایل‌هایش را بعد از اطمینان می‌توانی پاک کنی.`);
  const ok = run('build-manifest.mjs') && run('build-precache.mjs') && run('validate-content.mjs', ['--sub', sub.id]);
  console.log(ok ? `✓ ${sub.id} → ${cmd === 'activate' ? "beta" : 'hidden'}. برای ready: node scripts/readiness-gate.mjs --sub ${sub.id} --promote` : '✗ validate-content خطا داد؛ خروجی بالا را ببین');
  process.exit(ok ? 0 : 1);
} else {
  console.error('usage: lessons.mjs status | check <subId|all> | activate <subId> | deactivate <subId>');
  process.exit(2);
}
