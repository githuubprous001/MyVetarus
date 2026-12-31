// tests/content-lock.mjs — کنترل منفی قفل «شناسه ← متن» روی کپی موقت هر سه درس
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawnSync } from 'node:child_process';

const SCRIPT = path.resolve('scripts/content-lock.mjs');
const LESSONS = ['physio1', 'physio2', 'physio3'];
let pass = 0; const t = (name, fn) => { try { fn(); pass++; console.log('  ✓', name); } catch (e) { console.error('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };

function box() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-'));
  fs.cpSync('data/lessons', path.join(d, 'data/lessons'), { recursive: true });
  fs.copyFileSync('content-lock.json', path.join(d, 'content-lock.json'));
  const run = (...args) => spawnSync('node', [SCRIPT, ...args], { cwd: d, encoding: 'utf8' });
  const read = () => fs.readFileSync(path.join(d, 'content-lock.json'), 'utf8');
  const edit = (les, kind, fn) => {
    const dir = path.join(d, 'data/lessons', les, kind), p = path.join(dir, fs.readdirSync(dir).sort()[0]);
    const doc = JSON.parse(fs.readFileSync(p, 'utf8')); fn(doc[kind]); fs.writeFileSync(p, JSON.stringify(doc));
  };
  return { d, run, read, edit, done: () => fs.rmSync(d, { recursive: true, force: true }) };
}
const withBox = fn => { const b = box(); try { fn(b); } finally { b.done(); } };
const red = (r, re) => { assert.equal(r.status, 1, r.stdout); assert.match(r.stderr, re); };
const green = r => assert.equal(r.status, 0, r.stderr);
const main = { terms: x => { x.fa += ' ؟'; }, facts: x => { x.a += ' ؟'; } };
const clone = { terms: { id: 'PY2-T901', en: 'New lock word', fa: 'واژه‌ی تازه' }, facts: { id: 'PY2-901', q: 'سؤال تازه', a: 'پاسخ تازه' } };

console.log('content-lock');
t('محتوای فعلی سبز است و add چیزی را عوض نمی‌کند', () => withBox(b => { const before = b.read(); green(b.run('check')); green(b.run('add')); assert.equal(b.read(), before); }));
for (const les of LESSONS) for (const kind of ['terms', 'facts']) {
  t(`${les}/${kind}: جابه‌جایی، تغییر متن و حذف بی‌ثبت قرمز می‌شوند؛ add هم چیزی نمی‌نویسد`, () => {
    for (const [fn, re] of [
      [L => { [L[3].id, L[4].id] = [L[4].id, L[3].id]; }, /جابه‌جایی شناسه/],
      [L => main[kind](L[3]), /متن اصلی/],
      [L => { L.splice(3, 1); }, /بدون ثبتِ بازنشستگی/],
    ]) withBox(b => { const before = b.read(); b.edit(les, kind, fn); red(b.run('check'), re); assert.equal(b.run('add').status, 1); assert.equal(b.read(), before); });
  });
}
for (const kind of ['terms', 'facts']) {
  t(`${kind}: مورد تازه تا make build قرمز است، بعد سبز`, () => withBox(b => {
    b.edit('physio2', kind, L => L.push({ ...L[0], ...clone[kind] }));
    red(b.run('check'), /هنوز قفل نشده/); green(b.run('add')); green(b.run('check'));
  }));
  t(`${kind}: بازنشستگی فقط با دستور و دلیل؛ شناسه‌ی بازنشسته برنمی‌گردد`, () => withBox(b => {
    let gone;
    b.edit('physio2', kind, L => { gone = L.splice(3, 1)[0]; });
    assert.equal(b.run('retire', gone.id).status, 1, 'بدون دلیل');
    green(b.run('retire', gone.id, 'آزمون')); green(b.run('check'));
    b.edit('physio2', kind, L => { L.push({ ...gone, ...clone[kind], id: gone.id }); });
    red(b.run('check'), /بازنشسته دوباره/);
    assert.equal(b.run('approve', gone.id, 'آزمون').status, 1);
  }));
  t(`${kind}: اصلاح املایی فقط با approve و دلیل`, () => withBox(b => {
    let id;
    b.edit('physio2', kind, L => { id = L[3].id; main[kind](L[3]); });
    assert.equal(b.run('approve', id).status, 1, 'بدون دلیل');
    green(b.run('approve', id, 'غلط املایی')); green(b.run('check'));
  }));
  t(`${kind}: approve جابه‌جایی را نمی‌پذیرد`, () => withBox(b => {
    let id;
    b.edit('physio3', kind, L => { [L[3].id, L[4].id] = [L[4].id, L[3].id]; id = L[3].id; });
    assert.equal(b.run('approve', id, 'آزمون').status, 1);
  }));
}
t('نبودِ فایل قفل قرمز است و add آن را از نو نمی‌سازد', () => withBox(b => {
  fs.unlinkSync(path.join(b.d, 'content-lock.json'));
  assert.equal(b.run('check').status, 1); assert.equal(b.run('add').status, 1); assert.ok(!fs.existsSync(path.join(b.d, 'content-lock.json')));
}));
console.log(`\n${pass} passed`);
