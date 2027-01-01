// ============================================================
// features/settings.js — صفحه‌های «حریم خصوصی و سلب مسئولیت» و «تنظیمات»؛ استخراج‌شده از app.js در V6.5.4.29 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) renderPrivacy: صفحه‌ی ثابت سلب مسئولیت/حریم خصوصی (چه چیزی روی دستگاه می‌ماند، چه چیزی به سرور می‌رود، حذف داده)؛ فقط حالت دستیار (currentAiMode) را نشان می‌دهد
//   ۲) renderSettings: قالب تنظیمات (توکن وِت، کلید شخصی و مدل، وضعیت ذخیره‌سازی، خروجی/بارگذاری/پاک‌سازی)؛ فقط HTML می‌سازد
//
// نکته‌ی جابه‌جایی: بدنه (از `async function renderPrivacy` تا پایان `renderSettings`) عیناً همان ۹۶ خط این دو بخش در app.js است؛
// عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا متن بایت‌به‌بایت قابل مقایسه بماند.
// وابستگی‌ها: ۵ مورد با createSettings(ctx) (الگوی features/charts.js)؛ هیچ‌کدام بازتخصیص ندارند
//   (aiGet و currentAiMode اعلان تابع‌اند و hoist می‌شوند؛ ic و esc ثابت‌اند؛ resolveMode واردات ثابت از core/ai-client.js است).
// خروجی به بیرون: { renderPrivacy, renderSettings } (فراخوان: RENDER DISPATCHER، case 'privacy' و case 'settings').
// V6.5.4.67: دکمه‌ی Excel برداشته شد چون vendor/xlsx.full.min.js در بسته نیست و همیشه خطا می‌داد. تابع exportXLSX و اتصالش مانده؛
//   برای برگرداندن: فایل را بگذار، دکمه‌ی `id="exportXlsx"` را کنار «پشتیبان‌گیری» برگردان و `make build` بزن.
// listener و state مشترک: هیچ؛ دکمه‌های این صفحه را bindEvents در EVENTS (app.js) به‌صورت جدا می‌بندد.
// ============================================================

export function createSettings(ctx) {
  const { aiGet, currentAiMode, esc, ic, resolveMode } = ctx;
async function renderPrivacy() {
  const mode = await currentAiMode();
  return `<div class="container privacy-page">
    <h1 class="page-title">حریم خصوصی و سلب مسئولیت</h1>
    <section class="settings-group"><div class="settings-title">⚕️ سلب مسئولیت</div>
      <p>محتوای وِت <b>آموزشی</b> است و مرجع تصمیم‌های بالینی، دارویی یا درمانی نیست. برای هر تصمیم واقعی به منبع معتبر و دامپزشک مراجعه کن. ممکن است محتوا خطا داشته باشد؛ هر کارت دکمه‌ی «گزارش مشکل» دارد.</p></section>
    <section class="settings-group"><div class="settings-title">📱 چه چیزی روی دستگاه تو می‌ماند</div>
      <ul><li>پیشرفت مرور، علامت‌های «سخت»، تنظیمات، تاریخچه‌ی چت دستیار و گزارش‌های خطای در صف ارسال — همه فقط در مرورگر همین دستگاه (IndexedDB).</li>
      <li>«توکن وِت» یا «کلید API شخصی» فقط همین‌جا ذخیره می‌شوند و هرگز داخل فایل پشتیبان نمی‌روند.</li>
      <li>چون داده فقط روی دستگاه است، پشتیبان‌گیری (تنظیمات ← پشتیبان‌گیری) مسئولیت توست.</li></ul></section>
    <section class="settings-group"><div class="settings-title">☁️ چه چیزی به سرور می‌رود (فقط اگر توکن وِت داری)</div>
      <ul><li><b>پیام‌های دستیار هوشمند</b> برای پردازش به سرویس <b>Mistral</b> (پردازشگر خارجی) فرستاده می‌شود. سرور وِت متن چت را <b>ذخیره یا لاگ نمی‌کند</b>؛ فقط تعداد درخواست و توکن مصرفی را برای سهمیه نگه می‌دارد.</li>
      <li><b>گزارش مشکل</b>: برنامه خودش چیزی نمی‌فرستد؛ پیامی با نام درس، بخش، کد و توضیح تو در تلگرام (@MyVetarus) آماده می‌شود و ارسالش با خودت است.</li>
      <li>پیشرفت مرور، پشتیبان و تاریخچه‌ی چت <b>هرگز</b> خودکار ارسال نمی‌شوند. (ارسال گزارش استفاده‌ی ناشناس در بتا فقط با رضایت صریح و اختیاری است.)</li>
      <li>با «کلید API شخصی»، درخواست‌ها مستقیم از مرورگر تو به Mistral می‌روند و سرور وِت درگیر نیست.</li></ul>
      <div class="settings-desc">حالت فعلی دستیار: <b>${mode === 'vet' ? 'توکن وِت' : mode === 'byok' ? 'کلید شخصی' : 'غیرفعال'}</b></div></section>
    <section class="settings-group"><div class="settings-title">🗑️ حذف داده</div>
      <ul><li>حذف توکن: تنظیمات ← «پاک کردن» کنار توکن وِت.</li>
      <li>حذف داده‌ی دستگاه: پاک کردن داده‌ی سایت در تنظیمات مرورگر (قبلش پشتیبان بگیر).</li>
      <li>حذف داده‌ی سمت سرور (مصرف و گزارش‌ها): از همان کسی که توکن را به تو داده درخواست کن؛ توکن غیرفعال و ردیف‌های مربوط حذف می‌شود.</li>
      <li>مدت نگهداری روی سرور: آمار مصرف ۹۰ روز و گزارش خطا ۳۶۵ روز؛ بعد خودکار پاک می‌شوند.</li></ul></section>
    <a class="btn" href="#/settings">→ بازگشت به تنظیمات</a>
  </div>`;
}

async function renderSettings() {
  const k = await aiGet('api_key') || '';
  const vetToken = await aiGet('vet_token') || '';
  const aiMode = resolveMode({ vetToken, apiKey: k });
  const aiModeText = aiMode === 'vet' ? 'حالت فعال: توکن وِت (از طریق سرور وِت)' : aiMode === 'byok' ? 'حالت فعال: کلید شخصی — هزینه با شماست' : 'دستیار غیرفعال است؛ جستجوی محلی کار می‌کند. توکن وِت یا کلید API وارد کن.';
  const m = await aiGet('model') || 'ministral-8b-latest';

  return `
    <div class="container">
      <div class="settings-group">
        <div class="settings-title">${ic('sparkles', 18)} دستیار هوشمند</div>
        <div class="settings-desc" id="aiModeDesc" role="status">${esc(aiModeText)}</div>
        <label class="modal-label" for="settingsVetToken">توکن وِت (پیشنهادی — از سازنده‌ی اپ بگیر)</label>
        <div class="api-key-row">
          <input type="password" class="modal-input" id="settingsVetToken" value="${esc(vetToken)}" placeholder="توکن وِت" dir="ltr" autocomplete="off">
        </div>
        <div class="modal-status" id="vetTokenStatus"></div>
        <div class="settings-actions" style="margin:var(--s-2) 0 var(--s-4)">
          <button class="btn primary" id="vetTokenSave">تست و ذخیره‌ی توکن</button>
          <button class="btn danger" id="vetTokenClear">پاک کردن</button>
        </div>
        <div class="settings-desc">یا کلید شخصی میسترال (هزینه با خودت است و کلید در همین مرورگر ذخیره می‌شود):</div>
        <label class="modal-label">API Key</label>
        <div class="api-key-row">
          <input type="password" class="modal-input" id="settingsApiKey" value="${esc(k)}" placeholder="کلید خود را وارد کن" dir="ltr">
          <button type="button" id="settingsToggleVis" aria-label="نمایش کلید">${ic('eye', 16)}</button>
        </div>
        <label class="modal-label">مدل</label>
        <select class="modal-select" id="settingsModel" style="direction:ltr">
          <option value="ministral-8b-latest" ${m === 'ministral-8b-latest' ? 'selected' : ''}>ministral-8b-latest (پیشنهادی)</option>
          <option value="ministral-14b-latest" ${m === 'ministral-14b-latest' ? 'selected' : ''}>ministral-14b-latest (بهتر)</option>
          <option value="ministral-3b-latest" ${m === 'ministral-3b-latest' ? 'selected' : ''}>ministral-3b-latest (سریع)</option>
        </select>
        <div class="modal-status" id="apiKeyStatus"></div>
        <div class="settings-actions" style="margin-top:var(--s-3)">
          <button class="btn primary" id="settingsSave">تست و ذخیره</button>
          <button class="btn danger" id="settingsClear">پاک کردن</button>
        </div>
      </div>

      <div class="settings-group" id="dataHealth">
        <div class="settings-title">${ic('database', 18)} وضعیت ذخیره‌سازی</div>
        <div class="settings-desc" id="persistStatus" role="status">در حال بررسی…</div>
        <div class="settings-desc" id="backupStatus"></div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('download', 18)} خروجی داده‌ها</div>
        <div class="settings-desc">پیشرفتت فقط روی همین دستگاه است؛ پشتیبان بگیر.</div>
        <div class="settings-actions">
          <button class="btn primary lg" id="exportJson">${ic('download', 16)} پشتیبان‌گیری (JSON)</button>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('upload', 18)} بارگذاری</div>
        <div class="settings-desc">فایل JSON قبلی</div>
        <div class="settings-actions">
          <input type="file" id="importFile" accept=".json" style="display:none">
          <button class="btn primary" id="importBtn">${ic('upload', 16)} انتخاب فایل</button>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-title">${ic('trash', 18)} پاک‌سازی</div>
        <div class="settings-desc">تمام پیشرفت و چت حذف می‌شود</div>
        <div class="settings-actions"><button class="btn danger" id="clearAll">پاک‌کردن همه</button></div>
      </div>
    </div>
  `;
}
  return { renderPrivacy, renderSettings };
}
