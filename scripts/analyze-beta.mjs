#!/usr/bin/env node
// analyze-beta.mjs — تحلیل بتا از فایل‌های پشتیبان JSON که بتاتسترها دستی می‌فرستند (۱۵.۳، فاز ۷).
//   node scripts/analyze-beta.mjs <پوشه‌ی پشتیبان‌ها> [--out reports/beta-analysis.md]
// هیچ داده‌ی شخصی/متن چت لازم نیست. ۱۰–۲۰ نفر: «جهت‌دهنده است، نه آماری».
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2]; const out = (process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'reports/beta-analysis.md');
if (!dir || !fs.existsSync(dir)) { console.error('usage: analyze-beta.mjs <dir-of-backup-json> [--out file]'); process.exit(2); }
const DAY = 86400000;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
const users = [];
const lapseByFact = new Map();
for (const f of files) {
  let raw; try { raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { console.warn('⚠️ نامعتبر:', f); continue; }
  const t = raw.tables || raw;                                  // فرمت v5 (tables) یا قدیمی
  const act = (t.activity || []).map(a => ({ type: a.type, ts: a.timestamp, p: (() => { try { return JSON.parse(a.payload || '{}'); } catch { return {}; } })() })).filter(a => a.ts);
  const termRev = act.filter(a => ['term_reviewed', 'term_graded'].includes(a.type)), factRev = act.filter(a => a.type === 'fact_reviewed');
  const rev = [...termRev, ...factRev]; if (!act.length && !(t.factMastery || []).length && !(t.mastery || []).length) { users.push({ f, empty: true }); continue; }
  const stamps = (rev.length ? rev : act).map(a => a.ts).sort((a, b) => a - b); const first = stamps[0];
  const days = new Map(); for (const a of rev) { const d = Math.floor((a.ts - first) / DAY); days.set(d, (days.get(d) || 0) + 1); }
  const activeDays = [...days.keys()].sort((a, b) => a - b);
  users.push({ f, first, activeDays: activeDays.length, span: Math.max(0, ...activeDays) + 1, day3: activeDays.some(d => d >= 3), day7: activeDays.some(d => d >= 7), day14: activeDays.some(d => d >= 14),
    perActiveDay: activeDays.length ? Math.round(rev.length / activeDays.length) : 0, termReviews: termRev.length || (t.mastery || []).reduce((n, m) => n + (m.reps || 0), 0), factReviews: factRev.length || (t.factMastery || []).reduce((n, m) => n + (m.reps || 0), 0),
    reports: (t.outbox || []).filter(o => o.type === 'fact_error').length, hardFacts: (t.factStates || []).filter(s => s.isHard).length, leeches: (t.factStates || []).filter(s => s.isLeech).length });
  for (const m of t.factMastery || []) if (m.lapses) lapseByFact.set(m.factId, (lapseByFact.get(m.factId) || 0) + m.lapses);
}
const real = users.filter(u => !u.empty); const n = real.length || 1; const pct = x => Math.round(x / n * 100) + '٪';
const sum = k => real.reduce((a, u) => a + (u[k] || 0), 0);
const totalRev = sum('termReviews') + sum('factReviews'); const factShare = totalRev ? Math.round(sum('factReviews') / totalRev * 100) : 0;
const top = [...lapseByFact].sort((a, b) => b[1] - a[1]).slice(0, 20);
const dec = [];
dec.push(`- **تصمیم ۱ (Fact deck استفاده شد؟):** سهم مرور فکت ${factShare}٪ از ${totalRev} مرور. ${factShare < 10 || factShare > 90 ? '⚠️ یکی از دو deck زیر ۱۰٪ است — علت را از بتاتسترها بپرس.' : 'هر دو deck استفاده شده‌اند.'}`);
dec.push(`- **بازگشت:** روز ۳ ${pct(real.filter(u => u.day3).length)}، روز ۷ ${pct(real.filter(u => u.day7).length)}، روز ۱۴ ${pct(real.filter(u => u.day14).length)} (هدف روز ۷ ≥ ۳۰–۴۰٪). ${real.filter(u => u.day3).length / n < 0.3 ? '⚠️ اکثریت قبل از روز ۳ ترک کرده‌اند → مشکل **محصول** است، نه معماری (۱۵.۲).' : ''}`);
const md = ['# تحلیل بتا', `تاریخ: ${new Date().toISOString().slice(0, 10)} — ${real.length} فایل معتبر (${users.length - real.length} خالی/نامعتبر) — ⚠️ آمار جهت‌دهنده است، نه معتبر آماری.`, '',
  '## نتیجه برای فاز ۷', ...dec, '',
  '| معیار | مقدار | هدف |', '|---|---|---|',
  `| میانگین کارت در روز فعال | ${Math.round(sum('perActiveDay') / n)} | ≥ ۱۰ |`, `| میانگین روزهای فعال | ${(sum('activeDays') / n).toFixed(1)} | — |`,
  `| گزارش خطا (کل) | ${sum('reports')} | بررسی نوع (علمی؟) |`, `| فکت‌های «سخت» (مجموع) | ${sum('hardFacts')} | — |`, `| کارت مزاحم (leech) | ${sum('leeches')} | بازبینی لنگر |`, '',
  '## ۲۰ فکت با بیشترین فراموشی (بازبینی لنگر/متن)', ...(top.length ? top.map(([id, c]) => `- ${id}: ${c} فراموشی`) : ['- داده‌ای نیست']), '',
  '## هنوز از بتاتسترها بپرس (در داده نیست)', '- کدام درس را بیشتر می‌خواهی؟ (اولویت رول‌آوت — تصمیم ۲)', '- آیا «Concept/Browse» لازم است؟ (تصمیم ۳)', '- چه چیزی در چت جواب نگرفت؟ + «کاش اپ … داشت»', '- مصرف AI: از `/api/admin/summary` (admin.html) → توکن/کاربر/روز (تصمیم ۴)', '- مدل درآمدی (تصمیم ۵): قیمت قابل‌قبول؟',
  '', '## به‌ازای کاربر', '| فایل | روز فعال | بازه | روز۳ | روز۷ | کارت/روز | فکت | اصطلاح |', '|---|---|---|---|---|---|---|---|',
  ...real.map(u => `| ${u.f} | ${u.activeDays} | ${u.span} | ${u.day3 ? '✓' : '—'} | ${u.day7 ? '✓' : '—'} | ${u.perActiveDay} | ${u.factReviews} | ${u.termReviews} |`)].join('\n');
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, md); console.log(`✓ ${out} — ${real.length} کاربر | فکت ${factShare}٪ | روز۷ ${pct(real.filter(u => u.day7).length)}`);
