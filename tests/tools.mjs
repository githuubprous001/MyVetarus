import assert from 'node:assert/strict';
import { searchContent, getContent, normFa } from '../content/search.js';
import { buildLookups } from '../content/loader.js';
import { TOOLS } from '../core/agent-tools.js';
import { PHYSIO1 } from './lib/physio1.mjs';
import { FACTS } from './facts-loader.mjs';

let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.message); process.exitCode = 1; } };
const L = [{ id: 'physio1', terms: PHYSIO1.terms, facts: FACTS }];

console.log('content tools');
await t('search_content: حداکثر ۵ نتیجه و شکل خلاصه', () => {
  const r = searchContent(L, { query: 'پتانسیل', limit: 50 });
  assert.ok(r.length > 0 && r.length <= 5);
  for (const x of r) { assert.deepEqual(Object.keys(x).sort(), ['courseId', 'id', 'snippet', 'title', 'type']); assert.ok(x.snippet.length <= 140); }
});
await t('جستجوی دقیق شناسه، نام انگلیسی و alias (Nernst potential)', () => {
  assert.equal(searchContent(L, { query: 'Phy-A001' })[0].id, 'Phy-A001');
  assert.ok(searchContent(L, { query: 'Osmotic pressure', types: ['term'] }).some(x => x.title.startsWith('Osmotic pressure')));
  assert.ok(searchContent(L, { query: 'nernst', types: ['term'] }).some(x => x.id === 'Phy-T021'));
});
await t('نرمال‌سازی فارسی: ی/ک عربی، ارقام فارسی، نیم‌فاصله', () => {
  assert.equal(searchContent(L, { query: 'پمپ سديم' }).length > 0, true);
  assert.equal(normFa('۱۲۳ك'), '123ک');
  assert.equal(searchContent(L, { query: 'Phy-A۰۰۱' })[0]?.id, 'Phy-A001');
});
await t('فیلتر types/level/courseId', () => {
  assert.ok(searchContent(L, { query: 'پمپ', types: ['fact'] }).every(x => x.type === 'fact'));
  assert.ok(searchContent(L, { query: 'پمپ', level: 'challenge' }).every(x => FACTS.find(f => f.id === x.id).level === 'challenge'));
  assert.equal(searchContent(L, { query: 'پمپ', courseId: 'anat1' }).length, 0);
});
await t('query خالی و یافت‌نشدن', () => {
  assert.ok(searchContent(L, { query: '  ' }).error);
  assert.deepEqual(searchContent(L, { query: 'zzzzqqq' }), []);
});
await t('get_content چکیده: متن کامل + اصطلاحات مرتبط با id و عنوان', () => {
  const f = getContent(L, { type: 'fact', id: 'Phy-A015' });
  assert.equal(f.id, 'Phy-A015'); assert.ok(f.a && f.anchor && f.sources.length); assert.ok(f.terms.some(x => x.id === 'Phy-T030' && x.title.includes('cAMP')));
});
await t('get_content اصطلاح: چکیده‌های مرتبط', () => {
  const x = getContent(L, { type: 'term', id: 'Phy-T030' }); assert.equal(x.en, 'cAMP'); assert.ok(x.facts.some(f => f.id === 'Phy-A015'));
});
await t('get_content: ناموجود/ورودی بد = خطا، نه استثنا', () => {
  assert.match(getContent(L, { type: 'fact', id: 'PY1-999' }).error, /پیدا نشد/);
  assert.ok(getContent(L, { type: 'bogus', id: 'x' }).error);
});
await t('تعریف ابزارها: search_content و get_content در TOOLS با schema معتبر', () => {
  for (const n of ['search_content', 'get_content', 'mark_fact_hard']) {
    const d = TOOLS.find(x => x.function.name === n); assert.ok(d, n + ' تعریف نشده'); assert.equal(d.type, 'function'); assert.equal(d.function.parameters.type, 'object');
  }
  assert.equal(TOOLS.length, 18);
  assert.ok(TOOLS.find(x => x.function.name === 'get_due_reviews').function.parameters.properties.deck);
  assert.equal(new Set(TOOLS.map(x => x.function.name)).size, TOOLS.length);
});
console.log(`\n${pass} passed`);
