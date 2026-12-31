// ============================================================
// backup-full.mjs — کامل‌بودن پشتیبان و بازیابی (V6.5.4.57)
// بخش‌ها: ۱) فهرست‌ها در برابر تعریف واقعی دیتابیس و کد · ۲) ساخت/بازیابی · ۳) سازگاری با فایل قدیمی
// ============================================================
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeDb } from './stub-db.mjs';
import * as B from '../core/backup.js';

let pass = 0; const t = async (name, fn) => { try { await fn(); pass++; console.log('  ✓', name); } catch (e) { console.error('  ✗', name, '\n   ', e.message.slice(0, 300)); process.exitCode = 1; } };
const root = new URL('..', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
const list = d => fs.readdirSync(new URL(d + '/', root), { recursive: true }).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`);
const SOURCES = ['app.js', ...['core', 'ui', 'features', 'content'].flatMap(list)];
const sorted = a => [...a].sort();
const json = o => JSON.parse(JSON.stringify(o));

// تعریف واقعی core/db.js اجرا می‌شود و storeها از خود آن خوانده می‌شوند
const declared = {};
globalThis.Dexie = class { constructor(n) { declared[n] = new Set(); this.n = n; } version() { const n = this.n, v = { stores(d) { Object.keys(d).forEach(k => declared[n].add(k)); return v; }, upgrade() { return v; } }; return v; } };
await import('../core/db.js');

console.log('backup-full');
await t('همه‌ی storeهای VetLearningDB در TABLES هستند', () => assert.deepEqual(sorted(B.TABLES), sorted(declared.VetLearningDB)));
await t('storeهای VetAIDB همان settings و chat هستند (هر دو پوشش دارند)', () => assert.deepEqual(sorted(declared.VetAIDB), ['chat', 'settings']));
await t('هر کلید localStorage کد در فهرست پشتیبان است', () => {
  const used = new Set();
  // export-import.js خودش روی فهرست BACKUP_LOCAL_KEYS حلقه می‌زند (کلید متغیر)، پس از این اسکن بیرون است
  for (const f of SOURCES.filter(f => f !== 'features/export-import.js')) for (const m of read(f).matchAll(/localStorage\.(?:get|set|remove)Item\(\s*([^,)]+)/g)) {
    assert.match(m[1], /^'[^']+'$/, `${f}: کلید غیرثابت ${m[1]}`); used.add(m[1].slice(1, -1));
  }
  assert.deepEqual(sorted(Object.keys(B.BACKUP_LOCAL_KEYS || {})), sorted(used));
});
await t('هر کلید تنظیمات کد دسته‌بندی شده است (پشتیبان / با تأیید / محرمانه / رد)', () => {
  const used = new Set();
  for (const f of SOURCES) for (const m of read(f).matchAll(/\bai(?:Get|Set)\(\s*'([^']+)'/g)) used.add(m[1]);
  const known = [...B.BACKUP_SETTINGS, ...(B.BACKUP_CONFIRM_SETTINGS || []), ...(B.BACKUP_SECRET_SETTINGS || []), ...(B.BACKUP_SKIPPED_SETTINGS || [])];
  assert.deepEqual([...used].filter(k => !known.includes(k)), []);
});

const fresh = () => makeDb(B.TABLES, { activity: r => r.id, sessions: r => r.id, answers: r => r.id, outbox: r => r.id });
const chat = [{ id: 1, role: 'user', content: 'سلام', timestamp: 1 }, { id: 2, role: 'assistant', content: 'درود', timestamp: 2 }];
const local = { 'vet-theme': 'light', 'vet-study-mode': 'list', 'vet-sidebar-collapsed': 'true' };
const settings = { use_history: 'true', api_base: 'https://x.example/api', api_key: 'SECRET-KEY', vet_token: 'SECRET-TOK', model: 'm' };
const make = async () => json(await B.buildBackup(fresh(), 'x', settings, { chat, local: { ...local, other: 'no' } }));

await t('فایل: چت، use_history، api_base و سه کلید هست؛ کلید و توکن نیست', async () => {
  const b = await make();
  assert.deepEqual(b.chat, chat); assert.deepEqual(b.local, local);
  assert.equal(b.settings.use_history, 'true'); assert.equal(b.settings.api_base, settings.api_base);
  assert.ok(!JSON.stringify(b).includes('SECRET'));
});
await t('بازیابی: api_base جدا برمی‌گردد و هرگز داخل settings نیست', async () => {
  const b = await make(); b.settings.api_key = 'EVIL'; b.local.evil = '1'; b.local['vet-theme'] = '<x>';
  const r = await B.restoreBackup(fresh(), b);
  assert.deepEqual(r.settings, { model: 'm', use_history: 'true' });
  assert.equal(r.apiBase, settings.api_base);
  assert.deepEqual(r.local, { 'vet-study-mode': 'list', 'vet-sidebar-collapsed': 'true' });
  assert.deepEqual(r.chat, chat);
});
await t('چت خراب یا ناقص کل فایل را رد می‌کند', async () => {
  for (const bad of [{}, [null], [{ content: 'بی‌نقش' }], [{ role: 'user', content: { a: 1 } }]]) {
    const b = await make(); b.chat = bad; delete b.counts.chat; assert.equal(B.validateBackup(b).ok, false, JSON.stringify(bad));
  }
  const b = await make(); b.counts.chat = 9; assert.equal(B.validateBackup(b).ok, false, 'تعداد ناهمخوان');
});
await t('فایل‌های قدیمی (v4 و v6 بدون chat/local) پذیرفته می‌شوند و چیزی برای چت برنمی‌گردانند', async () => {
  const v6 = await make(); delete v6.chat; delete v6.local; delete v6.counts.chat; v6.settings = { model: 'm' };
  for (const f of [v6, { version: 4, states: [], mastery: [] }]) {
    const r = await B.restoreBackup(fresh(), f);
    assert.equal(r.chat ?? null, null); assert.equal(r.apiBase ?? null, null); assert.deepEqual(r.local ?? {}, {});
  }
});
console.log(`${pass} تست گذشت`);
