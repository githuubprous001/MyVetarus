// ============================================================
// fact-srs.js — مخزن SRS چکیده‌ها (مستقل از اصطلاحات)
// کلید: `${subId}::${factId}`  |  جدول‌ها: factMastery, factStates
// از همان الگوریتم srs.js استفاده می‌کند (نمره ۱–۴).
// ============================================================
import { applyReview, initialMastery, masteryLevel, isDue } from './srs.js';

export const factKey = (subId, factId) => `${subId}::${factId}`;
export const LEECH_LAPSES = 8;   // ۵.۳: lapses ≥ ۸ → کارت مزاحم
export const GRADE_LABELS = { 1: 'فراموشی', 2: 'سخت', 3: 'خوب', 4: 'آسان' };

export async function getFactMastery(db, subId, factId) {
  const key = factKey(subId, factId);
  return (await db.factMastery.get(key)) || { key, subId, factId, ...initialMastery() };
}

// ثبت مرور: mastery + state با هم، در یک تراکنش
export async function reviewFact(db, subId, fact, grade, now = Date.now()) {
  if (![1, 2, 3, 4].includes(grade)) throw new Error('نمره باید ۱ تا ۴ باشد');
  const key = factKey(subId, fact.id);
  return db.transaction('rw', db.factMastery, db.factStates, db.activity, async () => {
    try { await db.activity.add({ type: 'fact_reviewed', payload: JSON.stringify({ subId, factId: fact.id, grade }), timestamp: now }); } catch {}   // برای تحلیل بتا (۱۵.۲)
    const cur = (await db.factMastery.get(key)) || { key, subId, factId: fact.id, ...initialMastery() };
    const next = { ...applyReview(cur, grade, now), key, subId, factId: fact.id };
    await db.factMastery.put(next);
    const st = (await db.factStates.get(key)) || { key, subId, factId: fact.id, isHard: false, reviewCount: 0, viewed: false };
    await db.factStates.put({
      ...st, viewed: true, lastReview: now, firstSeen: st.firstSeen || now, reviewCount: (st.reviewCount || 0) + 1,
      seenContentHash: fact.contentHash, seenRev: fact.rev ?? 1,
      isHard: (next.lapses >= LEECH_LAPSES) ? true : (grade === 1 ? true : (grade === 4 ? false : st.isHard)),
      isLeech: next.lapses >= LEECH_LAPSES
    });
    return next;
  });
}

export async function toggleHard(db, subId, fact) {
  const key = factKey(subId, fact.id);
  return db.transaction('rw', db.factStates, async () => {
    const st = (await db.factStates.get(key)) || { key, subId, factId: fact.id, isHard: false, reviewCount: 0, viewed: false };
    st.isHard = !st.isHard; await db.factStates.put(st); return st.isHard;
  });
}

// E3: محتوای چکیده بعد از آخرین مرور تغییر کرده؟
// V6.5.4.7: اصلاح صرفاً ظاهری (مثل جهت فلش‌ها) هشِ قبلی را در hashAliases نگه می‌دارد و مرورِ قبلی «اصلاح شد» حساب نمی‌شود
export const wasRevised = (state, fact) => !!(state?.seenContentHash && state.seenContentHash !== fact.contentHash && !(fact.hashAliases || []).includes(state.seenContentHash));

export const isFactDue = isDue;   // معیار مشترک (core/srs.js)

export async function loadFactMaps(db, subId) {
  const [ms, ss] = await Promise.all([db.factMastery.where({ subId }).toArray(), db.factStates.where({ subId }).toArray()]);
  return { mastery: new Map(ms.map(m => [m.factId, m])), states: new Map(ss.map(s => [s.factId, s])) };
}

export function counters(facts, mastery, now = Date.now()) {
  const c = { total: facts.length, new: 0, due: 0, learning: 0, consolidated: 0, mastered: 0, relearning: 0 };
  for (const f of facts) {
    const m = mastery.get(f.id);
    const lv = masteryLevel(m);
    if (lv === 'new') c.new++; else c[lv]++;
    if (isFactDue(m, now)) c.due++;
  }
  return c;
}

// صف مرور امروز: اول سررسیدها (قدیمی‌ترین اول)، بعد جدیدها به ترتیب شناسه.
// سقف «جدید در روز» با احتساب چکیده‌هایی که امروز (از نیمه‌شب محلی) برای اولین بار دیده‌اند.
export function newCardsToday(states, now = Date.now()) {
  const d = new Date(now); d.setHours(0, 0, 0, 0); const start = d.getTime();
  let n = 0; for (const st of states.values()) if (st.firstSeen && st.firstSeen >= start) n++;
  return n;
}
export function buildQueue(facts, mastery, { now = Date.now(), newLimit = 10, level = 'all', onlyHard = false, states = new Map() } = {}) {
  const pool = facts.filter(f => (level === 'all' || f.level === level) && (!onlyHard || states.get(f.id)?.isHard));
  const due = pool.filter(f => isFactDue(mastery.get(f.id), now))
                  .sort((a, b) => mastery.get(a.id).nextReview - mastery.get(b.id).nextReview);
  const allowed = Math.max(0, newLimit - newCardsToday(states, now));
  const fresh = pool.filter(f => !mastery.get(f.id)).slice(0, allowed);
  return [...due, ...fresh];
}

// ---- رابط مخزن (srs-repo، فاز ۲) ----
export async function getDueFacts(db, subId, facts, now = Date.now()) {
  const { mastery } = await loadFactMaps(db, subId);
  return facts.filter(f => isFactDue(mastery.get(f.id), now))
              .sort((a, b) => mastery.get(a.id).nextReview - mastery.get(b.id).nextReview);
}
// شمارنده با همان معیار صف مرور (isDue)
export async function countDueFactsToday(db, subId, now = Date.now()) {
  const ms = await db.factMastery.where({ subId }).toArray();
  return ms.filter(m => isFactDue(m, now)).length;
}
export async function putFactMastery(db, subId, factId, m) {
  await db.factMastery.put({ ...m, key: factKey(subId, factId), subId, factId });
}
