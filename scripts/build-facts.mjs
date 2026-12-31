#!/usr/bin/env node
// build-facts.mjs — md → <sub>.facts.js  (+ Lint)   |  schemaVersion 1
// usage: node scripts/build-facts.mjs <subId> <PREFIX> <out.js> <file.md ...> [--report out.json] [--strict-sources]
import fs from 'node:fs';
import crypto from 'node:crypto';

const argv = process.argv.slice(2);
const flags = { report: null, strictSources: false, termsMap: null, lock: 'content-lock.json', changelog: 'docs/CHANGELOG-content.md', noLockWrite: false, reason: '', cosmetic: false };
const pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--report') flags.report = argv[++i];
  else if (argv[i] === '--terms-map') flags.termsMap = argv[++i];
  else if (argv[i] === '--strict-sources') flags.strictSources = true;
  else if (argv[i] === '--lock') flags.lock = argv[++i];
  else if (argv[i] === '--changelog') flags.changelog = argv[++i];
  else if (argv[i] === '--no-lock-write') flags.noLockWrite = true;
  else if (argv[i] === '--cosmetic') flags.cosmetic = true;   // V6.5.4.7: اصلاحِ صرفاً ظاهری (مثل جهت فلش‌ها): rev بالا نمی‌رود و هشِ قبلی در hashAliases می‌ماند
  else if (argv[i] === '--reason') flags.reason = argv[++i];
  else pos.push(argv[i]);
}
const [subId, PREFIX, outFile, ...files] = pos;
if (!subId || !PREFIX || !outFile || !files.length) {
  console.error('usage: build-facts.mjs <subId> <PREFIX> <out.js> <files.md...> [--report r.json]');
  process.exit(2);
}

const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';
const en = s => s.replace(/[۰-۹٠-٩]/g, c => String(FA.includes(c) ? FA.indexOf(c) : AR.indexOf(c)));
const norm = s => s.normalize('NFC').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
const h8 = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);

const errors = [], warns = [];
const E = (code, file, line, msg) => errors.push({ code, file, line, msg });
const W = (code, file, line, msg) => warns.push({ code, file, line, msg });

// کلیدهای پیوند (ایموجی → فیلد)
const LINKS = {
  '🔄 متضاد': 'contrast', '🟰 مشابه': 'similar', '⬇️ زیرمجموعه': 'children',
  '🩺 بالینی': 'clinical', '⚡ استثنا': 'exception',
};
const SPLIT_LIST = new Set(['contrast', 'similar', 'children']);   // «،» یا «,» جداکننده
const FIELD = /^(س|ج|منبع|لنگر|اصطلاحات|گونه):\s*(.*)$/;
const ID_RE = new RegExp(`^\\[(${PREFIX}-(\\d{3,4}))\\]\\s*$`);

const facts = [];
let sectionIndex = 0;
const headerClaims = [];   // ادعای سرتیتر: «(۴۰ فکت — PY1-001 تا PY1-040)»

for (const file of files) {
  const lines = fs.readFileSync(file, 'utf8').replace(/\r/g, '').split('\n');
  let section = '', level = 'basic', inFence = false, cur = null, lastKey = null;
  sectionIndex++;
  let levelFacts = 0, levelStartHdr = null;
  const flush = () => { if (cur) { facts.push(cur); cur = null; lastKey = null; } };
  const closeLevel = (ln) => {
    if (levelStartHdr && levelStartHdr.count !== levelFacts)
      E('P03', file, levelStartHdr.line, `سرتیتر ${levelStartHdr.count} فکت ادعا می‌کند، ${levelFacts} پیدا شد`);
    levelFacts = 0;
  };

  lines.forEach((raw, idx) => {
    const ln = idx + 1, line = raw.trim();
    if (ln === 1 && line.startsWith('# ')) {
      const m = line.match(/\(([^)]+)\)/); section = m ? m[1] : line.slice(2).trim(); return;
    }
    if (/^(🟢|🔴)/.test(line)) {
      flush(); closeLevel(ln);
      level = line.startsWith('🟢') ? 'basic' : 'challenge';
      const m = en(line).match(/\((\d+)\s*فکت\s*—\s*([A-Z0-9]+-\d+)\s*تا\s*([A-Z0-9]+-\d+)\)/);
      levelStartHdr = m ? { line: ln, count: +m[1], from: m[2], to: m[3] } : null;
      if (!m) W('P04', file, ln, 'سرتیتر سطح بدون شمارش قابل‌خواندن');
      return;
    }
    if (line.startsWith('```')) { if (inFence) flush(); inFence = !inFence; return; }
    if (!inFence) {
      if (/^📊 جمع نهایی/.test(line)) { flush(); closeLevel(ln); levelStartHdr = null; }
      return;
    }
    if (!line) { flush(); return; }
    const mid = line.match(ID_RE);
    if (mid) {
      flush();
      cur = { id: mid[1], num: +mid[2], level, section, sectionIndex, q: '', a: '', anchor: '', sources: [],
              contrast: [], similar: [], children: [], clinical: [], exception: [], terms: [], _line: ln, _file: file };
      levelFacts++;
      return;
    }
    if (/^\[[A-Z0-9]+-\d+\]/.test(line)) { E('L03', file, ln, `شناسه‌ی نامعتبر یا پیشوند اشتباه: ${line}`); return; }
    if (!cur) { E('P02', file, ln, `خط خارج از فکت: ${line.slice(0, 40)}`); return; }

    if (line === 'پیوند:') { lastKey = 'links'; return; }
    const lk = Object.keys(LINKS).find(k => line.startsWith(k + ':'));
    if (lk) {
      const f = LINKS[lk], val = line.slice(lk.length + 1).trim();
      if (!val) { W('P05', file, ln, `پیوند خالی: ${lk}`); return; }
      if (SPLIT_LIST.has(f)) cur[f].push(...val.split(/[،,]\s*(?![^()]*\))/).map(s => s.trim()).filter(Boolean));
      else cur[f].push(val);
      lastKey = f; return;
    }
    const m = line.match(FIELD);
    if (m) {
      const [, k, v] = m;
      if (k === 'س') cur.q = v;
      else if (k === 'ج') cur.a = v;
      else if (k === 'لنگر') cur.anchor = v;
      else if (k === 'منبع') v.split(';').map(s => s.trim()).filter(Boolean).forEach(s => cur.sources.push(parseSource(s)));
      else if (k === 'اصطلاحات') cur.terms.push(...v.split(/[،,;]\s*/).map(s => s.trim()).filter(Boolean));
      else if (k === 'گونه') cur.species = v.trim();
      lastKey = k; return;
    }
    // ادامه‌ی چندخطی ج:/س:
    if (lastKey === 'ج') { cur.a += ' ' + line; W('P06', file, ln, `ادامه‌ی چندخطی ج: ${cur.id}`); return; }
    if (lastKey === 'س') { cur.q += ' ' + line; W('P06', file, ln, `ادامه‌ی چندخطی س: ${cur.id}`); return; }
    E('P02', file, ln, `خط ناشناخته در ${cur.id}: ${line.slice(0, 50)}`);
  });
  flush(); closeLevel(lines.length);
}

function parseSource(raw) {
  const m = raw.match(/^(.*?),\s*ch\.\s*(\d+)(?:\s*,\s*p\.?\s*(\d+))?(?:\s*\([^)]*\))?$/i);   // «(توضیح)» اختیاریِ پایان منبع: ch.7 (جفت‌شدگی تحریک-انقباض)
  if (m) return { raw, book: m[1].trim(), chapter: +m[2], ...(m[3] ? { page: +m[3] } : {}) };
  return { raw, book: raw, incomplete: true };
}

// ================= Lint =================
if (facts.length === 0) E('P01', files.join(','), 0, '۰ فکت پیدا شد — فرمت/پیشوند را بررسی کنید');

const seen = new Map(), qSeen = new Map();
for (const f of facts) {
  const at = [f._file, f._line];
  if (seen.has(f.id)) E('L01', ...at, `ID تکراری: ${f.id} (قبلاً خط ${seen.get(f.id)})`); else seen.set(f.id, f._line);
  if (!f.q) E('L03', ...at, `${f.id}: سؤال خالی`);
  if (!f.a) E('L03', ...at, `${f.id}: جواب خالی`);
  if (f.a.length > 220) W('L05', ...at, `${f.id}: پاسخ ${f.a.length} کاراکتر (>۲۲۰)`);
  if (!f.anchor) W('P07', ...at, `${f.id}: لنگر ندارد`);
  if (!f.sources.length) E('L04', ...at, `${f.id}: منبع ندارد`);
  f.sources.filter(s => s.incomplete).forEach(s =>
    (flags.strictSources ? E : W)('L04', ...at, `${f.id}: منبع ناقص «${s.raw}» (فصل ندارد) — از کتاب اصلاح شود`));
  const nq = norm(f.q);
  if (qSeen.has(nq)) W('L16', ...at, `${f.id}: سؤال شبیه ${qSeen.get(nq)}`); else qSeen.set(nq, f.id);
  if (!/[a-z]/i.test(f.a) && f.a.length < 8) W('P08', ...at, `${f.id}: جواب بسیار کوتاه`);
}
// L02: شکاف شماره = هشدار (E2)
const nums = facts.map(f => f.num).sort((a, b) => a - b);
for (let i = 1; i < nums.length; i++)
  if (nums[i] - nums[i - 1] > 1 && nums[i] !== nums[i - 1])
    W('L02', files[0], 0, `شکاف شماره: ${PREFIX}-${String(nums[i - 1]).padStart(3, '0')} → ${PREFIX}-${String(nums[i]).padStart(3, '0')}`);
// ترتیب فایل‌ها = ترتیب شماره‌ها؟
for (let i = 1; i < facts.length; i++)
  if (facts[i].num < facts[i - 1].num) W('P09', facts[i]._file, facts[i]._line, `ترتیب شماره بر هم خورده: ${facts[i].id}`);

// ================= پیوند اصطلاح (اختیاری) =================
// --terms-map term-links.json : فقط «high» اعمال می‌شود؛ خط «اصطلاحات:» دستی در md اولویت دارد
if (flags.termsMap) {
  const tm = JSON.parse(fs.readFileSync(flags.termsMap, 'utf8')).links || {};
  for (const f of facts) {
    f.termsApproved = [...f.terms];                       // فقط خط «اصطلاحات:» دستی در md = تأییدشده (اصل ۸)
    f.termsProposed = (tm[f.id]?.high || []).filter(id => !f.terms.includes(id));
    f.terms.push(...f.termsProposed);
  }
}
for (const f of facts) { f.termsApproved ??= [...f.terms]; f.termsProposed ??= []; }

// ================= Hash (E3) =================
for (const f of facts) {
  f.species = f.species || 'unspecified';                         // E9
  const hints = [...f.clinical, ...f.exception];
  f.contentHash = h8([f.q, f.a, f.anchor, f.sources.map(s => s.raw).join('|'), hints.join('|'), f.species].map(norm).join('\u241F'));
  f.metaHash = h8([f.terms.join('|'), f.section, f.level, f.contrast.join('|'), f.similar.join('|'), f.children.join('|')].map(norm).join('\u241F'));
}

// ================= قفل محتوا: rev++ فقط برای فکت تغییرکرده + CHANGELOG =================
let lock = { schema: 1, courses: {} };
const lockExisted = fs.existsSync(flags.lock);
if (lockExisted) { try { lock = JSON.parse(fs.readFileSync(flags.lock, 'utf8')); } catch { E('L17', flags.lock, 0, 'content-lock.json خراب است'); } }
lock.courses ??= {};
const lc = lock.courses[subId] ??= { facts: {}, retired: [] };
const changes = [];
for (const f of facts) {
  const old = lc.facts[f.id];
  if (lc.retired.includes(f.id)) W('L17', f._file, f._line, `${f.id}: شناسه‌ی بازنشسته دوباره استفاده شده`);
  if (!old) { f.rev = 1; if (lockExisted && Object.keys(lc.facts).length) changes.push(`${f.id}: افزوده شد`); }
  else if (old.hash !== f.contentHash && flags.cosmetic) {   // اصلاح ظاهری: rev ثابت؛ مرورهای قبلی با هشِ قدیمی «اصلاح‌شده» حساب نمی‌شوند
    f.rev = old.rev || 1; f.hashAliases = [...new Set([...(old.aliases || []), old.hash])];
    changes.push(`${f.id}: اصلاح ظاهری (بدون تغییر rev ${f.rev})`);
  }
  else if (old.hash !== f.contentHash) { f.rev = (old.rev || 1) + 1; changes.push(`${f.id}: متن اصلاح شد (rev ${old.rev || 1} → ${f.rev})`); }   // ویرایش واقعی: نام‌های مستعار هش پاک می‌شود
  else { f.rev = old.rev || 1; if (old.aliases?.length) f.hashAliases = old.aliases; }
}
const nowIds = new Set(facts.map(f => f.id));
for (const id of Object.keys(lc.facts)) if (!nowIds.has(id)) { if (!lc.retired.includes(id)) lc.retired.push(id); changes.push(`${id}: بازنشسته شد`); delete lc.facts[id]; }
for (const f of facts) lc.facts[f.id] = { hash: f.contentHash, rev: f.rev, ...(f.hashAliases?.length ? { aliases: f.hashAliases } : {}) };

// ================= خروجی =================
const clean = facts.map(({ num, _line, _file, ...r }) => r);
const counts = {
  facts: facts.length,
  basic: facts.filter(f => f.level === 'basic').length,
  challenge: facts.filter(f => f.level === 'challenge').length,
  incompleteSources: facts.filter(f => f.sources.some(s => s.incomplete)).length,
  sections: sectionIndex,
  proposedLinkFacts: facts.filter(f => f.termsProposed.length).length,
  approvedLinkFacts: facts.filter(f => f.termsApproved.length).length,
};
const report = { subId, prefix: PREFIX, counts, errors, warnings: warns, changes };

if (flags.report) fs.writeFileSync(flags.report, JSON.stringify(report, null, 2));
const label = `${subId} (${PREFIX}): ${counts.facts} facts | ${errors.length} errors | ${warns.length} warnings | basic ${counts.basic} / challenge ${counts.challenge} | incomplete sources ${counts.incompleteSources}`;
if (errors.length) {
  console.error('✗ ' + label);
  errors.slice(0, 12).forEach(e => console.error(`  [${e.code}] ${e.file.split('/').pop()}:${e.line} ${e.msg}`));
  process.exit(1);
}
if (!flags.noLockWrite) {
  fs.writeFileSync(flags.lock, JSON.stringify(lock, null, 1) + '\n');
  if (changes.length) {
    const head = fs.existsSync(flags.changelog) ? '' : '# CHANGELOG محتوا (تولیدشده توسط build-facts)\n';
    fs.appendFileSync(flags.changelog, `${head}\n## ${new Date().toISOString().slice(0, 10)} — ${subId}${flags.reason ? ' — ' + flags.reason : ''}\n${changes.map(c => '- ' + c).join('\n')}\n`);
  }
}
const exportName = subId.toUpperCase() + '_FACTS';
const js = `// ⚠️ تولیدشده توسط scripts/build-facts.mjs — دستی ویرایش نکنید؛ md را ویرایش و دوباره بسازید.\n` +
  `export const ${exportName} = ${JSON.stringify({ schemaVersion: 1, subId, prefix: PREFIX, counts, facts: clean }, null, 1)};\n`;
fs.writeFileSync(outFile, js);
console.log('✓ ' + label);
warns.slice(0, 15).forEach(w => console.log(`  ~ [${w.code}] ${w.file.split('/').pop()}:${w.line} ${w.msg}`));
if (warns.length > 15) console.log(`  … و ${warns.length - 15} هشدار دیگر`);
