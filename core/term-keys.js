// ============================================================
// core/term-keys.js — کلید پایدار اصطلاح (B9): `${subId}::${termId}` به‌جای `${subId}::${termEn}`
// خالص و قابل‌تست. migrateTermKeysOnce: یک‌بار، اتمی، با پشتیبان پیش از اجرا (۵.۲ گزینه‌ی ب).
// ============================================================

export const enToIdMap = terms => new Map((terms || []).filter(t => t.id && t.en).map(t => [t.en, t.id]));

// کلید ردیف: اگر ID نگاشت داشت → با ID؛ وگرنه کلید قدیمی (سازگاری عقب‌رو)
export function termKey(subId, termEn, enToId) {
  const id = enToId?.get(termEn);
  return `${subId}::${id || termEn}`;
}

export const META_FLAG = 'migratedToIds';

// maps: Map<subId, Map<en,id>>  — درس‌هایی که نگاشت ندارند دست‌نخورده می‌مانند
export async function migrateTermKeysOnce(db, maps, { now = Date.now() } = {}) {
  const done = await db.meta.get(META_FLAG);
  if (done?.value === true) return { skipped: true };

  const [states, mastery, answers] = await Promise.all([db.states.toArray(), db.mastery.toArray(), db.answers.toArray()]);
  const total = states.length + mastery.length + answers.length;
  if (!total) { await db.meta.put({ key: META_FLAG, value: true, at: now }); return { migrated: 0, orphans: 0, empty: true }; }

  // پشتیبان پیش از اجرا (D-16): در meta؛ فقط کپی خام سه جدول
  await db.meta.put({ key: 'preMigrationBackup', at: now, value: JSON.stringify({ states, mastery, answers }) });

  const plan = { states: [], mastery: [], answers: [] }, orphans = [];
  const resolve = (row) => {
    const id = maps.get(row.subId)?.get(row.termEn);
    return id || null;
  };
  for (const r of states) {
    const id = resolve(r); if (!id) { orphans.push({ t: 'states', key: r.key }); continue; }
    plan.states.push({ oldKey: r.key, row: { ...r, key: `${r.subId}::${id}`, termId: id } });
  }
  for (const r of mastery) {
    const id = resolve(r); if (!id) { orphans.push({ t: 'mastery', key: r.key }); continue; }
    plan.mastery.push({ oldKey: r.key, row: { ...r, key: `${r.subId}::${id}`, termId: id } });
  }
  for (const r of answers) {
    const id = resolve(r); if (id && r.termId !== id) plan.answers.push({ row: { ...r, termId: id } });
  }

  await db.transaction('rw', [db.states, db.mastery, db.answers, db.meta], async () => {
    for (const { oldKey, row } of plan.states) { if (oldKey !== row.key) await db.states.delete(oldKey); await db.states.put(row); }
    for (const { oldKey, row } of plan.mastery) { if (oldKey !== row.key) await db.mastery.delete(oldKey); await db.mastery.put(row); }
    for (const { row } of plan.answers) await db.answers.put(row);
    await db.meta.put({ key: META_FLAG, value: true, at: now, orphans: orphans.length });
  });
  return { migrated: plan.states.length + plan.mastery.length + plan.answers.length, orphans: orphans.length, orphanList: orphans };
}

// ------------------------------------------------------------
// V6.5.1 — انتقال خودکار پیشرفت وقتی «قالب شناسه‌ی اصطلاح‌ها» عوض می‌شود (مثلاً physio1: PY1-T001 ← T-PY1-001 با رفتن به درس JSON).
// جدول‌های states/mastery/answers با واژه‌ی انگلیسیِ ردیف (termEn) به شناسه‌ی فعلی می‌روند؛ studied/openedInList (kind='term') فقط وقتی
// شناسه‌ی قدیمی شکل PY1-T001 دارد و شناسه‌ی جدید معادلش در همان درس هست. ردیفی که کلید جدیدش از قبل هست بازنویسی نمی‌شود (conflicts).
// هر بار که امضای شناسه‌های بارگذاری‌شده عوض شود اجرا می‌شود؛ بی‌تغییر = هیچ کاری. پشتیبان ردیف‌های جابه‌جاشده در meta.
// ------------------------------------------------------------
export const REKEY_META = 'termIdSignature';
const LEGACY_ID = /^([A-Z0-9]{2,6})-T(\d{3,4})$/;
export const legacyToNewTermId = id => { const m = LEGACY_ID.exec(id || ''); return m ? `T-${m[1]}-${m[2]}` : null; };
const sigOf = maps => [...maps].map(([s, m]) => `${s}:${[...m.values()].sort()[0] || ''}:${m.size}`).sort().join('|');

export async function reKeyToCurrentIds(db, maps, { now = Date.now() } = {}) {
  const sig = sigOf(maps);
  if ((await db.meta.get(REKEY_META))?.value === sig) return { skipped: true };
  const all = async t => (db[t]?.toArray ? db[t].toArray() : []);
  const [states, mastery, answers, studied, opened] = await Promise.all(['states', 'mastery', 'answers', 'studied', 'openedInList'].map(all));
  const idsOf = new Map([...maps].map(([s, m]) => [s, new Set(m.values())]));
  const byEn = r => maps.get(r.subId)?.get(r.termEn) || null;
  let conflicts = 0; const plan = { states: [], mastery: [], answers: [], studied: [], openedInList: [] }, moved = [];

  for (const [tbl, rows] of [['states', states], ['mastery', mastery]]) {
    const have = new Set(rows.map(r => r.key));
    for (const r of rows) {
      const id = byEn(r); if (!id) continue;
      const key = `${r.subId}::${id}`; if (r.key === key) continue;
      if (have.has(key)) { conflicts++; continue; }
      have.add(key); plan[tbl].push({ oldKey: r.key, row: { ...r, key, termId: id } }); moved.push({ t: tbl, row: r });
    }
  }
  for (const r of answers) { const id = byEn(r); if (id && r.termId !== id) { plan.answers.push({ row: { ...r, termId: id } }); } }
  for (const [tbl, rows] of [['studied', studied], ['openedInList', opened]]) {
    const have = new Set(rows.map(r => r.key));
    for (const r of rows) {
      if (r.kind !== 'term' || !idsOf.has(r.subId) || idsOf.get(r.subId).has(r.itemId)) continue;
      const nid = legacyToNewTermId(r.itemId); if (!nid || !idsOf.get(r.subId).has(nid)) continue;
      const key = `term::${r.subId}::${nid}`;
      if (have.has(key)) { conflicts++; continue; }
      have.add(key); plan[tbl].push({ oldKey: r.key, row: { ...r, key, itemId: nid } }); moved.push({ t: tbl, row: r });
    }
  }
  const changes = plan.states.length + plan.mastery.length + plan.answers.length + plan.studied.length + plan.openedInList.length;
  if (changes) await db.meta.put({ key: 'preReKeyBackup', at: now, value: JSON.stringify(moved) });
  await db.transaction('rw', ['states', 'mastery', 'answers', 'studied', 'openedInList', 'meta'].map(t => db[t]).filter(Boolean), async () => {
    for (const tbl of ['states', 'mastery', 'studied', 'openedInList']) for (const { oldKey, row } of plan[tbl]) { await db[tbl].delete(oldKey); await db[tbl].put(row); }
    for (const { row } of plan.answers) await db.answers.put(row);
    await db.meta.put({ key: REKEY_META, value: sig, at: now, moved: changes, conflicts });
  });
  return { moved: changes, conflicts };
}
