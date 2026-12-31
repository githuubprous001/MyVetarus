// تست واحد پارسر build-facts: ID تکراری، شکاف، فیلد خالی، ارقام فارسی، سرفصل سطح، rev، بازنشستگی
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawnSync } from 'node:child_process';

let pass = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('  ✓', name); } catch (e) { console.error('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };
const BUILD = path.resolve('scripts/build-facts.mjs');

const block = (id, o = {}) => `[${id}]\nس: ${o.q ?? 'سؤال ' + id}\nج: ${o.a ?? 'جواب ' + id}\nمنبع: ${o.src ?? 'Guyton 13th, ch.4'}\nلنگر: ${o.anchor ?? 'لنگر'}\n` + (o.extra ?? '');
const md = (blocks, hdr = '🟢 پایه (N فکت — PY1-001 تا PY1-00X)') =>
  `# بخش آزمایشی (تست)\n\n${hdr.replace('N', String(blocks.length))}\n\n\`\`\`\n${blocks.join('\n')}\n\`\`\`\n`;

function run(blocks, { dir, hdr, extraArgs = [] } = {}) {
  dir ??= fs.mkdtempSync(path.join(os.tmpdir(), 'pt-'));
  const f = path.join(dir, 'a.md'); fs.writeFileSync(f, typeof blocks === 'string' ? blocks : md(blocks, hdr));
  const out = path.join(dir, 'out.js'), rep = path.join(dir, 'rep.json');
  const r = spawnSync('node', [BUILD, 't1', 'PY1', out, f, '--report', rep, '--lock', path.join(dir, 'lock.json'), '--changelog', path.join(dir, 'CL.md'), ...extraArgs], { encoding: 'utf8' });
  const report = fs.existsSync(rep) ? JSON.parse(fs.readFileSync(rep, 'utf8')) : null;
  const facts = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8').replace(/^[\s\S]*?= /, '').replace(/;\s*$/, '')).facts : null;
  return { r, report, facts, dir };
}
const codes = (x, k) => (x.report?.[k] || []).map(e => e.code);

console.log('parser');
await t('فایل سالم: ۳ فکت، ۰ خطا', () => {
  const x = run([block('PY1-001'), block('PY1-002'), block('PY1-003')]);
  assert.equal(x.r.status, 0, x.r.stderr); assert.equal(x.facts.length, 3); assert.equal(x.facts[0].level, 'basic');
});
await t('ID تکراری = خطا (L01) و خروج ۱', () => {
  const x = run([block('PY1-001'), block('PY1-002'), block('PY1-002', { q: 'چیز دیگر' })]);
  assert.equal(x.r.status, 1); assert.ok(codes(x, 'errors').includes('L01'));
});
await t('شکاف شماره = هشدار (L02)، نه خطا', () => {
  const x = run([block('PY1-001'), block('PY1-003')]);
  assert.equal(x.r.status, 0); assert.ok(codes(x, 'warnings').includes('L02'));
});
await t('فیلد خالی (ج:) = خطا (L03)', () => {
  const x = run([block('PY1-001', { a: '' })]);
  assert.equal(x.r.status, 1); assert.ok(codes(x, 'errors').includes('L03'));
});
await t('ارقام فارسی در سرتیتر شمارش خوانده می‌شود؛ ارقام فارسی در ID = خطا', () => {
  const ok = run(md([block('PY1-001'), block('PY1-002')], '🟢 پایه (۲ فکت — PY1-001 تا PY1-002)'));
  assert.equal(ok.r.status, 0, ok.r.stderr);
  const bad = run(md([block('PY1-۰۰۱')]));
  assert.equal(bad.r.status, 1);
});
await t('سرتیتر سطح: 🔴 چالشی → level=challenge؛ شمارش اشتباه = خطا', () => {
  const x = run(md([block('PY1-001')], '🔴 چالشی (N فکت — PY1-001 تا PY1-001)'));
  assert.equal(x.facts[0].level, 'challenge');
  const wrong = run(md([block('PY1-001'), block('PY1-002')], '🟢 پایه (5 فکت — PY1-001 تا PY1-002)'));
  assert.equal(wrong.r.status, 1);
});
await t('منبع ناقص = هشدار؛ با --strict-sources = خطا', () => {
  const b = [block('PY1-001', { src: 'Guyton 1' })];
  assert.equal(run(b).r.status, 0);
  assert.equal(run(b, { extraArgs: ['--strict-sources'] }).r.status, 1);
});
await t('E5: چند منبع با «;» → آرایه', () => {
  const x = run([block('PY1-001', { src: 'Guyton 13th, ch.4; Ganong 25th, ch.2' })]);
  assert.equal(x.facts[0].sources.length, 2);
});
await t('منبع با شماره‌ی فصل و توضیح پرانتزی کامل است؛ بدون شماره‌ی فصل ناقص می‌ماند', () => {
  const x = run([block('PY1-001', { src: 'Guyton 13th, ch.7 (جفت‌شدگی تحریک-انقباض); Cunningham 5th (فصل فیزیولوژی عضله)' })]);
  const [a, b] = x.facts[0].sources;
  assert.equal(a.chapter, 7); assert.equal(a.book, 'Guyton 13th'); assert.ok(!a.incomplete);
  assert.ok(b.incomplete); assert.equal(x.report.counts.incompleteSources, 1);
});
await t('Phase1: تغییر یک حرف → rev++ فقط برای همان فکت + CHANGELOG', () => {
  const x1 = run([block('PY1-001'), block('PY1-002')]);
  const x2 = run([block('PY1-001'), block('PY1-002', { a: 'جواب PY1-002!' })], { dir: x1.dir });
  assert.equal(x2.facts[0].rev, 1); assert.equal(x2.facts[1].rev, 2);
  const x3 = run([block('PY1-001'), block('PY1-002', { a: 'جواب PY1-002!' })], { dir: x1.dir });
  assert.equal(x3.facts[1].rev, 2, 'بدون تغییر، rev ثابت می‌ماند');
  assert.match(fs.readFileSync(path.join(x1.dir, 'CL.md'), 'utf8'), /PY1-002: متن اصلاح شد/);
});
await t('تغییر لینک/اصطلاح (metaHash) rev را بالا نمی‌برد', () => {
  const x1 = run([block('PY1-001')]);
  const x2 = run([block('PY1-001', { extra: 'اصطلاحات: PY1-T001\n' })], { dir: x1.dir });
  assert.equal(x2.facts[0].rev, 1); assert.deepEqual(x2.facts[0].termsApproved, ['PY1-T001']);
});
await t('L17: حذف فکت → بازنشسته؛ استفاده‌ی مجدد از ID = هشدار', () => {
  const x1 = run([block('PY1-001'), block('PY1-002')]);
  run([block('PY1-001')], { dir: x1.dir });
  const lock = JSON.parse(fs.readFileSync(path.join(x1.dir, 'lock.json'), 'utf8'));
  assert.deepEqual(lock.courses.t1.retired, ['PY1-002']);
  const x3 = run([block('PY1-001'), block('PY1-002', { q: 'کاملاً متفاوت' })], { dir: x1.dir });
  assert.ok(codes(x3, 'warnings').includes('L17'));
});
await t('۰ فکت = خطا', () => { assert.equal(run('# خالی\n').r.status, 1); });

console.log(`\n${pass} passed`);
