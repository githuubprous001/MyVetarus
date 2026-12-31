// ============================================================
// core/study-store.js — ثبت مطالعه‌ی یکتا (بخش ۵ و ۱۸)
// سه مفهوم کاملاً مستقل، هرکدام جدول خودش:
//   openedInList  : مورد در فهرست باز شده (حاشیه‌ی سبز) — به‌تنهایی مطالعه‌ی کلی نیست
//   studied       : شناسه‌ی یکتای مطالعه‌شده (کلید kind::subId::itemId) + روزهای محلی مطالعه
//   sessionStudy  : جلسه‌ی کامل‌شده (kind::subId::sessionKey)
// همه‌ی نوشتن‌ها idempotent‌اند؛ تکرار رویداد یک کارت، شمارش کل را چندبرابر نمی‌کند.
// زمان‌ها UTC (timestamp)؛ «روز» فقط به‌صورت رشته‌ی روز محلی در days نگه داشته می‌شود.
// ============================================================
import { localDateStr } from './periods.js';

export const itemKey = (kind, subId, itemId) => `${kind}::${subId}::${itemId}`;
export const sessKey = (kind, subId, sessionKey) => `${kind}::${subId}::${sessionKey}`;

export async function loadStudyState(db) {
  const [st, op, ss] = await Promise.all([db.studied.toArray(), db.openedInList.toArray(), db.sessionStudy.toArray()]);
  const studied = new Map(st.map(r => [r.key, r])), opened = new Map(op.map(r => [r.key, r]));
  // V6.4.7.12: فلش‌کارت و لیست یک وضعیت مشترک دارند — «مطالعه‌شده» ⇔ «باز شده». سوابق قبلی (که فقط یک طرف ثبت شده بود) همین‌جا کامل و ماندگار می‌شوند.
  const addOpened = [], addStudied = [];
  for (const r of st) if (!opened.has(r.key)) { const o = { key: r.key, kind: r.kind, subId: r.subId, itemId: r.itemId, sessionKey: null, openedAt: r.firstStudiedAt || r.lastStudiedAt || Date.now() }; opened.set(r.key, o); addOpened.push(o); }
  for (const r of op) if (!studied.has(r.key)) { const t = r.openedAt || Date.now(); const x = { key: r.key, kind: r.kind, subId: r.subId, itemId: r.itemId, courseId: null, topicId: null, firstStudiedAt: t, lastStudiedAt: t, days: [localDateStr(t)], migrated: true }; studied.set(r.key, x); addStudied.push(x); }
  try { if (addOpened.length) await db.openedInList.bulkPut(addOpened); if (addStudied.length) await db.studied.bulkPut(addStudied); } catch (e) { console.warn('syncStudyLinks', e); }
  return { studied, opened, sessions: new Map(ss.map(r => [r.key, r])) };
}

// ثبت مطالعه‌ی چند شناسه (یکتا) — هر شناسه یک ردیف؛ روز محلی جاری به days اضافه می‌شود (بدون تکرار)
export async function recordStudied(db, { kind, subId, itemIds, courseId = null, topicId = null, sessionKey = null, now = Date.now() }) {
  const day = localDateStr(now); let added = 0;
  for (const itemId of itemIds) {
    const key = itemKey(kind, subId, itemId);
    await markOpenedInList(db, { kind, subId, itemId, sessionKey, now });   // V6.4.7.12: خواندن در فلش‌کارت = باز شده در لیست
    const cur = await db.studied.get(key);
    if (!cur) { await db.studied.put({ key, kind, subId, itemId, courseId, topicId, firstStudiedAt: now, lastStudiedAt: now, days: [day] }); added++; }
    else if (!(cur.days || []).includes(day)) { await db.studied.put({ ...cur, lastStudiedAt: now, days: [...(cur.days || []), day], courseId: cur.courseId || courseId, topicId: cur.topicId || topicId }); }
  }
  return { added };
}

export async function markOpenedInList(db, { kind, subId, itemId, sessionKey, now = Date.now() }) {
  const key = itemKey(kind, subId, itemId);
  const cur = await db.openedInList.get(key);
  if (cur) return false;
  await db.openedInList.put({ key, kind, subId, itemId, sessionKey, openedAt: now });
  return true;
}

// جلسه کامل است اگر همه‌ی شناسه‌های یکتایش مطالعه شده باشند (فلش‌کارت) یا همه در فهرست باز شده باشند
// در حالت «همه باز شده»، همان لحظه همه‌ی شناسه‌ها برای همان روز مطالعه‌شده ثبت می‌شوند.
export async function evaluateSession(db, session, { courseId = null, now = Date.now() } = {}) {
  const ids = [...new Set(session.ids)];
  if (!ids.length) return { complete: false, newlyCompleted: false };
  const sKey = sessKey(session.kind, session.subId, session.key);
  const existing = await db.sessionStudy.get(sKey);
  const st = await Promise.all(ids.map(id => db.studied.get(itemKey(session.kind, session.subId, id))));
  const allStudied = st.every(Boolean);
  let allOpened = false;
  if (!allStudied) { const op = await Promise.all(ids.map(id => db.openedInList.get(itemKey(session.kind, session.subId, id)))); allOpened = op.every(Boolean); }
  if (!allStudied && !allOpened) return { complete: !!existing, newlyCompleted: false };
  if (allOpened && !allStudied) await recordStudied(db, { kind: session.kind, subId: session.subId, itemIds: ids, courseId, topicId: session.topicId, now });
  if (existing) return { complete: true, newlyCompleted: false };
  await db.sessionStudy.put({ key: sKey, kind: session.kind, subId: session.subId, sessionKey: session.key, topicId: session.topicId, courseId, completedAt: now, day: localDateStr(now), size: ids.length });
  return { complete: true, newlyCompleted: true };
}

// مسیر یکپارچه‌ی «مشاهده‌ی پاسخ فلش‌کارت»
export async function onFlashcardRevealed(db, { item, session, courseId, now = Date.now() }) {
  await recordStudied(db, { kind: session.kind, subId: session.subId, itemIds: [item], courseId, topicId: session.topicId, sessionKey: session.key, now });
  return evaluateSession(db, session, { courseId, now });
}
// مسیر یکپارچه‌ی «باز کردن مورد در فهرست»
export async function onListItemOpened(db, { item, session, courseId, now = Date.now() }) {
  await markOpenedInList(db, { kind: session.kind, subId: session.subId, itemId: item, sessionKey: session.key, now });
  // V6.4.7.12: باز کردن در لیست همان لحظه آن مورد را مطالعه‌شده هم ثبت می‌کند (فلش‌کارت، دونات و آمار با لیست یکی است)
  await recordStudied(db, { kind: session.kind, subId: session.subId, itemIds: [item], courseId, topicId: session.topicId, sessionKey: session.key, now });
  return evaluateSession(db, session, { courseId, now });
}
