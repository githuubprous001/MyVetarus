// ============================================================
// backup.js — پشتیبان امن (E8)  |  format: vet-backup v6
// - export داخل «یک تراکنش خواندنی» (تصویر منسجم از همه‌ی جدول‌ها)
// - import فقط جدول‌هایی را پاک/بازنویسی می‌کند که در فایل هستند
// - import داخل «یک تراکنش نوشتنی»: یا همه‌چیز، یا هیچ‌چیز
// - چت و تنظیمات (VetAIDB) و کلیدهای localStorage هم می‌روند؛ api_base فقط با تأیید کاربر برمی‌گردد
// ============================================================

export const BACKUP_FORMAT = 'vet-backup';
export const BACKUP_VERSION = 6;
export const TABLES = ['states', 'sessions', 'answers', 'sessionProgress', 'activity', 'mastery',
                       'factMastery', 'factStates', 'outbox', 'meta', 'studied', 'openedInList', 'sessionStudy'];
// تنظیماتی که همراه پشتیبان می‌روند (B3). api_key و vet_token هرگز (فهرست سفید، نه سیاه)
export const BACKUP_SETTINGS = ['daily_goal', 'daily_minutes', 'daily_new_cards', 'model', 'goals', 'profile', 'curriculum', 'use_history'];
// فقط با تأیید صریح کاربر بازیابی می‌شود (نشانی سرور؛ توکن وِت به آن فرستاده می‌شود)
export const BACKUP_CONFIRM_SETTINGS = ['api_base'];
export const BACKUP_SECRET_SETTINGS = ['api_key', 'vet_token'];   // هرگز در فایل
export const BACKUP_SKIPPED_SETTINGS = ['onboarded'];             // وضعیت همین دستگاه
// کلیدهای localStorage و مقدارهای مجاز هرکدام
export const BACKUP_LOCAL_KEYS = {
  'vet-theme': ['dark', 'light'],
  'vet-study-mode': ['flashcard', 'list'],
  'vet-sidebar-collapsed': ['true', 'false'],
  'vet-last-study': /^#\/(study|facts)\/[\w\-/]+$/,   // تسک ۱۳: مقصد دکمه‌ی «مطالعه» (مقدار آزاد است، پس با الگو)
};
export const BACKUP_REMIND_DAYS = 7;
export const BACKUP_REMIND_MIN_REVIEWS = 20;

export function pickSettings(obj) {
  const out = {};
  if (obj && typeof obj === 'object') for (const k of BACKUP_SETTINGS) if (obj[k] != null && obj[k] !== '') out[k] = String(obj[k]);
  return out;
}

export function pickLocal(obj) {
  const out = {};
  for (const [k, allowed] of Object.entries(BACKUP_LOCAL_KEYS)) if (Array.isArray(allowed) ? allowed.includes(obj?.[k]) : typeof obj?.[k] === 'string' && allowed.test(obj[k])) out[k] = obj[k];
  return out;
}

const pickApiBase = obj => (typeof obj?.api_base === 'string' && obj.api_base.trim() ? obj.api_base.trim() : null);

// آیا بنر یادآوری پشتیبان باید نشان داده شود؟ (۵.۶)
export function backupReminder({ lastBackupAt, reviews, now = Date.now() }) {
  if ((reviews || 0) < BACKUP_REMIND_MIN_REVIEWS) return { due: false };
  if (!lastBackupAt) return { due: true, reason: 'never' };
  const days = Math.floor((now - lastBackupAt) / 86400000);
  return days >= BACKUP_REMIND_DAYS ? { due: true, reason: 'old', days } : { due: false, days };
}

const KEYED = new Set(['states', 'mastery', 'sessionProgress', 'factMastery', 'factStates', 'meta', 'studied', 'openedInList', 'sessionStudy']);

export async function buildBackup(db, appVersion = '', settings = {}, { chat, local } = {}) {
  const tables = {};
  await db.transaction('r', TABLES.map(t => db[t]), async () => {
    for (const t of TABLES) tables[t] = await db[t].toArray();
  });
  const counts = Object.fromEntries(TABLES.map(t => [t, tables[t].length]));
  const out = { format: BACKUP_FORMAT, version: BACKUP_VERSION, schemaVersion: 1,
           exportedAt: new Date().toISOString(), appVersion, counts, tables,
           settings: pickSettings(settings) };
  const apiBase = pickApiBase(settings);
  if (apiBase) out.settings.api_base = apiBase;
  if (chat) { out.chat = chat; counts.chat = chat.length; }
  if (local) out.local = pickLocal(local);
  return out;
}

// قالب قدیمی v4: {version:4, states:[], mastery:[], ...} (بدون format/tables)
function normalize(data) {
  if (data && data.format === BACKUP_FORMAT && data.tables) return { ...data, legacy: false };
  if (data && typeof data === 'object' && !Array.isArray(data) && (data.states || data.mastery || data.sessions)) {
    const tables = {};
    for (const t of TABLES) if (Array.isArray(data[t])) tables[t] = data[t];
    return { format: 'legacy', version: data.version || 4, exportedAt: data.exportedAt || null,
             counts: null, tables, legacy: true };
  }
  return null;
}

export function validateBackup(raw) {
  const errors = [], warnings = [];
  const d = normalize(raw);
  if (!d) return { ok: false, errors: ['این فایل پشتیبان وِت نیست'], warnings, tablesPresent: [], data: null };
  if (d.version > BACKUP_VERSION) errors.push(`فایل از نسخه‌ی جدیدتر (${d.version}) است؛ برنامه را به‌روز کن`);

  const present = Object.keys(d.tables).filter(t => TABLES.includes(t));
  const unknown = Object.keys(d.tables).filter(t => !TABLES.includes(t));
  if (unknown.length) warnings.push(`جدول‌های ناشناخته نادیده گرفته می‌شوند: ${unknown.join('، ')}`);
  if (!present.length) errors.push('فایل هیچ جدول قابل‌بازیابی ندارد');

  for (const t of present) {
    const rows = d.tables[t];
    if (!Array.isArray(rows)) { errors.push(`جدول ${t} آرایه نیست`); continue; }
    if (d.counts && typeof d.counts[t] === 'number' && d.counts[t] !== rows.length)
      errors.push(`جدول ${t}: تعداد اعلام‌شده ${d.counts[t]} ولی ${rows.length} ردیف دارد (فایل ناقص؟)`);
    const bad = rows.findIndex(r => r === null || typeof r !== 'object' || Array.isArray(r) ||
                                   (KEYED.has(t) && (r.key === undefined || r.key === null || r.key === '')));
    if (bad >= 0) errors.push(`جدول ${t}: ردیف ${bad} نامعتبر است`);
  }
  if (d.chat !== undefined) {
    if (!Array.isArray(d.chat)) errors.push('تاریخچه‌ی چت آرایه نیست');
    else {
      if (typeof d.counts?.chat === 'number' && d.counts.chat !== d.chat.length)
        errors.push(`تاریخچه‌ی چت: تعداد اعلام‌شده ${d.counts.chat} ولی ${d.chat.length} پیام دارد (فایل ناقص؟)`);
      const bad = d.chat.findIndex(r => !r || typeof r !== 'object' || typeof r.role !== 'string' ||
                                        (r.content != null && typeof r.content !== 'string'));
      if (bad >= 0) errors.push(`تاریخچه‌ی چت: پیام ${bad} نامعتبر است`);
    }
  }
  const missing = TABLES.filter(t => !present.includes(t));
  if (d.legacy && missing.length)
    warnings.push(`این پشتیبان قدیمی است؛ جدول‌های ${missing.join('، ')} در فایل نیست و دست‌نخورده می‌ماند`);
  return { ok: errors.length === 0, errors, warnings, tablesPresent: present, data: d };
}

export function summarizeBackup(v) {
  const d = v.data; if (!d) return '';
  const n = t => (d.tables[t] || []).length;
  const when = d.exportedAt ? new Date(d.exportedAt).toLocaleString('fa-IR') : 'نامشخص';
  return `تاریخ پشتیبان: ${when}\nاصطلاحات مرورشده: ${n('mastery')} | چکیده‌های مرورشده: ${n('factMastery')} | آزمون‌ها: ${n('sessions')}` +
    (Array.isArray(d.chat) ? `\nتاریخچه‌ی چت هم جایگزین می‌شود: ${d.chat.length} پیام` : '');
}

// Replace: فقط جدول‌های موجود در فایل، همه در یک تراکنش
export async function restoreBackup(db, raw) {
  const v = validateBackup(raw);
  if (!v.ok) throw new Error(v.errors.join(' | '));
  const names = v.tablesPresent;
  await db.transaction('rw', names.map(t => db[t]), async () => {
    for (const t of names) {
      await db[t].clear();
      if (v.data.tables[t].length) await db[t].bulkPut(v.data.tables[t]);
    }
  });
  return { restored: names, warnings: v.warnings, settings: pickSettings(v.data.settings),
           apiBase: pickApiBase(v.data.settings), chat: v.data.chat ?? null, local: pickLocal(v.data.local) };
}

// VetAIDB دیتابیس جداست: تنظیمات و چت در یک تراکنش. chat = null (فایل قدیمی) ← چت دست نمی‌خورد
export async function restoreAI(aidb, { settings = {}, chat = null }) {
  await aidb.transaction('rw', [aidb.settings, aidb.chat], async () => {
    for (const [key, value] of Object.entries(settings)) await aidb.settings.put({ key, value });
    if (chat) { await aidb.chat.clear(); if (chat.length) await aidb.chat.bulkPut(chat); }
  });
}

export function downloadJSON(obj, filename) {
  const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ذخیره‌ی پایدار: مرورگر داده را خودسرانه پاک نکند
export async function requestPersist() {
  try {
    if (!navigator.storage?.persist) return { supported: false, persisted: false };
    const already = await navigator.storage.persisted();
    const persisted = already || await navigator.storage.persist();   // ممکن است false باشد
    let usage, quota;
    try { const e = await navigator.storage.estimate?.(); usage = e?.usage; quota = e?.quota; } catch {}
    return { supported: true, persisted: !!persisted, usage, quota };
  } catch { return { supported: false, persisted: false }; }
}

// iOS Safari نصب‌نشده (برای onboarding «نصب کن»)
export function isIosNotInstalled(nav = (typeof navigator !== 'undefined' ? navigator : {}), standalone) {
  const ua = nav.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const installed = standalone ?? (nav.standalone === true || (typeof matchMedia !== 'undefined' && matchMedia('(display-mode: standalone)').matches));
  return ios && !installed;
}
