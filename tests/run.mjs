import assert from 'node:assert/strict';
import { makeDb } from './stub-db.mjs';
import { TABLES, buildBackup, validateBackup, restoreBackup, pickSettings, backupReminder, isIosNotInstalled } from '../core/backup.js';
import { getDueFacts, countDueFactsToday, putFactMastery, LEECH_LAPSES, reviewFact, getFactMastery, counters, buildQueue, wasRevised, loadFactMaps, factKey } from '../core/fact-srs.js';
import { FACTS } from './facts-loader.mjs';
import { migrateTermKeysOnce, enToIdMap, termKey } from '../core/term-keys.js';

let pass = 0; const t = async (name, fn) => { try { await fn(); pass++; console.log('  ✓', name); } catch (e) { console.error('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };
const fresh = () => makeDb(TABLES, { activity: r => r.id, sessions: r => r.id, answers: r => r.id, outbox: r => r.id });

console.log('backup');
await t('رفت‌وبرگشت: export → clear → import = همان داده', async () => {
  const db = fresh(); await db.mastery.put({ key: 'a::x', subId: 'a', termEn: 'x', reps: 2 });
  await db.factMastery.put({ key: 'physio1::PY1-001', reps: 1 }); await db.sessions.put({ id: 1, subId: 'a' });
  const b = JSON.parse(JSON.stringify(await buildBackup(db, '6.0.0')));
  await db.mastery.clear(); await db.factMastery.clear();
  await restoreBackup(db, b);
  assert.equal((await db.mastery.toArray()).length, 1); assert.equal((await db.factMastery.toArray()).length, 1);
});
await t('E8: پشتیبان قدیمی v4 جدول‌های چکیده را پاک نمی‌کند', async () => {
  const db = fresh(); await db.factMastery.put({ key: 'physio1::PY1-001', reps: 3 });
  await db.mastery.put({ key: 'old', subId: 'p', termEn: 'o' });
  const v4 = { version: 4, exportedAt: '2026-10-01', states: [], sessions: [], answers: [], sessionProgress: [], activity: [], mastery: [{ key: 'n', subId: 'p', termEn: 'n' }] };
  const v = validateBackup(v4); assert.ok(v.ok); assert.ok(v.warnings.some(w => w.includes('factMastery')));
  await restoreBackup(db, v4);
  assert.equal((await db.factMastery.toArray()).length, 1, 'چکیده‌ها باید بمانند');
  assert.equal((await db.mastery.toArray())[0].key, 'n');
});
await t('اتمی بودن: خطا در میانه → هیچ تغییری', async () => {
  const db = fresh(); await db.mastery.put({ key: 'keep', subId: 'a', termEn: 'k' });
  const b = JSON.parse(JSON.stringify(await buildBackup(db))); b.tables.mastery = [{ key: 'new', subId: 'a', termEn: 'n' }];
  b.counts.mastery = 1; db.__failOn = 'factMastery'; b.tables.factMastery = [{ key: 'f', subId: 'x' }]; b.counts.factMastery = 1;
  await assert.rejects(() => restoreBackup(db, b));
  assert.equal((await db.mastery.toArray())[0].key, 'keep');
});
await t('فایل خراب/ناقص/نسخه‌ی جدید رد می‌شود', async () => {
  assert.equal(validateBackup({ hello: 1 }).ok, false);
  assert.equal(validateBackup(null).ok, false);
  const db = fresh(); const b = JSON.parse(JSON.stringify(await buildBackup(db)));
  b.counts.mastery = 5; assert.equal(validateBackup(b).ok, false);
  const c = JSON.parse(JSON.stringify(await buildBackup(db))); c.version = 99; assert.equal(validateBackup(c).ok, false);
  const d = JSON.parse(JSON.stringify(await buildBackup(db))); d.tables.mastery = [{ nokey: 1 }]; d.counts.mastery = 1; assert.equal(validateBackup(d).ok, false);
});

await t('B3: تنظیمات در پشتیبان هست؛ api_key و vet_token هرگز', async () => {
  const db = fresh();
  const b = JSON.parse(JSON.stringify(await buildBackup(db, 'x', { daily_goal: '15', model: 'm', api_key: 'SECRET', vet_token: 'TOK' })));
  assert.deepEqual(b.settings, { daily_goal: '15', model: 'm' });
  assert.ok(!JSON.stringify(b).includes('SECRET') && !JSON.stringify(b).includes('TOK'));
  const forged = { ...b, settings: { ...b.settings, api_key: 'EVIL' } };
  assert.deepEqual((await restoreBackup(db, forged)).settings, { daily_goal: '15', model: 'm' });
});
await t('پشتیبان قدیمی بدون settings → settings خالی', async () => {
  const db = fresh(); const r = await restoreBackup(db, { version: 4, states: [], mastery: [] });
  assert.deepEqual(r.settings, {});
});
await t('یادآوری پشتیبان: ۷ روز / هرگز / مرور کم', () => {
  const now = 1e12, day = 86400000;
  assert.equal(backupReminder({ lastBackupAt: null, reviews: 5, now }).due, false);
  assert.equal(backupReminder({ lastBackupAt: null, reviews: 25, now }).due, true);
  assert.equal(backupReminder({ lastBackupAt: now - 3 * day, reviews: 99, now }).due, false);
  assert.equal(backupReminder({ lastBackupAt: now - 8 * day, reviews: 99, now }).due, true);
});
await t('تشخیص iOS نصب‌نشده', () => {
  const ios = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', platform: 'iPhone' };
  assert.equal(isIosNotInstalled(ios, false), true);
  assert.equal(isIosNotInstalled(ios, true), false);
  assert.equal(isIosNotInstalled({ userAgent: 'Android', platform: 'Linux' }, false), false);
});

await t('srs-repo: getDueFacts / countDueFactsToday / putFactMastery', async () => {
  const db = fresh(); const now = 5e9;
  await reviewFact(db, 'physio1', FACTS[0], 3, now - 2 * 86400000);   // فردا→دیروز: سررسید
  await reviewFact(db, 'physio1', FACTS[1], 3, now);                  // فردا: امروز نه
  assert.deepEqual((await getDueFacts(db, 'physio1', FACTS, now)).map(f => f.id), [FACTS[0].id]);
  assert.equal(await countDueFactsToday(db, 'physio1', now), 1);
  await putFactMastery(db, 'physio1', 'X', { reps: 1, nextReview: now + 1 });
  assert.equal((await getFactMastery(db, 'physio1', 'X')).reps, 1);
});

await t('معیار «مرور آماده»: روزانه تا آخر امروز؛ فراموشی سرِ ساعت؛ شمارنده = صف', async () => {
  const db = fresh(); const now = new Date(2026, 0, 10, 10, 0).getTime(); const tonight = now + 12 * 3600000, tomorrow = now + 15 * 3600000;
  await putFactMastery(db, 'physio1', FACTS[0].id, { interval: 1, nextReview: tonight });
  await putFactMastery(db, 'physio1', FACTS[1].id, { interval: 1, nextReview: tomorrow });
  await putFactMastery(db, 'physio1', FACTS[2].id, { interval: 0, nextReview: now + 600000 });
  assert.deepEqual((await getDueFacts(db, 'physio1', FACTS, now)).map(f => f.id), [FACTS[0].id]);
  assert.equal(await countDueFactsToday(db, 'physio1', now), 1);
  assert.equal(await countDueFactsToday(db, 'physio1', now + 600000), 2);
});

console.log('term-keys (B9)');
const mkMaps = () => new Map([['physio1', enToIdMap([{ id: 'PY1-T001', en: 'Cell membrane' }, { id: 'PY1-T002', en: 'Osmosis' }])]]);
await t('مهاجرت: کلید en → id، پیشرفت حفظ، یتیم نگه‌داشته می‌شود، پشتیبان پیش از اجرا', async () => {
  const db = makeDb([...TABLES, 'answers'], { activity: r => r.id, sessions: r => r.id, answers: r => r.id });
  await db.states.put({ key: 'physio1::Cell membrane', subId: 'physio1', termEn: 'Cell membrane', reviewCount: 4 });
  await db.mastery.put({ key: 'physio1::Osmosis', subId: 'physio1', termEn: 'Osmosis', reps: 2 });
  await db.mastery.put({ key: 'physio1::Gone term', subId: 'physio1', termEn: 'Gone term', reps: 1 });
  await db.answers.put({ id: 7, subId: 'physio1', termEn: 'Osmosis', correct: 1 });
  const r = await migrateTermKeysOnce(db, mkMaps());
  assert.equal(r.orphans, 1);
  assert.equal((await db.states.get('physio1::PY1-T001')).reviewCount, 4);
  assert.equal(await db.states.get('physio1::Cell membrane'), undefined);
  assert.equal((await db.mastery.get('physio1::PY1-T002')).termId, 'PY1-T002');
  assert.ok(await db.mastery.get('physio1::Gone term'), 'ردیف یتیم حذف نمی‌شود');
  assert.equal((await db.answers.get(7)).termId, 'PY1-T002');
  assert.ok((await db.meta.get('preMigrationBackup')).value.includes('Cell membrane'));
  assert.deepEqual(await migrateTermKeysOnce(db, mkMaps()), { skipped: true });
});
await t('تغییر نام اصطلاح (en) پیشرفت را گم نمی‌کند: کلید با id است', async () => {
  const renamed = enToIdMap([{ id: 'PY1-T001', en: 'Plasma membrane' }]);
  assert.equal(termKey('physio1', 'Plasma membrane', renamed), 'physio1::PY1-T001');
  assert.equal(termKey('physio1', 'ناشناخته', renamed), 'physio1::ناشناخته');
});
await t('مهاجرت خراب‌شونده اتمی است (خطا → هیچ تغییری)', async () => {
  const db = makeDb([...TABLES, 'answers'], { activity: r => r.id, sessions: r => r.id, answers: r => r.id });
  await db.mastery.put({ key: 'physio1::Osmosis', subId: 'physio1', termEn: 'Osmosis', reps: 2 });
  db.__failOn = 'mastery';
  await assert.rejects(() => migrateTermKeysOnce(db, mkMaps()));
  db.__failOn = null;
  assert.ok(await db.mastery.get('physio1::Osmosis')); assert.equal((await db.meta.get('migratedToIds'))?.value, undefined);
});
await t('دیتابیس خالی → فقط پرچم', async () => {
  const db = makeDb([...TABLES, 'answers'], { activity: r => r.id, sessions: r => r.id, answers: r => r.id });
  assert.equal((await migrateTermKeysOnce(db, mkMaps())).empty, true);
});

console.log('fact-srs');
const f1 = FACTS[0];
await t('مرور نمره‌ی ۳ → mastery و state ذخیره می‌شود', async () => {
  const db = fresh(); const now = 1_700_000_000_000;
  const m = await reviewFact(db, 'physio1', f1, 3, now);
  assert.equal(m.reps, 1); assert.equal(m.nextReview, now + 86400000);
  const st = await db.factStates.get(factKey('physio1', f1.id));
  assert.equal(st.reviewCount, 1); assert.equal(st.seenContentHash, f1.contentHash);
});
await t('نمره‌ی ۱ → relearning و «سخت» علامت می‌خورد؛ نمره‌ی نامعتبر خطا', async () => {
  const db = fresh(); const m = await reviewFact(db, 'physio1', f1, 1, 1000);
  assert.equal(m.state, 'relearning'); assert.equal((await db.factStates.get(factKey('physio1', f1.id))).isHard, true);
  await assert.rejects(() => reviewFact(db, 'physio1', f1, 5));
});
await t('E3: تغییر contentHash → «اصلاح شد»', async () => {
  const db = fresh(); await reviewFact(db, 'physio1', f1, 3);
  const st = await db.factStates.get(factKey('physio1', f1.id));
  assert.equal(wasRevised(st, f1), false); assert.equal(wasRevised(st, { ...f1, contentHash: 'zzzzzzzz' }), true);
});
await t('صف: سقف جدید ۱۰ + سررسیدها اول', async () => {
  const db = fresh(); const now = 5_000_000_000;
  await reviewFact(db, 'physio1', FACTS[5], 3, now - 3 * 86400000);   // سررسید می‌شود (فردا)
  const { mastery } = await loadFactMaps(db, 'physio1');
  const { states } = await loadFactMaps(db, 'physio1');
  const q = buildQueue(FACTS, mastery, { now, newLimit: 10, states });
  assert.equal(q[0].id, FACTS[5].id); assert.equal(q.length, 11);   // ۱ سررسید + ۱۰ جدید (چکیده قدیمی، ۳ روز پیش دیده شده)
  const c = counters(FACTS, mastery, now); assert.equal(c.total, 191); assert.equal(c.due, 1); assert.equal(c.new, 190);
});
await t('سقف روزانه: بعد از ۱۰ چکیده جدید امروز، صف جدید خالی', async () => {
  const db = fresh(); const now = Date.now();
  for (const f of FACTS.slice(0, 10)) await reviewFact(db, 'physio1', f, 3, now);
  const { mastery, states } = await loadFactMaps(db, 'physio1');
  assert.equal(buildQueue(FACTS, mastery, { now, newLimit: 10, states }).length, 0);
  assert.equal(buildQueue(FACTS, mastery, { now, newLimit: 15, states }).length, 5);
  // فردا دوباره ۱۰ جدید (به‌علاوه‌ی سررسیدها)
  const tomorrow = now + 36 * 3600 * 1000;
  const q = buildQueue(FACTS, mastery, { now: tomorrow, newLimit: 10, states });
  assert.equal(q.filter(f => !mastery.get(f.id)).length, 10);
});
await t('منحنی SM-2: ۳→۱ روز، ۳→۶ روز؛ ۴ و ۲ بازه‌ی منطقی', async () => {
  const db = fresh(); const D = 86400000; let now = 10 * D;
  let m = await reviewFact(db, 'physio1', f1, 3, now); assert.equal(m.nextReview - now, 1 * D);
  now += 1 * D; m = await reviewFact(db, 'physio1', f1, 3, now); assert.equal(m.nextReview - now, 6 * D);
  now += 6 * D; m = await reviewFact(db, 'physio1', f1, 3, now); assert.ok(m.nextReview - now > 6 * D);
  const f2 = FACTS[1]; const easy = await reviewFact(db, 'physio1', f2, 4, now); const hard = await reviewFact(db, 'physio1', FACTS[2], 2, now);
  assert.ok(easy.nextReview >= hard.nextReview);
});
await t('leech: ۸ فراموشی → isLeech و «سخت» خودکار', async () => {
  const db = fresh(); let now = 1e9;
  for (let i = 0; i < LEECH_LAPSES; i++) { await reviewFact(db, 'physio1', f1, 3, now); now += 1e8; await reviewFact(db, 'physio1', f1, 1, now); now += 1e8; }
  const st = await db.factStates.get(factKey('physio1', f1.id));
  assert.equal(st.isLeech, true); assert.equal(st.isHard, true);
});
await t('V6.5.4.67: کارتِ فراموش‌شده «نیاز به مرور» است، نه «جدید»', async () => {
  const { masteryLevel, applyReview, initialMastery } = await import('../core/srs.js');
  assert.equal(masteryLevel(initialMastery()), 'new');
  assert.equal(masteryLevel(applyReview(null, 1)), 'relearning');
  assert.equal(masteryLevel(applyReview(applyReview(null, 3), 1)), 'relearning');
  assert.equal(masteryLevel(applyReview(applyReview(null, 1), 3)), 'learning');
});
console.log(`\n${pass} passed`);
