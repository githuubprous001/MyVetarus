#!/usr/bin/env node
// ============================================================
// scripts/content-lock.mjs — قفل «شناسه ← متن» برای اصطلاح‌ها و چکیده‌های درس‌های JSON
// پیشرفت کاربر به شناسه وصل است؛ پس معنای هیچ شناسه‌ای نباید بی‌خبر عوض شود.
// فایل قفل: content-lock.json (دستی ویرایش نشود). متن اصلی: اصطلاح = en و fa | چکیده = contentHash (q,a,anchor,sources,clinical,exception,species) + rev
// بخش‌ها: ۱) خواندن  ۲) بررسی  ۳) دستورها: check | add | approve <ID> | retire <ID>
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { loadLessonDir } from '../content/lesson-json.js';

const FILE = 'content-lock.json';
const KINDS = [['terms', 'اصطلاح'], ['facts', 'چکیده']];
const die = msg => { console.error('✗ ' + msg); process.exit(1); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- ۱) خواندن ----------
if (!fs.existsSync(FILE)) die(`${FILE} نیست. آن را از نسخه‌ی قبل برگردان (خودکار ساخته نمی‌شود تا قفل بی‌صدا از نو نوشته نشود).`);
let lock;
try { lock = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { die(`${FILE} خراب است: ${e.message}`); }
lock.courses ??= {};

const record = {
  terms: t => ({ en: t.en, fa: t.fa }),
  facts: f => ({ hash: f.contentHash, rev: f.rev, ...(f.hashAliases?.length ? { aliases: f.hashAliases } : {}), q: f.q, a: f.a }),
};
const textKey = { terms: r => JSON.stringify([r.en, r.fa]), facts: r => JSON.stringify([r.q, r.a]) };

const fetchJson = async url => JSON.parse(fs.readFileSync(path.resolve(String(url)), 'utf8'));
const root = 'data/lessons';
const onDisk = fs.existsSync(root) ? fs.readdirSync(root).filter(d => fs.existsSync(`${root}/${d}/lesson.json`)) : [];
const lessons = [...new Set([...onDisk, ...Object.keys(lock.courses).filter(id => lock.courses[id].terms)])].sort();

// ---------- ۲) بررسی ----------
const errors = [], fresh = [], data = {};
const retired = new Set(Object.values(lock.courses).flatMap(c => c.retired || []));
for (const les of lessons) {
  let d = { terms: [], facts: [] };
  if (onDisk.includes(les)) {
    try { d = await loadLessonDir(`${root}/${les}/`, { fetchJson, subId: les }); }
    catch (e) { errors.push({ les, type: 'load', msg: `${les}: درس خوانده نشد (${e.message})` }); continue; }
  }
  data[les] = d;
  for (const [kind, fa] of KINDS) {
    const locked = lock.courses[les]?.[kind] || {}, now = new Map();
    for (const item of d[kind]) {
      if (now.has(item.id)) errors.push({ les, id: item.id, msg: `${item.id}: شناسه‌ی تکراری` });
      now.set(item.id, record[kind](item));
    }
    const owner = new Map(Object.entries(locked).map(([id, r]) => [textKey[kind](r), id]));
    for (const [id, r] of now) {
      const old = locked[id];
      if (retired.has(id)) errors.push({ les, id, msg: `${id}: شناسه‌ی بازنشسته دوباره استفاده شده؛ شناسه‌ی تازه بده` });
      else if (old && same(old, r)) continue;
      else {
        const from = owner.get(textKey[kind](r));
        if (from && from !== id && (!old || textKey[kind](old) !== textKey[kind](r)))
          errors.push({ les, id, msg: `${id}: جابه‌جایی شناسه؛ متنِ این ${fa} در قفل مال ${from} است` });
        else if (old) errors.push({ les, id, msg: `${id}: متن اصلی ${fa} عوض شده${textKey[kind](old) === textKey[kind](r) ? ' (منبع، نکته، لنگر یا rev)' : `\n    قفل: ${kind === 'terms' ? `${old.en} | ${old.fa}` : `${old.q} | ${old.a}`}\n    فعلی: ${kind === 'terms' ? `${r.en} | ${r.fa}` : `${r.q} | ${r.a}`}`}` });
        else fresh.push({ les, kind, id, r });
      }
    }
    for (const id of Object.keys(locked)) if (!now.has(id)) errors.push({ les, id, msg: `${id}: ${fa} بدون ثبتِ بازنشستگی حذف شده` });
  }
}

// ---------- ۳) دستورها ----------
const [cmd = 'check', target, ...rest] = process.argv.slice(2);
const why = rest.join(' ').trim();
const save = () => fs.writeFileSync(FILE, JSON.stringify(lock, null, 1) + '\n');
const report = () => {
  errors.slice(0, 20).forEach(e => console.error('✗ ' + e.msg));
  if (errors.length) console.error(`قفل محتوا: ${errors.length} خطا. راهنما: README.md ← «قفل محتوا»`);
};
const findLocked = id => {
  for (const [les, c] of Object.entries(lock.courses)) for (const [kind] of KINDS) if (c[kind]?.[id]) return { les, kind, c, old: c[kind][id] };
  return null;
};
const log = (c, entry) => (c.log ??= []).push({ date: new Date().toISOString().slice(0, 10), ...entry });

if (cmd === 'check') {
  report();
  if (fresh.length) console.error(`✗ ${fresh.length} مورد تازه هنوز قفل نشده (${fresh.slice(0, 5).map(x => x.id).join('، ')}) — make build بزن`);
  if (errors.length || fresh.length) process.exit(1);
  console.log('✓ قفل محتوا: شناسه‌ها و متن‌ها هم‌خوان‌اند');
} else if (cmd === 'add') {                     // فقط افزودن؛ با هر خطایی هیچ چیز نوشته نمی‌شود
  if (errors.length) { report(); process.exit(1); }
  for (const x of fresh) ((lock.courses[x.les] ??= {})[x.kind] ??= {})[x.id] = x.r;
  if (fresh.length) save();
  console.log(`✓ قفل محتوا: ${fresh.length} مورد تازه`);
} else if (cmd === 'approve' || cmd === 'retire') {
  if (!target || !why) die(`شناسه و دلیل لازم است: make lock-${cmd} ID=... WHY="..."`);
  if (retired.has(target)) die(`${target} بازنشسته است و برنمی‌گردد`);
  const hit = findLocked(target);
  if (!hit) die(`${target} در قفل نیست (مورد تازه با make build قفل می‌شود)`);
  const { les, kind, c, old } = hit;
  if (!data[les]) die(`درس ${les} خوانده نشد`);
  const item = data[les][kind].find(x => x.id === target);
  if (cmd === 'retire') {
    if (item) die(`${target} هنوز در درس هست؛ اول از فایل درس حذفش کن`);
    delete c[kind][target]; (c.retired ??= []).push(target); log(c, { id: target, action: 'retire', why, old });
  } else {
    if (!item) die(`${target} در درس نیست؛ برای حذف: make lock-retire`);
    const r = record[kind](item);
    if (same(old, r)) die(`${target} تغییری ندارد`);
    const other = Object.entries(c[kind]).find(([id, v]) => id !== target && textKey[kind](v) === textKey[kind](r));
    if (other && textKey[kind](old) !== textKey[kind](r)) die(`${target}: این متنِ ${other[0]} است (جابه‌جایی شناسه)؛ تأیید نمی‌شود`);
    c[kind][target] = r; log(c, { id: target, action: 'approve', why, old });
    if (kind === 'facts' && old.hash !== r.hash) console.log(`ℹ️  اگر اصلاح فقط ظاهری است، "${old.hash}" را به hashAliases همین چکیده اضافه کن (وگرنه کاربر «اصلاح شد» می‌بیند) و دوباره تأیید کن`);
  }
  save();
  console.log(`✓ ${target}: ${cmd === 'retire' ? 'بازنشسته شد' : 'متن تازه ثبت شد'}`);
} else die('دستور: check | add | approve <ID> <دلیل> | retire <ID> <دلیل>');
