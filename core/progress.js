// ============================================================
// core/progress.js — لایه‌ی مرکزی محاسبه‌ی پیشرفت (بخش ۱۸.۲)
// پیشرفت جلسه، مبحث، درس و آمار کلی فقط از اینجا می‌آید تا هیچ کارتی فرمول جداگانه نداشته باشد.
// ورودی‌ها خالص‌اند: مدل درس‌ها (content/topics.js)، وضعیت مطالعه (core/study-store.js) و ردیف‌های آزمون.
// مطالعه (جلسه/مورد) و آزمون (گیت/دوطرفه) عمداً جدا حساب می‌شوند: آزمون هرگز درصد مطالعه را زیاد نمی‌کند.
// ============================================================
import { itemKey, sessKey } from './study-store.js';
import { pct, liquidColor } from './liquid.js';
import { dayInRange } from './periods.js';

export const isSessionDone = (state, s) => state.sessions.has(sessKey(s.kind, s.subId, s.key));

export function topicProgress(topic, kind, state) {
  const list = kind === 'term' ? topic.termSessions : topic.factSessionsAll;
  const done = list.filter(s => isSessionDone(state, s)).length;
  return { done, total: list.length, p: list.length ? done / list.length : 0 };
}
// V6.4.3: پرشدگی نوار مایع (تب‌های «اصطلاحات | چکیده‌ها» و مستطیل هر مبحث) بر پایه‌ی «تک‌تک اصطلاح/چکیده» است، نه جلسه.
// هر شناسه‌ی یکتای مطالعه‌شده (state.studied) به‌اندازه‌ی سهم خودش (۱ از کل) پیشرفت را زیاد می‌کند.
// شناسه‌های جلسه‌ی کامل‌شده هم مطالعه‌شده‌اند (برای سوابق قدیمی که ردیف studied ندارند).
export function itemSets(topic, kind, state) {
  const items = kind === 'term' ? topic.terms : topic.facts;
  const sess = kind === 'term' ? topic.termSessions : topic.factSessionsAll;
  const ids = new Set(items.map(x => x.id)); const done = new Set();
  for (const id of ids) if (state.studied.has(itemKey(kind, topic.subId, id))) done.add(id);
  for (const s of sess) if (isSessionDone(state, s)) for (const id of s.ids) if (ids.has(id)) done.add(id);
  return { ids, done };
}
export function topicItemProgress(topic, kind, state) {
  const { ids, done } = itemSets(topic, kind, state);
  return { done: done.size, total: ids.size, p: ids.size ? done.size / ids.size : 0 };
}
export function itemsProgress(topics, kind, state) {
  let done = 0, total = 0;
  for (const t of topics) { const r = topicItemProgress(t, kind, state); done += r.done; total += r.total; }
  return { done, total, p: total ? done / total : 0 };
}
// مبحث کامل: همه‌ی جلسات هر نوع محتوایی که وجود دارد کامل باشد؛ نوع بدون داده در مخرج نمی‌آید
export function topicComplete(topic, state) {
  const all = [...topic.termSessions, ...topic.factSessionsAll];
  return all.length > 0 && all.every(s => isSessionDone(state, s));
}
// V6.4.7.12: درصد (و پرشدگی دونات) بر پایه‌ی تک‌تک اصطلاح/چکیده‌ی مطالعه‌شده است، نه جلسه‌ی کامل‌شده؛
// با خواندن هر فلش‌کارت یا باز کردن هر ردیف در لیست، درصد همان لحظه کمی بالا می‌رود. شمارنده‌های «مبحث» و «جلسه» همچنان جلسه‌ای‌اند.
const modelItems = (model, kind, state) => {
  let done = 0, total = 0;
  for (const t of model.topics) { const r = topicItemProgress(t, kind, state); done += r.done; total += r.total; }
  return { done, total };
};
export function courseProgress(model, state) {
  const all = model.topics.flatMap(t => [...t.termSessions, ...t.factSessionsAll]);
  const done = all.filter(s => isSessionDone(state, s)).length;
  const topicsDone = model.topics.filter(t => topicComplete(t, state)).length;
  const it = modelItems(model, 'term', state), ifa = modelItems(model, 'fact', state);
  const itemDone = it.done + ifa.done, itemTotal = it.total + ifa.total;
  return { done, total: all.length, p: itemTotal ? itemDone / itemTotal : 0, itemDone, itemTotal, topicsDone, topicsTotal: model.topics.length, sessionsDone: done };
}
// V6.4.7.9: پیشرفت جدا برای «اصطلاحات» و «چکیده‌ها» (کارت درس‌ها: سه فاز ۳ثانیه‌ای + دونات دوقسمتی)
// جلسه‌ی هر نوع: termSessions / factSessionsAll؛ مبحثِ خوانده‌شده‌ی هر نوع = همه‌ی جلسات همان نوع در آن مبحث کامل باشد (نوع بدون داده حساب نمی‌شود).
// مجموع done/total (جلسه) و itemDone/itemTotal (مورد) دو نوع دقیقاً همان courseProgress است، پس سهم دو بخش دونات روی هم همان درصد کلی را می‌سازد.
export function courseKindProgress(model, state) {
  const out = {};
  for (const [kind, key] of [['term', 'termSessions'], ['fact', 'factSessionsAll']]) {
    let done = 0, total = 0, topicsDone = 0, topicsTotal = 0;
    for (const t of model.topics) {
      const list = t[key]; if (!list.length) continue;
      const d = list.filter(s => isSessionDone(state, s)).length;
      done += d; total += list.length; topicsTotal++; if (d === list.length) topicsDone++;
    }
    const it = modelItems(model, kind, state);   // V6.4.7.12: p تک‌به‌تک (itemDone/itemTotal)؛ done/total همچنان جلسه
    out[kind] = { done, total, p: it.total ? it.done / it.total : 0, itemDone: it.done, itemTotal: it.total, topicsDone, topicsTotal };
  }
  return out;
}
export function overallProgress(models, state) {
  let done = 0, total = 0, itemDone = 0, itemTotal = 0;
  for (const m of models) { const c = courseProgress(m, state); done += c.done; total += c.total; itemDone += c.itemDone; itemTotal += c.itemTotal; }
  return { done, total, itemDone, itemTotal, p: itemTotal ? itemDone / itemTotal : 0, pct: pct(itemDone, itemTotal) };
}

const allIds = (models, kind) => { const out = []; for (const m of models) for (const t of m.topics) for (const x of (kind === 'term' ? t.terms : t.facts)) out.push([t.subId, x.id]); return out; };
export function uniqueCounts(models, state) {
  const res = {};
  for (const kind of ['term', 'fact']) {
    const ids = new Map(allIds(models, kind).map(([s, i]) => [itemKey(kind, s, i), 1]));
    let studied = 0; for (const k of ids.keys()) if (state.studied.has(k)) studied++;
    res[kind === 'term' ? 'terms' : 'facts'] = { studied, total: ids.size, p: ids.size ? studied / ids.size : 0 };
  }
  return res;
}
// شناسه‌های یکتای مطالعه‌شده‌ی «همان روز محلی»
export function dayCounts(models, state, day) {
  const res = { terms: 0, facts: 0 };
  for (const kind of ['term', 'fact']) {
    const ids = new Set(allIds(models, kind).map(([s, i]) => itemKey(kind, s, i)));
    let n = 0; for (const k of ids) { const r = state.studied.get(k); if (r && (r.days || []).includes(day)) n++; }
    res[kind === 'term' ? 'terms' : 'facts'] = n;
  }
  return res;
}
// برای هدف‌ها: یکتا در بازه (هر شناسه یک‌بار حتی اگر چند روز مطالعه شده باشد) + جلسات کامل‌شده در بازه
export function periodActivity(models, state, quizSessions, range) {
  const out = { terms: { items: 0, sessions: 0 }, facts: { items: 0, sessions: 0 }, exams: 0 };
  for (const kind of ['term', 'fact']) {
    const key = kind === 'term' ? 'terms' : 'facts';
    const ids = new Set(allIds(models, kind).map(([s, i]) => itemKey(kind, s, i)));
    for (const k of ids) { const r = state.studied.get(k); if (r && (r.days || []).some(d => dayInRange(d, range))) out[key].items++; }
    const valid = new Set(models.flatMap(m => m.sessionsAll).filter(s => s.kind === kind).map(s => sessKey(kind, s.subId, s.key)));
    for (const [k, r] of state.sessions) if (valid.has(k) && r.completedAt >= range.from && r.completedAt < range.to) out[key].sessions++;
  }
  out.exams = (quizSessions || []).filter(s => isQuizCompleted(s) && s.endTime >= range.from && s.endTime < range.to).length;
  return out;
}

// ---------- آزمون‌ها ----------
export function isQuizCompleted(s) {
  if (!s || !s.endTime) return false;
  if (typeof s.completed === 'boolean') return s.completed;
  return ((s.correctCount || 0) + (s.wrongCount || 0)) >= (s.totalQuestions || Infinity);   // ردیف‌های قدیمی
}
export const quizScore = s => (s.totalQuestions ? Math.round((s.correctCount || 0) / s.totalQuestions * 1000) / 10 : 0);

// تسلط کلی: میانگین درصد «آخرین تلاش تکمیل‌شده»ی هر آزمون مستقل (subId + حالت + جلسه)
export function masteryOverall(quizSessions) {
  const last = new Map();
  for (const s of quizSessions || []) {
    if (!isQuizCompleted(s)) continue;
    const k = `${s.subId}|${s.mode}|${s.sessionNum}`; const cur = last.get(k);
    if (!cur || s.endTime > cur.endTime || (s.endTime === cur.endTime && (s.id || 0) > (cur.id || 0))) last.set(k, s);
  }
  const rows = [...last.values()].map(s => ({ key: `${s.subId}|${s.mode}|${s.sessionNum}`, pct: quizScore(s) }));
  const avg = rows.length ? rows.reduce((a, r) => a + r.pct, 0) / rows.length : null;
  return { exams: rows.length, avg: avg === null ? null : Math.round(avg), rows };
}

// بهترین درصد هر گیت برای یک جلسه (حلقه‌ی چهارقسمتی) — از «تاریخچه‌ی تلاش‌ها»؛ اجرای دوباره چیزی را از بین نمی‌برد
export function gateBests(quizSessions, subId, sessionNum) {
  const out = { gate1: { best: null, attempts: 0 }, gate2: { best: null, attempts: 0 }, gate3: { best: null, attempts: 0 } };
  for (const s of quizSessions || []) {
    if (s.subId !== subId || s.sessionNum !== sessionNum || !out[s.mode] || !s.endTime) continue;
    if (!((s.correctCount || 0) + (s.wrongCount || 0))) continue;           // تلاش بدون هیچ پاسخی، تلاش حساب نمی‌شود
    const sc = quizScore(s); const o = out[s.mode]; o.attempts++; if (o.best === null || sc > o.best) o.best = sc;
  }
  return out;
}

// گیت‌هایی (از ۳) که اصطلاح دست‌کم یک بار در آن‌ها درست پاسخ داده شده؛ s.gate تاریخ روزهاست، نه شماره‌ی گیت
export const passedGateCount = s => (s?.gatesPassed ? s.gatesPassed.length : Math.min((s?.gate || []).length, 1));

export { liquidColor, pct };
