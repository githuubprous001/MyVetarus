import assert from 'node:assert/strict';
import { loadLessonContent, visibleCourses, numSessions, contentOf, buildLookups } from '../content/loader.js';
import { COURSES } from '../data/courses.js';

let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.message); process.exitCode = 1; } };
const mods = {
  './t.js': { T: { terms: [{ id: 'X-T001', en: 'A', fa: 'آ' }, { id: 'X-T002', en: 'B', fa: 'ب' }], stories: [{ id: 'S1' }] } },
  './f.js': { F: { facts: [{ id: 'X-001', terms: ['X-T001'], termsApproved: ['X-T001'] }, { id: 'X-002', terms: ['X-T001', 'X-T002'] }, { id: 'X-003', reviewStatus: 'draft' }] } },
};
const io = { fileExists: async u => u in mods, importer: async u => mods[u] };

console.log('loader');
await t('درس فقط-چکیده (بدون terms) بدون خطا بارگذاری می‌شود', async () => {
  const l = await loadLessonContent({ id: 'x', content: { facts: './f.js' } }, io);
  assert.equal(l.features.terms, false); assert.equal(l.features.facts, true); assert.equal(l.factsOnly, true);
  assert.equal(numSessions(l.terms.length, 10), 0);
});
await t('draft نمایش داده نمی‌شود؛ lookup معکوس اصطلاح→چکیده', async () => {
  const l = await loadLessonContent({ id: 'x', content: { terms: './t.js', facts: './f.js' } }, io);
  assert.equal(l.facts.length, 2);
  assert.deepEqual(l.lookups.termToFacts.get('X-T001'), ['X-001', 'X-002']);
  assert.deepEqual(l.lookups.termToFactsApproved.get('X-T001'), ['X-001']);
  assert.equal(l.lookups.termToFacts.get('X-T002').length, 1);
  assert.equal(l.features.stories, true);
});
await t('هیچ محتوایی = خطای empty', async () => {
  await assert.rejects(() => loadLessonContent({ id: 'x', content: {} }, io), e => e.code === 'empty');
  await assert.rejects(() => loadLessonContent({ id: 'x', content: { facts: './missing.js' } }, io), e => e.code === 'empty');
});
await t('سازگاری عقب‌رو: file → terms', () => { assert.deepEqual(contentOf({ file: './a.js' }), { terms: './a.js' }); });
await t('status hidden در فهرست نیست؛ dev همه را نشان می‌دهد', () => {
  const v = visibleCourses(COURSES); const ids = v.flatMap(c => c.subs.map(s => s.id));
  assert.deepEqual(ids, ['physio1', 'physio2', 'physio3']);
  assert.equal(visibleCourses(COURSES, { dev: true }).flatMap(c => c.subs).length, 20);
});
await t('۲۰ درس: پیشوند یکتا و مطابق بخش ۳.۱', () => {
  const subs = COURSES.flatMap(c => c.subs), p = subs.filter(s => s.idStyle !== 'field').map(s => s.prefix);
  assert.equal(new Set(p).size, 17); assert.ok(p.every(x => /^[A-Z]{2}\d$/.test(x)));
  assert.ok(subs.filter(s => s.idStyle === 'field').every(s => s.prefix === 'Phy' && s.factPrefix === 'Phy'));
});
console.log(`\n${pass} passed`);
