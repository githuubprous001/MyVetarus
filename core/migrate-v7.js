// ============================================================
// core/migrate-v7.js — مهاجرت مدل مطالعه به نسخه‌ی ۷ (نسخه‌دار، تکرارپذیر، افزودنی)
// هیچ ردیفی حذف یا بازنویسی مخرب نمی‌شود؛ فقط ردیف‌های studied/sessionStudy از سوابق قبلی ساخته می‌شوند:
//   states.viewed → studied(term) | factStates.viewed → studied(fact) | sessionProgress.viewed → sessionStudy(term)
// سپس reconcile: هر جلسه‌ای که همه‌ی شناسه‌هایش مطالعه‌شده است، کامل ثبت می‌شود.
// اجرای دوباره (حتی بعد از بازیابی پشتیبان قدیمی) اطلاعات را تکراری یا خراب نمی‌کند.
// ============================================================
import { localDateStr } from './periods.js';
import { itemKey, sessKey, evaluateSession } from './study-store.js';
import { sha1Hex } from './hash.js';

export const STUDY_MODEL_FLAG = 'studyModelV7';

export async function migrateStudyModelOnce(db, models, { now = Date.now(), force = false } = {}) {
  const flag = await db.meta.get(STUDY_MODEL_FLAG);
  if (flag?.value === true && !force) return { skipped: true };

  const topicOfTerm = new Map(), topicOfFact = new Map(), termIdByEn = new Map(), sessByNum = new Map();
  for (const m of models) for (const t of m.topics) {
    for (const x of t.terms) { topicOfTerm.set(`${t.subId}::${x.id}`, { courseId: m.courseId, topicId: t.id }); termIdByEn.set(`${t.subId}::${x.en}`, x.id); }
    for (const x of t.facts) topicOfFact.set(`${t.subId}::${x.id}`, { courseId: m.courseId, topicId: t.id });
    for (const s of t.termSessions) sessByNum.set(`${t.subId}::${s.sessionNum}`, { s, courseId: m.courseId });
  }
  let studied = 0, sessions = 0;
  const putStudied = async (kind, subId, itemId, ts, meta) => {
    const key = itemKey(kind, subId, itemId); if (await db.studied.get(key)) return;
    const t = ts || now; await db.studied.put({ key, kind, subId, itemId, courseId: meta?.courseId ?? null, topicId: meta?.topicId ?? null, firstStudiedAt: t, lastStudiedAt: t, days: [localDateStr(t)], migrated: true }); studied++;
  };
  for (const r of await db.states.toArray()) {
    if (!r.viewed) continue;
    const id = r.termId || termIdByEn.get(`${r.subId}::${r.termEn}`); if (!id) continue;
    await putStudied('term', r.subId, id, r.lastReview, topicOfTerm.get(`${r.subId}::${id}`));
  }
  for (const r of await db.factStates.toArray()) {
    if (!r.viewed) continue;
    await putStudied('fact', r.subId, r.factId, r.lastReview || r.firstSeen, topicOfFact.get(`${r.subId}::${r.factId}`));
  }
  for (const r of await db.sessionProgress.toArray()) {
    if (!r.viewed || typeof r.sessionNum !== 'number') continue;
    const hit = sessByNum.get(`${r.subId}::${r.sessionNum}`); if (!hit) continue;
    for (const id of hit.s.ids) await putStudied('term', r.subId, id, r.updatedAt, topicOfTerm.get(`${r.subId}::${id}`));
    const key = sessKey('term', r.subId, hit.s.key);
    if (!(await db.sessionStudy.get(key))) { const t = r.updatedAt || now; await db.sessionStudy.put({ key, kind: 'term', subId: r.subId, sessionKey: hit.s.key, topicId: hit.s.topicId, courseId: hit.courseId, completedAt: t, day: localDateStr(t), size: hit.s.ids.length, migrated: true }); sessions++; }
  }
  const rec = await reconcileSessions(db, models, { now });
  await db.meta.put({ key: STUDY_MODEL_FLAG, value: true, at: now, studied, sessions: sessions + rec });
  return { migrated: true, studied, sessions: sessions + rec };
}

// جلسه‌هایی که همه‌ی شناسه‌هایشان مطالعه شده ولی ردیف کامل‌شدن ندارند (مثلاً چکیده‌هایی که قبلاً با SRS دیده شده‌اند)
export async function reconcileSessions(db, models, { now = Date.now() } = {}) {
  let n = 0;
  for (const m of models) for (const s of m.sessionsAll) {
    if (await db.sessionStudy.get(sessKey(s.kind, s.subId, s.key))) continue;
    const r = await evaluateSession(db, s, { courseId: m.courseId, now });
    if (r.newlyCompleted) n++;
  }
  return n;
}

// ---------- V6.5.3: تغییر چینش جلسه‌ها ----------
// جلسه‌های چکیده دیگر جدا برای «پایه/چالشی» نیستند (کلیدشان عوض شد) و فیزیولوژی ۱ یک مبحث شد.
// مطالعه‌ی تک‌تک چکیده‌ها (studied) دست‌نخورده است؛ این تابع جلسه‌های تازه‌ای را که همه‌ی چکیده‌هایشان قبلاً مطالعه شده «کامل‌شده» ثبت می‌کند.
// زمانِ کامل‌شدن = آخرین مطالعه‌ی اعضای همان جلسه (نه «الان»)، تا هدف‌های امروز اشتباهاً بالا نروند. افزودنی و تکرارپذیر است؛ هیچ ردیفی پاک نمی‌شود.
export const SESSION_LAYOUT_FLAG = 'studySessionLayout';
export const sessionLayoutSig = models => sha1Hex(models.flatMap(m => m.sessionsAll.map(s => `${s.kind}|${s.subId}|${s.key}|${s.ids.length}`)).sort().join('\n')).slice(0, 12);

export async function reconcileOnLayoutChange(db, models, { force = false, now = Date.now() } = {}) {
  const sig = sessionLayoutSig(models);
  const flag = await db.meta.get(SESSION_LAYOUT_FLAG);
  if (!force && flag?.value === sig) return { skipped: true, sig };
  let added = 0;
  for (const m of models) for (const s of m.sessionsAll) {
    const key = sessKey(s.kind, s.subId, s.key);
    if (await db.sessionStudy.get(key)) continue;
    const ids = [...new Set(s.ids)]; if (!ids.length) continue;
    const rows = await Promise.all(ids.map(id => db.studied.get(itemKey(s.kind, s.subId, id))));
    if (!rows.every(Boolean)) continue;
    const t = Math.max(...rows.map(r => r.lastStudiedAt || r.firstStudiedAt || now));
    await db.sessionStudy.put({ key, kind: s.kind, subId: s.subId, sessionKey: s.key, topicId: s.topicId, courseId: m.courseId, completedAt: t, day: localDateStr(t), size: ids.length, migrated: true });
    added++;
  }
  await db.meta.put({ key: SESSION_LAYOUT_FLAG, value: sig, at: now, sessions: added });
  return { reconciled: true, sig, sessions: added };
}
