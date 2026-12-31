// ============================================================
// core/db.js — تعریف Dexie (VetLearningDB + VetAIDB) — استخراج مرحله‌ی ۱ از app.js (D-18)
// Dexie سراسری است (vendor/dexie.min.js در index.html).
// ============================================================
import { initialMastery } from './srs.js';   // مهاجرت v3→v4 به آن نیاز دارد

export const db = new Dexie('VetLearningDB');
db.version(3).stores({
  states: 'key, subId, termEn, isHard, isProblem, lastReview, reviewCount, viewed, gate',
  sessions: '++id, subId, mode, sessionNum, round, startTime, endTime, totalQuestions, correctCount, wrongCount',
  answers: '++id, sessionId, subId, termEn, questionNumber, correct, timeSpentMs, timestamp',
  sessionProgress: 'key, subId, sessionNum, viewed, gate1, gate2, gate3',
  activity: '++id, type, payload, timestamp'
});

let upgradeFailed = false;   // V6.5.4.69: خطای ارتقا قورت داده نمی‌شود؛ تراکنش لغو و داده دست‌نخورده می‌ماند

db.version(4).stores({
  states: 'key, subId, termEn, isHard, isProblem, lastReview, reviewCount, viewed, gate',
  sessions: '++id, subId, mode, sessionNum, round, startTime, endTime, totalQuestions, correctCount, wrongCount',
  answers: '++id, sessionId, subId, termEn, questionNumber, correct, timeSpentMs, timestamp',
  sessionProgress: 'key, subId, sessionNum, viewed, gate1, gate2, gate3',
  activity: '++id, type, payload, timestamp',
  mastery: 'key, subId, termEn, nextReview, state, stability'
}).upgrade(async tx => {
  try {
    const states = await tx.table('states').toArray();
    const masteryTable = tx.table('mastery');
    for (const s of states) {
      if (!s.viewed) continue;
      const next = (s.lastReview || Date.now()) + 86400000;
      await masteryTable.put({
        key: s.key, subId: s.subId, termEn: s.termEn,
        ...initialMastery(),
        reps: 1, interval: 1, stability: 1,
        lastReview: s.lastReview || Date.now(),
        nextReview: next,
        state: 'learning'
      });
    }
  } catch (e) { upgradeFailed = true; console.error('mastery upgrade failed', e); throw e; }
});

// v5: مخزن چکیده‌ها + صندوق گزارش + متا (جدول‌های قبلی دست‌نخورده)
db.version(5).stores({
  states: 'key, subId, termEn, isHard, isProblem, lastReview, reviewCount, viewed, gate',
  sessions: '++id, subId, mode, sessionNum, round, startTime, endTime, totalQuestions, correctCount, wrongCount',
  answers: '++id, sessionId, subId, termEn, questionNumber, correct, timeSpentMs, timestamp',
  sessionProgress: 'key, subId, sessionNum, viewed, gate1, gate2, gate3',
  activity: '++id, type, payload, timestamp',
  mastery: 'key, subId, termEn, nextReview, state, stability',
  factMastery: 'key, subId, factId, nextReview, state',
  factStates: 'key, subId, factId, isHard, lastReview, viewed',
  outbox: '++id, type, subId, createdAt, sent',
  meta: 'key'
});

// v6: ایندکس termId (افزودنی؛ کلید ردیف‌ها بعد از migrateTermKeysOnce = subId::termId)
db.version(6).stores({
  states: 'key, subId, termId, termEn, isHard, isProblem, lastReview, reviewCount, viewed, gate',
  answers: '++id, sessionId, subId, termId, termEn, questionNumber, correct, timeSpentMs, timestamp',
  mastery: 'key, subId, termId, termEn, nextReview, state, stability',
});

// v7 (V6.4): مدل مطالعه‌ی یکتا — سه مفهوم مستقل (افزودنی؛ هیچ جدول قبلی تغییر نمی‌کند)
db.version(7).stores({
  studied: 'key, kind, subId, itemId, courseId, topicId, lastStudiedAt',
  openedInList: 'key, kind, subId, sessionKey',
  sessionStudy: 'key, kind, subId, sessionKey, topicId, completedAt',
});

export const aidb = new Dexie('VetAIDB');
aidb.version(1).stores({
  settings: 'key, value',
  chat: '++id, role, content, timestamp'
});
aidb.version(2).stores({
  settings: 'key, value',
  chat: '++id, role, content, timestamp, tool_calls, tool_name, tool_call_id'
});

// ============ ایمنی آپدیت (V6.5.4.54) ============
// ۱) تب دیگری نسخه‌ی دیتابیس را بالا می‌برد (یا آن را پاک می‌کند) ← اتصال بسته و صفحه یک بار reload می‌شود.
// ۲) کد قدیمی روی دیتابیس جدیدتر (VersionError) ← فقط پیام؛ هیچ داده‌ای پاک یا نوشته نمی‌شود.
const RELOAD_KEY = 'vet-db-reload';   // sessionStorage: مخصوص همین تب
let reloading = false;

// همان درخواست در کمتر از ۱۰ ثانیه، یا نبودن sessionStorage ← reload نکن (جلوگیری از حلقه)
function reloadOnce(signature) {
  if (reloading) return true;
  try {
    const last = JSON.parse(sessionStorage.getItem(RELOAD_KEY) || 'null');
    if (last && last.signature === signature && Date.now() - last.at < 10000) return false;
    sessionStorage.setItem(RELOAD_KEY, JSON.stringify({ signature, at: Date.now() }));
  } catch { return false; }
  reloading = true;
  location.reload();
  return true;
}

// اگر نسخه‌ی تازه منتظر است فعالش کن، بعد صفحه را دوباره بار بگذار
async function reloadWithUpdate() {
  try {
    const waiting = (await navigator.serviceWorker?.getRegistration())?.waiting;
    if (waiting) {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      waiting.postMessage({ type: 'SKIP_WAITING' });
      setTimeout(() => location.reload(), 3000);
      return;
    }
  } catch { /* همان reload ساده */ }
  location.reload();
}

function showDbAlert(title, text) {
  if (document.getElementById('dbAlert')) return;
  const box = document.createElement('div');
  box.id = 'dbAlert';
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;background:var(--bg)';
  box.innerHTML = `<section class="dependency-alert" role="alert" dir="rtl">
    <div class="dependency-alert-icon">!</div>
    <h1>${title}</h1>
    <p>${text}</p>
    <p><button type="button" class="update-banner-btn">بارگذاری دوباره</button></p>
  </section>`;
  box.querySelector('button').addEventListener('click', reloadWithUpdate);
  document.body.appendChild(box);
}

if (typeof window !== 'undefined' && typeof db.on === 'function') {
  for (const conn of [db, aidb]) {
    conn.on('versionchange', (ev) => {
      conn.close();
      if (!reloadOnce(`${conn.name}:${ev.oldVersion}>${ev.newVersion}`)) {
        showDbAlert('برنامه در تب دیگری تغییر کرده', 'برای ادامه، صفحه را دوباره بارگذاری کن.');
      }
      return false;   // رفتار پیش‌فرض Dexie (فقط بستن) دیگر لازم نیست
    });
    conn.open().catch((e) => {
      if (conn === db && upgradeFailed) {
        showDbAlert('به‌روزرسانی داده‌ها ناموفق بود', 'داده‌های تو پاک نشده و سر جایش است. دوباره بارگذاری کن. اگر درست نشد، داده‌های سایت را از تنظیمات مرورگر پاک نکن.');
        return;
      }
      if (e?.name !== 'VersionError' && e?.inner?.name !== 'VersionError') return;   // خطاهای دیگر مثل قبل
      showDbAlert('این نسخه‌ی برنامه قدیمی‌تر از داده‌های توست',
        'داده‌های تو پاک نشده و سر جایش است. همه‌ی تب‌ها و پنجره‌های برنامه را ببند و دوباره باز کن تا نسخه‌ی تازه اجرا شود. اگر درست نشد، به اینترنت وصل شو و دوباره امتحان کن. داده‌های سایت را از تنظیمات مرورگر پاک نکن.');
    });
  }
}
