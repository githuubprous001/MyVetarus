// ============================================================
// docs/history/physio1-conversion/convert.mjs — تبدیل یک‌باره‌ی فیزیو ۱ قدیم به «درس JSON» (V6.5.4.55؛ بایگانی)
// اجرا از ریشه: node docs/history/physio1-conversion/convert.mjs .
// ⚠️ فایل‌های data/lessons/physio1/ را بازنویسی می‌کند؛ ویرایش‌های بعدیِ JSON از دست می‌رود.
// ورودی: کپی ثابت دو فایل قدیمی در tests/fixtures/legacy-physio1/ + نام مبحث‌ها از data/topics.js
// بخش‌ها: ۱) خواندن  ۲) پیوندها  ۳) مبحث‌ها و اصطلاح‌ها  ۴) نوشتن چکیده‌ها و lesson.json
// ============================================================
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root = path.resolve(process.argv[2]);
const imp = f => import(pathToFileURL(path.join(root, f)).href);
const { PHYSIO1: L } = await imp('tests/fixtures/legacy-physio1/physio1.js');
const { PHYSIO1_FACTS: F } = await imp('tests/fixtures/legacy-physio1/physio1.facts.js');
const { TOPICS } = await imp('data/topics.js');
const out = path.join(root, 'data/lessons/physio1');
const write = (rel, o) => fs.writeFileSync(path.join(out, rel), JSON.stringify(o, null, 1) + '\n');
const die = m => { console.error('✗ ' + m); process.exit(1); };

const links = new Map(), proposed = new Map();
const add = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
for (const f of F.facts) { for (const t of f.terms) add(links, t, f.id); for (const t of f.termsProposed) add(proposed, t, f.id); }

const defs = TOPICS.physiology.filter(d => d.subId === 'physio1');
const inTopic = (d, id) => d.terms.some(([a, b]) => id >= a && id <= b);
const slugs = defs.map(d => L.terms.find(t => inTopic(d, t.id)).section);
const order = [], topics = [];
defs.forEach((d, i) => {
  const n = i + 1, slug = slugs[i], file = `0${n}-${slug}.json`;
  const terms = L.terms.filter(t => inTopic(d, t.id)).map(({ section, ...t }) => {
    if (section !== slug) die(`${t.id}: section ${section}`);
    order.push(t.id);
    return { ...t, factIds: links.get(t.id) || [], ...(proposed.has(t.id) ? { proposedFactIds: proposed.get(t.id) } : {}) };
  });
  const own = F.facts.filter(f => f.sectionIndex === n);
  const names = [...new Set(own.map(f => f.section))]; if (names.length !== 1) die('نام بخش یکتا نیست');
  topics.push({ slug, name: d.name, ...(names[0] !== d.name ? { factName: names[0] } : {}), terms: 'terms/' + file, facts: 'facts/' + file, counts: { terms: terms.length, facts: own.length }, _terms: terms, _facts: own });
});
if (order.join() !== L.terms.map(t => t.id).join()) die('ترتیب اصطلاح‌ها عوض می‌شود');

// ترتیب پیش‌فرض loader = ترتیب اصطلاح‌ها در درس؛ فقط جایی که فرق دارد termOrder ذخیره می‌شود
const pos = new Map(order.map((id, i) => [id, i]));
topics.forEach((t, i) => {
  const n = i + 1, head = { schema: 1, lesson: 'physio1', topic: `physio1.s${n}` };
  write(t.terms, { ...head, terms: t._terms });
  write(t.facts, { ...head, facts: t._facts.map(f => {
    const def = [...f.terms].sort((a, b) => pos.get(a) - pos.get(b));
    const o = { id: f.id, level: f.level, q: f.q, a: f.a, anchor: f.anchor, sources: f.sources.map(s => s.raw),
      contrast: f.contrast, similar: f.similar, children: f.children, clinical: f.clinical, exception: f.exception };
    if (f.species !== 'unspecified') o.species = f.species;
    o.rev = f.rev;
    if (f.hashAliases) o.hashAliases = f.hashAliases;
    if (def.join() !== f.terms.join()) o.termOrder = f.terms;
    return o;
  }) });
});
fs.rmSync(path.join(out, 'terms/.gitkeep'), { force: true }); fs.rmSync(path.join(out, 'facts/.gitkeep'), { force: true });
write('lesson.json', { schema: 1, lesson: 'physio1', title: 'فیزیولوژی ۱', prefixes: { term: 'PY1', fact: 'PY1' },
  topics: topics.map(({ _terms, _facts, ...t }) => t), stories: 'stories.json', counts: { topics: topics.length, terms: order.length, facts: F.facts.length } });
console.log(`✓ ${order.length} اصطلاح، ${F.facts.length} چکیده، ${[...links.values()].flat().length} پیوند (${[...proposed.values()].flat().length} پیشنهادی)`);
