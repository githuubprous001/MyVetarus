// ============================================================
// features/export-import.js — خروجی/ورودی پشتیبان (`exportJSON`، `exportXLSX`، `importJSON`)؛ استخراج‌شده از app.js در V6.5.4.37 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها: ۱) وابستگی‌ها (importهای مستقیم و `ctx`) · ۲) بدنه‌ی منتقل‌شده (`readBackupSettings`، `exportJSON`، `exportXLSX`، `importJSON`) · ۳) خروجی
// بدنه (51 خط، 3,380 بایت) عیناً همان متن بلوک پشتیبان در app.js است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده
// تا بایت‌به‌بایت قابل مقایسه بماند (بنر در app.js ماند و خط `createExportImport(...)` جای بدنه نشست).
// ⚠️ V6.5.4.57: بدنه دیگر عین متن قدیمی نیست (پشتیبان کامل: چت، localStorage، تأیید api_base).
// وابستگی‌ها: import مستقیم (`core/backup.js`، `core/migrate-v7.js`، `core/db.js`) + ۱۰ مورد با createExportImport(ctx):
//   ثابت `APP_VERSION`، `factsView`، `invalidateStudy` و اعلان‌های تابع hoisted (`aiGet`، `aiSet`، `getModels`، `logActivity`، `render`، `runTermMigration`، `toast`)؛ همه پیش از فراخوانی تعریف یا hoisted؛ بازتخصیص ندارند.
//   متغیر سراسری `XLSX` (بارگذاری تنبل از vendor) و `window` همان‌طور که بودند سراسری می‌مانند؛ `XLSX` تنها خطای no-undef بیرونی بود و با بدنه به این ماژول آمد.
// خروجی: { exportJSON, exportXLSX, importJSON } (`readBackupSettings` فقط داخل بدنه مصرف می‌شود). مصرف‌کننده‌ها: `exportJSON` را createCommandPalette **eager** از ctx می‌گیرد
//   (پس فراخوانی این ماژول در app.js باید پیش از آن بماند؛ هست) و `bindEvents` هر سه را داخل تابع (زمان اجرا) می‌بندد.
// state/listener: `let` سطح‌بالا و listener ندارد ✅ (دکمه‌ها را `bindEvents` در app.js می‌بندد).
// ============================================================
/* global XLSX */

import { buildBackup, validateBackup, summarizeBackup, restoreBackup, restoreAI, downloadJSON, BACKUP_SETTINGS, BACKUP_CONFIRM_SETTINGS, BACKUP_LOCAL_KEYS } from '../core/backup.js';
import { migrateStudyModelOnce, reconcileOnLayoutChange } from '../core/migrate-v7.js';
import { db, aidb } from '../core/db.js';

export function createExportImport(ctx) {
  const { APP_VERSION, aiGet, appState, factsView, getModels, invalidateStudy, logActivity, render, runTermMigration, toast } = ctx;
async function readBackupSettings() {
  const o = {}; for (const k of [...BACKUP_SETTINGS, ...BACKUP_CONFIRM_SETTINGS]) o[k] = await aiGet(k); return o;
}

function readLocal() {
  const o = {};
  try { for (const k of Object.keys(BACKUP_LOCAL_KEYS)) { const v = localStorage.getItem(k); if (v !== null) o[k] = v; } } catch { /* */ }
  return o;
}

function applyLocal(local) {
  for (const [k, v] of Object.entries(local)) { try { localStorage.setItem(k, v); } catch { /* */ } }
  if (local['vet-theme']) appState.theme = local['vet-theme'];   // render() تم را روی صفحه اعمال می‌کند
  if (local['vet-study-mode']) appState.studyMode = local['vet-study-mode'];
  if (local['vet-sidebar-collapsed']) appState.sidebarCollapsed = local['vet-sidebar-collapsed'] === 'true';
}

// نشانی سرور فقط با تأیید صریح؛ مقدار یکسان با فعلی پرسیده نمی‌شود
async function confirmApiBase(next) {
  if (!next || next === await aiGet('api_base')) return null;
  let host = next;
  try { host = new URL(next, location.origin).host; } catch { /* همان متن */ }
  return confirm(`⚠️ این فایل نشانی سرور دستیار را عوض می‌کند.\nتوکن وِت و پیام‌ها به این سرور فرستاده می‌شود.\n\nسرور: ${host}\nنشانی کامل: ${next}\n\nفقط اگر این سرور را می‌شناسی «تأیید» را بزن. با «لغو»، نشانی فعلی می‌ماند و بقیه‌ی پشتیبان بازیابی می‌شود.`) ? next : null;
}

async function exportJSON(prefix = 'vet-backup') {
  try {
    const data = await buildBackup(db, APP_VERSION, await readBackupSettings(), { chat: await aidb.chat.toArray(), local: readLocal() });
    downloadJSON(data, `${prefix}-${new Date().toISOString().slice(0, 10)}.json`);
    await db.meta.put({ key: 'backupLastAt', value: Date.now() });
    await logActivity('export_json', { counts: data.counts });
    toast('پشتیبان ذخیره شد', 'success');
    return true;
  } catch (err) { console.error(err); toast('پشتیبان‌گیری ناموفق بود: ' + err.message, 'error'); return false; }
}

async function exportXLSX() {
  try {
    if (!window.XLSX && window.__ensureXLSX) { toast('در حال بارگذاری کتابخانه Excel...', 'info'); await window.__ensureXLSX(); }
    if (!window.XLSX) { toast('کتابخانه Excel در دسترس نیست', 'error'); return; }
  } catch (e) { toast('بارگذاری Excel ناموفق بود', 'error'); return; }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(await db.states.toArray()), 'States');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(await db.sessions.toArray()), 'Sessions');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(await db.answers.toArray()), 'Answers');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(await db.mastery.toArray()), 'Mastery');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(await db.factMastery.toArray()), 'FactMastery');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(await db.factStates.toArray()), 'FactStates');
  XLSX.writeFile(wb, `vet-${Date.now()}.xlsx`);
  await logActivity('export_xlsx', {});
}

async function importJSON(e) {
  const f = e.target.files[0]; if (!f) return;
  let dbRestored = false;
  try {
    let data;
    try { data = JSON.parse(await f.text()); } catch { toast('فایل JSON معتبر نیست', 'error'); return; }
    const v = validateBackup(data);
    if (!v.ok) { toast('پشتیبان معتبر نیست: ' + v.errors[0], 'error'); return; }
    const msg = `داده‌ی فعلی این جدول‌ها با پشتیبان جایگزین می‌شود:\n${summarizeBackup(v)}` +
      (v.warnings.length ? `\n\n⚠️ ${v.warnings.join('\n⚠️ ')}` : '') + '\n\nادامه می‌دهی؟';
    if (!confirm(msg)) return;
    const apiBase = await confirmApiBase(v.data.settings?.api_base?.trim?.());   // همه‌ی پرسش‌ها پیش از هر تغییر
    // پشتیبان خودکار از وضعیت فعلی (۵.۵)؛ شکست آن ← توقف
    if (!await exportJSON('vet-pre-import')) { toast('بازیابی متوقف شد: پشتیبان خودکار ساخته نشد. داده‌ی فعلی دست‌نخورده ماند.', 'error'); return; }
    const res = await restoreBackup(db, data);   // یک تراکنش: یا کامل، یا هیچ
    dbRestored = true;
    await restoreAI(aidb, { settings: { ...res.settings, ...(apiBase ? { api_base: apiBase } : {}) }, chat: res.chat });
    applyLocal(res.local);
    await db.meta.delete('migratedToIds'); await runTermMigration();   // پشتیبان قدیمی ممکن است کلید en داشته باشد
    invalidateStudy(); try { const ms = await getModels(); await migrateStudyModelOnce(db, ms, { force: true }); await reconcileOnLayoutChange(db, ms, { force: true }); invalidateStudy(); } catch (e) { console.warn(e); }
    factsView.reset();
    toast('بارگذاری موفق', 'success');
    render();
  } catch (err) { console.error(err); toast((dbRestored ? 'بازیابی ناقص ماند (فایل vet-pre-import وضعیت قبلی است): ' : 'بازیابی انجام نشد و داده‌ی فعلی دست‌نخورده ماند: ') + err.message, 'error'); }
  finally { if (e.target) e.target.value = ''; }
}
  return { exportJSON, exportXLSX, importJSON };
}
