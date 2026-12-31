#!/usr/bin/env node
// review-sample.mjs — برگه‌ی بازبینی انسانی (بخش ۱۰/۲۰، فاز ۶ وظیفه ۴):
//   ۱) نمونه‌ی تصادفی ۳۰ فکتی (seeded، طبقه‌بندی‌شده بر بخش‌ها) برای تطبیق با منبع چاپی
//   ۲) همه‌ی فکت‌های «حساس» (عدد/واحد، دارو/دوز/سم، بالینی، تفاوت گونه‌ای)
//   node scripts/review-sample.mjs physio1 [--seed v6-beta1] [--n 30]   → reports/<sub>.review-sample.md
// ⚠️ تشخیص «حساس» heuristic است (کمینه‌ی پوشش)؛ فهرست را خودتان کامل کنید. تأیید علمی را انسان می‌دهد.
import fs from 'node:fs';
const [subId = 'physio1', ...rest] = process.argv.slice(2).filter(a => !a.startsWith('--') || true);
const opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const seed = opt('seed', 'v6-beta1'), N = +opt('n', 30);
// درس‌ها از JSON خوانده می‌شوند (data/lessons/<id>/)، با همان بارگذار برنامه
const { loadLessonDir } = await import(new URL('../content/lesson-json.js', import.meta.url).href);
const { diskFetchJson } = await import(new URL('./lib/lessons.mjs', import.meta.url).href);
const { facts } = await loadLessonDir(`./data/lessons/${subId}/`, { fetchJson: diskFetchJson(), subId });

function rng(str) { let h = 1779033703 ^ str.length; for (const c of str) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
const rand = rng(seed);

const UNIT = /([0-9۰-۹][0-9۰-۹.,/]*\s*(mV|mmHg|mOsm|mmol|mM|µM|Hz|ms|%|٪|°C|kg|g\/|mL|mEq|m\/s|nm|µm|pH|ساعت|درصد)|[+\-−]\s?[0-9۰-۹]+\s*(mV|mmHg))/i;
const DRUG = /(دارو|دوز|درمان|مهارکننده|آنتاگونیست|آگونیست|بلوک‌کننده|مسموم|سم |toxin|توکسین|کزاز|بوتولینوم|کورار|آتروپین|نئوستیگمین|لیدوکائین|digoxin|دیگوکسین|آنتی‌بیوتیک)/i;
const SPECIES = /(گونه|سگ|گربه|اسب|نشخوارکننده|گاو|پرنده|طیور)/;
const reasons = f => {
  const t = [f.q, f.a, f.anchor].join(' '); const r = [];
  if (UNIT.test(t)) r.push('عدد+واحد'); if (DRUG.test(t)) r.push('دارو/سم'); if (SPECIES.test(t)) r.push('گونه');
  return r;
};
const sensitive = facts.map(f => ({ f, r: reasons(f) })).filter(x => x.r.length);

// نمونه‌ی طبقه‌بندی‌شده: به‌تساوی از هر بخش
const bySec = new Map(); for (const f of facts) (bySec.get(f.sectionIndex) || bySec.set(f.sectionIndex, []).get(f.sectionIndex)).push(f);
const secs = [...bySec.keys()].sort(); const sample = []; let per = Math.floor(N / secs.length), extra = N - per * secs.length;
for (const [i, k] of secs.entries()) { const pool = [...bySec.get(k)]; const take = per + (i < extra ? 1 : 0);
  for (let j = 0; j < take && pool.length; j++) sample.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]); }
sample.sort((a, b) => a.id.localeCompare(b.id));

const card = (f, extra = '') => `### ${f.id} · ${f.level === 'basic' ? 'پایه' : 'چالشی'} · ${f.section}${extra}\n- **س:** ${f.q}\n- **ج:** ${f.a}\n- **لنگر:** ${f.anchor}\n- **منبع:** ${(f.sources || []).map(s => s.raw || s).join(' ؛ ')}\n- نتیجه: [ ] درست  [ ] نیاز به اصلاح (بنویس چه) ______  | صفحه‌ی منبع: ____\n`;
const md = [`# برگه‌ی بازبینی — ${subId}`, `تولید: seed=\`${seed}\` (با همین seed همین نمونه دوباره ساخته می‌شود)`, '',
  '**روش:** هر مورد را با کتاب چاپی تطبیق بده. خطا را در JSON همان درس (data/lessons/) اصلاح کن؛ قفل محتوا: README ← «قفل محتوا».', '',
  `## الف) نمونه‌ی ${sample.length} فکتی تصادفی`, '', ...sample.map(f => card(f)),
  `## ب) فکت‌های حساس (${sensitive.length} از ${facts.length}) — بازبینی انسان متخصص یا نشان \`self_reviewed\``, '',
  ...sensitive.map(x => card(x.f, ` · ⚠️ ${x.r.join('، ')}`))].join('\n');
fs.mkdirSync('reports', { recursive: true }); fs.writeFileSync(`reports/${subId}.review-sample.md`, md);
console.log(`✓ reports/${subId}.review-sample.md — نمونه ${sample.length}، حساس ${sensitive.length}/${facts.length} (${Math.round(sensitive.length / facts.length * 100)}٪)`);
