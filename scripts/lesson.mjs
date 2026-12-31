#!/usr/bin/env node
// lesson.mjs — چرخه‌ی افزودن درس (بخش ۲۲) بدون دست‌زدن به app.js
//   init <subId>      → content/<subId>/ + قالب md (پارسر-سازگار)
//   check <subId>     → build + lint همان درس
//   activate <subId>  → content.facts و status:'beta' در courses.js (فقط اگر build/lint خطا نداشته باشد)
//   checklist <subId> → چک‌لیست ۱۳ مرحله‌ای بخش ۲۲ با وضعیت خودکار
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [cmd, subId] = process.argv.slice(2);
const { COURSES } = await import('file://' + path.resolve('data/courses.js'));
const sub = COURSES.flatMap(c => c.subs).find(s => s.id === subId);
if (!cmd || !sub) { console.error('usage: lesson.mjs init|check|activate|checklist <subId>   (subId باید در courses.js باشد)'); process.exit(2); }
const dir = `content/${subId}`; const P = sub.prefix;
const run = (f, a) => spawnSync('node', [f, ...a], { stdio: 'inherit' }).status === 0;
const mdFiles = () => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => path.join(dir, f)) : [];

if (cmd === 'init') {
  fs.mkdirSync(dir, { recursive: true });
  const f = `${dir}/بخش ۱(عنوان بخش).md`;
  if (fs.existsSync(f) || mdFiles().length) { console.log('md از قبل وجود دارد؛ چیزی ساخته نشد'); process.exit(0); }
  fs.writeFileSync(f, `# بخش ۱ — عنوان بخش (${sub.name})

🟢 پایه (1 فکت — ${P}-001 تا ${P}-001)

\`\`\`
[${P}-001]
س: سؤال کوتاه و دقیق
ج: پاسخ کوتاه (≤۲۲۰ کاراکتر)
منبع: Guyton 13th, ch.4
لنگر: عبارت یادآور کوتاه
پیوند:
🩺 بالینی: مثال بالینی
\`\`\`
`);
  console.log(`✓ ${f}\nقالب را با محتوای واقعی عوض کن؛ سپس: node scripts/lesson.mjs check ${subId}`);
} else if (cmd === 'check') {
  if (!mdFiles().length) { console.error('md پیدا نشد'); process.exit(1); }
  const ok = run('scripts/build-facts.mjs', [subId, P, `data/${subId}.facts.js`, ...mdFiles(), '--report', `reports/${subId}.lint.json`]) && run('scripts/build-manifest.mjs', []) ;
  process.exit(ok ? 0 : 1);
} else if (cmd === 'activate') {
  if (!mdFiles().length) { console.error('md پیدا نشد'); process.exit(1); }
  if (!run('scripts/build-facts.mjs', [subId, P, `data/${subId}.facts.js`, ...mdFiles(), '--report', `reports/${subId}.lint.json`])) process.exit(1);
  let src = fs.readFileSync('data/courses.js', 'utf8');
  const re = new RegExp(`(\\{ id:'${subId}'.*?)content:\\{[^}]*\\}, status:'\\w+'`);
  if (!re.test(src)) { console.error('ردیف درس در courses.js الگوی انتظار را ندارد'); process.exit(1); }
  src = src.replace(re, `$1content:{ facts:'./data/${subId}.facts.js' }, status:'beta'`); fs.writeFileSync('data/courses.js', src);
  const ok = run('scripts/build-manifest.mjs', []) && run('scripts/build-precache.mjs', []) && run('scripts/validate-content.mjs', ['--sub', subId]);
  console.log(ok ? `✓ ${subId} → status:'beta'. برای ready: node scripts/readiness-gate.mjs --sub ${subId} --promote` : '✗ lint خطا دارد؛ courses.js را برگردان (status را hidden بگذار) و اصلاح کن');
  process.exit(ok ? 0 : 1);
} else if (cmd === 'checklist') {
  const has = fs.existsSync(`data/${subId}.facts.js`), lint = fs.existsSync(`reports/${subId}.lint.json`) ? JSON.parse(fs.readFileSync(`reports/${subId}.lint.json`, 'utf8')) : null;
  const R = fs.existsSync(`${dir}/READINESS.json`) ? JSON.parse(fs.readFileSync(`${dir}/READINESS.json`, 'utf8')) : {};
  const x = b => (b ? '[x]' : '[ ]');
  console.log([`چک‌لیست افزودن «${sub.name}» (${subId}, ${P})`,
    `${x(mdFiles().length)} ۱. md در ${dir}/`, `${x(!!sub.prefix)} ۲. prefix در courses.js`, `${x(has)} ۳. build-facts`, `${x(lint && !(lint.errors || []).length && !(lint.warnings || []).some(w => w.code === 'L04'))} ۴. Lint ۰ خطا/۰ هشدار منبع`,
    `${x(sub.content?.facts && sub.status !== 'hidden')} ۵. content + status ≥ beta`, `${x(has && fs.existsSync('data/precache.json') && fs.readFileSync('data/precache.json', 'utf8').includes(`${subId}.facts.js`))} ۶. مانیفست/precache`,
    `${x(R.manualSession10)} ۷. ۱۰ کارت دستی`, `${x(R.sample30?.done)} ۸. نمونه‌ی ۳۰ فکتی`, `${x(R.sensitive?.mode)} ۹. حساس‌ها`, `${x(sub.status === 'ready')} ۱۰. status:ready با Gate`,
    '[ ] ۱۱. (بعداً) اصطلاحات', '[ ] ۱۲. (بعداً) داستان‌ها', '[ ] ۱۳. مرور docs/CHANGELOG-content.md'].join('\n'));
}
