// ============================================================
// features/developer.js — آماده‌سازی آفلاین و صفحه‌ی توسعه‌دهنده (`prepareOffline`، `renderDeveloper`، `renderLogs`، `bindDeveloperEvents`، `runTest`)؛ استخراج‌شده از app.js در V6.5.4.39 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها: ۱) وابستگی‌ها (import مستقیم و `ctx`) · ۲) بدنه‌ی منتقل‌شده (بلوک «OFFLINE PREP» و بلوک «DEVELOPER»؛ با یک خط خالی میانشان، مثل app.js) · ۳) خروجی
// بدنه (46 + 128 خط؛ 2,277 + 8,297 بایت) عیناً همان متن دو بلوک در app.js است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده
// تا بایت‌به‌بایت قابل مقایسه بماند (هر دو بنر در app.js ماندند؛ خط `createDeveloper(...)` زیر بنر اول و یک خط توضیح زیر بنر دوم نشست).
// وابستگی‌ها: ۲ مورد import مستقیم (`db`، `aidb` ← core/db.js) + ۱۳ مورد با createDeveloper(ctx): ثابت‌های `$`، `$$`، `APP_BUILD`، `APP_VERSION`، `appState`، `currentAiMode`، `esc`، `ic`، `testApiKey`
//   و اعلان‌های تابع hoisted `aiGet`، `forceSpeak`، `logActivity`، `toast`. `currentAiMode` و `testApiKey` خروجی `createAIChat` هستند (ساخته‌شده پیش از فراخوانی این ماژول)
//   و فقط در زمان اجرا (داخل `renderDeveloper` و `runTest`) خوانده می‌شوند.
// خروجی: { renderDeveloper, bindDeveloperEvents } ← فقط RENDER DISPATCHER و `postRender` (داخل تابع = زمان اجرا). `prepareOffline`، `renderLogs`، `runTest` فقط داخل بدنه مصرف می‌شوند.
// state/listener: `let` سطح‌بالا و listener سطح‌ماژول ندارد ✅؛ همه‌ی listenerها (۷ مورد) داخل `bindDeveloperEvents` و هنگام نمایش صفحه بسته می‌شوند.
// ============================================================

import { db, aidb } from '../core/db.js';

export function createDeveloper(ctx) {
  const { $, $$, APP_BUILD, APP_VERSION, aiGet, appState, currentAiMode, esc, forceSpeak, ic, logActivity, testApiKey, toast } = ctx;
async function prepareOffline() {
  if (!('serviceWorker' in navigator)) { toast('مرورگر پشتیبانی نمی‌کند', 'error'); return; }
  if (!navigator.onLine) { toast('برای آماده‌سازی، به اینترنت وصل شو', 'error'); return; }
  let PC;
  try { PC = await (await fetch('./data/precache.json', { cache: 'no-store' })).json(); }
  catch { toast('فهرست فایل‌ها (precache.json) خوانده نشد', 'error'); return; }
  const JOBS = [...PC.core.map(u => [u, PC.staticCache]), ...PC.data.map(u => [u, PC.dataCache])];
  const btn = $('#prepareOfflineBtn');
  const status = $('#offlineStatus');
  if (btn) btn.disabled = true;
  if (status) { status.className = 'modal-status show loading'; status.textContent = 'در حال آماده‌سازی...'; }

  let done = 0, failed = 0;
  const failedUrls = [];
  const opened = {};
  for (const [url, cname] of JOBS) {
    try {
      const cache = opened[cname] ||= await caches.open(cname);
      const r = await fetch(url, { cache: 'no-store' });
      if (r.ok) await cache.put(url, r.clone());
      else { failed++; failedUrls.push(url); }
    } catch (e) { failed++; failedUrls.push(url); }
    done++;
    if (status) status.textContent = `${done} از ${JOBS.length} فایل ذخیره شد${failed ? ` (${failed} ناموفق)` : ''}`;
  }
  const fontCache = await caches.open(PC.staticCache.replace('static', 'fonts'));

  try {
    const fontsCss = await fetch('./fonts/fonts.css').then(r => r.text());
    const fontUrls = [...fontsCss.matchAll(/url\(\.\/([^)]+\.woff2)\)/g)].map(m => './fonts/' + m[1]);
    for (const url of fontUrls) {
      try {
        const r = await fetch(url, { cache: 'no-store' });
        if (r.ok) await fontCache.put(url, r.clone());
      } catch (e) {}
    }
  } catch (e) {}

  if (btn) btn.disabled = false;
  if (status) {
    status.className = 'modal-status show ' + (failed ? 'err' : 'ok');
    status.textContent = `${failed ? '⚠️' : '✓'} ${done - failed} از ${done} فایل ذخیره شد${failed ? ` — ناموفق: ${failedUrls.join('، ')}` : ''}`;
  }
  toast('آماده‌سازی آفلاین کامل شد', 'success');
  await logActivity('offline_prepared', { total: done, failed, failedUrls });
}

// کش پیش‌کش فقط هنگام install پر می‌شود؛ پس بعد از پاک کردن کش، SW هم لغو ثبت می‌شود تا بارگذاری بعدی از نو نصب کند
async function dropServiceWorker() {
  const regs = await navigator.serviceWorker?.getRegistrations?.() || [];
  await Promise.all(regs.map(r => r.unregister()));
}

async function renderDeveloper() {
  const swStatus = 'serviceWorker' in navigator ? (navigator.serviceWorker.controller ? 'فعال' : 'ثبت‌شده') : 'غیرفعال';
  let cacheSize = 0, storageInfo = { usage: 0, quota: 0 };
  try {
    const keys = await caches.keys();
    for (const k of keys) { const cache = await caches.open(k); const all = await cache.keys(); cacheSize += all.length; }
  } catch (e) {}
  try { if (navigator.storage?.estimate) storageInfo = await navigator.storage.estimate(); } catch (e) {}
  const states = await db.states.count();
  const sessions = await db.sessions.count();
  const answers = await db.answers.count();
  const activities = await db.activity.count();
  const chats = await aidb.chat.count();
  const mastery = await db.mastery.count();
  const aiMode = await currentAiMode();
  const apiStatus = aiMode === 'none' ? 'warn' : 'ok';
  const apiText = aiMode === 'vet' ? 'توکن وِت' : aiMode === 'byok' ? 'کلید شخصی' : 'تنظیم نشده';
  return `
    <div class="container">
      <div class="settings-group">
        <div class="settings-title">${ic('info', 18)} اطلاعات نسخه</div>
        <div class="dev-version">
          <div class="dev-chip">نسخه: <b>${APP_VERSION}</b></div>
          <div class="dev-chip">ساخت: <b>${APP_BUILD}</b></div>
          <div class="dev-chip ${swStatus === 'فعال' ? 'ok' : 'warn'}">Service Worker: ${swStatus}</div>
          <div class="dev-chip">Cache: ${cacheSize} فایل</div>
          <div class="dev-chip ${navigator.onLine ? 'ok' : 'warn'}">${navigator.onLine ? 'آنلاین' : 'آفلاین'}</div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('wifiOff', 18)} آماده‌سازی آفلاین (دستی)</div>
        <div class="settings-desc">در حالت عادی خودکار انجام می‌شود. اگر می‌خواهی مطمئن شوی همه فایل‌ها ذخیره شده‌اند، این را بزن.</div>
        <div class="modal-status" id="offlineStatus"></div>
        <div class="dev-actions" style="margin-top:var(--s-3)">
          <button class="btn sm primary" id="prepareOfflineBtn">${ic('download', 14)} ذخیره‌ی دستی همه فایل‌ها</button>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('database', 18)} وضعیت دیتابیس</div>
        <div class="dev-version">
          <div class="dev-chip">states: ${states}</div>
          <div class="dev-chip">sessions: ${sessions}</div>
          <div class="dev-chip">answers: ${answers}</div>
          <div class="dev-chip">mastery: ${mastery}</div>
          <div class="dev-chip">activity: ${activities}</div>
          <div class="dev-chip">chat: ${chats}</div>
        </div>
        <div style="font-size:var(--fs-2xs);color:var(--text-3);margin-top:var(--s-1)">
          فضای مصرفی: ${(storageInfo.usage / 1024 / 1024).toFixed(2)} MB از ${(storageInfo.quota / 1024 / 1024).toFixed(0)} MB
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('plug', 18)} وضعیت سرویس‌ها</div>
        <div class="dev-version">
          <div class="dev-chip ${apiStatus}">AI: ${apiText}</div>
          <div class="dev-chip">Online: ${navigator.onLine ? 'بله' : 'خیر'}</div>
          <div class="dev-chip">TTS: ${'speechSynthesis' in window ? 'پشتیبانی' : 'ندارد'}</div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('fileText', 18)} لاگ سیستم</div>
        <div class="log-viewer" id="logViewer">${await renderLogs()}</div>
        <div class="dev-actions">
          <button class="btn sm" id="devRefreshLogs">${ic('refreshCw', 14)} بروزرسانی</button>
          <button class="btn sm danger" id="devClearLogs">${ic('trash', 14)} پاک کردن لاگ</button>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('flask', 18)} تست‌های سریع</div>
        <div class="dev-actions">
          <button class="btn sm" data-test="db">تست دیتابیس</button>
          <button class="btn sm" data-test="tts">تست TTS</button>
          <button class="btn sm" data-test="api">تست API</button>
          <button class="btn sm" data-test="sw">تست Service Worker</button>
          <button class="btn sm" data-test="cache">تست Cache</button>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('wrench', 18)} ابزارهای تعمیر</div>
        <div class="dev-actions">
          <button class="btn sm warning" id="devClearCache">پاک کردن Cache</button>
          <button class="btn sm warning" id="devReload">Reload اجباری</button>
          <button class="btn sm danger" id="devFullReset">ریست کامل</button>
        </div>
      </div>
    </div>
  `;
}

async function renderLogs() {
  const acts = await db.activity.orderBy('timestamp').reverse().limit(100).toArray();
  if (!acts.length) return '<div style="color:var(--text-3);text-align:center;padding:20px">لاگی وجود ندارد</div>';
  return acts.map(a => {
    const t = new Date(a.timestamp).toLocaleTimeString('fa-IR');
    const typeClass = a.type.includes('error') ? 'error' : a.type.includes('warn') ? 'warn' : a.type.includes('end') ? 'success' : '';
    let payload = '';
    try { const p = JSON.parse(a.payload); payload = Object.entries(p).map(([k, v]) => `${k}=${v}`).join(' '); } catch (e) {}
    return `<div class="log-line ${typeClass}"><span class="log-time">${t}</span><span class="log-type">${a.type}</span><span class="log-msg">${esc(payload)}</span></div>`;
  }).join('');
}

function bindDeveloperEvents() {
  $('#devRefreshLogs')?.addEventListener('click', async () => { $('#logViewer').innerHTML = await renderLogs(); toast('لاگ بروزرسانی شد'); });
  $('#devClearLogs')?.addEventListener('click', async () => { if (!confirm('همه لاگ‌ها پاک شوند؟')) return; await db.activity.clear(); $('#logViewer').innerHTML = await renderLogs(); toast('لاگ پاک شد', 'success'); });
  $$('[data-test]').forEach(b => b.addEventListener('click', () => runTest(b.dataset.test)));
  $('#prepareOfflineBtn')?.addEventListener('click', prepareOffline);
  $('#devClearCache')?.addEventListener('click', async () => { if (!confirm('Cache پاک شود؟')) return; const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); await dropServiceWorker(); toast('Cache پاک شد', 'success'); setTimeout(() => location.reload(), 800); });
  $('#devReload')?.addEventListener('click', () => location.reload());
  $('#devFullReset')?.addEventListener('click', async () => { if (!confirm('همه چیز پاک شود؟')) return; if (!confirm('مطمئنی؟')) return; await db.delete(); await aidb.delete(); await caches.keys().then(k => Promise.all(k.map(x => caches.delete(x)))); await dropServiceWorker(); localStorage.clear(); location.reload(); });
}

async function runTest(type) {
  const t0 = Date.now();
  try {
    if (type === 'db') { await db.states.count(); toast(`✓ دیتابیس سالم (${Date.now() - t0}ms)`, 'success'); }
    else if (type === 'tts') { forceSpeak('Hello, this is a test'); toast('✓ تست TTS اجرا شد', 'success'); }
    else if (type === 'api') { const key = await aiGet('api_key'); if (!key) throw new Error('کلید تنظیم نشده'); const model = await aiGet('model') || 'ministral-8b-latest'; const r = await testApiKey(key, model); if (!r.ok) throw new Error(r.error); toast('✓ API سالم', 'success'); }
    else if (type === 'sw') { const regs = await navigator.serviceWorker.getRegistrations(); toast(`✓ ${regs.length} سرویس‌ورکر فعال`, 'success'); }
    else if (type === 'cache') { const keys = await caches.keys(); let total = 0; for (const k of keys) { const c = await caches.open(k); total += (await c.keys()).length; } toast(`✓ ${total} فایل در ${keys.length} cache`, 'success'); }
    if (appState.view === 'developer') $('#logViewer').innerHTML = await renderLogs();
  } catch (e) { toast(`✗ خطا: ${e.message}`, 'error'); }
}
  return { renderDeveloper, bindDeveloperEvents };
}
